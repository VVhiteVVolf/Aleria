export const resources = {
  getreide: 'Getreide', mehl: 'Mehl', brot: 'Brot & Backwaren', gemuese: 'Gemüse', obst: 'Obst',
  fleisch: 'Fleisch', wild: 'Wild', fisch: 'Fisch', milch: 'Milch, Butter & Käse', eier: 'Eier',
  honig: 'Honig', kraeuter: 'Kräuter', salz: 'Salz', gewuerze: 'Gewürze', bier: 'Bier', wein: 'Wein',
  brand: 'Branntwein & Whisky', tabak: 'Tabak', pferde: 'Pferde', rinder: 'Rinder', schafe: 'Schafe',
  ziegen: 'Ziegen', schweine: 'Schweine', gefluegel: 'Geflügel', heu: 'Heu & Futter',
  wolle: 'Wolle', flachs: 'Flachs', seile: 'Seile & Tauwerk', stoffe: 'Stoffe', kleidung: 'Kleidung',
  leder: 'Leder', felle: 'Felle & Pelze', holz: 'Holz', kohle: 'Kohle', erz: 'Erz', metall: 'Metall & Barren',
  werkzeug: 'Werkzeug', waffen: 'Waffen', schmuck: 'Schmuck', stein: 'Stein', glas: 'Glas',
  wachs: 'Wachs', papier: 'Papier', faesser: 'Fässer', schiffe: 'Schiffe', gold: 'Gold',
  edelsteine: 'Edelsteine', hausrat: 'Hausrat',
  seide: 'Seide', brokat: 'Brokat', olivenoel: 'Olivenöl', rosinen: 'Rosinen', mandeln: 'Mandeln',
  zucker: 'Zucker', zimt: 'Zimt', muskat: 'Muskat', pfeffer: 'Pfeffer', safran: 'Safran',
  nelken: 'Gewürznelken', ingwer: 'Ingwer', zitrus: 'Zitrusfrüchte', datteln: 'Datteln',
  feigen: 'Feigen', pistazien: 'Pistazien', weihrauch: 'Weihrauch', myrrhe: 'Myrrhe',
  indigo: 'Indigo', farbholz: 'Färberholz', perlen: 'Perlen', korallen: 'Korallen',
  bernstein: 'Bernstein', porzellan: 'Porzellan'
};

// Art direction and slot order are preserved in docs/art/gwynthor-handelsbuch-20261228.
export const atlases = {
  fernhandel: ['seide', 'brokat', 'olivenoel', 'rosinen', 'mandeln', 'zucker', 'zimt', 'muskat', 'pfeffer', 'safran', 'nelken', 'ingwer'],
  kostbarkeiten: ['zitrus', 'datteln', 'feigen', 'pistazien', 'weihrauch', 'myrrhe', 'indigo', 'farbholz', 'perlen', 'korallen', 'bernstein', 'porzellan'],
  ernte: ['getreide', 'mehl', 'brot', 'gemuese', 'obst', 'fleisch', 'wild', 'fisch', 'milch', 'eier', 'honig', 'kraeuter'],
  markt: ['salz', 'gewuerze', 'bier', 'wein', 'brand', 'tabak', 'pferde', 'rinder', 'schafe', 'ziegen', 'schweine', 'gefluegel'],
  gewerbe: ['heu', 'wolle', 'flachs', 'seile', 'stoffe', 'kleidung', 'leder', 'felle', 'holz', 'kohle', 'erz', 'metall'],
  waren: ['werkzeug', 'waffen', 'schmuck', 'stein', 'glas', 'wachs', 'papier', 'faesser', 'schiffe', 'gold', 'edelsteine', 'hausrat']
};

const art = new Map(Object.entries(atlases).flatMap(([sheet, ids]) =>
  ids.map((id, i) => [id, { sheet, x: (i % 4) * 100 / 3, y: Math.floor(i / 4) * 50 }])));

export function resourceIcon(id) {
  const { sheet, x, y } = art.get(id);
  return `<span class="good-icon" aria-hidden="true" style="background-image:url('/Orte/modules/trade/art/${sheet}-v1.webp');background-position:${x}% ${y}%"></span>`;
}

export const trades = {
  produces: 'Erzeugung', buys: 'Bezug & Bedarf', sells: 'Verkauf', transports: 'Transport',
  typical: 'Mögliche Erzeugnisse', typicalNeeds: 'Typischer Bedarf'
};
export const freight = { imports: 'Zufuhr', exports: 'Absatz', transit: 'Weitergabe' };

export function goodsOf(record) {
  return [...new Set([...Object.keys(trades), ...Object.keys(freight)].flatMap(key => record[key] || []))];
}