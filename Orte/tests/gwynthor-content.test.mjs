import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import vm from "node:vm";

const root = resolve(import.meta.dirname, "../..");
const dataPath = resolve(
  root,
  "Orte/Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Gwynthors_Bannkreis/Gwynthor/ort.data.js"
);

async function loadGwynthorData() {
  const source = await readFile(dataPath, "utf8");
  const context = { window: {} };
  vm.runInNewContext(source, context, { filename: dataPath });
  return context.window.ORT_DATA;
}

test("Gwynthor besitzt vollständige, strukturierte Ortsinhalte", async () => {
  const data = await loadGwynthorData();
  const requiredSections = [
    "introduction",
    "background",
    "location",
    "administration",
    "conflicts",
    "history",
    "population",
    "newspaper",
    "region",
    "culture",
    "districts",
    "builtEnvironment",
    "military",
    "economy",
    "trivia"
  ];

  assert.equal(data.meta.id, "gwynthor");
  requiredSections.forEach((key) => {
    assert.ok(Array.isArray(data.sections[key]), `Abschnitt ${key} fehlt`);
    assert.ok(data.sections[key].length > 0, `Abschnitt ${key} ist leer`);
  });

  const content = JSON.stringify(data.sections);
  assert.match(content, /Áinmardh/);
  assert.match(content, /Schwarzen Zitteraale/);
  assert.match(content, /Cochllamwyr/);
  assert.match(content, /Bis zu 600/);
  assert.match(content, /Celtigerns Echo/);
  assert.match(content, /Kronenspiegel/);
  assert.match(content, /Mathragon/);
  assert.match(content, /Flüsterfächer/);
  assert.match(content, /Samt & Sünde/);
  const commonerHouses = data.houses.find(group => group.title === "Bürgerliche Häuser")?.items || [];
  for (const [familyId, name, emblem = `${name}.png`] of [
    ["haus-falchdyn", "Falchdyn"],
    ["haus-coeddu", "Coeddu"],
    ["craigddu", "Craigddu"],
    ["haus-brynfael", "Brynfael", "Brynfael/brynfael-emblem.png"]
  ]) {
    const matches = commonerHouses.filter(house => house.familyId === familyId);
    assert.equal(matches.length, 1, `Haus ${name} muss genau einmal bei den Gwynthorer Bürgerhäusern stehen`);
    const house = matches[0];
    assert.equal(house.name, `Haus ${name}`);
    assert.equal(house.rank, "Bürgerliches Haus");
    assert.equal(house.seat, "Gwynthor");
    assert.equal(house.liege, "Haus Draig");
    assert.ok(decodeURI(house.emblem).endsWith(`Bürgerliche/Gwynthor/${emblem}`));
    await access(resolve(root, decodeURI(house.emblem).slice(1)));
  }
  assert.doesNotMatch(content, /im alten (?:Code|Quellcode)/i);
});

test("Gwynthors Infobox und erste Etablissements beruhen auf belegten Angaben", async () => {
  const data = await loadGwynthorData();

  assert.equal(data.structure.einwohnerzahl, "175.000");
  for (const section of [data.sections.introduction, data.sections.trivia]) {
    assert.match(JSON.stringify(section), /175\.000 Einwohnern/);
  }
  assert.equal(data.structure.ortswache, "Cochllamwyr – bis zu 600 Rotmäntel; Ortswachen im Bannkreis");
  assert.equal(data.features.personalitiesCollapsed, true);
  const original = ["Celtigerns Letzte Rast", "Die Lachende Nixe", "Die Krumme Kanne"].map(name => data.merchants.find(merchant => merchant.name === name));
  assert.ok(original.every(Boolean), 'The three original establishments remain alongside later additions');
  assert.deepEqual(original.map(merchant => merchant.owner), ["Brenn Vann", "Albrecht Sonnenfels", "Aedan, Hrolf & Merrik"]);
  for (const merchant of original) {
    assert.match(merchant.image, /^\/(?:Orte|AleriaAlmanach)\/.+\.png$/);
    await access(resolve(root, merchant.image.slice(1)));
    assert.notEqual(merchant.trade, "Szene");
    assert.notEqual(merchant.trade, "Story");
    assert.notEqual(merchant.description, "…");
  }
  for (const merchant of data.merchants) {
    assert.ok(merchant.name && merchant.owner);
    if (merchant.image) await access(resolve(root, decodeURI(merchant.image).slice(1)));
  }
});

test("Großstadtseite und Vorlage laden das gekapselte Inhaltsmodul", async () => {
  const [page, template, moduleSource, panelStyles] = await Promise.all([
    readFile(resolve(root, "Orte/grossstadt.html"), "utf8"),
    readFile(resolve(root, "Orte/_template/GrosseStadtTemplate.html"), "utf8"),
    readFile(resolve(root, "Orte/assets/js/orte-place-content.js"), "utf8"),
    readFile(resolve(root, "Orte/modules/layout/place-paired-panels.css"), "utf8")
  ]);

  for (const html of [page, template]) {
    assert.match(html, /orte-place-content\.js/);
    assert.match(html, /place-paired-panels\.css/);
    for (const section of ["introduction", "districts", "military", "newspaper"]) {
      const start = html.match(new RegExp(`<div [^>]*data-orte-content="${section}"[^>]*>`))?.[0] || "";
      assert.match(start, /orte-paired-scroll/, section);
      assert.match(start, /tabindex="0"/, section);
      assert.match(start, /role="region"/, section);
      assert.match(start, /aria-label="[^"]+"/, section);
    }
    assert.match(html, /data-orte-feature="personalities"/);
    assert.match(html, /data-orte-personalities-content/);
  }

  assert.match(moduleSource, /aleria:orte:data-ready/);
  assert.match(moduleSource, /toggle-place-personalities/);
  assert.match(panelStyles, /contain:\s*size/);
  assert.match(panelStyles, /overflow:\s*auto/);
});
