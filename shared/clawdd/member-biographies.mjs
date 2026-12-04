const familyId = 'haus-clawdd';
const houseLabel = 'Haus Clawdd';
export const NERYS_CLAWDD_PREVIOUS_BIOGRAPHY_TEXT = 'Nerys ist Madogs Tochter, Cadells jüngere Schwester und Idwals Tante.';

export const CLAWDD_MEMBER_BIOGRAPHY_TEXT = Object.freeze({
  'person-757923a1': 'Rhodri ist Ritterherr des Hauses Clawdd. Sein Sohn Madog und sein Enkel Cadell gehören der im Stammbaum weitergeführten Hauptlinie an.',
  'person-01c63d0e': 'Meurig ist Hauptmann der Bauernsiedlung Llysfael, aus der das Haus Clawdd stammt. Goronvy ist sein Sohn und Rhun sein Enkel.',
  'person-a569353f': 'Die Familienakte nennt Cynan als möglichen Hauptmann der Bergbausiedlung Craithllyn. Die Amtszuordnung ist offen. Hywel ist sein Sohn, Geraint sein Enkel.',
  'person-605e4821': 'Madog ist Ritter und Sohn des Ritterherrn Rhodri. Sein Sohn Cadell gehörte ebenfalls dem Ritterstand an.',
  'person-af749a73': 'Goronvy ist Ritter, Sohn des Hauptmanns Meurig und Vater des Ritters Rhun.',
  'person-77bbf0c2': 'Hywel ist Ritter und Sohn Cynans. Sein Sohn Geraint dient als Knappe.',
  'person-c1f3fd6a': 'Cadell war Ritter und der Sohn Madogs. Er ist in der Familienquelle als verstorben verzeichnet. Sein Todesjahr ist offen.',
  'person-fe6168a8': 'Rhun ist Ritter und Sohn Goronvys. Sein Großvater Meurig ist als Hauptmann von Llysfael überliefert.',
  'person-bbb932ed': 'Geraint ist Knappe und Sohn des Ritters Hywel. Seine jüngere Schwester ist Elinor.',
  'person-7e00e3f6': 'Arianwen ist die Tochter des Ritterherrn Rhodri und die Schwester Madogs. Ihre Ehe ist im Stammbaum verzeichnet. Der Name ihres Ehemanns und das Zielhaus sind offen.',
  'person-293d0591': 'Eleri ist die Tochter des Hauptmanns Meurig und die Schwester Goronvys. Ihre Ehe führt aus der Clawdd-Linie. Das Zielhaus ist offen.',
  'person-ef08df34': 'Mairwen ist Cynans Tochter und Hywels Schwester. Ihre Ehe ist überliefert. Der Name ihres Ehemanns und das Zielhaus sind offen.',
  'person-a4d05d31': `Nerys Clawdd ist eine junge Ritterin. In der Familie gilt sie als das Juwel des Hauses Clawdd, auch wegen ihrer Schönheit. ${NERYS_CLAWDD_PREVIOUS_BIOGRAPHY_TEXT}`,
  'person-bbd054b9': 'Idwal ist Cadells Sohn und Madogs Enkel. Er führt den im Stammbaum markierten Familienzweig weiter.',
  'person-aedc3048': 'Anwen ist Goronvys Tochter, Rhuns jüngere Schwester und die Enkelin Meurigs.',
  'person-1c7e0f80': 'Elinor ist die jüngere Schwester des Knappen Geraint. Ihr Vater ist Hywel Clawdd.'
});

export function createClawddMemberBiography(person, {
  portrait = person.portrait ? `../Stammbäume/${person.portrait}` : '',
  birthInferred = person.extensions?.sourceBirthInferred === true
} = {}) {
  const biographyText = CLAWDD_MEMBER_BIOGRAPHY_TEXT[person.id];
  if (!biographyText) return null;
  return {
    schema: 'aleria.biography-module',
    schemaVersion: 1,
    pageTitle: person.name,
    stats: [
      { label: 'Name', value: person.name },
      { label: 'Familie', value: houseLabel },
      { label: birthInferred ? 'Geburtsjahr (Entwurf)' : 'Geburtsjahr', value: person.birth },
      ...(person.title ? [{ label: 'Einordnung', value: person.title }] : [])
    ],
    biography: {
      portrait,
      biographyTitle: person.title || 'Biografie',
      biographyText,
      documentsTitle: 'Haus und Stammbaum',
      documents: [
        {
          title: 'Personenkarte im Stammbaum',
          icon: '../Stammbäume/assets/images/toolbar/lineage.png',
          text: 'Überlieferte Familienbeziehungen',
          link: `../Stammbäume/Stammbaum.html?family=${familyId}&mode=view&person=${person.id}`
        },
        {
          title: houseLabel,
          icon: '../Stammbäume/assets/images/toolbar/overview.png',
          text: 'Hausgeschichte und Familie',
          link: `../Familien Häuser und Clans/kleinehaeuser.html?haus=${familyId}`
        }
      ]
    }
  };
}
