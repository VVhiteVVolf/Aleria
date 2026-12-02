import { buildSchwarzboteHierarchy } from './schwarzbote-hierarchy.mjs';
import { SCHWARZBOTE_EMBLEM, SCHWARZBOTE_GWYNTHOR_ID, SCHWARZBOTE_GWYNTHOR_TITLE, schwarzboteSceneImage } from './schwarzbote-location.mjs';
import { buildSchwarzboteScenes } from './schwarzbote-scenes.mjs';

const scope = 'Hauptzentrale für Celtigerns Wacht';
const exterior = schwarzboteSceneImage('aussenansicht');

export function buildSchwarzboteGwynthor() {
  return {
    schemaVersion: 1,
    id: SCHWARZBOTE_GWYNTHOR_ID,
    title: SCHWARZBOTE_GWYNTHOR_TITLE,
    subtitle: scope,
    type: 'Zeitungsredaktion',
    category: 'Gwynthor-Stadt · Nachrichten',
    image: exterior,
    previewImage: exterior,
    symbol: SCHWARZBOTE_EMBLEM,
    stamp: 'Der Schwarzbote · Gwynthor · Celtigerns Wacht',
    multipage: true,
    appendCommentsPage: false,
    enablePageComments: true,
    sessionCast: [],
    sessionCastDetails: [],
    pages: [
      {
        schemaVersion: 1,
        pageTitle: 'Die Hauptzentrale',
        commentThreadKey: 'hauptzentrale',
        image: exterior,
        imageWidth: 46,
        imageLandscape: true,
        imageFit: 'contain',
        description: '<p>Der Schwarzbote ist das meistgelesene Blatt von Celtigerns Wacht. Die Zentrale der Grafschaft liegt in Gwynthor. Hier führt Bors Brwyn als Herausgeber und Chefredaktor die Gwynthorer Ausgabe, deren Themen von Verbrechen, Politik und Religion bis zu Heraldik, Hofskandalen, Kunst und Kultur reichen.</p><p>Das Haus bündelt die Gwynthorer Redaktion, Druck und Verteilung und hält den Nachrichtenaustausch mit den anderen Redaktionen der Grafschaft in Gang. Abergwint, Rhosmere und Castellbryn wählen die Themen ihrer Ortsausgaben eigenständig. Der überregionale Verband des Schwarzboten verbindet diese und weitere Ausgaben.</p><p><a href="./AleriaAlmanach.html?entry=zeitungsgilde-schwarzbote">Zum überregionalen Schwarzboten</a> · <a href="../Orte/grossstadt.html?id=gwynthor">Zur Gwynthor-Stadtseite</a></p>',
        stats: [['Sitz', 'Gwynthor-Stadt'], ['Zuständigkeit', scope], ['Leitung', 'Bors Brwyn'], ['Gwynthorer Ausgabe', 'Gemeine Zunge · 5 Kupferstücke']]
      },
      {
        schemaVersion: 1,
        pageTitle: 'Hierarchie und Redaktion',
        commentThreadKey: 'hierarchie',
        hierarchyPage: true,
        hierarchy: buildSchwarzboteHierarchy()
      },
      {
        schemaVersion: 1,
        pageTitle: 'Zeitung und Ausgaben',
        commentThreadKey: 'ausgaben',
        newspaperPage: true,
        newspaper: { publicationIds: [SCHWARZBOTE_GWYNTHOR_ID, 'schwarzbote-abergwint', 'schwarzbote-rhosmere', 'schwarzbote-castellbryn'] },
        enableComments: false
      },
      {
        schemaVersion: 1,
        pageTitle: 'Vom Hinweis zur Ausgabe',
        commentThreadKey: 'redaktionsalltag',
        image: schwarzboteSceneImage('druckhof'),
        imageWidth: 34,
        imageTall: true,
        imageFit: 'cover',
        description: '<p>Ein Hinweis beginnt am Schalter oder landet als Brief auf dem Redaktionstisch. In der Schreibstube werden Zeugen, Abschriften und Antworten zusammengetragen. Die Redaktion bestimmt daraus Titelblatt, Berichte und Kolumnen.</p><p>Die Setzerei baut aus der Vorlage den Druckbogen. Korrigierte Abzüge wandern zu den Pressen, die fertigen Bögen zum Trocknen und anschließend in den Ladehof. Von dort übernehmen Boten und Straßenverkäufer die Bündel. Ein Belegexemplar jeder Ausgabe geht ins Archiv des Hauses.</p><p>Wenn eine Meldung mehrere Orte der Grafschaft betrifft, stimmen sich die Redaktionen untereinander ab. Eine Ortsschilderung aus Abergwint oder Rhosmere kann so in Gwynthor aufgegriffen werden, während die dortige Ausgabe ihren eigenen Bericht führt.</p>'
      },
      ...buildSchwarzboteScenes()
    ]
  };
}
