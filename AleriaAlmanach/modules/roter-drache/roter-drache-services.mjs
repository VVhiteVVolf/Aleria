import { DRACHE_SIGN, dracheSceneImage } from './roter-drache-art.mjs';

const kanneIcon = name => `./assets/krumme-kanne/services/${name}.png`;
const horse = '../IconOrdner/Etablissemant Icons/PferdIcon.png';
const service = (title, icon, scope, terms, description) => ({ title, icon, scope, terms, description: `<p>${description}</p>` });

export function buildDracheServices() {
  return {
    schemaVersion: 1, commentThreadKey: 'drache-dienstleistungen', pageTitle: 'Herberge und Dienste',
    image: dracheSceneImage('gaestezimmer'), guildServicesPage: true,
    guildServices: {
      title: 'Herberge und Dienste',
      introduction: '<p>Eira vergibt die Kammern und hält die Belegung fest. Owain nimmt Pferde und Fuhrwerke im Hof an. Mairead klärt besondere Wünsche am Empfang.</p>',
      services: [
        service('Zimmer für die Nacht', kanneIcon('zimmer'), 'Übernachtung · nach freier Kammer', '10 Kupfertaler je Nacht',
          'Eine Schlafstatt mit frischem Leinen und Waschgelegenheit. Eira zeigt bei der Ankunft die freie Kammer.'),
        service('Stellplatz für ein Ross', horse, 'Gastpferd · nach freier Box', 'Bei Übernachtung eingeschlossen',
          'Owain weist im Stall einen geschützten Platz zu. Ohne Übernachtung spricht man den Stellplatz am Hof ab.'),
        service('Pferdepflege und Fütterung', horse, 'Pflege und Futter für ein Pferd', '1 Kupfertaler je Nacht',
          'Iolo versorgt das Gastpferd mit Futter und Wasser und übernimmt die Pflege für die vereinbarte Nacht.'),
        service('Wäschedienst', kanneIcon('waesche'), 'Wäsche für die Weiterreise', '50 Pfennig',
          'Sioned nimmt die Kleidung entgegen und sagt, wann sie wieder abgeholt werden kann.'),
        service('Gepäckaufbewahrung', kanneIcon('gepaeck'), 'Reisegepäck · nach verfügbarem Platz', 'Kostenlos',
          'Eira hält fest, was abgegeben wurde. Das Gepäck wartet bis zur vereinbarten Abholung unter Verschluss.'),
        service('Wagen unterstellen', DRACHE_SIGN, 'Wagenhof · nach freiem Unterstand', 'Mit Owain absprechen',
          'Owain zeigt, wo der Wagen trocken steht und die Zufahrt für die nächste Fuhre frei bleibt.'),
        service('Auftragsvermittlung', DRACHE_SIGN, 'Botengang, Begleitschutz oder Sicherungsauftrag', 'Nach Aufwand und Absprache mit den Ausführenden',
          'Egan weiß, wer gerade in der Gegend unterwegs ist. Ein konkreter Auftrag wird mit den verfügbaren Boten oder Söldnern besprochen.')
      ],
      process: '<p>Bei der Ankunft meldet man sich zuerst am Tresen. Eira nennt verfügbare Kammern. Pferde, Wagen und größere Lasten werden am Hof übernommen.</p>',
      conditions: '<p>Die Stellgebühr für das Gastpferd entfällt bei einer Übernachtung. Pflege und Fütterung sind ein eigener Dienst. Für bessere Kammern und besondere Wünsche nennt Mairead den Preis bei der Absprache.</p>',
      footer: 'Zum Roten Drachen · an der Straße zwischen Gwynthor und Rhosmere'
    }
  };
}
