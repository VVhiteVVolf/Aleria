import { dracheSceneImage } from './roter-drache-art.mjs';
import { DRACHE_PEOPLE_BY_KEY } from './roter-drache-roster.mjs';

const rooms = [
  ['5', 'schankraum', 'Schankraum',
    'Am Feuer wärmt sich Glut, während Egan hinter dem Tresen Becher poliert. Nia und Irfon tragen Schüsseln zwischen den langen Tischen hindurch. Wer von der Landstraße hereinkommt, hört zuerst die Gespräche und riecht dann das frisch gezapfte Brandhorn.',
    'Eine Bestellung, eine Begegnung am Tresen oder Nachrichten von der Landstraße.', ['egan', 'nia', 'irfon', 'goron']],
  ['6', 'hinterzimmer', 'Hinterzimmer',
    'Hinter der lauten Schankstube liegt ein kleiner Tisch für ungestörte Absprachen. Hier warten gelegentlich Boten, Fuhrleute oder die nächste Reisegemeinschaft auf jemanden, der den Weg kennt.',
    'Eine Zusammenkunft, ein Botengang oder eine Abrede über Begleitschutz.', ['egan', 'mairead', 'caradog']],
  ['7', 'privatsalon', 'Privatsalon',
    'Hinter der geschlossenen Tür sprechen Gäste mit Egan über Lieferungen, Geschäfte oder eine vertrauliche Angelegenheit. Der Ausschank kommt aus der Schankstube. Mairead hält den Raum für vereinbarte Besuche frei.',
    'Ein angekündigter Empfang oder ein Gespräch unter vier Augen.', ['egan', 'mairead', 'gethin']],
  ['8', 'vorratskammer', 'Vorratskammer',
    'In den Regalen stehen Trockenwaren, Körbe und Töpfe. Rhiannon gleicht ab, was geliefert wurde und was Catrin am Herd braucht. Zwischen den unteren Kisten zieht Funke ihre Runde.',
    'Eine Lieferung entgegennehmen, Nachschub holen oder über die Bestandsliste sprechen.', ['rhiannon', 'catrin', 'tegan']],
  ['9', 'kueche', 'Küche',
    'Catrin hält den Herd vom Frühstück bis zur letzten heißen Schüssel in Gang. Tegan schneidet Wurzeln, und aus dem Schankraum ruft Nia die nächste Bestellung. Welche Wildgerichte heute aufgetragen werden, entscheidet sich mit Alards Lieferung.',
    'Ein Auftrag am Herd, eine Lieferung von Alard oder die nächste Bestellung.', ['catrin', 'tegan', 'nia', 'alard']],
  ['10', 'gaestezimmer', 'Gästezimmer',
    'Am Flur reiht sich Tür an Tür. Eira behält die Schlüssel im Blick, Sioned hebt trockenes Leinen aus der Truhe. Wenn es regnet, steht in Zimmer drei ein Kübel unter dem undichten Dach.',
    'Die Kammer beziehen, einen Schaden melden oder sich für die Abreise bereitmachen.', ['eira', 'sioned', 'mairead']],
  ['11', 'luxuszimmer', 'Die besseren Kammern',
    'Wer eine ruhige Kammer bestellt hat, bekommt hier mehr Platz für Kleidung, Gepäck und Waschwasser. Vom Schankraum dringt nur noch gedämpftes Stimmengewirr herauf.',
    'Eine bessere Kammer beziehen, einen Besuch empfangen oder am Morgen abreisen.', ['eira', 'sioned', 'arion', 'benjamin']],
  ['drache-hof-stall', 'hof-und-stall', 'Wagenhof und Stallungen',
    'Reisende biegen von der Hauptstraße in den Hof ein. Owain weist die Wagen unter den Unterstand; Iolo nimmt die Pferde an und Gwilym hilft beim Umladen. Bei einer größeren Fuhre wartet einer von Caradogs Wachen am Tor.',
    'Mit einem Gespann ankommen, ein Pferd versorgen oder eine Fuhre übernehmen.', ['owain', 'iolo', 'gwilym', 'caradog', 'haldor', 'mared']],
  ['drache-brauhaus', 'brauhaus', 'Brauhaus und Fasslager',
    'Zwischen Bottichen und Fässern riecht es nach Malz und Holz. Mael prüft mit Bryn und Cadfan den heutigen Sud; Idwal und Robyn achten auf die Gärung. Gethin braucht die Menge für sein Lieferbuch, bevor ein Fass den Hof verlässt.',
    'Einen Sud besprechen, ein Fass übernehmen oder die Lieferung mit Gethin abgleichen.', ['mael', 'bryn', 'cadfan', 'idwal', 'robyn', 'gethin']],
  ['drache-brennhaus', 'brennhaus', 'Brennhaus',
    'Der Brennraum hat einen eigenen verschließbaren Zugang. Wer hier arbeitet, untersteht Maels Aufsicht. Vor dem Gebäude wird eine Fuhre für den Weitertransport zusammengestellt; drinnen kontrolliert der Meister die laufende Arbeit.',
    'Eine fachliche Rückfrage, eine Übergabe oder ein Wachwechsel am Brennhaus.', ['mael', 'bryn', 'cadfan', 'idwal', 'robyn', 'caradog']],
  ['drache-werksschuppen', 'werksschuppen', 'Werksschuppen',
    'Owain richtet hier Werkzeug und Anspannungen wieder her. Iolo holt einen Riemen, während Gwilym die letzte Fuhre ablädt. An der Wand liegt halb verwittert das alte Schild des Roten Geißbocks.',
    'Eine Reparatur vereinbaren, Werkzeug zurückbringen oder nach dem alten Schild fragen.', ['owain', 'iolo', 'gwilym', 'egan']]
];

export const dracheCast = people => ({
  sessionCast: people.map(({ id }) => id),
  sessionCastDetails: people.map(({ id, role }) => ({ schemaVersion: 1, id, role }))
});

const castFor = keys => dracheCast(keys.map(key => DRACHE_PEOPLE_BY_KEY[key]));

function roomPage(previous, room) {
  const [commentThreadKey, asset, title, intro, hint, people] = room;
  return {
    schemaVersion: 1, sessionDateAleria: { year: null, month: null, day: null }, ...previous,
    commentThreadKey, pageTitle: title, image: dracheSceneImage(asset), imageWidth: 34,
    imageTall: true, imageSquare: false, imageFit: 'cover', imagePosition: 'center',
    sessionPage: true, sessionLocation: `Zum Roten Drachen · ${title}`,
    sessionIntro: `<p>${intro}</p>`, sessionHint: hint, sessionEmptyTitle: 'Die Begegnung steht noch bevor',
    sessionEmptyText: hint, ...castFor(people)
  };
}

export function withDracheRooms(pages) {
  const previousRooms = new Map(pages.filter(page => page.sessionPage).map(page => [page.commentThreadKey, page]));
  return rooms.map(room => roomPage(previousRooms.get(room[0]), room));
}

const eveningArt = ['abend-am-tresen', 'morgen-in-der-taverne', 'drei-soeldner', 'stilles-fruehstueck'];
const soldierAvatars = new Map(['WOcDB9y', '3VlKx4R', 'nhxSX9O', 'l1BkrD8']
  .map((id, index) => [`https://i.imgur.com/${id}.png`, `./assets/roter-drache/figuren/waffenknecht-${index + 1}-avatar-v1.webp`]));

function sourceParagraph(line) {
  const escaped = line.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<p>${escaped.replace(/^(Egan|Goron|Cadwaladr|Hotemra): /, '<strong>$1</strong> ')}</p>`;
}

export function completeDracheEvening(source, lateEvening) {
  const speakerByName = new Map(Object.values(DRACHE_PEOPLE_BY_KEY).map(person => [person.name, person]));
  speakerByName.set('Goron der Säufer', DRACHE_PEOPLE_BY_KEY.goron);
  const pages = source.pages.map((page, index) => ({
    ...page, image: dracheSceneImage(eveningArt[index]),
    sceneBlocks: page.sceneBlocks.map(block => {
      const avatar = speakerByName.get(block.name)?.avatar || soldierAvatars.get(block.avatar);
      return avatar ? { ...block, avatar } : block;
    })
  }));
  const people = ['egan', 'goron', 'cadwaladr', 'hotemra', 'arion', 'benjamin', 'nia', 'alard', 'eira'];
  pages.push({
    ...roomPage({}, ['drache-spaeter-abend', 'abend-am-tresen', lateEvening.title, lateEvening.paragraphs[0],
      'Die Tür ist gerade ins Schloss gefallen. Hier kann der Abend weitergehen.', people]),
    sessionLocation: 'Zum Roten Drachen · Schankraum',
    sessionIntro: lateEvening.paragraphs.map(sourceParagraph).join('\n')
  });
  return { ...source, image: pages[0].image, pages };
}
