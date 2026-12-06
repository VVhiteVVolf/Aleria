import { WAISENHAUS_GOVERNANCE_PEOPLE } from '../../../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-history.mjs';
import { HYFRYD_PORTRAITS } from './house-hyfryd-portraits.js';
import { HOUSE_TLAWD_PORTRAITS } from './house-tlawd-portraits.js';
import { MELYN_HOUSE_ID } from './hyfryd-melyn-marriage.js';

export const HYFRYD_FAMILY_ID = 'haus-hyfryd';
export const HYFRYD_HOUSE_ID = 'house-hyfryd';
export const HYFRYD_EMBLEM = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/hyfryd.png';
export const TREFRAN_HOUSE_ID = 'house-trefran';

function person(id, name, sex, birth, title, description, details = {}) {
  return {
    id,
    worldPersonId: `person--${HYFRYD_FAMILY_ID}--${id}`,
    name,
    sex,
    birth,
    death: '',
    status: 'alive',
    title,
    origin: 'Gwynthor, Cenyr',
    description,
    portrait: HYFRYD_PORTRAITS[id] ?? '',
    ...details
  };
}

const { grelod, iorwerth } = WAISENHAUS_GOVERNANCE_PEOPLE;

export const HYFRYD_PEOPLE = {
  caradog: person('unknown-father-hyfryd', 'Caradog Hyfryd', 'male', '1637', 'Fürsprecher',
    'Das erste namentlich überlieferte Mitglied der Hyfryd vertrat Gwynthorer Handwerker bei Streit um Verträge und Schulden. Er war mit Eirian Celyn verheiratet und Vater von Iorwerth und Emyr.',
    { status: 'dead', death: '1717' }),
  eirian: person('unknown-mother-hyfryd', 'Eirian Celyn', 'female', '1639', 'Schreiberin',
    'Eirian fertigte für Bürger Eingaben und Abschriften an. Mit Caradog Hyfryd hatte sie zwei Söhne, Iorwerth und Emyr.',
    { status: 'dead', death: '1714' }),
  grelod: person('grelod-liebkind', grelod.name, 'female', '1648', 'Hausvorsteherin des Rhoslyn-Draig-Hauses',
    `${grelod.text} Wegen Grelods Unfruchtbarkeit blieb ihre Ehe mit Iorwerth kinderlos. Sie stimmte seiner Beziehung zu Alys Pridd im Privaten zu.`, {
      origin: 'Roriksheim, Aldrimar'
    }),
  iorwerth: person('iorwerth-hyfryd', iorwerth.name, 'male', '1666', 'Früherer Hausvorsteher des Rhoslyn-Draig-Hauses',
    `Emyrs älterer Bruder und Ehemann Grelod Liebkinds. Mit Grelods Zustimmung führte er eine Affäre mit Alys Pridd. Die gemeinsamen Kinder Tegid und Nerys wurden später legitimiert. ${iorwerth.text}`,
    { status: 'dead', death: '1738' }),
  alys: person('alys-pridd', 'Alys Pridd', 'female', '1667', 'Tuchverkäuferin',
    'Alys war seit 1693 mit Iorwerth liiert. Grelod hatte der Affäre im Privaten zugestimmt. Alys verkaufte Tuche auf dem Gwynthorer Markt. Ihre Kinder Tegid und Nerys wurden später als Angehörige der Familie Hyfryd legitimiert.',
    { status: 'dead', death: '1728', familyRole: 'affair' }),
  tegid: person('tegid-hyfryd', 'Tegid Hyfryd', 'male', '1695', 'Küfer',
    'Der Sohn von Iorwerth und Alys wurde nach seiner Geburt legitimiert. Er arbeitet als Küfer am Hafen. Mit seiner Frau Anest Melyn hat er zwei Kinder, Meilyr und Efa.'),
  anest: person('anest-melyn', 'Anest Melyn', 'female', '1696', 'Seilerin',
    'Anest dreht Tauwerk für Gwynthorer Schiffer und verkauft kürzere Seile auf dem Markt. Sie ist mit Tegid Hyfryd verheiratet und Mutter von Meilyr und Efa.',
    { houseId: MELYN_HOUSE_ID }),
  meilyr: person('meilyr-hyfryd', 'Meilyr Hyfryd', 'male', '1725', 'Küferlehrling',
    'Tegids und Anests Sohn lernt in der Werkstatt seines Vaters, Fässer auszubessern und die Dauben passend zu hobeln.'),
  efa: person('efa-hyfryd', 'Efa Hyfryd', 'female', '1729', 'Schülerin',
    'Tegids und Anests Tochter geht zur Schule und hilft ihrer Mutter gelegentlich am Marktstand.'),
  nerys: person('nerys-hyfryd', 'Nerys Hyfryd', 'female', '1701', 'Fährfrau',
    'Die Tochter von Iorwerth und Alys wurde nach ihrer Geburt legitimiert. Sie fährt eine kleine Fähre in Gwynthor. Mit ihrem Mann Celyn Mabog hat sie eine Tochter, Mair.'),
  celyn: person('celyn-mabog', 'Celyn Mabog', 'male', '1699', 'Bootsbauer',
    'Celyn heiratete in Nerys’ Haushalt ein. Er baut und repariert kleine Boote für den Flussverkehr. Die gemeinsame Tochter heißt Mair.'),
  mair: person('mair-hyfryd', 'Mair Hyfryd', 'female', '1728', 'Schülerin',
    'Nerys’ und Celyns Tochter hilft an der Anlegestelle und kennt den Fahrplan ihrer Mutter auswendig.'),
  emyr: person('emyr-hyfryd', 'Emyr Hyfryd', 'male', '1669', 'Fürsprecher',
    'Iorwerths jüngerer Bruder ist mit Modlen Tlawd verheiratet. Ihre Kinder heißen Gwenan, Rhidian, Elin und Morfudd. Er begleitet Mandanten zu Anhörungen und vertritt sie vor Gericht. Bei der Vorbereitung geht er mit ihnen durch, welche Fragen zu erwarten sind.'),
  modlen: person('modlen-tlawd', 'Modlen Tlawd', 'female', '1671', 'Bardin und Schriftstellerin',
    'Die Tochter von Cadfael Tlawd und Aerona heiratete Emyr Hyfryd. Sie ist die Mutter von Gwenan, Rhidian, Elin und Morfudd. Modlen wurde in Lynthor ausgebildet und tritt weiterhin mit dem Quartett Cymrith der Musen der Maid auf. Ihre Ballade „Krone auf, Herz heraus“ ist in der Grafschaft bekannt.',
    {
      worldPersonId: 'person--haus-tlawd--modlen-tlawd',
      portrait: HOUSE_TLAWD_PORTRAITS['modlen-tlawd'],
      houseId: 'house-tlawd'
    }),
  gwenan: person('gwenan-hyfryd', 'Gwenan Hyfryd', 'female', '1698', 'Kanzleileiterin und Rechtsgelehrte',
    'Emyrs älteste Tochter heiratete in die Gwynthorer Familie Trefran ein. Sie führt weiterhin die Kanzlei Hyfryd, prüft Kauf- und Mietabreden und vertritt Anliegen ihrer Mandanten am gräflichen Hof.'),
  sion: person('sion-trefran', 'Sion Trefran', 'male', '1697', 'Buchhändler',
    'Gwenans Mann handelt in Gwynthor mit Büchern und Handschriften. Er vermittelt Abschriften für Leserinnen und Leser, denen ein eigenes Exemplar zu teuer ist.',
    { houseId: TREFRAN_HOUSE_ID }),
  rhidian: person('rhidian-hyfryd', 'Rhidian Hyfryd', 'male', '1703', 'Fürsprecher',
    'Emyrs Sohn vertritt Bürger vor Gericht und kümmert sich in der Kanzlei besonders um Handwerks- und Lieferstreitigkeiten. Mit seiner Frau Delyth Glas hat er vier Kinder, Ioan, Mabli, Elis und Bethan.'),
  delyth: person('delyth-glas', 'Delyth Glas', 'female', '1701', 'Schneiderin',
    'Delyth ist Rhidians Frau und die Mutter von Ioan, Mabli, Elis und Bethan. Als Schneiderin übernimmt sie vor allem Ausbesserungen und Änderungen an Alltagskleidung.'),
  elin: person('elin-hyfryd', 'Elin Hyfryd', 'female', '1708', 'Tuchweberin · wegverheiratet',
    'Emyrs und Modlens Tochter ist Tuchweberin und lebt seit ihrer Heirat in einem eigenen Haushalt. Dort übt sie ihren Beruf weiter aus.'),
  morfudd: person('morfudd-hyfryd', 'Morfudd Hyfryd', 'female', '1715', 'Bardin',
    'Emyrs und Modlens jüngste Tochter sieht ihrer Mutter zum Verwechseln ähnlich. Modlen brachte ihr Gesang und Lautenspiel bei. Morfudd schreibt eigene Strophen über Begegnungen und Begebenheiten in Gwynthor.'),
  ioan: person('ioan-hyfryd', 'Ioan Hyfryd', 'male', '1730', 'Schüler',
    'Rhidians und Delyths ältester Sohn geht zur Schule. Er faltet aus Papierresten kleine Hefte für seine Zeichnungen.'),
  mabli: person('mabli-hyfryd', 'Mabli Hyfryd', 'female', '1732', 'Schülerin',
    'Rhidians und Delyths älteste Tochter geht zur Schule. Zu Hause hilft sie gern, die Knöpfe und Garnrollen ihrer Mutter zu sortieren.'),
  elis: person('elis-hyfryd', 'Elis Hyfryd', 'male', '1735', 'Kind',
    'Rhidians und Delyths jüngerer Sohn spielt gern mit den Papierbooten, die Ioan für ihn faltet.'),
  bethan: person('bethan-hyfryd', 'Bethan Hyfryd', 'female', '1738', 'Kleinkind',
    'Rhidians und Delyths jüngstes Kind. Besonders gern hört sie Morfudd beim Singen zu.')
};
