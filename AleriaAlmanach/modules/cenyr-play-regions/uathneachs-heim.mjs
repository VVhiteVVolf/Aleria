import { buildLocationModule, CENYR_PLAY_ARCHIVE_TAB, locationModuleId, locationSceneLink } from './location-scene-modules.mjs';
import { UTHERS_AUFSTIEG_PATH } from './region-sections.mjs';

const assets = './assets/uathneachs-heim';
const home = {
  id: 'uathneachs-heim',
  title: "Uathneach's Heim",
  type: 'Ort',
  subtitle: 'Druidisches Heim in Uthers Aufstieg',
  symbol: `${assets}/ortsicon-v1.webp`
};
const path = [...UTHERS_AUFSTIEG_PATH, home.title];
const scene = (id, title, ...intro) => ({ id, title, intro });
const getSceneImage = ({ id }) => `${assets}/scenes/${id}-v1.webp`;

const areas = [
  {
    id: 'huette',
    title: 'Uathneachs Hütte',
    scenes: [scene('huette-von-aussen', 'Vor Uathneachs Hütte',
      'Die niedrige Hütte schmiegt sich in den Hang. Gras und Farne greifen über die Dachkante, und im handgesetzten Feldstein sitzt eine runde Eichentür. Neben der Schwelle hängen Kräuter zum Trocknen.',
      'Auf der Lichtung zweigt ein kurzer Pfad zum Brunnen ab. Auf der anderen Seite des Hauses führt der weichere Boden zwischen Farnen zum Ahnenbaum. Hinter der Tür liegt die Stube.')]
  },
  {
    id: 'ahnenbaum',
    title: 'Der Ahnenbaum',
    scenes: [scene('ahnenbaum', 'Unter dem Ahnenbaum',
      'Der alte Baum erhebt sich am Rand der Lichtung. Seine Wurzeln ziehen sich in weiten Bögen über den Boden. Zwischen den Blättern fallen einzelne helle Flecken auf das Moos, und im Schutz der breiten Krone klingt der Wald gedämpft.',
      'Wer hier der Ahnen gedenkt, kann sich auf einen flachen Stein zwischen den Wurzeln setzen. Der kurze Pfad zurück zur Hütte bleibt zwischen den Farnen sichtbar.')]
  },
  {
    id: 'brunnen',
    title: 'Der Brunnen',
    scenes: [scene('brunnen', 'Am Brunnen der Lichtung',
      'Ein niedriger Rund aus Feldsteinen fasst den Brunnen. Über dem kühlen Schacht hängt ein Holzeimer am abgenutzten Seil. Auf der feuchten Seite der Steine hat sich Moos angesetzt.',
      'Das flache Pflaster am Rand bietet Platz, um Krüge abzustellen oder Wasser für die Stube zu schöpfen. Von hier sind es nur wenige Schritte bis zu Uathneachs Tür.')]
  },
  {
    id: 'innen',
    title: 'Im Inneren der Hütte',
    scenes: [
      scene('stube', 'Stube',
        'In der niedrigen Stube legt sich das Licht vom Herd über den Holztisch und die von Hand geglätteten Balken. Ein kleines, tief liegendes Fenster schaut auf die Lichtung. Unter der Fensterbank ist Platz für einen zweiten Stuhl.',
        'Die runde Eingangstür führt hinaus. Von der Stube erreicht man die Schlafnische, Uathneachs Arbeitsplätze und die kühle Kammer im hinteren Teil der Hütte.'),
      scene('schlafzimmer', 'Schlafzimmer',
        'Das Bett steht in einer flachen Nische unter dem Dachhang. Eine dicke Decke, ein Schemel und eine niedrige Truhe füllen fast den ganzen Raum. Die Lampe auf dem Wandbrett reicht bis zur gerundeten Tür.',
        'Gedämpft dringt Wärme aus der Stube herüber. Wer sich hier zurückzieht, liegt still hinter dem Wohnraum.'),
      scene('alchemistenecke', 'Alchemistenecke',
        'Auf einer abgewetzten Werkbank stehen ein Steinmörser, kleine Glasgefäße und Schalen für getrocknete Blätter. Bündel mit Kräutern hängen oberhalb der Arbeitsfläche, wo die Wärme der Stube sie erreicht.',
        'An der freien Seite der Bank lassen sich Fundstücke ausbreiten und betrachten. Der kurze Durchgang zurück in die Stube bleibt auch bei Arbeit am Tisch frei.'),
      scene('kammer', 'Kammer',
        'In der erdseitigen Kammer ist es auch am warmen Nachmittag kühl. Einfache Regale tragen Krüge und Körbe. Neben den Vorräten steht eine Truhe mit Decken und Ersatzleinen.',
        'Vom Durchgang her fällt ein schmaler Streifen Herdlicht auf den Steinboden. Unten am Regal bleibt Platz für die Wasserkrüge vom Brunnen.'),
      scene('schreibstube', 'Schreibstube',
        'Ein Schreibpult füllt die kleine, vom Wohnraum abgewandte Nische. Tinte, zugeschnittenes Papier und ein aufgeschlagenes Pflanzenbuch liegen im Licht einer Lampe. Zwischen den Seiten trocknen gepresste Blätter.',
        'Durch den niedrigen Bogen gelangt man zurück in die Stube. Nahe der Tür ist noch ein kleines Brett für Briefe frei.')
    ]
  }
];

const routes = {
  'huette-von-aussen': ['stube', 'ahnenbaum', 'brunnen'],
  ahnenbaum: ['huette-von-aussen'],
  brunnen: ['huette-von-aussen'],
  stube: ['huette-von-aussen', 'schlafzimmer', 'alchemistenecke', 'kammer', 'schreibstube'],
  schlafzimmer: ['stube'],
  alchemistenecke: ['stube'],
  kammer: ['stube'],
  schreibstube: ['stube']
};
const destination = new Map(areas.flatMap(area => area.scenes.map(({ id, title }) =>
  [id, locationSceneLink(locationModuleId(home, area), id, title)])));

function getIntroSupplement({ id }) {
  const exits = routes[id].map(target => `<li>${destination.get(target)}</li>`);
  return `<p>Weitergehen</p><ul>${exits.join('')}</ul>`;
}

export function buildUathneachsHeimRegistrations() {
  return [
    { sectionOnly: true, tab: CENYR_PLAY_ARCHIVE_TAB, path, icon: home.symbol,
      description: 'Eine bewachsene Hütte mit Brunnen und heiligem Ahnenbaum.', previewImage: getSceneImage(areas[0].scenes[0]) },
    ...areas.map(area => ({
      tab: CENYR_PLAY_ARCHIVE_TAB,
      path,
      entry: buildLocationModule(home, path, area, { getSceneImage, getIntroSupplement })
    }))
  ];
}
