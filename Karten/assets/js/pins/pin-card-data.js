// Read-only projection for the map dialog and the editor preview.
(function (root) {
  const fieldKey = value => String(value ?? '').trim().toLocaleLowerCase('de');
  const text = value => String(value ?? '').trim();
  const recorded = value => !/^(?:[—–-]+|\.{2,}|…)?$/.test(text(value));
  const placeTones = [
    ['ruin', /ruin|wiederbesiedlung noch offen/],
    ['coast', /hafen|küsten|leuchtturm|fischer|wrack/],
    ['abbey', /kloster|kirch|abtei|orden/],
    ['fort', /burg|festung|turm|wehr/],
    ['country', /bauer|wald|rosszucht|acker|dorf|weiler/],
    ['town', /stadt|handel|markt/],
  ];
  const authorityTones = new Map([
    ['llamreis ankunft', 'copper'],
    ['gwendolyns ufer', 'umber'],
    ['artus streben', 'brick'],
    ['arthus streben', 'brick'],
    ['rhonwens tränen', 'plum'],
    ['wyrm', 'gold'],
    ['gafyr', 'slate'],
    ['saethwyr', 'steel'],
    ['celtigerns wacht', 'wine'],
    ['camruisge', 'wine'],
  ]);
  const districtFields = [
    ['Zugehörigkeit', ['Untertan', 'Lehensherr', 'Lehnsherr', 'Haus / Clan', 'Besitzer', 'Eigentümer',
      'Lehensherr der Familie', 'Dienstbindung der Familie', 'Dienst der Familie', 'Übergeordnete Herrschaft',
      'Haus', 'Nutzendes Haus', 'Oberhaupt', 'Lehen', 'Unterstellung', 'Hofzugehörigkeit', 'Zugehörigkeit',
      'Grundeigentümer', 'Bewirtschaftung und Eigentum', 'Besitz und Verwaltung', 'Verwaltung', 'Befehlshaber', 'Befehlsgewalt']],
    ['Wirtschaft und Versorgung', ['Gewerbe', 'Betreiber', 'Bewirtschaftung', 'Produktion', 'Erzeugnisse', 'Anbau / Tierbestand',
      'Anbau', 'Tierbestand', 'Fläche', 'Arbeitskräfte', 'Rohstoffe', 'Ressourcen', 'Versorgung', 'Versorgung / Abnehmer', 'Handel', 'Abnehmer']],
    ['Bewohner', ['Bewohner', 'Bekannte Bewohner', 'Aktuelle Bewohner', 'Bevölkerung', 'Einwohnerzahl',
      'Bekannte Familien', 'Prominente Familien']],
  ];
  const placeFields = [
    ['Personen und Zuständigkeit', ['Besitzer', 'Eigentümer', 'Inhaber', 'Betreiber', 'Zuständig',
      'Bewohner', 'Bekannte Bewohner', 'Leitung', 'Meister / Leitung', 'Schmied / Meister', 'Ansprechpartner',
      'Träger', 'Mitglieder', 'Beschäftigte', 'Arbeitskräfte', 'Befehlshaber', 'Zuständigkeit']],
    ['Nutzung und Zugang', ['Nutzung', 'Gewerbe', 'Aufgabe', 'Aufgaben', 'Angebote', 'Waren / Angebot',
      'Speisen / Getränke', 'Unterkunft', 'Erzeugnisse', 'Dienstleistungen', 'Öffnungszeiten', 'Markt- / Öffnungszeiten',
      'Zugang', 'Ort', 'Lage', 'Hofbereich', 'Hofbezug', 'Gebäude / Räume', 'Tätigkeiten']],
  ];

  function groupRows(rows, profile) {
    if (profile.id === 'overview' || profile.id === 'interior') return rows.length ? [{ rows }] : [];
    const fields = profile.id === 'district' ? districtFields : placeFields;
    const allegiance = profile.id === 'district' && rows.find(row => fieldKey(row.k) === 'untertan')?.value;
    const assigned = new Set();
    const take = keys => keys.flatMap(key => {
      const field = fieldKey(key);
      if (assigned.has(field)) return [];
      assigned.add(field);
      return rows.filter(row => fieldKey(row.k) === field
        && !(allegiance && field === 'zugehörigkeit' && fieldKey(row.value) === fieldKey(allegiance)));
    });
    const identity = take(['Name', 'Typ']);
    const groups = fields.map(([label, keys]) => ({ label, rows: take(keys) })).filter(group => group.rows.length);
    const extra = rows.filter(row => row.value && !assigned.has(fieldKey(row.k)));
    return [{ rows: identity }, ...groups,
      ...(extra.length ? [{ label: 'Weitere Angaben', rows: extra }] : [])];
  }

  function toneFor(type) {
    const key = fieldKey(type);
    return placeTones.find(([, pattern]) => pattern.test(key))?.[0] || 'neutral';
  }

  function regionToneFor(region) {
    const key = fieldKey(region).replace(/^(?:herrschaft|baronie|grafschaft|insel)\s+(?:(?:der|des)\s+)?/u, '');
    return authorityTones.get(key);
  }

  function linkedMap(href) {
    const match = /^(?:\/Karten\/)?karte\.html\?map=([\w-]+)(?:&pin=([\w-]+))?$/.exec(text(href));
    if (!match) return null;
    const [, id, pin] = match;
    const map = root.KartoMapRegistry?.byId(id);
    if (map?.status !== 'active') return null;
    const target = { map, href: `/Karten/karte.html?map=${id}${pin ? `&pin=${pin}` : ''}` };
    if (root.KartoMapProfiles.isInterior(map)) return { ...target, label: 'Innenplan' };
    if (map.layerNames?.normal === 'Stadtkarte' || map.type === 'city') return { ...target, label: 'Stadtkarte' };
    if (map.type === 'region' && id.endsWith('-bannkreis')) return { ...target, label: 'Bannkreiskarte' };
    if (map.type === 'local') return { ...target, label: 'Ortskarte' };
    return null;
  }

  function mediaPath(source) {
    return /^(?:\/|https?:\/\/)/i.test(source) ? source : `/Karten/${source}`;
  }

  function placeImage(pin, category, links) {
    const image = root.KartoPinPlaceholders.resolve(pin, category);
    if (!image.isPlaceholder && !root.KartoPinPlaceholders.isMap(image.src)) {
      return { ...image, label: 'Ortsansicht', kind: 'scene' };
    }
    const map = links.find(link => link?.label === 'Stadtkarte') || links.find(Boolean);
    if (!image.isPlaceholder) {
      return { ...image, link: image.link || map?.href || '',
        label: linkedMap(image.link)?.label || (!image.link && map?.label) || 'Ortskarte', kind: 'map' };
    }
    if (map?.map.images?.normal) {
      return { src: mediaPath(map.map.images.normal), link: map.href, label: map.label, kind: 'map' };
    }
    return { ...image, label: 'Platzhalterbild', kind: 'placeholder' };
  }

  function authoredPinType(pin) {
    return Array.isArray(pin.table) ? pin.table.find(row => fieldKey(row?.k) === 'typ')?.v : undefined;
  }

  function localImage(pin, category, type = authoredPinType(pin)) {
    const specific = recorded(type) && root.KartoCategoryCatalog.definition({ label: text(type) });
    return placeImage(pin, specific || category, []);
  }

  function templateRows(pin, category, profile) {
    const authored = (Array.isArray(pin.table) ? pin.table : []).filter(row => text(row?.k));
    const template = root.KartoPinTemplateCatalog?.get(pin.templateId) ? pin.templateId : undefined;
    const preset = root.KartoPinTablePresets.forCategory(category);
    const reference = template || preset ? root.KartoPinTablePresets.createTable(template, category) : [];
    const authoredKeys = new Set(authored.map(row => fieldKey(row.k)));
    const referenceKeys = new Set(reference.map(row => fieldKey(row.k)));
    const canComplete = authored.every(row => referenceKeys.has(fieldKey(row.k))) || (template && profile.id !== 'place');
    return [...authored, ...(canComplete ? reference.filter(row => !authoredKeys.has(fieldKey(row.k))) : [])];
  }

  function infoRows(pin, category, label, territory, profile) {
    const districtTable = profile.id === 'district' ? territory.districtTable : undefined;
    const rows = districtTable ?? templateRows(pin, category, profile);
    const under = territory.under;
    const details = [
      { k: 'Name', value: text(pin.title) || 'Unbekannter Ort' },
      { k: 'Typ', value: text(label) },
      ...(profile.territorialContext && !districtTable ? [{ k: 'Untertan', value: text(under?.name), href: under?.href }] : []),
    ].map(row => {
      const source = rows.find(item => fieldKey(item.k) === fieldKey(row.k));
      return row.k !== 'Untertan' && recorded(source?.v) ? { k: row.k, value: text(source.v) } : {
        ...row,
        ...(row.k === 'Untertan' && !row.value && recorded(source?.v) ? { value: text(source.v) } : {}),
      };
    });
    const core = new Set(details.map(row => fieldKey(row.k)));
    const house = profile.id === 'district' && !districtTable && text(pin.house);
    if (house && recorded(house.replace(/^haus\s+/iu, '')) && !rows.some(row => fieldKey(row.k) === 'haus / clan')) {
      details.push({ k: 'Haus / Clan', value: house });
    }
    return [...details, ...rows.filter(row => !core.has(fieldKey(row.k))).map(row => ({
      k: text(row.k), value: recorded(row.v) ? text(row.v) : '',
      ...(districtTable && row.href ? { href: row.href } : {}),
    }))];
  }

  function roomRows(pin, template, floor) {
    const authored = Array.isArray(pin.table) ? pin.table : [];
    return template.table.slice(2).flatMap(({ k }) => {
      const source = authored.find(row => fieldKey(row?.k) === fieldKey(k));
      const value = recorded(source?.v) ? text(source.v) : k === 'Geschoss' ? text(floor.label) : '';
      return value ? [{ k, value }] : [];
    });
  }

  function resolve(pin, category, territory, categories = [], map = root.KARTO_SELECTED_MAP) {
    const profile = root.KartoMapProfiles.forMap(map);
    const authoredType = authoredPinType(pin);
    if (profile.id === 'interior') {
      const source = root.KartoPinTemplateCatalog.get(pin.templateId);
      const template = source?.interior ? source : root.KartoPinTemplateCatalog.get('hausraum');
      const target = template.id === 'raumuebergang' ? linkedMap(pin.imgLink) : null;
      const transition = target?.label === 'Innenplan' && target.map.interior.id === map.interior.id ? target : null;
      const rows = roomRows(pin, template, map.interior);
      const image = placeImage(pin, category, []);
      if (template.id === 'gastzimmer' && image.kind === 'scene') image.label = 'Beispielansicht eines Gastzimmers';
      return {
        profile, image, rows, groups: groupRows(rows, profile),
        label: recorded(authoredType) ? text(authoredType) : template.label,
        placeTone: template.id === 'dungeonraum' ? 'fort' : 'neutral',
        marker: pin.pinMarker || category.marker,
        transition: transition ? { href: transition.href, label: transition.map.interior.label } : null,
      };
    }
    const broadCategory = ['besondere orte', 'sonstiges'].includes(fieldKey(category.label));
    const knownType = recorded(authoredType) ? text(authoredType) : text(territory.placeType);
    const typeCategory = broadCategory && knownType && (
      categories.find(item => fieldKey(item.label) === fieldKey(knownType)) || root.KartoCategoryCatalog.definition({ label: knownType })
    );
    const presentationCategory = typeCategory || category;
    const crestHref = text(pin.crestLink) || territory.placeMapHref;
    const savedBannerLink = linkedMap(pin.bannerLink);
    const hasBannkreisBanner = savedBannerLink?.label === 'Bannkreiskarte' || /\/territory-icons\/[^/]+-banner-v\d+\.webp$/i.test(text(pin.banner));
    const bannerHref = (hasBannkreisBanner && text(pin.bannerLink)) || territory.bannkreisMapHref;
    const links = [pin.imgLink, crestHref, bannerHref].map(linkedMap);
    const image = profile.id === 'place' ? localImage(pin, presentationCategory, knownType) : placeImage(pin, presentationCategory, links);
    const crestLabel = linkedMap(crestHref)?.label || (crestHref && crestHref === image.src && image.kind === 'map' ? 'Ortskarte' : '');
    const bannerLabel = linkedMap(bannerHref)?.label;
    const label = (broadCategory || profile.id !== 'overview') && knownType ? knownType : presentationCategory.label;
    const placeType = knownType || label;
    const standalonePoi = /höhle|grotte|wrack|hügelgrab|heiße quellen|schlachtfeld/iu.test(placeType);
    const rows = infoRows(pin, presentationCategory, label, territory, profile);
    return { profile, image, rows, groups: groupRows(rows, profile), crestHref, crestLabel, bannerHref, bannerLabel, hasBannkreisBanner,
      label, placeTone: toneFor(placeType), standalonePoi,
      authorityTone: standalonePoi ? undefined : regionToneFor(territory.under?.regionName),
      marker: pin.pinMarker || presentationCategory.marker };
  }

  root.KartoPinCardData = Object.freeze({ resolve, localImage });
})(typeof window !== 'undefined' ? window : globalThis);
