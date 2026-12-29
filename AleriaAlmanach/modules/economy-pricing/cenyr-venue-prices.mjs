// Cenyr, 28.12.2026. Nur der bekannte Ausgangspreis der jeweiligen Verkaufsgröße wird ersetzt.
// Die alte Gütertabelle der Letzten Rast hatte keine Artikelkennungen. Ihre Zeilen tragen Name, Portion und Preis.
const changes = new Map();
const menu = new Map();

function record(moduleId, items) {
  const catalog = new Map();
  for (const [id, price, min, max = min, legacy] of items) {
    const change = { before: [price, price], after: [min, max] };
    catalog.set(id, change);
    if (legacy) {
      const [name, portion, oldPrice] = legacy;
      menu.set(name, { portion, before: [oldPrice, oldPrice], after: change.after });
    }
  }
  changes.set(moduleId, catalog);
}

record('gwynthor-zum-vollen-korb', [
  ['pendrwn:balkenwaage', 48, 18, 24],
  ['pendrwn:fasshahn', 9, 2, 4],
  ['pendrwn:tuerkeil', 3, 0.4, 0.8],
]);

record('celtigerns-letzte-rast', [
  ['haus-lauchbruehe', 8, 2, 4, ['Lauchbrühe nach Art des Hauses','Pro Schüssel',0.7]],
  ['haus-ziegenkaese', 12, 3, 5, ['Gebackener Ziegenkäse mit Honig','Pro Teller',1.2]],
  ['haus-raeucherforelle', 14, 4, 6, ['Räucherforelle auf Haferfladen','Pro Teller',1.8]],
  ['haus-wildpastete', 16, 4, 7, ['Wildpastete mit Birne und Senf','Pro Teller',2.2]],
  ['haus-waldpilze', 13, 3, 5, ['Waldpilze in Alebutter','Pro Schale',1.4]],
  ['haus-cawl', 24, 5, 8, ['Cawl der Letzten Rast','Pro Schüssel',3.8]],
  ['haus-lammkeule', 38, 9, 14, ['Lammkeule mit Lauch und Minze','Pro Teller',6]],
  ['haus-rind-ale', 34, 8, 13, ['Rind in dunklem Ale','Pro Teller',5.5]],
  ['haus-hirschruecken', 48, 12, 18, ['Hirschrücken mit Wacholder','Pro Teller',7]],
  ['haus-kapaun', 42, 10, 16, ['Gefüllter Kapaun','Pro Teller',6.5]],
  ['haus-forelle', 32, 7, 11, ['Forelle in Kräuterbutter','Pro Teller',4.8]],
  ['haus-hecht', 35, 8, 13, ['Hecht in Biersauce','Pro Teller',5]],
  ['haus-aalpastete', 36, 7, 12, ['Aalpastete mit Lauch','Pro Pastete',4.5]],
  ['haus-kaninchenpastete', 29, 6, 10, ['Kaninchenpastete des Küchenmeisters','Pro Pastete',3.8]],
  ['haus-hammel', 30, 7, 12, ['Hammel mit Senfzwiebeln','Pro Teller',4]],
  ['haus-gans', 44, 10, 16, ['Gans mit Apfel und Salbei','Pro Teller',6.8]],
  ['haus-kaesebrot', 18, 4, 7, ['Überbackenes Käsebrot der Vanns','Pro Teller',2.6]],
  ['haus-drachenplatte', 96, 20, 32, ['Drachenplatte für Zwei','Für 2 Personen',12]],
  ['haus-tafel-vann', 78, 16, 24, ['Tafel des Hauses Vann','Pro Person',14]],
  ['haus-jaegermahl', 68, 14, 20, ['Jägermahl von Gwynthor','Pro große Platte',10]],
  ['haus-kraeuterlachs', 88, 20, 32, ['Ganzer Kräuterlachs','Für 2–3 Personen',14]],
  ['haus-fruechtebrot', 9, 2, 4, ['Gewürztes Früchtebrot','Pro Portion',1]],
  ['haus-haferkuechlein', 8, 2, 3, ['Haferküchlein mit Honig','Pro Teller',0.8]],
  ['haus-apfeltarte', 12, 3, 5, ['Warme Apfeltarte','Pro Stück',1.6]],
  ['haus-gewuerzbirne', 14, 4, 6, ['Birnen in Gewürzwein','Pro Schale',2]],
  ['haus-honigquark', 10, 2, 4, ['Honigquark mit geröstetem Hafer','Pro Schale',1.2]],
  ['haus-brotpudding', 11, 2, 4, ['Brotpudding der Letzten Rast','Pro Schale',1.5]],
]);

record('die-goldene-fassung', [
  ['goldene-fassung-gebrauchter-guertelbeutel', 5, 1.5, 2.4],
  ['goldene-fassung-gebrauchter-holzkamm', 3, 0.5, 0.8],
  ['goldene-fassung-holzspielwuerfel', 5, 1.5, 2.4],
]);

record('zum-silberhalm-halenrhyd', [
  ['halenrhyd-zubehoer-reitsattel', 480, 60],
  ['halenrhyd-zubehoer-packsattel', 420, 45],
  ['halenrhyd-zubehoer-zaumzeug', 145, 18],
  ['halenrhyd-zubehoer-halfter', 65, 8],
  ['halenrhyd-zubehoer-sattelgurt', 55, 7],
  ['halenrhyd-zubehoer-steigbuegel', 140, 15],
  ['halenrhyd-zubehoer-satteltaschen', 190, 24],
  ['halenrhyd-zubehoer-satteldecke', 95, 10],
  ['halenrhyd-zubehoer-putzzeug', 38, 4],
  ['halenrhyd-zubehoer-hufkratzer', 18, 1.5],
]);

record('rhosmeres-roesser-gwynthor', [
  ['rhosmere-zubehoer-reitsattel', 720, 90],
  ['rhosmere-zubehoer-packsattel', 630, 67.5],
  ['rhosmere-zubehoer-zaumzeug', 218, 27],
  ['rhosmere-zubehoer-halfter', 98, 12],
  ['rhosmere-zubehoer-sattelgurt', 83, 10.5],
  ['rhosmere-zubehoer-steigbuegel', 210, 22.5],
  ['rhosmere-zubehoer-satteltaschen', 285, 36],
  ['rhosmere-zubehoer-satteldecke', 143, 15],
  ['rhosmere-zubehoer-putzzeug', 57, 6],
  ['rhosmere-zubehoer-hufkratzer', 27, 2.25],
]);

record('zum-honigtoertchen', [
  ['landbrot', 2, 0.32],
  ['roggenlaib', 2, 0.3],
  ['haferbrot', 2, 0.25],
  ['kraeuterbroetchen', 1, 0.16],
  ['mohnzoepfchen', 1, 0.22],
  ['kaesestange', 2, 0.45],
  ['honigtoertchen', 4, 1.5],
  ['apfeltasche', 3, 0.9],
  ['birnentarte', 4, 1.4],
  ['beerenkuechlein', 4, 1.3],
  ['quarktasche', 3, 1],
  ['nussrolle', 4, 1.5],
]);

record('glynnaer-gruene-sehne', [
  ['glynnaer:jagdbogen', 320, 60, 95],
  ['glynnaer:kriegsbogen', 680, 120, 200],
  ['glynnaer:reiterbogen', 410, 90, 155],
  ['glynnaer:flachbogen', 340, 55, 95],
  ['glynnaer:feldbogen', 280, 45, 80],
  ['glynnaer:turnierbogen', 530, 120, 200],
  ['glynnaer:jagdarmbrust', 570, 170, 280],
  ['glynnaer:taschenzwille', 20, 3, 7],
  ['glynnaer:feldzwille', 34, 8, 15],
  ['glynnaer:gebrauchspfeile', 18, 3, 5],
  ['glynnaer:uebungspfeile', 14, 2, 3],
  ['glynnaer:jagdpfeile', 25, 6, 10],
  ['glynnaer:turnierpfeile', 31, 9, 14],
  ['glynnaer:pfeilschaefte', 8, 1, 2],
  ['glynnaer:armbrustbolzen', 25, 5, 9],
  ['glynnaer:schleudersteine', 5, 0.3, 0.6],
  ['glynnaer:hueftkoecher', 42, 8, 14],
  ['glynnaer:rueckenkoecher', 55, 12, 20],
  ['glynnaer:reisekoecher', 78, 18, 30],
]);

record('der-sternenfang-aurdden', [
  ['sternenfang-rohstoff-amethyst', 75, 22.5, 28.8],
  ['sternenfang-rohstoff-rubin', 450, 112.5, 144],
  ['sternenfang-rohstoff-saphir', 400, 100, 128],
  ['sternenfang-rohstoff-smaragd', 425, 106.25, 136],
  ['sternenfang-rohstoff-diamant', 900, 200, 256],
  ['sternenfang-rohstoff-opal', 250, 68.75, 88],
  ['sternenfang-rohstoff-topas', 100, 31.25, 40],
  ['sternenfang-rohstoff-granat', 85, 25, 32],
  ['sternenfang-rohstoff-aquamarin', 150, 43.75, 56],
  ['sternenfang-rohstoff-turmalin', 125, 37.5, 48],
  ['sternenfang-rohstoff-jade', 60, 18.75, 24],
  ['sternenfang-rohstoff-bergkristall', 20, 6.25, 8],
  ['sternenfang-rohstoff-onyx', 50, 15, 19.2],
  ['sternenfang-rohstoff-mondstein', 100, 27.5, 35.2],
  ['sternenfang-rohstoff-tuerkis', 50, 15, 19.2],
  ['sternenfang-rohstoff-bernstein', 40, 12.5, 16],
  ['sternenfang-rohstoff-perle', 120, 30, 38.4],
  ['sternenfang-rohstoff-lapislazuli', 60, 17.5, 22.4],
  ['sternenfang-rohstoff-malachit', 35, 10, 12.8],
  ['sternenfang-rohstoff-zirkon', 120, 35, 44.8],
]);

record('caer-ysgellfor-sattlerei', [
  ['ysgellfor-zubehoer-reitsattel', 480, 60],
  ['ysgellfor-zubehoer-zaumzeug', 145, 18],
  ['ysgellfor-zubehoer-sattelgurt', 55, 7],
]);

record('caer-ysgellfor-baeckerei', [
  ['nanthelyn-landbrot', 2, 0.32],
  ['nanthelyn-roggenlaib', 2, 0.3],
]);

export function findVenuePriceChange(moduleId, itemId) {
  return changes.get(moduleId)?.get(itemId);
}

export function findMenuPriceChange(moduleId, row) {
  if (moduleId !== 'celtigerns-letzte-rast') return;
  const change = menu.get(row.name);
  return change?.portion === row.portion ? change : undefined;
}
