import { HOUSE_LLETHWYN_FAMILY } from '../../../Stammbäume/assets/js/data/house-llethwyn-family.js';
import { HOUSE_SGRECHIWR_FAMILY } from '../../../Stammbäume/assets/js/data/house-sgrechiwr-family.js';
import { locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';
import { buildTradingPostHierarchy, level, office } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { STANDARD_ITEMS } from '../item-register/item-register-standard.js';
import { fixedTradePrice, standardItemToTradeItem } from '../trade-catalog/standard-goods-conversion.mjs';
import { handwerksfamilienPortrait } from './handwerksfamilien-character-content.mjs';
import { LLETHWYN_INSTRUMENTS } from './llethwyn-instruments-content.mjs';
import { LLETHWYN_TOYS } from './llethwyn-toys-content.mjs';

const SHOP_EMBLEM = `../Stammbäume/${HOUSE_LLETHWYN_FAMILY.document.emblem}`;
const TOY_SHOP_DOCUMENT = {
  title: 'Bunte Stube', icon: SHOP_EMBLEM, text: 'Elidyrs Spielzeugladen in Gwynthor.',
  link: './AleriaAlmanach.html?entry=llethwyn-bunte-stube'
};
const INSTRUMENT_SHOP_DOCUMENT = {
  title: 'Zu den Drei Saiten', icon: SHOP_EMBLEM, text: 'Instrumente, Klangproben und Reparaturen bei Anarawd und Lleucu.',
  link: './AleriaAlmanach.html?entry=llethwyn-drei-saiten'
};
const LLETHWYN_DOCUMENT = {
  title: 'Haus Llethwyn', icon: SHOP_EMBLEM, text: 'Der Stammbaum der bürgerlichen Familie aus Gwynthor.',
  link: '../Stammbäume/Stammbaum.html?family=haus-llethwyn&mode=view'
};
const SGRECHIWR_DOCUMENT = {
  title: 'Haus Sgrechiwr', icon: `../Stammbäume/${HOUSE_SGRECHIWR_FAMILY.document.emblem}`,
  text: 'Familie von Gerallt Sgrechiwr, dem Ansprechpartner für Aufträge in Lynthor.',
  link: '../Stammbäume/Stammbaum.html?family=haus-sgrechiwr&mode=view'
};
const THEATER_DOCUMENT = {
  title: 'Gwynthorer Theater', text: 'Elenid Awenfryns Bühne und möglicher Gastspielkontakt.',
  link: './AleriaAlmanach.html?entry=gwynthorer-theater'
};
const people = new Map(HOUSE_LLETHWYN_FAMILY.persons.map(person => [person.id, person]));
const standards = new Map(STANDARD_ITEMS.map(item => [item.canonicalKey, item]));
const paragraphs = lines => lines.map(text => `<p>${text}</p>`).join('');
const traitIcon = key => `../IconOrdner/Big Traits/Trait_${key}.png`;
const sceneThreadKey = (shop, sceneId) => `${shop.id}-${sceneId}`;
const sceneLink = (shop, sceneId, label) => locationSceneLink(shop.id, sceneThreadKey(shop, sceneId), label);
const sceneIllustration = image => ({
  image, imageWidth: 34, imageTall: true, imageFit: 'cover', imagePosition: 'center'
});
const portraitIllustration = image => ({ ...sceneIllustration(image), imageFit: 'contain' });

function describePerson(personId) {
  if (personId === 'partner-elidyr-llethwyn') return 'Elidyrs Ehepartnerin';
  return people.get(personId).name;
}

function shopConnections(shop) {
  return shop.connections.map(connection => {
    if (connection.house === 'sgrechiwr') {
      return { name: connection.name, detail: connection.detail, image: SGRECHIWR_DOCUMENT.icon, imageFormat: 'square' };
    }

    return {
      name: connection.person ? describePerson(connection.person) : connection.name,
      detail: connection.detail,
      image: handwerksfamilienPortrait(connection.person),
      imageFormat: 'portrait'
    };
  });
}

function shopDocuments(shop) {
  return shop === LLETHWYN_TOYS
    ? [LLETHWYN_DOCUMENT, INSTRUMENT_SHOP_DOCUMENT]
    : [LLETHWYN_DOCUMENT, SGRECHIWR_DOCUMENT, TOY_SHOP_DOCUMENT, THEATER_DOCUMENT];
}

function shopHierarchy(shop, image, sign) {
  const trees = shop.hierarchy.map(([id, label, rows]) => ({
    id, label, parentTreeId: id === 'leitung' ? '' : 'leitung',
    levels: rows.map(([heading, roles]) => level(heading, roles.map(([slot, title, text, personId]) =>
      office(`${shop.id}-${slot}`, title, personId ? describePerson(personId) : 'Offen', text,
        handwerksfamilienPortrait(personId)))))
  }));
  return {
    ...buildTradingPostHierarchy({
      title: shop.title,
      subtitle: shop.craft,
      emblem: sign,
      sideImage: image(`scenes/${shop.intakeScene}`),
      motto: 'Familienwerkstatt in Gwynthor',
      description: paragraphs(shop.overview.slice(1)),
      trees,
      details: [
        { label: 'Inhaber', value: describePerson(shop.owner) },
        { label: 'Handwerk', value: shop.craft },
        { label: 'Ort', value: 'Gwynthor-Stadt' }
      ],
      chartTitle: 'Betriebsordnung',
      chartIntro: 'Die Reiter führen die jeweils zuständigen Arbeitsplätze. Silhouetten mit „Offen“ kennzeichnen die noch unbesetzten Stellen.'
    }),
    levels: trees[0].levels,
    nodeDisplayMode: 'avatars'
  };
}

function shopServices(shop, image, page) {
  const services = shop.services;
  return page('dienste', 'Dienste', {
    guildServicesPage: true,
    ...sceneIllustration(image(`scenes/${shop.intakeScene}`)),
    guildServices: {
      title: services.title,
      introduction: paragraphs([services.intro, sceneLink(shop, shop.intakeScene, services.intakeLabel)]),
      process: paragraphs([services.process]),
      conditions: paragraphs([services.conditions]),
      services: services.cards.map(([key, title, description, clients, scope, terms, fallback]) => ({
        title, icon: image(`services/${key}`, fallback), description: paragraphs([description]), clients, scope, terms
      }))
    }
  });
}

function shopGoods(shop, catalog, image, sign, page) {
  const defaultItem = {
    status: 'available', imageFormat: 'square', imageFit: 'contain', imagePosition: 'center', imageHeight: 270,
    descriptionTitle: 'Ausführung', featuresTitle: 'Verkaufseinheit', usageTitle: 'Verwendung', originTitle: 'Werkstatt',
    priceTitle: 'Kaufpreis', priceFill: 35, priceOptions: [], conditionsTitle: 'Übergabe'
  };
  const items = catalog.items.map(([id, title, category, price, unit, description, standardKey]) => {
    const standardItem = standards.get(standardKey);
    const product = standardItem
      ? standardItemToTradeItem(standardItem, { idPrefix: shop.id })
      : {
          ...fixedTradePrice(`${price} Kupfertaler`),
          id: `${shop.id}:${id}`, canonicalKey: `${shop.id}:${id}`,
          definitionKind: catalog.unique ? 'unique' : 'shared', definitionCategory: 'sonstiges',
          unit, attributes: [], tags: []
        };
    return {
      ...defaultItem, ...product, title, category,
      badge: catalog.unique ? 'Schaustück · einmalig' : standardItem ? 'Standardsortiment' : 'Ladenware',
      image: image(`items/${id}`, product.image || ''),
      description: paragraphs([description]),
      origin: `${shop.title} · Gwynthor-Stadt`,
      usageTags: [catalog.categories.find(([key]) => key === category)[1]],
      features: [{ text: product.unit }],
      priceNote: 'Der Preis gilt für die angegebene Verkaufseinheit.',
      conditions: catalog.unique ? 'Ein Exemplar. Kauf und Übergabe nach der Sichtung.'
        : 'Aus dem laufenden Sortiment. Besondere Ausführungen werden am Tresen vereinbart.'
    };
  });
  return page(catalog.key, catalog.title, {
    tradeCatalogPage: true,
    tradeCatalog: {
      headerIcon: sign,
      title: 'Güterregister',
      subtitle: `${catalog.title} · ${shop.title}`,
      categories: catalog.categories.map(([id, label]) => ({ id, label })),
      allLabel: 'Alle Waren',
      filterLabel: catalog.title,
      searchPlaceholder: 'Im Sortiment suchen …',
      noteTitle: catalog.noteTitle,
      noteText: catalog.noteText,
      items
    }
  });
}

function buildLlethwynShop(shop, asset) {
  const image = (path, fallback = '') => asset(`${shop.assetRoot}/${path}`, fallback);
  const exterior = image('scenes/aussenansicht');
  const sign = image('branding/schild', SHOP_EMBLEM);
  const owner = people.get(shop.owner);
  const ownerName = owner.name;
  const connections = shopConnections(shop);
  const documents = shopDocuments(shop);
  const stats = [['Ort', 'Gwynthor-Stadt'], ['Inhaber', ownerName], ['Gewerbe', shop.craft], ['Haus', 'Llethwyn']];
  const page = (key, pageTitle, fields) => ({
    schemaVersion: 1, commentThreadKey: sceneThreadKey(shop, key), pageTitle, ...fields
  });
  const rooms = shop.scenes.map(([id, title, intro, hint, cast]) => page(id, title, {
    ...sceneIllustration(image(`scenes/${id}`)),
    sessionPage: true,
    sessionCast: cast.map(personId => people.get(personId).worldPersonId),
    sessionLocation: `${shop.title} · ${title}`,
    sessionIntro: paragraphs([intro]),
    sessionHint: hint,
    sessionEmptyTitle: title,
    sessionEmptyText: 'Hier kann eine neue Szene beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  }));
  return {
    id: shop.id, title: shop.title, type: shop.type, subtitle: shop.subtitle, category: 'Gwynthor-Stadt · Geschäfte',
    image: exterior, previewImage: exterior, symbol: sign, stamp: 'GWYNTHOR · HAUS LLETHWYN',
    schemaVersion: 1, multipage: true, appendCommentsPage: false, enablePageComments: true,
    sessionCast: [...new Set(rooms.flatMap(room => room.sessionCast))],
    pages: [
      page('ueberblick', shop.title, {
        ...sceneIllustration(exterior),
        stats,
        description: paragraphs([...shop.overview, sceneLink(shop, shop.intakeScene, 'Zum Verkaufsraum')])
      }),
      page('ladenbio', 'Haus und Werkstatt', {
        guildPage: true,
        ...portraitIllustration(image('portraits/ladenbio')),
        stats,
        guild: {
          crestImage: sign, portraitFormat: 'portrait', sideWidth: 100,
          biographyTitle: shop.guild.title, biographyText: paragraphs(shop.guild.description),
          historyTitle: shop.guild.historyTitle, historyText: paragraphs(shop.guild.history),
          abilitiesTitle: 'Die Handschrift des Hauses',
          abilities: shop.guild.traits.map(([key, title, detail, fallback]) => ({ title, detail, icon: image(`traits/${key}`, fallback) })),
          worksTitle: 'Was hier angeboten wird', works: shop.guild.works,
          connectionsTitle: 'Verbindungen', connections,
          documentsTitle: 'Akten und Orte', documents
        }
      }),
      page(shop.ownerPortrait, ownerName, {
        biographyPage: true,
        ...portraitIllustration(handwerksfamilienPortrait(shop.owner)),
        stats: [['Geboren', owner.birth], ['Tätigkeit', `Inhaber · ${shop.type}`], ['Werkstatt', shop.title]],
        biography: {
          crestImage: SHOP_EMBLEM, portraitFormat: 'portrait',
          biographyTitle: ownerName, biographyText: paragraphs(shop.biography.description),
          historyTitle: shop.biography.historyTitle, historyText: paragraphs(shop.biography.history),
          abilitiesTitle: 'Seine Art',
          abilities: shop.biography.traits.map(([key, title, detail]) => ({ title, detail, icon: traitIcon(key) })),
          worksTitle: 'Seine Aufgaben', works: shop.biography.works,
          connectionsTitle: 'Familie und Werkstatt', connections,
          documentsTitle: 'Akten und Orte', documents
        }
      }),
      page('betriebsordnung', 'Betriebsordnung', { hierarchyPage: true, hierarchy: shopHierarchy(shop, image, sign) }),
      ...shop.catalogs.map(catalog => shopGoods(shop, catalog, image, sign, page)),
      shopServices(shop, image, page),
      ...rooms
    ]
  };
}

export function buildLlethwynToyShop(asset) {
  return buildLlethwynShop(LLETHWYN_TOYS, asset);
}

export function buildLlethwynInstrumentShop(asset) {
  return buildLlethwynShop(LLETHWYN_INSTRUMENTS, asset);
}
