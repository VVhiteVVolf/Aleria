// Der Kartenpfad folgt dem bestehenden Bannkreis, die Szenenschlüssel dem Almanach.
export const KLOSTER_BANNKREIS = 'Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis';
export const KLOSTER_SLUG = 'asketenkloster-stille-einkehr';
export const KLOSTER_FOLDER = `${KLOSTER_BANNKREIS}/${KLOSTER_SLUG}`;
export const KLOSTER_MAP_ID = KLOSTER_FOLDER.toLowerCase().replaceAll('/', '-');
export const KLOSTER_MAP_URL = `/Karten/karte.html?map=${KLOSTER_MAP_ID}`;
export const klosterPinId = key => `stille-einkehr-${key}`;

// Position der Markerspitze auf der unbeschnittenen Referenzansicht.
export const KLOSTER_REFERENCE_SIZE = [3669, 2752];
export const KLOSTER_PLACES = [
  { key: 'tor', title: 'Südosttor', at: [2340, 1941], category: 'wege',
    type: 'Klostertor', template: 'gebaeude', icon: 'klosterorte/tor-pin-v1', image: 'tor', scenes: ['klosteransicht'] },
  { key: 'garten', title: 'Klostergärten', at: [2349, 1769], category: 'werk',
    type: 'Kräuterbeete', template: 'landwirtschaft', icon: 'orte/florist', image: 'garten', scenes: [] },
  { key: 'speicher', title: 'Speicherhof', at: [1882, 1851], category: 'werk',
    type: 'Zwei Vorratshäuser', template: 'gebaeude', icon: 'orte/lagerpin', image: 'speicher', scenes: [] },
  { key: 'holzplatz', title: 'Holzplatz', at: [1874, 2077], category: 'werk',
    type: 'Schuppen und Werkbank', template: 'handwerk', icon: 'orte/zimmermann', image: 'holzplatz', scenes: [] },
  { key: 'kerzen', title: 'Kerzenmacherei', at: [1500, 2056], category: 'werk',
    type: 'Wachswerkstatt', template: 'handwerk', icon: 'orte/kerzenmacher', scenes: ['kerzenmacherei'] },
  { key: 'brunnen', title: 'Brunnenplatz', at: [1474, 1842], category: 'hof',
    type: 'Wasserstelle', template: 'gebaeude', icon: 'klosterorte/brunnen-pin-v1', image: 'becken', scenes: ['brunnenplatz'] },
  { key: 'kueche', title: 'Küche und Vorratskammer', at: [1871, 1508], category: 'haus',
    type: 'Klosterküche', template: 'gebaeude', icon: 'orte/b-cker', scenes: ['kueche-vorratskammer'] },
  { key: 'waisen', title: 'Waisenstube', at: [2226, 1522], category: 'haus',
    type: 'Schlaf- und Lernstube', template: 'gebaeude', icon: 'orte/spielzeugmacherpin', scenes: ['waisenstube'] },
  { key: 'zellen', title: 'Wohntrakt und Zellen', at: [2061, 1238], category: 'haus',
    type: 'Klausur', template: 'gebaeude', icon: 'hoforte/wohnhaus-pin-v1', scenes: ['wohntrakt'] },
  { key: 'friedhof', title: 'Klosterfriedhof', at: [2455, 1480], category: 'hof',
    type: 'Gräber an der Ostmauer', template: 'institution', icon: 'welt/l-ndlicher-friedhof', scenes: ['klosterfriedhof'] },
  { key: 'uebung', title: 'Übungs- und Meditationsplatz', at: [1567, 1290], category: 'hof',
    type: 'Schule der Sylvanaeth', template: 'institution', icon: 'welt/schie-stand2', image: 'ziele', scenes: ['uebungs-und-meditationsplatz'] },
  { key: 'gang', title: 'Klostergang', at: [1248, 1340], category: 'hof',
    type: 'Hofstufen und Bogengang', template: 'gebaeude', icon: 'klosterorte/gang-pin-v1', scenes: ['klostergang'] },
  { key: 'kapelle', title: 'Große Kapelle', at: [1017, 1140], category: 'hof',
    type: 'Heiligtum der Sylvanaeth', template: 'institution', icon: 'klosterorte/kapelle-pin-v1', image: 'kapelle', scenes: ['kapellenschiff', 'quellaltar', 'stiller-seitenraum'] },
  { key: 'imkerei', title: 'Bienenhaus', at: [1120, 1784], category: 'werk',
    type: 'Klosterimkerei', template: 'landwirtschaft', icon: 'hoforte/imkerei-pin-v1', scenes: ['imkerei'] },
  { key: 'wiese', title: 'Bienenwiese', at: [760, 2055], category: 'werk',
    type: 'Äußerer Bienenstand', template: 'landwirtschaft', icon: 'orte/imker', image: 'bienenwiese', scenes: [] },
  { key: 'steg', title: 'Bootssteg', at: [224, 1677], category: 'wege',
    type: 'Anlegestelle am See', template: 'gebaeude', icon: 'orte/f-hre-steg', image: 'steg', scenes: [] }
];
