import { HOUSE_BRANWYDD_FAMILY as family } from '../../../Stammbäume/assets/js/data/house-branwydd-family.js';
import { HOUSE_DRAIG_FAMILY as draig } from '../../../Stammbäume/assets/js/data/house-draig-family.js';
import { HOUSE_GWYLLACH_FAMILY as gwyllach } from '../../../Stammbäume/assets/js/data/house-gwyllach-family.js';
import { BARBER_TITLE, BARBER_HOUSE, BARBER_TREE, BARBER_SIGN, BARBER_CREST,
  illustration, paragraphs, serviceIcon } from './barbierstube-layout.mjs';
import { sceneDirectory } from './barbierstube-scenes.mjs';
import { barberAt } from './barbierstube-staff.mjs';

const portrait = (source, id) => '../Stammbäume/' + source.persons.find(person => person.id === id).portrait;
const duty = (key, detail) => {
  const { person } = barberAt(key);
  return { name: person.name, detail, image: '../Stammbäume/' + person.portrait, imageFormat: 'portrait' };
};
const familyRecord = {
  title: 'Haus Brânwydd', icon: BARBER_CREST, text: 'Die Chronik der Barbiere von Gwynthor.', link: BARBER_HOUSE
};
const treeRecord = {
  title: 'Zum Stammbaum', icon: BARBER_CREST, text: 'Artemir, Eirlys und die drei Linien der Brânwydd.', link: BARBER_TREE
};

export function buildBarberStory() {
  return {
    schemaVersion: 1, pageTitle: BARBER_TITLE, commentThreadKey: 'branwydd-markt',
    ...illustration('markt'), imagePosition: 'center 13%',
    description: paragraphs(
      '„Wie lang war denn sein Bart?“',
      'Der Junge auf der Bank hat den Kopf so weit in den Nacken gelegt, dass er beinahe hintenüberkippt. Über ihm hängt der längste Kamm von Gwynthor. Iorath fängt ihn am Kragen auf.',
      '„Als meine Vorfahren noch klein waren, durften immer zwei von ihnen dem alten Artemir den Bart kämmen. Einer saß da, wo du jetzt sitzt. Der andere hatte die wichtigere Arbeit.“',
      '„Welche denn?“',
      '„Er musste das Ende hochhalten, damit es beim Fegen nicht unter den Besen kam.“',
      'Llio öffnet die Fensterläden. Draußen schlagen die Händler ihre Marktstände auf. Der erste Kutscher des Morgens wärmt sich schon die Hände an einer Kupferschale. Als er gehen will, hat er noch immer seinen Bart. Iorath nimmt ihm die leere Schale ab und wünscht ihm gute Fahrt.',
      'Unter dem nachtblauen Schild mit der Krähe führen Iorath und Rhun Brânwydd ihre Barbierstube. Hier bekommt man eine Rasur, einen Haarschnitt oder eine Bartpflege mit Rosenwasser. Wer nicht zum Markt kommen kann, lässt einen Hausbesuch bestellen.'
    ) + '<h3>In der Stube und unterwegs</h3>' + paragraphs(sceneDirectory()),
    stats: [['Ort', 'Gwynthor · Am Markt'], ['Familie', 'Brânwydd'], ['Handwerk', 'Zunft der Barbiere'],
      ['Annahme', 'Am Tresen und am Fuhrhof'], ['Hausbesuche', 'Nach Vereinbarung']]
  };
}

export function buildBarberGuild() {
  return {
    schemaVersion: 1, pageTitle: 'Zunft der Barbiere', commentThreadKey: 'branwydd-zunft',
    guildPage: true, ...illustration('zunft'),
    stats: [['Betrieb', BARBER_TITLE], ['Ort', 'Gwynthor'], ['Hausältester', barberAt('iorath').person.name],
      ['Stube', barberAt('rhun').person.name], ['Zeichen', 'Die Krähe auf dem Kamm']],
    guild: {
      crestImage: BARBER_SIGN, portraitFormat: 'portrait',
      biographyTitle: 'Ein warmes Tuch für den ersten Gast',
      biographyText: paragraphs(
        'In der Zunft kennt man die Brânwydd an den rot gestreiften Tüchern. Meinir liefert das feine Leinen. Ihre Nichte Llio legt die frischen Stücke vor dem ersten Marktruf neben den Stuhl, während Madog das Wasser prüft.',
        'Im Winter wartet schon eine warme Schale auf den ersten Kutscher. Diesen Brauch hat Eirlys Gwyllach in die Stube gebracht. Wer nur kalte Hände hat, schuldet dem Haus dafür keinen Pfennig.'
      ),
      abilitiesTitle: 'Das Handwerk',
      abilities: [
        { title: 'An der Bank', icon: serviceIcon('bartschnitt'), detail: 'Madog zeigt die neue Bartlänge zuerst am Kamm. Was unter den Zähnen hervorschaut, kommt ab.' },
        { title: 'In der Kupferschale', icon: serviceIcon('rosenpflege'), detail: 'Artemir brachte die warmen Tücher aus Ishtaran mit. Sioned gibt auf Wunsch Rosenwasser dazu.' },
        { title: 'Mit der Reisetasche', icon: serviceIcon('hausbesuch'), detail: 'Catrin nimmt Bestellungen an. Merfyn stellt die Wege zusammen und schickt die Tasche mit frischem Leinen aus dem Haus.' }
      ],
      historyTitle: 'Der erste Bart eines Lehrlings',
      historyText: paragraphs('Wer bei den Brânwydd das Handwerk lernt, darf den ersten Bart am Familienältesten kämmen. Iorath lässt sich dafür Zeit. Zur Freude der Lehrlinge trägt er seinen Bart bedeutend kürzer als der Gründer.'),
      worksTitle: 'Vor dem nächsten Gast',
      works: ['Dyfan bringt eine saubere Schale und ein frisches Tuch.', 'Gebrauchtes Leinen kommt in den Korb für den Rosenhof.'],
      triviaTitle: 'Unter dem Kamm',
      trivia: ['Wer nur Rosenwasser nachfüllen lässt, darf die Wartebank passieren und gleich zu Arianell gehen.'],
      connectionsTitle: 'Die drei Arbeitsbereiche',
      connections: [duty('rhun', 'Stühle und Annahme am Markt'), duty('cynog', 'Barbiere der Fuhrleute'), duty('merfyn', 'Besuche in der Stadt und vor den Toren')],
      contractsTitle: 'Bestellungen',
      contracts: [
        { icon: serviceIcon('hausbesuch'), title: 'Für daheim', text: 'Catrin braucht Namen, Weg und die gewünschte Stunde.' },
        { icon: serviceIcon('rasur'), title: 'Vor der Abfahrt', text: 'Am Fuhrhof richtet sich Cynog nach dem Aufbruch der Wagen.' }
      ],
      documentsTitle: 'Die Inhaberfamilie', documents: [familyRecord, treeRecord],
      footer: 'Zum langen Kamm · Am Markt von Gwynthor'
    }
  };
}

export function buildBarberFamily() {
  return {
    schemaVersion: 1, pageTitle: 'Familie Brânwydd', commentThreadKey: 'branwydd-familie',
    biographyPage: true, image: portrait(family, 'artemir-branwydd'), imageTall: true,
    imageFit: 'contain', imagePosition: 'top', imageWidth: 32,
    stats: [['Gründer', 'Artemir Korugan aus Ishtaran'], ['Mitgründerin', 'Eirlys Gwyllach'],
      ['Gründung', '1148 · Gwynthor'], ['Stand', 'Bürgerliches Haus'], ['Oberhaupt', barberAt('iorath').person.name]],
    biography: {
      crestImage: BARBER_CREST, biographyTitle: 'Die „kleinen Gwyllach“',
      biographyText: paragraphs(
        'Wer die Brânwydd vom Markt kennt, hält sie für eine Familie von Barbieren. Nur wenige wissen, dass fast alle Erwachsenen des Betriebs zugleich als Agenten für den Schatten der Draig arbeiten.',
        'Dieser Schatten ist Rhovan Gwyllach. Als Schatten des Grafen führt er das Nachrichtennetz der Draig. Die Brânwydd und die Gwyllach sind beide bürgerlich. Am Hof hat Rhovans Familie das größere Gewicht. Im kleinen Kreis nennt man die Barbiere deshalb die „kleinen Gwyllach“.'
      ),
      historyTitle: 'Der Freund, der jung blieb',
      historyText: paragraphs(
        'Im Hochwasser von 1140 rettete Myrddin Draig einem jungen Barbier aus Ishtaran das Leben. Myrddin war damals ein reisender Ritter und stand als Zauberer am Anfang seiner Lehre. Artemir Korugan zog aus Dankbarkeit mit ihm. Als die Freunde sich trennten, blieb Artemir auf Myrddins Bitte in Gwynthor.',
        '1148 heiratete er Eirlys Gwyllach. Sie machte ihn mit den Fuhrleuten bekannt. Der Fremde lernte bald, wessen Wort man auf dem Wagenplatz trauen konnte. Was er erfuhr, teilte er mit seinem Freund.',
        'Myrddin behielt sein junges Gesicht. Artemir wurde blind und ging am Stock. Bis zu seinem Tod mit 123 Jahren erkannte er Myrddin am Schritt.'
      ),
      abilitiesTitle: 'Ein Reisender, drei Zeuginnen',
      abilities: [
        { title: 'Am Fuhrhof', icon: '../Stammbäume/' + barberAt('alwen').person.portrait, detail: 'Alwen hat die Frachtliste geschrieben. Der Wagen des Kaufmanns hat das Tor passiert.' },
        { title: 'Am Markt', icon: '../Stammbäume/' + barberAt('arianell').person.portrait, detail: 'Nach Abfahrt des Wagens hat Arianell dem Kaufmann eigenhändig seinen Flakon gefüllt.' },
        { title: 'Beim Hausbesuch', icon: '../Stammbäume/' + barberAt('elenid').person.portrait, detail: 'Am Abend hört Elenid hinter einer Tür sein unverwechselbares Lachen. Ioraths Nachricht an die Gwyllach ist kurz. „Der Wagen ist fort. Der Herr ist noch da.“' }
      ],
      connectionsTitle: 'Im Dienst der Draig',
      connections: [
        { name: 'Rhovan Gwyllach', image: portrait(gwyllach, 'rhovan-gwyllach'), detail: 'Der Schatten des Grafen erhält die Meldungen des Hauses.' },
        { name: 'Anelen Gwyllach', image: portrait(gwyllach, 'anelen-gwyllach'), detail: 'Rhovans Tochter und Owains Frau ist Netzmeisterin für Wege und Nachrichten.' },
        { name: 'Myrddin Draig', image: portrait(draig, 'myrddin-draig'), detail: 'Artemirs Reisegefährte bat ihn, sich in Gwynthor niederzulassen.' }
      ],
      documentsTitle: 'Hausakten', documents: [familyRecord, treeRecord, {
        title: 'Haus Gwyllach', icon: '../Stammbäume/' + gwyllach.document.emblem,
        text: 'Eirlys und die Familie des Schattens.', link: '../Stammbäume/Stammbaum.html?family=haus-gwyllach&mode=view'
      }],
      footer: 'Haus Brânwydd · Celtigerns Wacht'
    }
  };
}
