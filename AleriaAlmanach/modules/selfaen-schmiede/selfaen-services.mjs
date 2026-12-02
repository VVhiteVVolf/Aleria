import { paragraphs, SELFAEN_ART, SELFAEN_WORKSHOP_TITLE } from './selfaen-details.mjs';

export const SELFAEN_SERVICES = [
  {
    id: 'pruefung', title: 'Prüfung und Kostenvoranschlag',
    description: 'Die Werkstatt sieht das Stück bei ruhigem Licht an, prüft belastete Stellen und hält fest, was erhalten werden kann. Der Auftraggeber erhält einen Vorschlag für Arbeit, Preis und Termin.',
    clients: 'Jede Kundschaft mit mitgebrachtem Stück', scope: 'Eine kurze Prüfung eines einzelnen Werkstücks',
    terms: '5 Kupfertaler. Wird bei anschließender Reparatur desselben Stücks angerechnet.'
  },
  {
    id: 'reparatur-liturgie', title: 'Liturgisches Gerät instand setzen',
    description: 'Eurig untersucht lockere Leuchterfüße, beschädigte Ösen oder klemmende Deckel. Er stimmt ab, ob er die ursprüngliche Verbindung erhalten oder ein Teil neu anfertigen soll.',
    clients: 'Kirchen und Kapellen', scope: 'Eine kleine Reparatur an einem zugänglichen Einzelteil',
    terms: 'Ab 14 Kupfertalern. Neue Kettensätze, Versilberung und Arbeiten an mehreren Stellen nach Angebot.'
  },
  {
    id: 'reliquienfassung', title: 'Reliquienfassung nach Maß',
    description: 'Maelion sieht sich eine leere alte Fassung oder die vom Auftraggeber freigegebene Maßvorlage an. Er vereinbart Gehäuse, Auskleidung und Zugriff für die spätere Pflege. Über die Aufnahme des Inhalts entscheidet die Kirche.',
    clients: 'Kirchen mit bestätigtem Auftrag', scope: 'Aufmaß, Entwurf und Fertigung einer einzelnen Metallfassung',
    terms: '25 Kupfertaler für Aufmaß und Entwurf, bei Fertigung angerechnet. Werkpreis nach Größe und Material.'
  },
  {
    id: 'siegelarbeit', title: 'Siegelmatrize und Weihezeichen fertigen',
    description: 'Morys überträgt das freigegebene Zeichen auf die Arbeitsfläche. Ein Probeabdruck muss auch nach dem Abnehmen der Matrize sauber lesbar sein. Eirfyd notiert die bestätigte Vorlage für eine spätere Nachbestellung.',
    clients: 'Bevollmächtigte Auftraggeber für kirchliche Zeichen', scope: 'Entwurf nach Vorlage, einfache Matrize und Probeabdruck',
    terms: 'Ab 48 Kupfertalern. Mehrteilige Zeichen und zusätzliche Marken nach gesondertem Angebot.'
  },
  {
    id: 'klerikerklinge', title: 'Klinge für Kleriker im Waffendienst',
    description: 'Iorwerin bespricht mit der tragenden Person Griff, Ausführung und die passende gewöhnliche Waffengattung. Eine zurückhaltende Gravur am Knauf oder an der Parierstange kann in den Auftrag aufgenommen werden.',
    clients: 'Kleriker im Waffendienst und ihre Auftraggeber', scope: 'Eine Waffe auf Basis der vereinbarten Standardausführung',
    terms: 'Basiswaffe nach Güterregister oder Werkstattangebot. Aufmaß und Sonderarbeit werden vor Beginn gesondert berechnet.'
  },
  {
    id: 'klerikerharnisch', title: 'Harnisch für Kleriker im Waffendienst',
    description: 'Iorwerin nimmt das Maß über dem vorgesehenen Unterzeug und bestimmt, welche gewöhnliche Rüstung zum Gebrauch passt. Beim nächsten Termin prüft er, ob der Träger sich darin hinknien und wieder aufrichten kann. Die Zier auf Wunsch bleibt flach und schlicht.',
    clients: 'Kleriker im Waffendienst und ihre Auftraggeber', scope: 'Ein Maßharnisch nach vereinbarter Bauart mit Anproben',
    terms: '80 Kupfertaler für die erste Maßarbeit. Bauart, Material, weitere Anproben und Gesamtpreis werden im Auftrag ausgewiesen.'
  },
  {
    id: 'passform', title: 'Passform, Verschlüsse und Riemen',
    description: 'Die Werkstatt prüft anhand des vorhandenen Unterzeugs, wo ein Riemen zieht oder eine Kante scheuert. Eine kleine Korrektur lässt sich bei der Abholung gemeinsam überprüfen.',
    clients: 'Träger vorhandener Rüstungen', scope: 'Anprobe und eine begrenzte Änderung an einer Stelle',
    terms: 'Ab 12 Kupfertalern. Ersatz größerer Teile und umfassende Anpassungen nach Angebot.'
  },
  {
    id: 'beschlaege', title: 'Truhen- und Türbeschläge anpassen',
    description: 'Für eine Truhe, ein Kirchenfach oder eine leichte Tür prüft die Werkstatt Maße und vorhandene Bohrungen. Eirfyd hält fest, welche Maße der Auftraggeber bei einer späteren Ersatzbestellung angeben muss.',
    clients: 'Stadtbewohner, Kirchen und Handwerksbetriebe', scope: 'Ein kleiner Beschlag nach Muster oder Maß',
    terms: 'Ab 3 Kupfertalern für die Anpassung. Werkstück und Einbau werden gesondert berechnet.'
  }
];

export function buildSelfaenServices() {
  return {
    title: 'Dienstleistungen · Erhalt und Maßarbeit',
    introduction: paragraphs('In der Annahme wird zuerst festgehalten, wie das Stück gebraucht wird. Die Werkstatt vereinbart bei Reparaturen, welche alten Teile bleiben können. Für kirchliche Fassungen, Siegel und Ausrüstung bespricht sie die Vorlage mit dem zuständigen Auftraggeber.'),
    services: SELFAEN_SERVICES.map(({ id, title, description, clients, scope, terms }) => ({
      title, icon: `${SELFAEN_ART}/services/${id}.webp`, description: paragraphs(description), clients, scope, terms
    })),
    process: paragraphs('Eirfyd vermerkt den Zustand, die vereinbarte Arbeit und die Abholung im Auftragsbuch. Bei einer Maßarbeit folgen Aufmaß und Probe. Bei der Übergabe gehen Werkstatt und Auftraggeber die vermerkten Arbeiten gemeinsam durch.'),
    conditions: paragraphs('Die Einstiegspreise gelten für den beschriebenen Umfang. Änderungen, zusätzliches Material und Lieferungen werden vorher vereinbart. Zur Annahme von kirchlichen Zeichen und Fassungen gehört die Bestätigung der Vorlage durch den Auftraggeber.'),
    footer: `${SELFAEN_WORKSHOP_TITLE} · Gwynthor · Im Dienst der Eneiniog`
  };
}
