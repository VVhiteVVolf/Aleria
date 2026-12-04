import { CAWS_PORTRAITS } from '../house-caws-portraits.js';
import { GOFAL_PORTRAITS } from '../house-gofal-portraits.js';
import { HWYLBREN_PORTRAITS } from '../house-hwylbren-portraits.js';
import { MACRELL_PORTRAITS } from '../house-macrell-portraits.js';
import { MUR_PORTRAITS } from '../house-mur-portraits.js';
import { PENWAIG_PORTRAITS } from '../house-penwaig-portraits.js';

export const CELTIGERNS_WACHT_FAMILY_SOURCE = 'celtigerns-wacht-families-20261127';
const imageRoot = 'assets/images/houses/Llamreis Ankunft';

function family({ slug, name, rank = 'commoner', emblemExtension = 'jpeg', portraits, ...source }) {
  const imageDirectory = rank === 'commoner' ? `Bürgerliche/Gwynthor/${name}` : `Ritterliche/${name}`;
  const emblemBase = `${imageRoot}/${imageDirectory}/${slug}-emblem`;
  return Object.freeze({
    ...source, slug, name, rank, portraits,
    id: `haus-${slug}`,
    title: rank === 'commoner' ? `Familie ${name}` : `Haus ${name}`,
    previousEmblem: `${emblemBase}.${emblemExtension}`,
    emblem: `${emblemBase}-v2.png`,
    figure: `${imageRoot}/${imageDirectory}/${slug}-hausfigur-v1.png`,
  });
}

export const CELTIGERNS_WACHT_FAMILY_SOURCES = Object.freeze([
  family({
    slug: 'mur', name: 'Mur', patron: 'Gafyr', portraits: MUR_PORTRAITS,
    figureLabel: 'Waffenknecht der Familie Mur',
    summary: 'Alteingesessene Bürgerfamilie im Waffendienst des Hauses Gafyr. Gwaywddur Mur führt die Familie und dient als Hauptmann.',
    seat: 'Gwynthor', head: 'gwaywddur-mur',
    people: [
      { id: 'gwaywddur-mur', name: 'Gwaywddur Mur', sex: 'male', status: 'alive', title: 'Familienoberhaupt · Hauptmann im Dienst des Hauses Gafyr', bio: 'Gwaywddur Mur steht trotz seines hohen Alters weiterhin als Hauptmann im Dienst des Hauses Gafyr. Tarian ist sein Sohn und Rhydwyn sein Enkel.' },
      { id: 'tarian-mur', name: 'Tarian Mur', sex: 'male', title: 'Sohn von Gwaywddur Mur', bio: 'Tarian ist Gwaywddur Murs Sohn. Die Vorlage zeigt ihn in schwarzer Rüstung mit goldenen Einfassungen, einem ockerfarbenen Mantel und einem Schild. Sein eigener Dienstgrad ist offen.' },
      { id: 'rhydwyn-mur', name: 'Rhydwyn Mur', sex: 'male', title: 'Enkel von Gwaywddur Mur', bio: 'Rhydwyn gehört zur Enkelgeneration von Gwaywddur Mur. Welches Kind Gwaywddurs sein Elternteil ist, bleibt offen.' },
    ],
    childrenByParent: { 'gwaywddur-mur': ['tarian-mur'] },
    sourceNote: 'Die Beschriftung belegt Tarian als Sohn und Rhydwyn als Enkel Gwaywddurs. Der Arbeitsstammbaum setzt Tarian wegen der Altersfolge in der Bildreihe als Rhydwyns mutmaßlichen Vater ein. Die Familie steht seit rund 300 Jahren im Waffendienst der Gafyr.',
  }),
  family({
    slug: 'gofal', name: 'Gofal', patron: 'Gafyr', portraits: GOFAL_PORTRAITS, emblemExtension: 'png',
    seat: 'Gwynthor',
    figureLabel: 'Zofe der Familie Gofal',
    summary: 'Bürgerfamilie mit einer langen Tradition in Dienerschaft und Verwaltung des Hauses Gafyr. Luned ist oberste Zofe, Eluned dient als Zofe.',
    people: [
      { id: 'luned-gofal', name: 'Luned Gofal', sex: 'female', status: 'alive', title: 'Oberste Zofe des Hauses Gafyr', bio: 'Luned ist die oberste Zofe des Hauses Gafyr. Ihr Amt steht für die Tradition der Gofals in der persönlichen Dienerschaft.' },
      { id: 'mared-gofal', name: 'Mared Gofal', sex: 'male', title: 'Vogtamt bei Haus Gafyr offen', bio: 'Die Bildbeschriftung nennt das Vogtamt beim Haus Gafyr mit einem Fragezeichen. Mareds genauer Posten ist offen.' },
      { id: 'eluned-gofal', name: 'Eluned Gofal', sex: 'female', status: 'alive', title: 'Zofe des Hauses Gafyr', bio: 'Eluned dient Haus Gafyr als Zofe. Ihr genaues Verwandtschaftsverhältnis zu Luned und Mared ist offen.' },
    ],
    sourceNote: 'Die Gofals stehen seit rund 450 Jahren im Dienst der Gafyr. Der Entwurf ordnet Luned nach den Porträts als ältere Tante Mareds und Eluned als Mareds Tochter ein. Mareds mögliches Vogtamt bleibt offen.',
  }),
  family({
    slug: 'caws', name: 'Caws', patron: 'Gafyr', portraits: CAWS_PORTRAITS,
    figureLabel: 'Käsemacherin der Familie Caws', seat: 'Gwaulwyn', head: 'goronvy-caws',
    summary: 'Die wohlhabende Bürgerfamilie Caws stammt aus Gwaulwyn im Herrschaftsgebiet der Gafyr und besitzt einen Ziegenhof mit Käserei. Familienoberhaupt und Käsemeister Goronvy Caws ist Bürgermeister von Gwaulwyn.',
    people: [
      {
        id: 'goronvy-caws', name: 'Goronvy Caws', sex: 'male', status: 'alive',
        title: 'Familienoberhaupt · Käsemeister · Bürgermeister von Gwaulwyn',
        bio: 'Goronvy Caws führt die Familie, ist Käsemeister und amtiert als Bürgermeister von Gwaulwyn. Bedwyr und Morys sind seine Söhne, Eirwyn ist seine Enkelin.',
        previous: {
          title: 'Familienoberhaupt · Käsemeister',
          bio: 'Goronvy Caws führt die Familie und ist Käsemeister. Bedwyr und Morys sind seine Söhne, Eirwyn ist seine Enkelin.',
        },
      },
      { id: 'bedwyr-caws', name: 'Bedwyr Caws', sex: 'male', status: 'alive', title: 'Ältester Sohn · Ziegenhof', bio: 'Bedwyr ist Goronvys ältester Sohn und mit dem Ziegenhof der Familie verbunden. Eirwyn ist seine Tochter.' },
      { id: 'morys-caws', name: 'Morys Caws', sex: 'male', status: 'alive', title: 'Zweiter Sohn · Küchenmeister des Hauses Gafyr', bio: 'Morys ist Goronvys zweiter Sohn. Als Küchenmeister des Hauses Gafyr verbindet er die Familie mit dem Haushalt der Gafyrs.' },
      { id: 'eirwyn-caws', name: 'Eirwyn Caws', sex: 'female', title: 'Tochter von Bedwyr Caws', bio: 'Eirwyn ist die Tochter Bedwyrs und Enkelin Goronvys. Ihr Porträt zeigt sie mit einem Laib Käse. Ein eigener Amtstitel ist offen.' },
    ],
    childrenByParent: { 'goronvy-caws': ['bedwyr-caws', 'morys-caws'], 'bedwyr-caws': ['eirwyn-caws'] },
    sourceNote: 'Die Bildbeschriftungen belegen Goronvys Söhne Bedwyr und Morys sowie Bedwyrs Tochter Eirwyn. Die ergänzende Angabe nennt Gwaulwyn, den Herkunftsort der Bwach, als Herkunft der Caws und bestätigt Goronvy als Bürgermeister.',
  }),
  family({
    slug: 'penwaig', name: 'Penwaig', patron: 'Saethwyr', portraits: PENWAIG_PORTRAITS,
    seat: 'Gwynthor',
    figureLabel: 'Netzfischer der Familie Penwaig',
    summary: 'Alteingesessene Fischereifamilie im Herrschaftsgebiet der Saethwyr. Ihre Betriebe verbinden Fang, Räucherei, Salzerei und Handel.',
    people: [
      { id: 'merfyn-penwaig', name: 'Merfyn Penwaig', sex: 'male', status: 'alive', title: 'Vogt des Hauses Saethwyr', age: 99,
        bio: 'Merfyn ist der Vater von Einion und Bledri und der Großvater von Mererid. Die Bildbeschriftung nennt ihn als 99-jährigen Vogt des Hauses Saethwyr. Patricks Fließtext schreibt Alter und Amt Einion zu.',
        previous: { bio: 'Merfyn ist laut Bildbeschriftung 99 Jahre alt und amtierender Vogt des Hauses Saethwyr.' },
      },
      { id: 'einion-penwaig', name: 'Einion Penwaig', sex: 'male', status: 'alive', ageEstimate: 'in seinen Siebzigern',
        bio: 'Einion ist Merfyns Sohn und Bledris Bruder. Die Bildbeschriftung führt ihn in seinen Siebzigern. Patricks Fließtext nennt ihn als 99-jährigen Vogt des Hauses Saethwyr.',
        previous: { bio: 'Die Bildbeschriftung führt Einion als Angehörigen der Familie in seinen Siebzigern. Sein heutiges Amt und seine nähere Verwandtschaft sind offen.' },
      },
      { id: 'bledri-penwaig', name: 'Bledri Penwaig', sex: 'male',
        bio: 'Bledri ist Merfyns Sohn und Einions Bruder. Mererid ist sein Sohn. Das Porträt zeigt ihn beim Arbeiten an einem Fischernetz.',
        previous: { bio: 'Bledri ist als Angehöriger der Penwaigs überliefert. Das Porträt zeigt ihn beim Arbeiten an einem Fischernetz.' },
      },
      { id: 'mererid-penwaig', name: 'Mererid Penwaig', sex: 'male',
        bio: 'Mererid ist Bledris Sohn und Merfyns Enkel. Das Porträt zeigt ihn mit einem Buch am Hafen. Sein Beruf ist offen.',
        previous: { bio: 'Mererid ist als Angehöriger der Penwaigs überliefert. Das Porträt zeigt ihn mit einem Buch am Hafen. Sein Beruf ist offen.' },
      },
    ],
    childrenByParent: { 'merfyn-penwaig': ['einion-penwaig', 'bledri-penwaig'], 'bledri-penwaig': ['mererid-penwaig'] },
    sourceNote: 'Der Nutzer bestätigt Merfyn als Vater von Einion und Bledri sowie Bledri als Vater von Mererid. Patricks Fließtext nennt Einion als 99-jährigen Vogt. Die Bildbeschriftung nennt Merfyn (99, Vogt) und Einion (in seinen Siebzigern). Die Datierung im Arbeitsstammbaum orientiert sich an der bestätigten Generationenfolge und der Beschriftung. Die widersprüchliche Amtsangabe bleibt dokumentiert.',
  }),
  family({
    slug: 'macrell', name: 'Macrell', patron: 'Saethwyr', rank: 'knight', portraits: MACRELL_PORTRAITS,
    seat: 'Gwynthor',
    figureLabel: 'Seekrieger des Hauses Macrell',
    summary: 'Junges Ritterhaus aus der Seefahrt im Umfeld des Hauses Saethwyr. Ein bürgerlicher Schiffskapitän begründete die Linie nach seinem Ritterschlag.',
    founderTitle: 'Schiffskapitän · Name offen',
    people: [
      { id: 'morcant-macrell', name: 'Morcant Macrell', sex: 'male',
        bio: 'Morcant ist Madocs Vater und Nerys’ Großvater. Sein genaues Amt im Haus Macrell ist offen.',
        previous: { bio: 'Morcant ist als Angehöriger des Hauses Macrell überliefert. Ein Amt und seine genaue Stellung in der Familienlinie sind offen.' },
      },
      { id: 'madoc-macrell', name: 'Madoc Macrell', sex: 'male',
        bio: 'Madoc ist Morcants Sohn und Nerys’ Vater. Die Vorlage zeigt ihn mit einer Seekarte an Bord.',
        previous: { bio: 'Madoc ist als Angehöriger des Hauses Macrell überliefert. Die Vorlage zeigt ihn mit einer Seekarte an Bord.' },
      },
      { id: 'nerys-macrell', name: 'Nerys Macrell', sex: 'female', status: 'alive', title: 'An Bord von Arian Saethwyr',
        bio: 'Nerys ist Madocs Tochter und Morcants Enkelin. Sie ist an Bord von Kapitänin Arian Saethwyrs Schiff. Ihr genauer Bordposten ist offen.',
        previous: { bio: 'Nerys wird Arians Schiff zugeordnet. Arian Saethwyr ist die Kapitänin des bestehenden Schiffskommandos. Nerys’ genauer Bordposten ist offen.' },
      },
    ],
    childrenByParent: { 'morcant-macrell': ['madoc-macrell'], 'madoc-macrell': ['nerys-macrell'] },
    sourceNote: 'Der bürgerliche Schiffskapitän der vor rund 150 Jahren begründeten Ritterlinie bleibt namenlos. Der Nutzer bestätigt Morcant als Vater Madocs und Madoc als Vater von Nerys. Nerys fährt an Bord von Arian Saethwyrs Schiff. Bordrang, Familienoberhaupt und eigener Sitz sind offen.',
  }),
  family({
    slug: 'hwylbren', name: 'Hwylbren', patron: 'Saethwyr', portraits: HWYLBREN_PORTRAITS,
    seat: 'Gwynthor',
    figureLabel: 'Segelmacherin der Familie Hwylbren',
    summary: 'Traditionsreiche Bürger- und Handwerkerfamilie. Die Hwylbrens fertigen und reparieren Segel, Flaggen und Banner und rüsten die Flotte des Hauses Saethwyr aus.',
    people: [
      { id: 'morfudd-hwylbren', name: 'Morfudd Hwylbren', sex: 'female',
        bio: 'Morfudd ist Gwrgans Mutter und Heulwens Großmutter. Ihr Porträt zeigt sie bei einer Näharbeit am Segeltuch.',
        previous: { bio: 'Morfudd ist als Angehörige der Hwylbrens überliefert. Ihr Porträt zeigt sie bei einer Näharbeit am Segeltuch.' },
      },
      { id: 'gwrgan-hwylbren', name: 'Gwrgan Hwylbren', sex: 'male',
        bio: 'Gwrgan ist Morfudds Sohn und Heulwens Vater. Sein Porträt zeigt ihn mit einem Zirkel über dem Entwurf eines Segels.',
        previous: { bio: 'Gwrgan ist als Angehöriger der Hwylbrens überliefert. Sein Porträt zeigt ihn mit einem Zirkel über dem Entwurf eines Segels.' },
      },
      { id: 'heulwen-hwylbren', name: 'Heulwen Hwylbren', sex: 'female',
        bio: 'Heulwen ist Gwrgans Tochter und Morfudds Enkelin. Ihr Porträt zeigt sie bei einer heraldischen Stickarbeit.',
        previous: { bio: 'Heulwen ist als Angehörige der Hwylbrens überliefert. Ihr Porträt zeigt sie bei einer heraldischen Stickarbeit.' },
      },
    ],
    childrenByParent: {
      'morfudd-hwylbren': ['gwrgan-hwylbren'],
      'gwrgan-hwylbren': ['planung-hwylbren-heulwens-erster-bruder', 'planung-hwylbren-heulwens-zweiter-bruder', 'heulwen-hwylbren'],
    },
    sourceNote: 'Die Segelmachertradition der Hwylbren reicht rund 300 Jahre zurück. Der Nutzer bestätigt Morfudd als Mutter von Gwrgan und Gwrgan als Vater von Heulwen. Das Familienoberhaupt und die genaue Lage der Werkstatt sind offen.',
  }),
]);

export function getCeltigernsWachtFamilySource(slug) {
  return CELTIGERNS_WACHT_FAMILY_SOURCES.find(family => family.slug === slug);
}
