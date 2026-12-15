import { locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';
import { BARBER_ID, BARBER_TITLE, illustration, paragraphs } from './barbierstube-layout.mjs';
import { barberAt } from './barbierstube-staff.mjs';

const scenes = [
  {
    key: 'bank', title: 'Unter dem langen Kamm', place: 'Wartebank und Theke',
    cast: ['iorath', 'llio', 'arianell', 'catrin'],
    intro: 'Das Kissen auf der Bank ist an einer Stelle ganz blank gesessen. Iorath legt die Hand darauf. „Da saß früher meine Frau. Von hier aus sah sie jeden, der zum Markt kam, und ich musste abends bloß noch fragen, wen ich verpasst hatte.“ An der Theke hält Catrin die Feder über einer freien Zeile.',
    hint: 'Nimm auf der Bank Platz, bestelle einen Hausbesuch oder frag Iorath nach dem Kamm.'
  },
  {
    key: 'fenster', title: 'Der Fensterstuhl', place: 'Rasierstube',
    cast: ['rhun', 'madog', 'garan', 'dyfan'],
    intro: 'Dyfan dreht die Seifenschale zwischen den Handflächen. Madog streicht den Schaum am Rand glatt und weist auf den Stuhl. Im kleinen Spiegel an der Wand ist gerade so viel vom Markt zu sehen, dass man den Tuchstand gegenüber im Blick behält.',
    hint: 'Sag Madog, wie viel vom Bart stehen bleiben soll. Er wartet mit dem Kamm in der Hand auf dein Zeichen.'
  },
  {
    key: 'rosenhof', title: 'Der Rosenhof', place: 'Hof hinter der Stube',
    cast: ['sioned', 'arianell', 'catrin'],
    intro: 'Ein Windstoß bauscht die Leinentücher über dem Brunnen. Sioned stellt zwei Fläschchen auf den Tisch. „Die hier sind von unseren Rosen. Für die andere Flasche hat meine Tante Tangwen Blüten aus Llysfaen geschickt.“ Arianell zieht die Korken und reicht dir die erste Probe.',
    hint: 'Wähle einen Duft für das warme Tuch oder lass dir einen eigenen Flakon füllen.'
  },
  {
    key: 'fuhrhof', title: 'Am Fuhrhof', place: 'Barbierplatz unter dem Vordach',
    cast: ['cynog', 'emlyn', 'beda', 'alwen', 'eifion', 'enid'],
    intro: 'Noch ehe der letzte Ballen verladen ist, ruft einer der Kutscher nach seinem Beifahrer. Auf Bedas Stuhl liegt dessen Mantel. Alwen schaut von der Frachtliste auf. „Den hat er vorhin hier gelassen. Wollte nur rasch hinüber zum Markt.“ Draußen zieht Eifion die Plane fest.',
    hint: 'Der Wagen ist abfahrbereit. Frag nach dem Vermissten oder nutze die Wartezeit für eine Rasur.'
  },
  {
    key: 'hinterstube', title: 'Die Hinterstube', place: 'Besuchsbuch und Reisetaschen',
    cast: ['merfyn', 'owain', 'aled', 'elenid', 'teilo'],
    intro: 'Teilo hat die Tasche für morgen schon gepackt. Merfyn schlägt das Besuchsbuch noch einmal auf. Zweimal steht dort derselbe Name, einmal bei einem Haus am Markt, einmal bei einem Hof vor dem Tor. Elenid dreht den umgefallenen Becher zwischen den Fingern. „Die zweite Bestellung hat jemand anders aufgegeben. Die Stimme kenne ich.“',
    hint: 'Zieh einen Stuhl heran. Welchen der beiden Wege soll Merfyn für morgen eintragen?'
  }
];

const threadKey = scene => 'branwydd-' + scene.key;

export function sceneDirectory() {
  return scenes.map(scene => locationSceneLink(BARBER_ID, threadKey(scene), scene.title)).join(' · ');
}

export function buildBarberScenes() {
  return scenes.map(scene => {
    const roster = scene.cast.map(barberAt);
    const sessionCastDetails = roster.map(({ person, role }) => ({ schemaVersion: 1, id: person.worldPersonId, role }));
    return {
      schemaVersion: 1, pageTitle: scene.title, commentThreadKey: threadKey(scene),
      sessionPage: true, ...illustration(scene.key),
      sessionLocation: BARBER_TITLE + ' · ' + scene.place + ' · Gwynthor',
      sessionIntro: paragraphs(scene.intro, '<strong>Hier anzutreffen</strong> ' + roster.map(({person}) => person.name).join(', ') + '.'),
      sessionHint: scene.hint, sessionEmptyTitle: scene.title, sessionEmptyText: scene.hint,
      sessionDateAleria: { year: null, month: null, day: null },
      sessionCast: sessionCastDetails.map(item => item.id), sessionCastDetails
    };
  });
}
