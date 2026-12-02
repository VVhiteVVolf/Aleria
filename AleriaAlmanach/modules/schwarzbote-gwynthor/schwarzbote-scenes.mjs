import { schwarzboteSceneImage } from './schwarzbote-location.mjs';

const rooms = [
  {
    id: 'meldeschalter', title: 'Am Meldeschalter',
    intro: 'Neben dem Eingang liegt die frische Ausgabe aus. Wer zum Schalter kommt, kann einen Bogen erwerben, der Redaktion einen Brief hinterlassen oder um ein Gespräch bitten. Einzelne Meldungen werden auf dem Lesepult bereits verglichen.'
  },
  {
    id: 'redaktionssaal', title: 'Im Redaktionssaal',
    intro: 'Oben im Saal stehen die Schreibtische der Redaktion. Auf der langen Tafel liegen Abschriften neben den ersten Druckabzügen. Ein leerer Platz am Tisch ist für die Person frei, die eine Nachricht bestätigen oder ihre Sicht der Dinge vortragen soll.'
  },
  {
    id: 'druckhof', title: 'In Druckstube und Ladehof',
    intro: 'Aus der offenen Werkstatt dringt der Takt der Holzpressen. Die fertigen Bögen hängen zum Trocknen, die älteren liegen verschnürt zur Abholung bereit. Unter dem Torbogen kreuzen sich die Wege der Druckerei und des Botendienstes.'
  }
];

export function buildSchwarzboteScenes() {
  return rooms.map(room => ({
    schemaVersion: 1,
    pageTitle: room.title,
    commentThreadKey: room.id,
    sessionPage: true,
    image: schwarzboteSceneImage(room.id),
    imageWidth: 32,
    imageTall: true,
    imageFit: 'cover',
    imagePosition: 'center',
    sessionIntro: `<p>${room.intro}</p>`,
    sessionLocation: `Schwarzbote · Gwynthor · ${room.title}`,
    sessionStatus: 'active',
    sessionParticipants: [],
    sessionEmptyTitle: room.title,
    sessionEmptyText: 'An diesem Ort kann eine neue Szene beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  }));
}
