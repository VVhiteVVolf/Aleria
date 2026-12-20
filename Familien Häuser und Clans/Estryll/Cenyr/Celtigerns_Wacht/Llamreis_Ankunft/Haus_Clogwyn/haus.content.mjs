import { HOUSE_CLOGWYN_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-clogwyn-family.js';
import { createGafyrHouseContent } from '../../../../../modules/house-content/gafyr-ritterhaeuser.mjs';

export const HOUSE_CONTENT = createGafyrHouseContent(HOUSE_CLOGWYN_FAMILY, {
  subtitle: 'Die Hüter der Küste',
  historyTitle: 'Die beiden Ziegen von Morddwr',
  traditionsTitle: '3. Auf See und an Land',
  holdingsTitle: '4. Herrenhaus, Werft und Fischerei',
  location: 'Das befestigte Herrenhaus steht auf der Klippe über dem Hafen von Morddwr.',
  secondaryLocation: {
    title: 'Wohnflügel in Castell Gafyr', pin: 'muos7vubkfbt',
    text: 'Der Küstenkommandant wohnt hier im Dienst des Ritterfürsten. Die Familie nutzt den Flügel bei Besuchen in Gwynthor.'
  },
  profile: {
    origin: 'Fischer und Schiffseigner aus Morddwr', wealth: 'Wohlhabend',
    seat: 'Morddwr · Wohnflügel in Castell Gafyr', knightingPatron: 'Der damalige Ritterfürst der Gafyr',
    milestoneOne: 'Verteidigung Morddwrs gegen einen Piratenüberfall',
    milestoneTwo: 'Übernahme der Küstenwache im Dienst der Gafyr'
  },
  headsNote: 'Während Sir Morfan den Ritterfürsten in Gwynthor berät, führt sein ältester Sohn Sir Madryn die Wache in Morddwr.',
  heirId: 'template-person-1pk087a-g3-2',
  warrior: {
    id: 'template-person-1pk087a-g3-2',
    description: 'Sir Madryn trägt Kettengeflecht und gestaffelte Schulterplatten unter einem kurzen blauen Mantel. Goldene Flechtborten fassen den Wappenrock ein. Auf der Brust stehen sich die Ziegen von Morddwr gegenüber. Die eine Hand ruht auf dem Schwertknauf, in der anderen hält der Hauptmann ein aufgeschossenes Tau.'
  },
  sections: {
    overview: [
      'Wer mit einem Fischerboot nach Morddwr zurückkehrt, sieht schon von See aus das Herrenhaus der Clogwyn auf der Klippe über dem Hafen. Den Rittern, die hier die Küste bewachen, begegnet man auch unten am Kai. Sie fahren selbst zum Fischfang hinaus und verkaufen ihren Fang auf dem Markt.',
      'Seit rund 750 Jahren stehen die Clogwyn im erblichen Ritterdienst der Gafyr. Unter den Ritterhäusern der Herrschaft sind sie die einzigen, deren Ausbildung und Aufgaben sich von Grund auf nach dem Leben auf See richten. Ihr Wahlspruch gilt jedem, der draußen auf dem Wasser in Not gerät.'
    ],
    history: [
      'Lange vor dem Ritterschlag lebten die Clogwyn als Fischer und Schiffseigner an der Nordküste von Celtigerns Wacht. Aus jener Zeit stammt die Geschichte der beiden Ziegen. Ein Fischer aus der Familie hatte gerade abgelegt, als er auf der Klippe eine Ziege bemerkte. Sie schaute seinem Boot so besorgt nach, dass er sich noch weit vor der Küste darüber wunderte.',
      'Erst auf See entdeckte der Fischer die zweite Ziege an Bord. Er wendete und brachte sie nach Morddwr zurück. Als die Tiere einander wiedersahen, gebärdeten sie sich vor Freude so ausgelassen, dass er noch Jahre später davon erzählte.',
      'Um das Jahr 990 überfielen Piraten die Siedlung. Ein Angehöriger der Clogwyn zeichnete sich bei der Abwehr des Angriffs durch Mut und Umsicht aus. Der damalige Ritterfürst schlug ihn zum Ritter und vertraute ihm den Schutz Morddwrs und der umliegenden Küste an. Als die Familie ihr Wappen wählte, erinnerte sie sich an den Fischer und seine ungewöhnliche Passagierin.'
    ],
    traditions: [
      'Die Ritter der Familie lernen an Land und auf den schwankenden Planken eines Schiffes zu kämpfen. Sie sind geübte Schwimmer und erfahrene Seeleute. Sie führen die Wachschiffe, besetzen die Türme und halten die Leuchtfeuer entlang der Küste in Betrieb.',
      'Am Tisch der Clogwyn wird gesungen, Seemannsgarn gesponnen und so mancher derbe Scherz gemacht. Wer in der Familie lieber seine Ruhe hätte, hat es zwischen den gut gelaunten Verwandten bisweilen schwer.'
    ],
    holdings: [
      'Vom befestigten Herrenhaus auf der Klippe überblickt man den Hafen und die Küste zu beiden Seiten der Siedlung. In Morddwr unterhält die Familie eine eigene Fischereiflotte. Auf ihrer kleinen Werft bauen und reparieren die Handwerker Fischerboote und Küstenwachschiffe.',
      'In den Räuchereien und Salzereien machen die Clogwyn einen Teil des Fangs für lange Wege haltbar. Ihre Betriebe verarbeiten auch Meeresfrüchte. Aus den Lagerhäusern am Ort beliefern sie weite Teile der Gafyr-Ländereien und die benachbarten Grenzgebiete.',
      'In Gwynthor steht der Familie ein eigener Flügel in Castell Gafyr zur Verfügung. Dort wohnt der Küstenkommandant dauerhaft. Seine Angehörigen kommen bei Besuchen in der Stadt im selben Flügel unter.'
    ],
    cultureReligion: 'Die Clogwyn gehören zu den Cenyri und zur Alerischen Kirche. Beide lachenden Ziegen auf ihrem meeresblauen Wappen stehen für die Gafyr. Eine wartet auf dem vertrauten Fels, die andere wagt sich aufs Meer. Das Schiff steht für die Clogwyn, die ihre Lehnsherren und deren Angehörige sicher heimgeleiten. Im Lachen der Ziegen liegt die Freude über das Wiedersehen.',
    conflictsAlliances: [
      'Die Küstenwache verfolgt Piraten und geht gegen Schmuggler vor. Zum engsten Kreis der Schutzbefohlenen gehören die Fischer von Morddwr. Viele von ihnen kennen die Ritter seit Jahren von der gemeinsamen Arbeit auf See.',
      'Das Oberhaupt des Hauses bekleidet traditionell das Amt des Küstenkommandanten. Es untersteht unmittelbar dem Ritterfürsten der Gafyr und berät ihn in allen Fragen der Seefahrt.'
    ],
    values: '„Wir bringen euch heim.“ Am deutlichsten zeigt sich, was die Clogwyn darunter verstehen, wenn ein Schiff vor der Küste in Seenot gerät. Dann setzen sie alles daran, die Menschen an Bord zu retten. Die Fischer schätzen ihre Verlässlichkeit ebenso wie die Gastfreundschaft, mit der sie ihnen nach der Heimkehr begegnen.',
    court: 'Sir Morfan Clogwyn führt die Küstenwache und hält sich meist bei Sir Duncan Gafyr in Gwynthor auf. Die Hauptmannschaft von Morddwr liegt seit Jahrhunderten in den Händen der Familie. Heute hat Sir Madryn, Morfans ältester Sohn und Erbe, dieses Amt inne.',
    familyTree: 'Morfan und Eirlys haben fünf Kinder. Madryn und Angharad sind die Eltern von Gwern, Heledd und Rhunedd. Ceredwyn und Ffion haben zwei Kinder, Gwyddyl und Eirian. Aled, Gwennan und Anwen stammen aus der Ehe von Bleddyn und Bronwen. Meleri ist mit Griffin verheiratet, Gwerfina mit Owen.',
    historicalFigures: 'Bleddyn verbindet den Ritterdienst mit dem Amt des Fischereimeisters. Sein Sohn Aled ist Barde. Zu den jüngeren Rittern und Ritterinnen der Familie gehören Gwern, Heledd, Gwyddyl und Eirian. Rhunedd dient als Knappe.'
  },
  biographySummary: {
    overview: 'Hoch über dem Hafen von Morddwr steht das befestigte Herrenhaus der Clogwyn. Seit rund 750 Jahren schützen die Ritter dieser Familie die Nordküste der Grafschaft. Sie führen die Küstenwachschiffe der Gafyr, besetzen die Wachtürme und unterhalten die Leuchtfeuer.',
    history: 'Die Clogwyn stammen von Fischern und Schiffseignern ab. Als Piraten Morddwr überfielen, tat sich einer ihrer Vorfahren bei der Verteidigung der Siedlung hervor. Der Ritterfürst der Gafyr schlug ihn zum Ritter und übertrug ihm die Küstenwache. Ihre Boote und ihr altes Gewerbe behielt die Familie.',
    character: 'Sir Morfan Clogwyn berät Sir Duncan Gafyr in allen Fragen der Seefahrt. Als Küstenkommandant wohnt er überwiegend im Familienflügel von Castell Gafyr in Gwynthor. Sein ältester Sohn und Erbe Sir Madryn ist Hauptmann von Morddwr. Dort kennt man die Clogwyn vom Fischmarkt ebenso gut wie von den Wachschiffen. Bei ihnen wird viel gesungen und bisweilen derb gescherzt. Gerät ein Boot in Seenot, können sich die Fischer auf die Ritter verlassen.',
    customs: 'Der Überlieferung nach begleitete einst eine Ziege einen Fischer der Familie unbemerkt aufs Meer. Ihre Gefährtin schaute dem Boot von der Klippe nach. Als der Fischer umkehrte und die beiden wieder vereinte, war ihre Freude so groß, dass seine Nachfahren die lachenden Tiere ins Wappen aufnahmen. Die Ziegen stehen für die Gafyr, das Schiff für die Clogwyn, die sie heimbringen.',
    holdings: 'Die Familie besitzt eine Fischereiflotte und eine Werft für Fischerboote und Wachschiffe. Ihre Räuchereien und Salzereien versorgen die Herrschaft und die benachbarten Grenzgebiete mit haltbarem Fisch.'
  },
  trivia: [
    'Die beiden Ziegen im Wappen verkörpern die Gafyr. Die Clogwyn selbst haben sich als Segelschiff verewigt.',
    'Auch nach dem Ritterschlag fuhren Angehörige des Hauses weiter mit den Fischern von Morddwr zum Fang hinaus.'
  ]
});
