import { BARBER_SIGN, BARBER_TITLE, serviceIcon } from './barbierstube-layout.mjs';

export const BARBER_SERVICES = [
  {
    id: 'rasur', title: 'Rasur',
    description: 'In der Marktstube schlägt Dyfan die Seife auf und legt ein frisches Tuch bereit. Wer mit dem Wagen früh aufbrechen muss, kann sich bei Emlyn am Fuhrhof zum selben Preis rasieren lassen.',
    scope: 'Eine Rasur in der Stube oder am Fuhrhof', terms: '2 Kupfertaler'
  },
  {
    id: 'bartschnitt', title: 'Bartschnitt',
    description: 'Madog kämmt den Bart aus und zeigt mit dem Kamm, wie viel Länge er abnehmen würde. Erst wenn der Gast nickt, greift er zur Schere und bringt auch den Schnurrbart in Form.',
    scope: 'Ein Bartschnitt samt Schnurrbart', terms: '3 Kupfertaler'
  },
  {
    id: 'haarschnitt', title: 'Haarschnitt',
    description: 'Ein Leinentuch kommt um die Schultern. Llio kürzt das Haar nach Wunsch und reicht zum Schluss einen kleinen Spiegel, damit der Gast auch den Schnitt im Nacken sehen kann.',
    scope: 'Ein Haarschnitt für eine Person', terms: '3 Kupfertaler'
  },
  {
    id: 'rosenpflege', title: 'Bartpflege nach ishtaranischer Art',
    description: 'Sioned gibt ein paar Tropfen Rosenwasser in die kupferne Schale. Sie legt ein warmes Tuch um den Bart, lässt es eine Weile ruhen und kämmt dann den weichen Bart Strähne für Strähne aus.',
    scope: 'Eine Bartpflege mit warmem Tuch und Rosenwasser', terms: '4 Kupfertaler'
  },
  {
    id: 'hausbesuch', title: 'Hausbesuch mit Rasur',
    description: 'Wer den Weg zum Markt scheut, lässt Merfyn ausrichten, wann es passt. Seine Leute bringen Seife, Schale und frisches Leinen mit. Ein Stuhl am hellen Fenster genügt.',
    scope: 'Ein Besuch in Gwynthor einschließlich Rasur', terms: '6 Kupfertaler'
  },
  {
    id: 'rosenwasser', title: 'Rosenwasser nachfüllen',
    description: 'An der Theke füllt Arianell Sioneds Rosenwasser in einen mitgebrachten Flakon. Dafür darf man gleich zu ihr kommen, auch wenn auf der Wartebank kein Platz mehr frei ist.',
    scope: 'Eine Füllung für einen kleinen, sauberen Flakon', terms: '1 Kupfertaler'
  }
];

export function buildBarberServicesPage() {
  return {
    schemaVersion: 1, pageTitle: 'Dienstleistungen', commentThreadKey: 'branwydd-dienstleistungen',
    guildServicesPage: true,
    guildServices: {
      headerIcon: BARBER_SIGN,
      title: 'Schere, Kamm und Rosenwasser',
      introduction: '<p>Den ersten Stammgast des Tages begrüßt Iorath noch immer selbst. Wer warten muss, nimmt unter dem langen Kamm auf der Bank Platz und kann von dort den Händlern beim Aufbau ihrer Stände zusehen.</p>',
      services: BARBER_SERVICES.map(service => ({ ...service, icon: serviceIcon(service.id) })),
      process: '<p>In der Stube genügt ein Wort an der Theke. Am Fuhrhof fragt Cynog zuerst nach der Abfahrtszeit. Für einen Hausbesuch lässt man Namen, Weg und gewünschte Stunde bei Catrin eintragen.</p>',
      conditions: '<p>Beim Hausbesuch ist die Rasur im Preis enthalten. Das Rosenwasser für die Bartpflege gehört ebenfalls zum Dienst. Nur die Füllung für daheim zahlt man eigens.</p>',
      footer: `${BARBER_TITLE} · Haus Brânwydd am Markt von Gwynthor`
    }
  };
}
