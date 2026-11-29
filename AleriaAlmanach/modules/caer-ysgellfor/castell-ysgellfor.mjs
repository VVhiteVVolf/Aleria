import { ysgellforPerson, ysgellforPersonActorId } from './ysgellfor-people.mjs';
import { YSGELLFOR_ART, YSGELLFOR_MAP } from './ysgellfor-scenes.mjs';

export const CASTELL_YSGELLFOR_ID = 'castell-ysgellfor';
export const CASTELL_YSGELLFOR_BOARD_ID = 'cenyr-celtigerns-wacht-llamrais-ankunft-bannkreis-gwynthor-castell-ysgellfor-anzeigetafel';

const image = `${YSGELLFOR_ART}/scenes/innenhof-anzeigetafel.webp`;
const icon = '/Anzeigetafeln/assets/images/notice-types/gedenken-v1.webp';
const castKeys = ['abaelen', 'neddyr', 'saithen', 'helban', 'oeneth'];

export function buildCastellYsgellforRegistration(path) {
  const sessionCast = castKeys.map(key => ysgellforPersonActorId(ysgellforPerson(key)));
  return {
    tab: 'Völker & Kulturen', path: [...path], icon,
    description: 'Der offene Burghof von Caer Ysgellfor mit Brunnen und Anzeigetafel.',
    entry: {
      id: CASTELL_YSGELLFOR_ID,
      schemaVersion: 1,
      type: 'Interaktive Szene',
      title: 'Innenhof von Caer Ysgellfor',
      subtitle: 'Brunnen und Anzeigetafel',
      category: 'Caer Ysgellfor · Bannkreis Gwynthor',
      stamp: 'Caer Ysgellfor',
      image, previewImage: image, icon: '⌂', symbol: icon,
      multipage: true, appendCommentsPage: false, enablePageComments: false, sessionCast,
      pages: [
        {
          schemaVersion: 1,
          pageTitle: 'Innenhof am Brunnen',
          commentThreadKey: 'castell-ysgellfor-innenhof',
          image, imageWidth: 37, imageTall: true, imageFit: 'cover', imagePosition: 'center',
          sessionPage: true, sessionCast,
          sessionIntro: `<p>Zwischen Kapellentür und Tor liegt der offene Innenhof. Am Steinrand des Brunnens wartet ein leerer Eimer. Unter einem schmalen Schieferdach hängt die kleine Anzeigetafel. Die unteren Ecken der Zettel bewegen sich im Wind.</p>
            <p>Oeneth zieht Wasser herauf. Helban bleibt einen Moment vor den Aushängen stehen. Neddyr streicht einen Bogen auf dem Brett glatt, während Saithen den Burgkaplan Abaelen von der Kapellentür her begleitet.</p>
            <p><a href="${YSGELLFOR_MAP}">Zur Ortskarte</a></p>`,
          sessionHint: 'Lies die Anschläge auf der zweiten Seite oder sprich jemanden im Hof an.',
          sessionEmptyTitle: 'Am Brunnen ist Platz',
          sessionEmptyText: 'Eine Begegnung auf dem Weg zur Kapelle, vor den Aushängen oder am Brunnen.',
          sessionDateAleria: { year: null, month: null, day: null }
        },
        {
          schemaVersion: 1,
          pageTitle: 'Anzeigetafel von Caer Ysgellfor',
          commentThreadKey: 'castell-ysgellfor-anzeigetafel',
          noticeBoardEmbedPage: true,
          noticeBoardId: CASTELL_YSGELLFOR_BOARD_ID,
          enableComments: false
        }
      ]
    }
  };
}
