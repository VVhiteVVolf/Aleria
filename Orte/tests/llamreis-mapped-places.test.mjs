import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const worldContentSource = fs.readFileSync(
  path.join(projectRoot, "js/world-content/celtigerns-wacht-places.js"),
  "utf8"
);
const registrySource = fs.readFileSync(
  path.join(projectRoot, "Orte/orte.registry.js"),
  "utf8"
);

const places = Object.freeze([
  {
    id: "lynthor",
    mapPrefix: "cenyr-celtigerns-wacht-llamrais-ankunft-lynthor",
    cityImage: "/Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/lynthor-bannkreis/lynthor/Kartenbilder/LynthorStadt.webp"
  },
  {
    id: "twr-rhewgorn",
    mapPrefix: "cenyr-celtigerns-wacht-llamrais-ankunft-twr-rhewgorn",
    cityImage: "/Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/twr-rhewgorn-bannkreis/twr-rhewgorn/Kartenbilder/TwrRhewgornStadt.webp"
  },
  {
    id: "mwyncreig",
    mapPrefix: "cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-mwyncreig",
    cityImage: "/Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/herrschaft-der-wyrm/mwyncreig-bannkreis/mwyncreig/Kartenbilder/MwyncreigStadt.webp"
  },
  {
    id: "lysfaen",
    mapPrefix: "cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-llysfaen",
    cityImage: "/Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/herrschaft-der-wyrm/llysfaen-bannkreis/llysfaen/Kartenbilder/LlysfaenStadt.webp"
  },
  {
    id: "bronhir",
    mapPrefix: "cenyr-celtigerns-wacht-llamrais-ankunft-wyrm-bronhir",
    cityImage: "/Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/herrschaft-der-wyrm/bronhir-bannkreis/bronhir/Kartenbilder/BronhirStadt.webp"
  }
]);

function loadPlace(id) {
  const context = {
    encodeURI,
    encodeURIComponent,
    window: {
      ORTE_CONFIG: { registryEntry: { id } }
    }
  };
  vm.createContext(context);
  vm.runInContext(worldContentSource, context);
  vm.runInContext(registrySource, context);
  const entry = context.window.ORTE_REGISTRY.find((item) => item.id === id);
  const dataPath = entry.data.split("?")[0];
  vm.runInContext(fs.readFileSync(path.join(projectRoot, "Orte", dataPath), "utf8"), context);
  return context.window.ORT_DATA;
}

for (const place of places) {
  test(`${place.id} verbindet Ortsseite, Stadtkarte und Bannkreis`, () => {
    const data = loadPlace(place.id);
    assert.ok(data);
    assert.equal(data.meta.id, place.id);
    assert.equal(data.features.districts, false);
    assert.equal(data.features.noticeBoard, ["mwyncreig", "lysfaen", "bronhir"].includes(place.id));
    assert.equal(data.presentation.images["karten-bild-png"].src, place.cityImage);
    assert.match(data.presentation.images["karten-bild-png"].href, new RegExp(`${place.mapPrefix}-stadtkarte$`));
    assert.equal(data.regionMap.mapId, `${place.mapPrefix}-bannkreis`);
    assert.match(data.regionMap.fullHref, new RegExp(`${place.mapPrefix}-bannkreis$`));

    const assetPath = path.join(projectRoot, ...place.cityImage.split("/").filter(Boolean));
    assert.equal(fs.existsSync(assetPath), true);
  });
}

test("Tŵr Traethlan behält Ortsakte, Turmgeschichte und Kartenpin und führt eigenes Wappen und Bannkreis", () => {
  const place = loadPlace("twr-traethlan");
  assert.equal(place.meta.id, "twr-traethlan");
  assert.equal(place.meta.status, "Draft");
  assert.equal(place.parentage.region, "Llamreis Ankunft");
  assert.equal(place.hierarchy.at(-3).slug, "llamreis-ankunft");
  assert.equal(place.hierarchy.at(-2).slug, "twr-traethlan-bannkreis");
  assert.equal(place.meta.type, "Turmsitz");
  const crest = place.presentation.images["icon-png"];
  const crestPath = decodeURI(crest.src).slice(1);
  assert.equal(crestPath, "AleriaAlmanach/assets/cenyr-play-regions/territory-icons/twr-traethlan-wappen-v1.webp");
  assert.match(place.presentation.banner, /twr-traethlan-banner-v1.webp$/);
  assert.match(place.sections.introduction.join(" "), /Cymrath O’Traethlan/);
  assert.equal(fs.existsSync(path.join(projectRoot, crestPath)), true);
  const route = new URL(crest.href, "https://aleria.example");
  assert.equal(route.searchParams.get("map"), "cenyr-celtigerns-wacht");
  const region = JSON.parse(fs.readFileSync(path.join(projectRoot, "Karten/Cenyr/celtigerns-wacht/data.json"), "utf8"));
  const marker = region.state.pins.find(pin => pin.id === route.searchParams.get("pin"));
  assert.equal(marker.title, place.name);
  assert.equal(marker.secret, false);
  assert.equal(crest.href, place.regionMap.fullHref);
  assert.match(place.sections.background.join(" "), /heutige bauliche Zustand ist offen/);
});

test("Llamreis ist für vorhandene Orte als Baronie belegt und die politischen Zuständigkeiten bleiben erhalten", () => {
  const contexts = [
    ["mwynfaen", "Celtigerns Wacht"], ["gwaulwyn", "Herrschaft der Gafyr"],
    ["llysfael", "Herrschaft der Saethwyr"], ["twr-brynmawr", "Herrschaft der Wyrm"]
  ];
  for (const [id, domain] of contexts) {
    const place = loadPlace(id);
    assert.ok(place.hierarchy.some(level => level.slug === "llamreis-ankunft"), id);
    assert.equal(place.parentage.domain, domain, id);
  }
});
