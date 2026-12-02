import { COEDDU_ART, COEDDU_FORGE_TITLE } from './coeddu-people.mjs';

const service = (key, title, description, clients, scope, terms) => ({
  title, icon: `${COEDDU_ART}/services/${key}.webp`, description: `<p>${description}</p>`, clients, scope, terms
});

export function buildCoedduServices() {
  return {
    title: 'Schwerter und Plattenharnische auf Auftrag',
    introduction: '<p>Die Coeddu nehmen Bestellungen für Schwerter und maßgefertigte Plattenharnische an. Vorrang haben die Aufträge der Draig. Bestellungen der regulären Hausmacht und der Leibgarde werden getrennt geführt. Andere Ritterhäuser können im selben Fachgebiet eine Einzelanfertigung anfragen.</p>',
    services: [
      service('schwertauftrag', 'Ein Schwert in Auftrag geben',
        'Maelyr bespricht, für wen das Schwert bestimmt ist und wie es im Dienst getragen werden soll. Die Werkstatt hält die vereinbarte Ausführung und den Termin fest.',
        'Haus Draig oder ein bestellendes Ritterhaus', 'Eine Schwertanfertigung nach schriftlicher Bestellung', 'Liefertermin und Werklohn nach vereinbartem Auftrag'),
      service('plattenharnisch', 'Plattenharnisch auf Maß',
        'Die Werkstatt nimmt die Maße für den benannten Träger auf. Der Termin zur Zwischenanprobe wird schon bei der Annahme vereinbart, damit vor der Abnahme Zeit für Korrekturen bleibt.',
        'Haus Draig oder ein bestellendes Ritterhaus', 'Ein Plattenharnisch mit Aufmaß und Anprobe', 'Ausführung und Anprobetermine ins Auftragsbuch aufnehmen'),
      service('passform', 'Sitz und Beweglichkeit prüfen',
        'Bei einem bestellten oder vorgelegten Plattenharnisch achtet die Werkstatt auf die Beweglichkeit des Trägers. Passformkorrekturen werden zur Abnahme vermerkt.',
        'Träger eines bestellten oder vorgelegten Plattenharnischs', 'Anprobe und vereinbarte Korrektur am vorgelegten Stück', 'Umfang nach persönlicher Anprobe'),
      service('pruefung-instandsetzung', 'Schwert oder Plattenharnisch instand setzen',
        'Am vorgelegten Stück prüft die Werkstatt Zustand und Aufwand. Der Auftraggeber erfährt vor der Zusage, welche Instandsetzung die Coeddu übernehmen und wann die Arbeit abgeholt werden kann.',
        'Auftraggeber innerhalb des Schmiedeprofils', 'Prüfung und Ausbesserung von Schwertern und Plattenharnischen', 'Zusage nach Sichtung, zusätzliche Arbeiten nur nach Rücksprache'),
      service('draig-regulaer', 'Aufträge für die reguläre Draig-Hausmacht',
        'Schwerter und Plattenharnische für Waffenknechte und Ritter der regulären Hausmacht laufen unter deren eigener Bestellung. Aufmaß und Übergabe werden mit der zuständigen Stelle des Hauses abgestimmt.',
        'Zuständige Stelle für den regulären Draig-Hausdienst', 'Dienstaufträge für Waffenknechte und Ritter', 'Vorrangiger Hausauftrag, mit eigener Liste und Empfangsvermerk'),
      service('draig-leibgarde', 'Aufträge für die Draig-Leibgarde',
        'Bestellungen für den besonderen Gardedienst folgen dem eigenen Muster der Leibgarde. Die Werkstatt führt Maße, Anproben und Übergabe auf der gesonderten Bestellliste der Garde.',
        'Berechtigte Stelle der Draig-Leibgarde', 'Eigene Gardeausführung bei Schwertern und Plattenharnischen', 'Vorrangiger Hausauftrag, gesonderte Freigabe und Abnahme der Leibgarde'),
      service('ritterhaus-auftrag', 'Einzelauftrag eines anderen Ritterhauses',
        'Die Schmiede prüft, ob der gewünschte Auftrag mit den laufenden Verpflichtungen vereinbar ist. Für das bestellende Ritterhaus wird eine eigene Ausführung festgehalten.',
        'Andere Ritterhäuser', 'Schwert oder Plattenharnisch für einen benannten Träger', 'Annahme nach Prüfung freier Werkstattzeit und ausdrücklicher Zusage'),
      service('abnahme-lieferung', 'Abnahme und vereinbarte Übergabe',
        'An der Ausgabe werden Bestellung und Werkstück gemeinsam abgeglichen. Der benannte Empfänger bestätigt die Übernahme. Bei Hausaufträgen geht die Quittung an die jeweils zuständige Stelle.',
        'Auftraggeber oder bevollmächtigte Empfänger', 'Abholung in der Schmiede oder verabredete Übergabe', 'Empfänger und Übergabetermin ergeben sich aus dem Auftrag')
    ],
    process: '<p>Das Kontor schreibt zuerst auf, wer bestellt, für wen gearbeitet wird und wer das Stück abnimmt. Die Werkstatt prüft ihre Termine. Bei Plattenharnischen folgen Aufmaß und Zwischenanprobe. Die letzte Prüfung findet vor der quittierten Übergabe statt.</p>',
    conditions: '<p>Die Draig-Aufträge haben Vorrang. Regulärer Hausdienst und Leibgarde haben eigene Ausführungen und Abnahmen. Das Coeddu-Hausmuster bleibt dem Eigenbedarf der Familie vorbehalten. Andere Ritterhäuser erhalten Einzelangebote nach Umfang und verfügbarer Zeit.</p>',
    footer: COEDDU_FORGE_TITLE
  };
}
