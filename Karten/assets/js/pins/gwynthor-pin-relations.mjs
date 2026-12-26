import { GWYNTHOR_AREA_ICONS, GWYNTHOR_BANNKREIS_PATH } from '../../../../AleriaAlmanach/modules/gwynthor-geography/gwynthor-section-layout.mjs';

const districtId = 'cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis';
const districtLabel = GWYNTHOR_BANNKREIS_PATH.at(-1);
const banner = GWYNTHOR_AREA_ICONS[districtLabel];
const name = districtLabel.replace(/^Bannkreis /u, '');

// The public house records supply the title and holder. The map supplies the
// relationship. Never infer ownership of a lot from the family's service.
const lords = new Map([
  ['Haus Tlawd', 'Ritterherr Cadfael Tlawd'],
  ['Haus Awenydd', 'Ritterherr Derfel Awenydd'],
  ['Haus Gafyr', 'Ritterfürst Duncan Gafyr'],
  ['Haus Wyrm', 'Ritterfürst Mailgwin Wyrm'],
  ['Haus Saethwyr', 'Ritterfürst Huw Saethwyr'],
  ['Haus Draig', 'Graf Galahad Draig'],
  ['Haus Pendrag', 'König Tristan Pendrag'],
]);

function lordRow(k, house) {
  const title = lords.get(house);
  if (!title) return { k, v: house };
  const page = title.startsWith('Ritterherr ') ? 'kleinehaeuser' : 'haus';
  const id = house.toLowerCase().replace(' ', '-');
  return { k, v: `${title} · ${house}`, href: `/Familien Häuser und Clans/${page}.html?haus=${id}` };
}

function assignedLord(pin, chain) {
  const local = chain.at(-1);
  if (!local?.ruler) return;
  // A seat is governed by its own house. Its liege is the next house up.
  // A third-party holding such as Gwerfil answers to the local house itself.
  const family = local.type === 'Bürgerliches Haus';
  const direct = family || local.ruler === pin.house ? chain.at(-2) : local;
  if (!direct?.ruler || direct.ruler === pin.house) return;
  return { k: family ? 'Lehensherr der Familie' : 'Lehensherr', house: direct.ruler };
}

function subordination(value) {
  const [authority, ...details] = value.split(/;\s*|, unter /u);
  const house = authority === 'Königreich Cenyr' ? 'Haus Pendrag' : authority;
  const title = lords.get(house);
  if (!title) return [{ k: /Versorgungsdienst/u.test(value) ? 'Auftrag' : 'Unterstellung', v: value }];
  const rows = [lordRow('Lehensherr', house)];
  for (const detail of details) {
    if (detail === title) continue;
    if (detail.startsWith('darüber ')) rows.push({ k: 'Übergeordnete Herrschaft', v: detail.slice(8) });
    else rows.push({ k: 'Unterstellung', v: detail });
  }
  return rows;
}

function recordedRows({ k, v }, familyLord, assigned) {
  switch (k.toLowerCase()) {
    case 'lehnsherr':
    case 'lehensherr': return [lordRow('Lehensherr', v)];
    case 'lehnsherr der familie':
    case 'lehensherr der familie': return [lordRow('Lehensherr der Familie', v)];
    case 'unterstellung': return subordination(v);
    case 'befehlshaber':
      if (lords.has(v)) return [{ k: 'Befehlsgewalt', v }];
      break;
    case 'untertan':
      // Older town residences record both the family lord and the form of service.
      if (familyLord && v === familyLord + ' im Ritterdienst') return [{ k: 'Dienst der Familie', v: 'Ritterdienst' }];
      return v === familyLord ? [] : [{ k: 'Untersteht', v }];
    case 'dienstbindung':
      return [{ k: 'Dienstbindung der Familie', v: v.replace(/ · keine neue Hoheitsgrenze$/u, '') }];
    case 'zugehörigkeit':
      if (assigned && v === `Gräfischer Hof und ${assigned.house}; ${lords.get(assigned.house)}`) {
        return [{ k: 'Hofzugehörigkeit', v: 'Gräflicher Hof' }];
      }
      break;
    case 'regierungstyp':
      if (/Privatbesitz|unter adliger Verwaltung/u.test(v)) return [{ k: 'Besitz und Verwaltung', v }];
      break;
    case 'besitzer':
      if (v.startsWith('Bewirtschaftet von ')) return [{ k: 'Bewirtschaftung und Eigentum', v }];
      break;
  }
  return [{ k, v }];
}

function addHousehold(pin, rows) {
  const name = pin.house?.trim();
  if (!name || /^(?:Haus\s+)?(?:\.\.+|…|—)$/iu.test(name)) return;
  if (lords.has(name) && rows.some(row => row.k === 'Befehlsgewalt' && row.v === name)
      && !rows.some(row => row.k === 'Oberhaupt')) {
    rows.push({ k: 'Oberhaupt', v: lords.get(name) });
  }
  if (rows.some(row => row.k === 'Haus / Clan' || row.v === name || row.v.startsWith(name + ';'))) return;
  if (rows.some(row => row.k === 'Führung' && row.v.replace('Sir ', '') === name)) return;
  rows.push({ k: 'Haus / Clan', v: name });
}

function districtTable(pin, chain) {
  const facts = (Array.isArray(pin.table) ? pin.table : [])
    .map(row => ({ k: String(row?.k ?? '').trim(), v: String(row?.v ?? '').trim() }))
    .filter(row => row.k && row.v);
  const familyLord = facts.find(row => /^lehe?nsherr der familie$/i.test(row.k))?.v;
  const assigned = assignedLord(pin, chain);
  const rows = facts.flatMap(row => recordedRows(row, familyLord, assigned));
  if (assigned && !rows.some(row => row.k === 'Lehensherr' || row.k === 'Lehensherr der Familie')) {
    rows.push(lordRow(assigned.k, assigned.house));
  }
  if (pin.faction?.endsWith(' · langjährige Dienstbindung der Familie')) {
    rows.push({ k: 'Dienstbindung der Familie', v: pin.faction.split(' · ')[0] + ' (langjährig)' });
  }
  addHousehold(pin, rows);
  return rows;
}

function affiliation(faction, rows) {
  if (!faction) return;
  if (/dienst/i.test(faction) && rows.some(row => row.k === 'Dienstbindung der Familie')) return;
  if (rows.some(row => row.k === 'Kooperation' && faction.endsWith(row.v))) return;
  if (faction === 'Rosszucht' && rows.some(row => row.k === 'Gewerbe' && row.v.includes('Pferdezucht'))) return;
  const label = /Versorgung|sicherung/u.test(faction) ? 'Aufgabe' : 'Zugehörigkeit';
  return { label, value: faction };
}

export function gwynthorPinRelations(map, pin, chain) {
  if (map?.id !== districtId) return null;
  const table = districtTable(pin, chain);
  const affiliations = [
    pin.region && { label: 'Region', value: pin.region },
    affiliation(pin.faction, table),
  ].filter(Boolean);
  return { table, affiliations, banner, name };
}
