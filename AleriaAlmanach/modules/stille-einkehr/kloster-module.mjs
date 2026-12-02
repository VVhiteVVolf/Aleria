import { buildKlosterHierarchy } from './kloster-hierarchy.mjs';
import { sceneImage, STILLE_EINKEHR_ID, STILLE_EINKEHR_TITLE } from './kloster-location.mjs';
import { buildKlosterScene } from './kloster-scenes.mjs';

const areas = [
  ['', STILLE_EINKEHR_TITLE, 'Der verlassene Sitz der Sylvanaeth-Asketen', ['klosteransicht']],
  ['uebungs-und-meditationsplatz', 'Übungs- und Meditationsplatz', 'Der Übungsplatz am Waldrand', ['uebungs-und-meditationsplatz']],
  ['kapelle', 'Große Kapelle', 'Die Kapelle der Sylvanaeth', ['kapellenschiff', 'quellaltar', 'stiller-seitenraum']],
  ['krypta', 'Krypta und Höhlengewölbe', 'Von der Grabkammer zur heiligen Quelle',
    ['krypta', 'krypta-untergrund', 'hoehlengewoelbe', 'tiefengang', 'heilige-quellhoehle']],
  ['klosterhoefe', 'Klosterhöfe und Außenwege', 'Vom Brunnenplatz zum Quellpfad', ['brunnenplatz', 'klosterfriedhof', 'klostergang', 'quellpfad']],
  ['wohntrakt', 'Wohntrakt und Versorgung', 'Zellen, Küche, Vorratskammer und Waisenstube', ['wohntrakt', 'kueche-vorratskammer', 'waisenstube']],
  ['imkerei-und-kerzenmacherei', 'Imkerei und Kerzenmacherei', 'Das Handwerk der Klostergemeinschaft', ['imkerei', 'kerzenmacherei']]
];

export function buildStilleEinkehrModules() {
  return areas.map(([area, title, subtitle, scenes]) => {
    const image = sceneImage(scenes[0]);
    const pages = scenes.map(buildKlosterScene);
    if (!area) pages.push({
      schemaVersion: 1,
      pageTitle: 'Die frühere Klosterordnung',
      commentThreadKey: 'hierarchie',
      hierarchyPage: true,
      hierarchy: buildKlosterHierarchy()
    });

    return {
      schemaVersion: 1,
      id: area ? `${STILLE_EINKEHR_ID}-${area}` : STILLE_EINKEHR_ID,
      title,
      subtitle,
      type: area ? 'Klosterort' : 'Kloster',
      category: STILLE_EINKEHR_TITLE,
      image,
      previewImage: image,
      stamp: 'Stille Einkehr · Bannkreis Gwynthor',
      multipage: true,
      appendCommentsPage: false,
      enablePageComments: true,
      sessionCast: [],
      sessionCastDetails: [],
      pages
    };
  });
}
