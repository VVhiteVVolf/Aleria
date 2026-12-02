import { paragraphs, selfaenSceneImage, selfaenStaffMember } from './selfaen-details.mjs';

const rooms = [
  {
    id: 'annahme', title: 'Annahme und Anprobe', staff: ['eirfyd', 'maelion', 'iorwerin'],
    intro: 'Auf dem Tresen liegt ein dickes Tuch für mitgebrachte Stücke. Eirfyd schlägt das Auftragsbuch auf. Neben der Tür steht eine kurze Bank, auf der bei einer Anprobe das Unterzeug gewechselt wird. Wer aus einer Kirche kommt, kann Auftrag und Vorlage mit Eirfyd durchgehen.',
    hint: 'Ein beschädigtes Stück vorlegen, einen Auftrag nachfragen oder zur Anprobe kommen.',
    emptyTitle: 'Das Auftragsbuch liegt bereit', emptyText: 'Eirfyd hat die letzte Abholung ausgestrichen und schaut zur Tür.'
  },
  {
    id: 'schmiedewerkstatt', title: 'Esse und Harnischbank', staff: ['iorwerin', 'eurig'],
    intro: 'In der Esse steht das Feuer tief. An der Harnischbank hängt ein Schulterstück neben seinem Riemen. Iorwerin greift nach dem Unterzeug, bevor er den Verschluss prüft. Eurig kann an der Seitentür zeigen, welche beschädigten Metallteile sich mit zur Feinschmiedebank nehmen lassen.',
    hint: 'Mit Iorwerin über den Gebrauch eines Harnischs reden oder prüfen lassen, welcher alte Beschlag erhalten werden kann.',
    emptyTitle: 'Die Werkstatt wartet auf die Sitzprobe', emptyText: 'Auf der Werkbank liegt Platz für das mitgebrachte Stück frei.'
  },
  {
    id: 'ordensarbeit', title: 'Feinschmiedebank für Kirchenaufträge', staff: ['maelion', 'eurig', 'morys'],
    intro: 'Das Fenster beleuchtet die saubere Seite der Werkbank. Unter einem Leinentuch liegt eine leere Fassung zur Abnahme. Zwischen Stempeln, Punzen und einem reparierten Leuchter hält Morys ein Stück weiches Wachs für den nächsten Probeabdruck bereit. Eurig legt lose Teile eines alten Scharniers in eine beschriftete Schale.',
    hint: 'Eine Fassung mit Maelion begutachten, eine Instandsetzung mit Eurig absprechen oder ein bestätigtes Zeichen mit Morys vergleichen.',
    emptyTitle: 'Der nächste Probeabdruck ist vorbereitet', emptyText: 'Das Tuch bleibt über der Fassung, bis die Abnahme beginnt.'
  }
];

export function buildSelfaenScenes() {
  return rooms.map(room => ({
    pageTitle: room.title, commentThreadKey: `selfaen-${room.id}`,
    sessionPage: true, sessionCast: room.staff.map(id => selfaenStaffMember(id).worldPersonId),
    image: selfaenSceneImage(room.id), imageFit: 'cover', imagePosition: 'center', imageWidth: 38,
    sessionIntro: paragraphs(room.intro), sessionHint: room.hint,
    sessionEmptyTitle: room.emptyTitle, sessionEmptyText: room.emptyText,
    sessionDateAleria: { year: null, month: null, day: null }
  }));
}
