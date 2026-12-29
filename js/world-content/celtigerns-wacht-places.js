(function () {
  "use strict";

  const countyRoot = "/Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht";
  const blankDataPath = "data/celtigerns-wacht-place.data.js";
  const bannkreisIconRoot = "/AleriaAlmanach/assets/cenyr-play-regions/territory-icons";
  const placeCountyFolder = "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht";
  const heraldryBannkreisDataPath = "data/celtigerns-heraldry-bannkreis.data.js";
  const bannkreisPlaceFolders = {
    county: "Baronie_Llamreis_Ankunft",
    arthus: "Baronie_Arthus_Streben",
    rhonwen: "Herrschaft_Rhonwens_Traenen"
  };
  const llamreisMappedDataPath = "data/llamreis-mapped-place.data.js?v=llamreis-maps-20260902a";
  const abergwintDataPath = "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Gwendolyns_Ufer/Abergwints_Bannkreis/Abergwint/ort.data.js?v=abergwint-board-placeholder-20260904a";
  const castellbrynDataPath = "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Herrschaft_Rhonwens_Traenen/Castellbryns_Bannkreis/Castellbryn/ort.data.js?v=castellbryn-content-20260904a";
  const rhosmereDataPath = "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Arthus_Streben/Rhosmeres_Bannkreis/Rhosmere/ort.data.js?v=rhosmere-content-20260904a";

  const domainHeraldryByName = Object.freeze({
    "celtigerns-wacht": heraldryPath("regions", "celtigerns-wacht"),
    "arthus-streben": heraldryPath("regions", "artus-streben"),
    "gwendolyns-ufer": heraldryPath("regions", "gwendolyns-ufer"),
    "herrschaft-der-gafyr": heraldryPath("houses", "Llamreis Ankunft", "haus-gafyr"),
    "herrschaft-der-saethwyr": heraldryPath("houses", "Llamreis Ankunft", "haus-saethwyr"),
    "herrschaft-der-wyrm": heraldryPath("houses", "Llamreis Ankunft", "haus-wyrm"),
    "rhonwens-tranen": heraldryPath("regions", "rhonwens-traenen"),
    camruisge: heraldryPath("regions", "camruisge")
  });

  const placeHeraldryById = Object.freeze({
    gwynthor: heraldryPath("regions", "gwynthor"),
    rhosmere: heraldryPath("regions", "rhosmere"),
    abergwint: heraldryPath("regions", "abergwint"),
    aberllan: settlementHeraldryPath("Camruisge", "Aberllan"),
    castellbryn: heraldryPath("regions", "castellbryn"),

    "tan-maelfa": settlementHeraldryPath("Llamreis Ankunft", "Tan Maelfa"),
    lynthor: settlementHeraldryPath("Llamreis Ankunft", "Lynthor"),
    "cor-ffynnonfaen": settlementHeraldryPath("Llamreis Ankunft", "Côr Ffynnonfaen"),
    mwynfaen: settlementHeraldryPath("Llamreis Ankunft", "Mwynfaen"),
    carregdrag: settlementHeraldryPath("Llamreis Ankunft", "Carregdrag"),
    "twr-gwyntstorm": settlementHeraldryPath("Llamreis Ankunft", "Tŵr Gwyntstorm"),
    "twr-rhewgorn": settlementHeraldryPath("Llamreis Ankunft", "Tŵr Rhewgorn"),

    "twr-morlan": settlementHeraldryPath("Gwendolyns Ufer", "Twr Morlan"),
    "castell-rhewglyn": settlementHeraldryPath("Gwendolyns Ufer", "Castell Rhewglyn"),
    lysbryn: settlementHeraldryPath("Gwendolyns Ufer", "Lysbryn"),
    garwfaen: settlementHeraldryPath("Gwendolyns Ufer", "Garwfaen"),
    morcarryn: settlementHeraldryPath("Gwendolyns Ufer", "Morcarryn"),
    traethfael: settlementHeraldryPath("Gwendolyns Ufer", "Treathfael"),
    glasdraeth: settlementHeraldryPath("Gwendolyns Ufer", "Glasdraith"),
    traethgorn: settlementHeraldryPath("Gwendolyns Ufer", "Treathgorn"),
    "cor-mynyddfaen": settlementHeraldryPath("Gwendolyns Ufer", "Côr Mynyddfaen"),
    mwyncarw: settlementHeraldryPath("Gwendolyns Ufer", "Mwyncarw"),
    carregmawr: settlementHeraldryPath("Gwendolyns Ufer", "Carregmawr"),
    craithfael: settlementHeraldryPath("Gwendolyns Ufer", "Craithfael"),
    morddyn: settlementHeraldryPath("Gwendolyns Ufer", "Morddyn"),

    morddwr: settlementHeraldryPath("Llamreis Ankunft", "Morddwr"),
    gwaulwyn: settlementHeraldryPath("Llamreis Ankunft", "Gwaulwyn"),
    bronfelen: settlementHeraldryPath("Llamreis Ankunft", "Bronfelen"),
    mwyncairn: settlementHeraldryPath("Llamreis Ankunft", "Mwyncairn"),
    carregfael: settlementHeraldryPath("Llamreis Ankunft", "Carregfael"),

    "twr-gwaunhir": settlementHeraldryPath("Llamreis Ankunft", "Tŵr Gwaunhir"),
    morfaen: settlementHeraldryPath("Llamreis Ankunft", "Morfaen"),
    glastraeth: settlementHeraldryPath("Llamreis Ankunft", "Glastraeth"),
    llysfael: settlementHeraldryPath("Llamreis Ankunft", "Llysfael"),
    craithllyn: settlementHeraldryPath("Llamreis Ankunft", "Craithllyn"),

    "twr-brynmawr": settlementHeraldryPath("Llamreis Ankunft", "Brynmawr"),
    mwyncreig: settlementHeraldryPath("Llamreis Ankunft", "Mwyncreig"),
    craithglyn: settlementHeraldryPath("Llamreis Ankunft", "Craithglyn"),
    lysfaen: settlementHeraldryPath("Llamreis Ankunft", "Llysfaen"),
    bronhir: settlementHeraldryPath("Llamreis Ankunft", "Bronhir")
  });

  const baseHierarchy = Object.freeze([
    Object.freeze({ type: "Königreich", name: "Cenyr", slug: "cenyr" }),
    Object.freeze({ type: "Grafschaft", name: "Celtigerns Wacht", slug: "celtigerns-wacht" })
  ]);
  const llamreisBarony = Object.freeze({
    type: "Baronie",
    name: "Llamreis Ankunft",
    slug: "llamreis-ankunft",
    administrationHref: countyPage(),
    heraldry: heraldryPath("regions", "llamreis-ankunft")
  });

  const domains = Object.freeze({
    county: Object.freeze({
      name: "Celtigerns Wacht",
      type: "Grafschaft",
      pageHref: countyPage(),
      liege: "Gwyl Celtigern",
      heraldry: domainHeraldryByName["celtigerns-wacht"],
      hierarchy: baseHierarchy
    }),
    arthus: domain("Arthus Streben", "Baronie", domainPage("Baronie Arthus Streben"), "Haus Gwefrydd"),
    gwendolyn: domain("Gwendolyns Ufer", "Baronie", domainPage("Baronie Gwendolyns Ufer"), "Haus Gwyvern"),
    gafyr: domain("Herrschaft der Gafyr", "Herrschaft", domainPage("Herrschaft der Gafyr"), "Haus Gafyr", [llamreisBarony]),
    saethwyr: domain("Herrschaft der Saethwyr", "Herrschaft", domainPage("Herrschaft der Saethwyr"), "Haus Saethwyr", [llamreisBarony]),
    wyrm: domain("Herrschaft der Wyrm", "Herrschaft", domainPage("Herrschaft der Wyrm"), "Haus Wyrm", [llamreisBarony]),
    rhonwen: domain("Rhonwens Tränen", "Herrschaft", domainPage("Herrschaft Rhonwens Tränen"), "Haus Arwydd"),
    camruisge: domain("Camruisge", "Region", domainPage("Insel Camruisge"), "Gwyl Celtigern")
  });

  const definitions = Object.freeze([
    define("gwynthor", "Gwynthor", "Großstadt", "county", {
      featured: true,
      dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Gwynthors_Bannkreis/Gwynthor/ort.data.js?v=20261215-branwydd",
      hierarchy: [
        ...baseHierarchy,
        llamreisBarony,
        { type: "Bannkreis", name: "Gwynthors Bannkreis", slug: "gwynthors-bannkreis" },
        { type: "Großstadt", name: "Gwynthor", slug: "gwynthor" }
      ]
    }),
    define("rhosmere", "Rhosmere", "Großstadt", "arthus", {
      featured: true,
      dataPath: rhosmereDataPath,
      hierarchy: [
        ...baseHierarchy,
        { type: "Baronie", name: "Arthus Streben", slug: "arthus-streben" },
        { type: "Bannkreis", name: "Rhosmere – Bannkreis", slug: "rhosmere-bannkreis" },
        { type: "Großstadt", name: "Rhosmere", slug: "rhosmere" }
      ]
    }),
    define("abergwint", "Abergwint", "Großstadt", "gwendolyn", {
      featured: true,
      dataPath: abergwintDataPath,
      hierarchy: [
        ...baseHierarchy,
        { type: "Baronie", name: "Gwendolyns Ufer", slug: "gwendolyns-ufer" },
        { type: "Bannkreis", name: "Abergwint – Bannkreis", slug: "abergwint-bannkreis" },
        { type: "Großstadt", name: "Abergwint", slug: "abergwint" }
      ]
    }),
    define("aberllan", "Aberllan", "Großstadt", "camruisge", { featured: true }),
    define("castellbryn", "Castellbryn", "Großstadt", "rhonwen", {
      featured: true,
      dataPath: castellbrynDataPath,
      hierarchy: [
        ...baseHierarchy,
        { type: "Herrschaft", name: "Rhonwens Tränen", slug: "rhonwens-traenen" },
        { type: "Bannkreis", name: "Castellbryn – Bannkreis", slug: "castellbryn-bannkreis" },
        { type: "Großstadt", name: "Castellbryn", slug: "castellbryn" }
      ]
    }),

    defineBannkreisPlace("nyth-conraich", "Nyth-Conraich", "Stadtruine", "county", { dataPath: heraldryBannkreisDataPath }),
    defineBannkreisPlace("lycath", "Lycath", "Festungsruine", "county", { dataPath: heraldryBannkreisDataPath }),
    defineBannkreisPlace("conbryn", "Conbryn", "Turmruine", "county", { dataPath: heraldryBannkreisDataPath }),
    defineInLlamreis("conmar", "Conmar", "Ruine"),
    defineBannkreisPlace("brawneth", "Brawneth", "Siedlungsruine", "county", { dataPath: heraldryBannkreisDataPath }),
    defineInLlamreis("zum-roten-drachen", "Zum roten Drachen", "Taverne"),
    defineInLlamreis("tan-maelfa", "Tan Maelfa", "Abendschilde"),
    defineInLlamreis("twr-dragwyn", "Tŵr Dragwyn", "Arkanum von Avallorn"),
    define("lynthor", "Lynthor", "Bewahrer von Avallorn", "county", mappedPlaceOptions("lynthor", "Lynthor", "Bewahrer von Avallorn")),
    defineInLlamreis("fluesterspalt", "Flüsterspalt", "Höhle"),
    defineInLlamreis("wetterspalte", "Wetterspalte", "Höhle"),
    defineInLlamreis("perlentaucherin", "Perlentaucherin", "Schiffswrack"),
    defineInLlamreis("cor-ffynnonfaen", "Côr Ffynnonfaen", "Befestigte Siedlung"),
    defineBannkreisPlace("cor-cwmfaen", "Côr Cwmfaen", "Klostersiedlung", "county", { folder: "Cor_Cwmfaen" }),
    defineBannkreisPlace("twr-craigffordd", "Tŵr Craigffordd", "Turmsiedlung", "county", { folder: "Twr_Craigffordd" }),
    defineInLlamreis("mwynfaen", "Mwynfaen", "Bergbausiedlung"),
    defineInLlamreis("carregdrag", "Carregdrag", "Bergbausiedlung"),
    defineBannkreisPlace("twr-gwyntstorm", "Tŵr Gwyntstorm", "Turmsiedlung", "county", {
      folder: "Twr_Gwyntstorm",
      aliases: ["Tŵr Gwynstorm", "Tŵr Gwynthstorm", "Gwynthstorm"]
    }),
    define("twr-rhewgorn", "Tŵr Rhewgorn", "Turm", "county", mappedPlaceOptions("twr-rhewgorn", "Tŵr Rhewgorn", "Turm")),
    defineBannkreisPlace("twr-traethlan", "Tŵr Traethlan", "Turmsitz", "county", {
      dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Twr_Traethlan/ort.data.js?v=20261210-traethlan-heraldik"
    }),

    defineBannkreisPlace("twr-coedlorn", "Tŵr Coedlorn", "Turmsiedlung", "arthus", { folder: "Twr_Coedlorn" }),
    define("llyswynfa", "Llyswynfa", "Siedlung", "arthus"),
    define("gwaulhir", "Gwaulhir", "Siedlung", "arthus"),
    define("ffyncairglyn", "Ffyncairglyn", "Waldsiedlung", "arthus"),
    define("braichwaun", "Braichwaun", "Waldsiedlung", "arthus"),
    define("ffynnonbrynn", "Ffynnonbrynn", "Waldsiedlung", "arthus"),
    define("caorthdar", "Caorthdar", "Waldsiedlung", "arthus"),
    define("cor-bronwen", "Côr Bronwen", "Befestigte Siedlung", "arthus"),
    define("cor-glasfaen", "Côr Glasfaen", "Befestigte Siedlung", "arthus"),
    define("nantaur", "Nantaur", "Bergbausiedlung", "arthus"),
    define("rhuddor", "Rhuddor", "Bergbausiedlung", "arthus"),
    defineBannkreisPlace("castell-rhoswen", "Caer Rhoswen", "Burg", "arthus", {
      folder: "Caer_Rhoswen",
      aliases: ["Castell Rhoswen"]
    }),
    define("bernsteingrotte", "Bernsteingrotte", "Höhle", "arthus"),
    define("blutfels", "Blutfels", "Höhle", "arthus"),
    define("nebelgrotte", "Nebelgrotte", "Höhle", "arthus"),
    define("broncelyn", "Broncelyn", "Rhosmeres Rösser", "arthus"),
    define("maesglann", "Maesglann", "Rhosmeres Rösser", "arthus"),
    define("turnierplatz", "Turnierplatz", "Turnierfeld", "arthus"),
    define("turnierfeld", "Turnierfeld", "Turnierplatz", "arthus"),

    define("twr-morlan", "Tŵr Morlan", "Turm", "gwendolyn"),
    define("castell-rhewglyn", "Castell Rhewglyn", "Festung", "gwendolyn"),
    define("lysbryn", "Lysbryn", "Bauernsiedlung", "gwendolyn"),
    define("garwfaen", "Garwfaen", "Bauernsiedlung", "gwendolyn"),
    define("morcarryn", "Morcarryn", "Hafensiedlung", "gwendolyn"),
    define("traethfael", "Traethfael", "Hafensiedlung", "gwendolyn"),
    define("glasdraeth", "Glasdraeth", "Hafensiedlung", "gwendolyn"),
    define("traethgorn", "Traethgorn", "Hafensiedlung", "gwendolyn"),
    define("cor-mynyddfaen", "Côr Mynyddfaen", "Klostersiedlung", "gwendolyn"),
    define("mwyncarw", "Mwyncarw", "Bergbausiedlung", "gwendolyn"),
    define("carregmawr", "Carregmawr", "Bergbausiedlung", "gwendolyn"),
    define("craithfael", "Craithfael", "Bergbausiedlung", "gwendolyn"),
    define("feuerstollen", "Feuerstollen", "Höhle", "gwendolyn"),
    define("kompassrose", "Kompassrose", "Schiffswrack", "gwendolyn"),
    define("schwarzer-rumpf", "Schwarzer Rumpf", "Schiffswrack", "gwendolyn"),
    define("sirenentraene", "Sirenenträne", "Schiffswrack", "gwendolyn"),
    define("der-rostige-haken", "Der rostige Haken", "Taverne", "gwendolyn"),
    defineBannkreisPlace("morddyn", "Morddyn", "Hafen", "gwendolyn", { dataPath: heraldryBannkreisDataPath }),

    define("morddwr", "Morddwr", "Hafensiedlung", "gafyr"),
    define("gwaulwyn", "Gwaulwyn", "Bauernsiedlung", "gafyr"),
    define("bronfelen", "Bronfelen", "Bauernsiedlung", "gafyr"),
    define("mwyncairn", "Mwyncairn", "Bergbausiedlung", "gafyr"),
    define("carregfael", "Carregfael", "Bergbausiedlung", "gafyr"),

    define("twr-gwaunhir", "Caer Gwaunhir", "Burgsiedlung", "saethwyr"),
    define("morfaen", "Morfaen", "Hafensiedlung", "saethwyr"),
    define("glastraeth", "Glastraeth", "Hafensiedlung", "saethwyr"),
    define("llysfael", "Llysfael", "Bauernsiedlung", "saethwyr"),
    define("craithllyn", "Craithllyn", "Bergbausiedlung", "saethwyr"),

    defineBannkreisPlace("twr-brynmawr", "Tŵr Brynmawr", "Turmsiedlung", "wyrm", {
      dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Herrschaft_Haus_Wyrm/Twr_Brynmawr/ort.data.js?v=20261210-bannkreis"
    }),
    define("mwyncreig", "Mwyncreig", "Bergbausiedlung", "wyrm", { ...mappedPlaceOptions("mwyncreig", "Mwyncreig", "Bergbausiedlung", true), aliases: ["mwyncraig"], dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Herrschaft_Haus_Wyrm/Mwyncreigs_Bannkreis/Mwyncreig/ort.data.js?v=wyrm-import-20260913a" }),
    define("craithglyn", "Craithglyn", "Bergbausiedlung", "wyrm", { dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Herrschaft_Haus_Wyrm/Craithglyn/ort.data.js?v=merchant-directory-20261019" }),
    define("lysfaen", "Llysfaen", "Bauernsiedlung", "wyrm", { ...mappedPlaceOptions("llysfaen", "Llysfaen", "Bauernsiedlung", true), dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Herrschaft_Haus_Wyrm/Lysfaens_Bannkreis/Lysfaen/ort.data.js?v=merchant-directory-20261019" }),
    define("bronhir", "Bronhir", "Bauernsiedlung", "wyrm", { ...mappedPlaceOptions("bronhir", "Bronhir", "Bauernsiedlung", true), dataPath: "Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Herrschaft_Haus_Wyrm/Bronhirs_Bannkreis/Bronhir/ort.data.js?v=wyrm-import-20260913a" }),

    define("tan-gwaelon", "Tân Gwaelon", "Hafensiedlung", "rhonwen"),
    define("morfael", "Morfael", "Siedlung", "rhonwen"),
    define("traethgwen", "Traethgwen", "Siedlung", "rhonwen"),
    define("glasfryn", "Glasfryn", "Siedlung", "rhonwen"),
    define("cor-llynfael", "Côr Llynfael", "Befestigte Siedlung", "rhonwen"),
    define("cor-erynddwyn", "Côr Erynddwyn", "Befestigte Siedlung", "rhonwen"),
    define("ffynnoncoed", "Ffynnoncoed", "Waldsiedlung", "rhonwen"),
    define("talheli", "Talheli", "Hafensiedlung", "rhonwen"),
    defineBannkreisPlace("twr-bryncarw", "Tŵr Bryncarw", "Turmsiedlung", "rhonwen", { folder: "Twr_Bryncarw" }),
    defineBannkreisPlace("twr-creigfryn", "Caer Creigfryn", "Burg", "rhonwen", {
      folder: "Caer_Creigfryn",
      artId: "caer-creigfryn"
    }),
    defineBannkreisPlace("twr-gwaunfaen", "Tŵr Gwaunfaen", "Turmsiedlung", "rhonwen", { folder: "Twr_Gwaunfaen" }),
    defineBannkreisPlace("twr-caerlan", "Tŵr Caerlan", "Turmsiedlung", "rhonwen", { folder: "Twr_Caerlan" }),
    defineBannkreisPlace("twr-tidemor", "Tŵr Tidemor", "Turmsiedlung", "rhonwen", { folder: "Twr_Tidemor" }),
    defineBannkreisPlace("twr-dreathmor", "Tŵr Draethmor", "Turmsiedlung", "rhonwen", {
      folder: "Twr_Draethmor",
      artId: "twr-draethmor",
      aliases: ["Tŵr Dreathmor"]
    }),
    define("schiffswrack", "Schiffswrack", "Wrack", "rhonwen"),
    define("achatorden", "Achatorden", "Orden", "rhonwen"),
    define("wellenschnitter", "Wellenschnitter", "Wahrzeichen", "rhonwen"),
    define("ath-fynach", "Ath Fynach", "Heiligtum", "rhonwen"),

    define("oilean", "Oilean", "Stadt", "camruisge")
  ]);

  const placesById = new Map(definitions.map((entry) => [entry.id, entry]));
  const placesByName = new Map(definitions.flatMap((entry) => [normalizeId(entry.name), ...entry.aliases].map(name => [name, entry])));

  const registryEntries = Object.freeze(definitions
    .filter((entry) => entry.id !== "lysfaen")
    .map((entry) => Object.freeze({
      id: entry.id,
      slug: entry.id,
      aliases: Object.freeze([...new Set([normalizeId(entry.name), ...entry.aliases])]),
      name: entry.name,
      status: "draft",
      type: normalizeId(entry.placeType),
      data: entry.dataPath || blankDataPath,
      hierarchy: entry.hierarchy,
      tags: Object.freeze([
        "orte",
        "celtigerns-wacht",
        normalizeId(entry.domain.name),
        normalizeId(entry.placeType),
        ...(entry.featured ? ["grossstadt"] : [])
      ])
    })));

  window.ALERIA_CELTIGERNS_PLACES = Object.freeze({
    definitions,
    registryEntries,
    find,
    hrefFor,
    createPlaceData,
    createBannkreisRecordData,
    createBannkreisPlaceData
  });

  function domain(name, type, pageHref, liege, extraHierarchy = []) {
    return Object.freeze({
      name,
      type,
      pageHref,
      liege,
      heraldry: domainHeraldryByName[normalizeId(name)] || "",
      hierarchy: Object.freeze([
        ...baseHierarchy,
        ...extraHierarchy.map(freezeHierarchyItem),
        Object.freeze({ type, name, slug: normalizeId(name) })
      ])
    });
  }

  function define(id, name, placeType, domainId, options = {}) {
    const parent = domains[domainId];
    const images = Object.freeze({
      "icon-png": options.crest || placeHeraldryById[id] || "",
      "wappen-banner-png": options.banner || parent.heraldry || ""
    });
    return Object.freeze({
      id,
      name,
      placeType,
      aliases: Object.freeze((options.aliases || []).map(normalizeId)),
      featured: options.featured === true,
      dataPath: options.dataPath || "",
      domain: parent,
      parentHref: parent.pageHref,
      images,
      hierarchy: Object.freeze((options.hierarchy || [
        ...parent.hierarchy,
        { type: placeType, name, slug: id }
      ]).map(freezeHierarchyItem))
    });
  }

  function defineBannkreisPlace(id, name, placeType, domainId, options = {}) {
    const artId = options.artId || id;
    const folder = options.folder;
    const territory = domainId === "county" ? [...baseHierarchy, llamreisBarony] : domains[domainId].hierarchy;
    const bannkreis = { type: "Bannkreis", name: `Bannkreis ${name}`, slug: `${normalizeId(name)}-bannkreis` };
    return define(id, name, placeType, domainId, {
      aliases: [...(options.aliases || []), `Bannkreis ${name}`, bannkreis.slug],
      dataPath: options.dataPath || `${placeCountyFolder}/${bannkreisPlaceFolders[domainId]}/${folder}s_Bannkreis/${folder}/ort.data.js`,
      crest: placeHeraldryById[id] || `${bannkreisIconRoot}/${artId}-wappen-v1.webp`,
      banner: `${bannkreisIconRoot}/${artId}-banner-v1.webp`,
      hierarchy: [...territory, bannkreis, { type: placeType, name, slug: id }]
    });
  }

  function defineInLlamreis(id, name, placeType, options = {}) {
    return define(id, name, placeType, "county", {
      ...options,
      hierarchy: [...baseHierarchy, llamreisBarony, { type: placeType, name, slug: id }]
    });
  }

  function find(nameOrId) {
    const normalized = normalizeId(nameOrId);
    return placesById.get(normalized) || placesByName.get(normalized) || null;
  }

  function hrefFor(nameOrId) {
    const entry = find(nameOrId);
    return entry ? `/Orte/grossstadt.html?id=${encodeURIComponent(entry.id)}` : "";
  }

  function createPlaceData(nameOrId, overrides = {}) {
    const entry = find(nameOrId);
    if (!entry) return null;
    const presentationOverrides = overrides.presentation || {};

    return Object.freeze({
      meta: Object.freeze({
        id: entry.id,
        title: entry.name,
        type: entry.placeType,
        status: "Draft",
        template: "grossstadt",
        ...(overrides.meta || {})
      }),
      name: entry.name,
      canonicalPath: entry.hierarchy.map((item) => item.name).join(" / "),
      hierarchy: entry.hierarchy,
      parentage: Object.freeze({
        kingdom: "Cenyr",
        county: "Celtigerns Wacht",
        domain: entry.domain.name,
        settlement: entry.name,
        liege: entry.domain.liege,
        ...(overrides.parentage || {})
      }),
      navigation: Object.freeze({
        parentHref: entry.parentHref,
        parentLabel: entry.domain.name,
        ...(overrides.navigation || {})
      }),
      features: Object.freeze({
        militaryView: true,
        ...(overrides.features || {})
      }),
      presentation: Object.freeze({
        motto: "...",
        heraldry: entry.images["icon-png"],
        banner: entry.images["wappen-banner-png"],
        map: "",
        ...presentationOverrides,
        images: Object.freeze({
          ...entry.images,
          ...(presentationOverrides.images || {})
        })
      }),
      sections: Object.freeze({ ...(overrides.sections || {}) })
    });
  }

  function countyPlaceMap(entry, pin) {
    const mapId = "cenyr-celtigerns-wacht";
    const mapHref = `/Karten/karte.html?map=${mapId}&pin=${encodeURIComponent(pin)}`;
    return {
      mapId,
      title: `Grafschaftskarte · ${entry.name}`,
      embedHref: mapHref,
      fullHref: mapHref
    };
  }

  function createBannkreisRecordData(id, pin, overrides = {}) {
    const entry = find(id);
    if (entry?.hierarchy.at(-2)?.type !== "Bannkreis") return null;

    const regionMap = countyPlaceMap(entry, pin);
    const base = createPlaceData(id, {
      ...overrides,
      features: { districts: false, noticeBoard: false, militaryView: false, ...overrides.features },
      presentation: { motto: "", map: regionMap.fullHref, ...overrides.presentation }
    });

    return Object.freeze({
      ...base,
      structure: {
        land: "Königreich Cenyr",
        provinz: "Celtigerns Wacht",
        region: entry.hierarchy.at(-2).name,
        name: entry.name,
        lehnsherr: base.parentage.liege,
        ...overrides.structure
      },
      regionMap
    });
  }

  function createBannkreisPlaceData(id, site) {
    const entry = find(id);
    if (entry?.hierarchy.at(-2)?.type !== "Bannkreis") return null;

    const regionMap = countyPlaceMap(entry, site.pin);
    const mapHref = regionMap.fullHref;
    const bannkreis = entry.hierarchy.at(-2).name;
    const watchParagraphs = [site.watch, site.equipment];
    const watchVersion = site.watchVersion ?? 2;
    const base = createPlaceData(id, {
      features: { districts: false, noticeBoard: false },
      presentation: {
        motto: "",
        map: mapHref,
        images: {
          "bild-einer-stadtwache-png": {
            src: `/Orte/assets/celtigerns-bannkreis-wachen/${site.artId || id}-wache-v${watchVersion}.webp`,
            alt: `Ganzkörperdarstellung eines Angehörigen der Ortswache von ${entry.name}`,
            fit: "contain"
          },
          "karten-bild-png": site.illustration ? {
            src: site.illustration,
            alt: `Ortsansicht von ${entry.name}`,
            href: mapHref,
            fit: "contain"
          } : {
            src: "/Kontinente/assets/images/celtigerns-wacht-map-preview.jpg",
            alt: `Grafschaftskarte mit Verweis auf ${entry.name}`,
            href: mapHref,
            fit: "contain"
          }
        }
      },
      sections: {
        introduction: [site.introduction],
        background: [site.background],
        location: [site.location],
        military: watchParagraphs,
        economy: [site.economyDetails],
        region: [`${entry.name} ist der Hauptort im ${bannkreis}.`]
      }
    });

    return Object.freeze({
      ...base,
      structure: {
        land: "Königreich Cenyr",
        provinz: "Celtigerns Wacht",
        region: bannkreis,
        name: entry.name,
        lehnsherr: entry.domain.liege,
        gewerbe: site.economy
      },
      regionMap,
      militaryView: {
        status: "ready",
        presentationMode: "qualitative",
        title: `Wache von ${entry.name}`,
        subtitle: `${site.watchTitle} im ${bannkreis}`,
        sections: [
          { title: "Wachdienst", paragraphs: [site.watch] },
          { title: "Ausrüstung und Ortszeichen", paragraphs: [site.equipment] }
        ]
      }
    });
  }

  function countyPage() {
    return encodeURI(`${countyRoot}/Grafschaft Celtigerns Wacht.html`);
  }

  function domainPage(name) {
    return encodeURI(`${countyRoot}/${name}/${name}.html`);
  }

  function mappedPlaceOptions(id, name, placeType, underWyrm = false) {
    return {
      dataPath: llamreisMappedDataPath,
      hierarchy: [
        ...baseHierarchy,
        llamreisBarony,
        ...(underWyrm ? [{ type: "Herrschaft", name: "Herrschaft der Wyrm", slug: "herrschaft-der-wyrm" }] : []),
        { type: "Bannkreis", name: `${name} – Bannkreis`, slug: `${id}-bannkreis` },
        { type: placeType, name, slug: id }
      ]
    };
  }

  function freezeHierarchyItem(item) {
    return Object.freeze({ ...item });
  }

  function heraldryPath(...segments) {
    return encodeURI(`/Stammbäume/assets/images/${segments.join("/")}.png`);
  }

  function settlementHeraldryPath(domainName, placeName) {
    return heraldryPath("regions", "Cenyr", "Celtigerns Wacht", domainName, placeName);
  }

  function normalizeId(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
})();
