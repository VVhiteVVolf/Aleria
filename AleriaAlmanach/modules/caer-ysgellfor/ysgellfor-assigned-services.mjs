// Örtliche Dienstzuordnungen vorhandener Figuren. Die Stamm- und Laufzeitakten
// besitzen diese Identitäten. Rollen und Bezugspersonen hier gelten für die Burg.
export const YSGELLFOR_MILITARY_INVESTIGATOR = {
  key: 'gweirlun', name: 'Gweirlun Brândyddyn', worldPersonId: 'person--haus-brandyddyn--gweirlun-brandyddyn',
  familyId: 'haus-brandyddyn', portrait: '/Stammbäume/assets/images/portraits/haus-brandyddyn/gweirlun-brandyddyn-v1.webp',
  title: 'Militärischer Ermittler auf Abordnung',
  bio: 'Gweirlun ist 34 Jahre alt und Waffenknecht der Draig. In Caer Ysgellfor prüft er Meldungen zu Dienstvorfällen, gleicht Wach- und Übergabebücher ab und hört die Beteiligten an. Vor Ort arbeitet er mit Hauptmann Rhydric Argall und berichtet fachlich an Brenric Coeddu.'
};

export const YSGELLFOR_ASSIGNED_SERVICES = [
  {
    key: 'talyfer', name: 'Talyfer Gwyllach', worldPersonId: 'person--haus-gwyllach--talyfer-gwyllach',
    familyId: 'haus-gwyllach', portrait: '/Stammbäume/assets/images/portraits/haus-gwyllach/talyfer-gwyllach-v2.webp',
    title: 'Örtlicher Ermittler',
    bio: 'Talyfer ermittelt in örtlichen Fällen im Auftrag von Hauptmann Rhydric Argall. Er nimmt Anliegen aus dem Burgbereich entgegen und legt seine Berichte Rhydric direkt vor. Seine fachliche Bindung an die Gwyllach bleibt bestehen.'
  },
  {
    key: 'helygae', name: 'Helygae Swyll', worldPersonId: 'person--haus-swyll--helygae-swyll',
    familyId: 'haus-swyll', portrait: '/Stammbäume/assets/images/portraits/haus-swyll/helygae-swyll-v1.webp',
    title: 'Grenzgesandte',
    bio: 'Helygae ist 19 Jahre alt und stammt aus dem Gwynthorer Beamtenhaus Swyll im Lehensdienst der Draig. Sie bringt Erfahrung als Hilfsschreiberin mit. Als Grenzgesandte unter Neala Wyrm übermittelt sie Dienstbriefe, Anliegen und Rückmeldungen zwischen Caer Ysgellfor und Gwynthor. Verbindliche Zusagen legt sie ihrer Dienststelle vor.'
  },
  YSGELLFOR_MILITARY_INVESTIGATOR
];

export const YSGELLFOR_SERVICE_TREES = [
  { id: 'ermittlungen', label: 'Ermittlungen', parentTreeId: 'obrigkeit', levels: [
    ['Örtliche Fälle · unmittelbar unter Hauptmann Rhydric Argall', ['talyfer']],
    ['Dienstvorfälle · fachlich unter Brenric Coeddu', [YSGELLFOR_MILITARY_INVESTIGATOR.key], 1, true]
  ] },
  { id: 'grenzgesandtschaft', label: 'Grenzgesandtschaft',
    levels: [['Unter Gesandtschaftsmeisterin Neala Wyrm', ['helygae']]] }
];
