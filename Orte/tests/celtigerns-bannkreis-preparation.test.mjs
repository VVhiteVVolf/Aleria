import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { normalizeMilitaryProfile } from "../modules/military/military-profile.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const worldSource = read("js/world-content/celtigerns-wacht-places.js");
const registrySource = read("Orte/orte.registry.js");
const countyMap = JSON.parse(read("Karten/Cenyr/celtigerns-wacht/data.json"));
const publicPins = new Set(countyMap.state.pins.filter(pin => !pin.secret && pin.visibility !== "private").map(pin => pin.id));
const paths = [
  ["castell-rhoswen", "Caer Rhoswen"],
  ["twr-coedlorn", "Tŵr Coedlorn"],
  ["twr-gwyntstorm", "Tŵr Gwyntstorm"],
  ["twr-brynmawr", "Tŵr Brynmawr"],
  ["twr-creigfryn", "Caer Creigfryn"],
  ["twr-bryncarw", "Tŵr Bryncarw"],
  ["twr-caerlan", "Tŵr Caerlan"],
  ["twr-dreathmor", "Tŵr Draethmor"],
  ["twr-gwaunfaen", "Tŵr Gwaunfaen"],
  ["twr-tidemor", "Tŵr Tidemor"],
  ["cor-cwmfaen", "Côr Cwmfaen", "Klostersiedlung", 1],
  ["twr-craigffordd", "Tŵr Craigffordd", "Turmsiedlung", 1]
];

function loadPlace(id) {
  const context = vm.createContext({ window: { ORTE_CONFIG: { registryEntry: { id } } } });
  vm.runInContext(worldSource, context);
  vm.runInContext(registrySource, context);
  const entry = context.window.ORTE_REGISTRY.find(candidate => candidate.id === id);
  assert.ok(entry, id);
  vm.runInContext(read(`Orte/${entry.data.split("?")[0]}`), context);
  return { entry, data: context.window.ORT_DATA, catalog: context.window.ALERIA_CELTIGERNS_PLACES };
}

for (const [id, name, placeType = name.startsWith("Caer ") ? "Burg" : "Turmsiedlung", watchVersion = 2] of paths) {
  test(`${name} connects its own bannkreis, crest, guard and map pin`, () => {
    const { entry, data, catalog } = loadPlace(id);
    assert.equal(entry.name, name);
    assert.equal(data.name, name);
    assert.equal(data.hierarchy.at(-2).name, `Bannkreis ${name}`);
    assert.equal(data.hierarchy.at(-1).type, placeType);
    assert.equal(catalog.find(`Bannkreis ${name}`).id, id);
    assert.equal(data.features.districts, false);
    const images = data.presentation.images;
    const imageSources = ["icon-png", "wappen-banner-png", "bild-einer-stadtwache-png"].map(key =>
      images[key].src || images[key]
    );
    assert.equal(new Set(imageSources).size, imageSources.length);
    assert.ok(imageSources[2].endsWith(`-wache-v${watchVersion}.webp`));
    assert.ok(data.sections.economy[0]?.length);
    for (const src of imageSources) {
      assert.equal(fs.existsSync(path.join(root, decodeURI(src).slice(1))), true, src);
    }

    const map = new URL(data.regionMap.fullHref, "https://aleria.example");
    assert.equal(map.searchParams.get("map"), "cenyr-celtigerns-wacht");
    assert.equal(publicPins.has(map.searchParams.get("pin")), true);

    const profile = normalizeMilitaryProfile(data.militaryView, {
      placeId: id,
      placeName: name,
      heroImage: images["bild-einer-stadtwache-png"]
    });
    assert.equal(profile.status, "ready");
    assert.equal(profile.presentationMode, "qualitative");
    assert.equal(profile.total, null);
    assert.equal(profile.heroImage.src, imageSources[2]);
    assert.ok(profile.sections.every(section => section.paragraphs.length));
  });
}

test("the renamed place and historical spelling variants still resolve to their established IDs", () => {
  const { catalog } = loadPlace("castell-rhoswen");
  assert.equal(catalog.find("Castell Rhoswen").name, "Caer Rhoswen");
  assert.equal(catalog.hrefFor("Caer Rhoswen"), "/Orte/grossstadt.html?id=castell-rhoswen");
  assert.equal(catalog.find("Tŵr Gwynstorm").id, "twr-gwyntstorm");
  assert.equal(catalog.find("Tŵr Dreathmor").name, "Tŵr Draethmor");
});

test("the five newly documented ruin and harbor districts have their own records and map targets", () => {
  const places = [
    ["morddyn", "Morddyn", "gwendolyns-ufer", "Hafen", "mmfmw85m7mh8"],
    ["lycath", "Lycath", "llamreis-ankunft", "Festungsruine", "mmgycnkhdtf6"],
    ["conbryn", "Conbryn", "llamreis-ankunft", "Turmruine", "mmgycqipt10j"],
    ["brawneth", "Brawneth", "llamreis-ankunft", "Siedlungsruine", "mmgycs3rmf9r"],
    ["nyth-conraich", "Nyth-Conraich", "llamreis-ankunft", "Stadtruine", "mmgydbr92x5d"]
  ];
  for (const [id, name, territory, type, pin] of places) {
    const { entry, data, catalog } = loadPlace(id);
    assert.equal(entry.name, name);
    assert.equal(data.hierarchy.at(-3).slug, territory);
    assert.equal(data.hierarchy.at(-2).name, `Bannkreis ${name}`);
    assert.equal(data.meta.type, type);
    assert.equal(catalog.find(`Bannkreis ${name}`).id, id);
    assert.ok(data.sections.introduction[0]);
    assert.equal(data.features.militaryView, false);
    const { heraldry, banner } = data.presentation;
    assert.notEqual(heraldry, banner);
    assert.match(banner, new RegExp(`/${id}-banner-v1\\.webp$`));
    for (const src of [heraldry, banner]) {
      assert.equal(fs.existsSync(path.join(root, decodeURI(src).slice(1))), true, src);
    }
    const route = new URL(data.regionMap.fullHref, "https://aleria.example");
    assert.equal(route.searchParams.get("map"), "cenyr-celtigerns-wacht");
    assert.equal(route.searchParams.get("pin"), pin);
    assert.equal(publicPins.has(pin), true);
  }
});
