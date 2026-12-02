import { publication } from '../../../Zeitungen/data/schwarzbote-gwynthor/edition.mjs';
import { buildTradingPostHierarchy } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { SCHWARZBOTE_EMBLEM, schwarzboteSceneImage } from './schwarzbote-location.mjs';

const silhouettes = './assets/federkiel-gwynthor/roles';
const authors = Object.fromEntries(publication.authors.map(author => [author.id, author]));

function member(id) {
  const { name, role, beat, portrait, biography } = authors[id];
  return {
    id, title: name, subtitle: beat, portrait: `..${portrait}`,
    details: [{ label: 'Amt', value: role }, { label: 'Ressort', value: beat }],
    text: biography.map(paragraph => `<p>${paragraph}</p>`).join('')
  };
}

function vacancy(id, title, duty, type) {
  return { id, title, subtitle: 'Unbesetzt', text: `<p>${duty}</p>`,
    portrait: `${silhouettes}/silhouette-${type}-v1.webp` };
}

function row(label, nodes, columns = Math.min(3, nodes.length)) {
  return { label, nodes, columns };
}

const leadership = {
  id: 'leitung', label: 'Leitung', levels: [
    row('Herausgabe und Chefredaktion', [member('bors-brwyn')]),
    row('Unterstützung der Leitung', [
      vacancy('stellvertretung', 'Stellvertretende Chefredaktion', 'Hält die redaktionellen Entscheidungen fest und vertritt Bors Brwyn bei der Zusammenstellung der Ausgabe.', 'leitung'),
      vacancy('hausverwaltung', 'Hausverwaltung', 'Verantwortet Räume, Beschaffung und die Abrechnung zwischen Redaktion und Betrieb.', 'leitung'),
      vacancy('sekretariat', 'Redaktionssekretariat', 'Verwaltet die Gesprächsbitten, das Eingangsregister und die Schriftstücke der Leitung.', 'schreibdienst')
    ])
  ]
};

const editors = {
  id: 'redaktion', label: 'Redaktion', parentTreeId: leadership.id, levels: [
    row('Tagesredaktion', [vacancy('dienstleitung', 'Leitung der Tagesredaktion', 'Ordnet eingehende Meldungen, bespricht die Titelseite und hält die Abgaben für Satz und Druck zusammen.', 'leitung')]),
    row('Die fünf bekannten Stimmen', Object.keys(authors).filter(id => id !== 'bors-brwyn').map(member)),
    row('Weitere Ressorts und redaktionelle Prüfung', [
      vacancy('stadt', 'Stadtreportage', 'Sammelt Meldungen in Gwynthor und spricht mit Betroffenen und Augenzeugen.', 'schreibdienst'),
      vacancy('politik', 'Politische Berichterstattung', 'Verfolgt Entscheidungen der Grafschaft und sammelt Stellungnahmen der Beteiligten.', 'schreibdienst'),
      vacancy('handel', 'Handel und Handwerk', 'Berichtet von Zünften, Werkstätten und Veränderungen auf den Märkten.', 'schreibdienst'),
      vacancy('quellen', 'Quellenprüfung', 'Vergleicht Zeugenaussagen und Schriftstücke, bevor aus einer Behauptung eine Meldung wird.', 'schreibdienst'),
      vacancy('bildredaktion', 'Bildredaktion', 'Wählt Bildvorlagen für die Ausgabe und stimmt den Platz im Druckbogen mit der Setzerei ab.', 'schreibdienst'),
      vacancy('redaktionslehre', 'Redaktionslehrstelle', 'Fertigt Abschriften an und begleitet eine erfahrene Feder bei der Vorbereitung von Berichten.', 'schreibdienst')
    ])
  ]
};

const correspondence = {
  id: 'korrespondenz', label: 'Grafschaftskorrespondenz', parentTreeId: editors.id, levels: [
    row('Leitung des Nachrichtenaustauschs', [vacancy('korrespondenzleitung', 'Leitung der Grafschaftskorrespondenz', 'Bündelt Meldungen aus Celtigerns Wacht und vereinbart mit den örtlichen Redaktionen, welche Berichte gemeinsam aufgegriffen werden.', 'leitung')]),
    row('Verbindungen zu den Ortsausgaben', ['Abergwint', 'Rhosmere', 'Castellbryn'].map(place =>
      vacancy(`verbindung-${place.toLowerCase()}`, `Verbindung nach ${place}`,
        `Tauscht Meldungen mit der eigenständigen Ausgabe in ${place} aus und klärt Rückfragen der Gwynthorer Redaktion.`, 'schreibdienst'))),
    row('Meldungen aus dem Umland', [
      vacancy('bannkreis', 'Bannkreisberichte', 'Sammelt Meldungen aus den Orten vor Gwynthor und hält fest, von wem jede Nachricht stammt.', 'schreibdienst'),
      vacancy('landorte', 'Berichte aus den Landorten', 'Hält Verbindung zu Märkten, Herbergen und anderen Anlaufstellen abseits der großen Städte.', 'schreibdienst'),
      vacancy('meldungsregister', 'Meldungsregister', 'Ordnet Abschriften, Antworten und versandte Meldungen nach Ort und Ausgabe.', 'schreibdienst')
    ])
  ]
};

const print = {
  id: 'druck', label: 'Satz, Druck und Archiv', parentTreeId: leadership.id, levels: [
    row('Produktionsleitung', [vacancy('produktion', 'Leitung der Druckerei', 'Plant mit der Redaktion die Auflage, prüft den letzten Abzug und gibt den Druck frei.', 'leitung')]),
    row('Werkstattaufsicht', [
      vacancy('satzmeister', 'Satzmeisteramt', 'Teilt die Texte auf Druckbögen auf und überwacht den Satz der Überschriften.', 'werkdienst'),
      vacancy('druckmeister', 'Druckmeisteramt', 'Plant die Arbeit an den Pressen und prüft Druckschwärze, Papier und Auflage.', 'werkdienst'),
      vacancy('bildschnitt', 'Holzschnitt und Druckstöcke', 'Überträgt gezeichnete Vorlagen auf Druckstöcke und prüft ihren Abdruck.', 'werkdienst')
    ]),
    row('Werkstattstellen', [
      vacancy('setzer', 'Setzerei', 'Setzt die Lettern nach Vorlage und korrigiert beanstandete Zeilen.', 'werkdienst'),
      vacancy('abzug', 'Korrekturabzüge', 'Zieht die ersten Abzüge und gibt die Korrekturen an die Setzerei zurück.', 'werkdienst'),
      vacancy('pressen', 'Pressendienst', 'Bedient die Presse und legt die Druckbögen zum Trocknen aus.', 'werkdienst')
    ]),
    row('Belegexemplare und Material', [
      vacancy('archiv', 'Ausgabenarchiv', 'Verwahrt Belegexemplare und bereitet ältere Ausgaben für die spätere Lektüre vor.', 'schreibdienst'),
      vacancy('material', 'Papier- und Farbenlager', 'Hält Papier, Druckschwärze und Ersatzlettern für den nächsten Druck bereit.', 'werkdienst')
    ])
  ]
};

const distribution = {
  id: 'vertrieb', label: 'Verlag und Botendienst', parentTreeId: leadership.id, levels: [
    row('Auflagenverteilung', [vacancy('vertriebsleitung', 'Verlags- und Vertriebsleitung', 'Legt die Bündel für Verkauf und Zustellung fest und klärt fehlende oder verspätete Lieferungen.', 'leitung')]),
    row('Aufsicht und Ausgabeschalter', [
      vacancy('verkauf', 'Meldeschalter und Verkauf', 'Nimmt Hinweise entgegen und gibt die frisch gedruckte Ausgabe an Besucher aus.', 'schreibdienst'),
      vacancy('bestellungen', 'Bestellungen und Abrechnung', 'Vermerkt Bestellungen, Verkaufserlöse und offene Lieferungen.', 'schreibdienst'),
      vacancy('botenaufsicht', 'Aufsicht des Botendienstes', 'Teilt die Zustellwege ein und gleicht Übergaben mit dem Druckhof ab.', 'postkurier')
    ]),
    row('Ausgabe und Zustellung', [
      vacancy('stadtboten', 'Stadtbotendienst', 'Bringt die Bündel zu den Verkaufsstellen und Ausrufern in Gwynthor.', 'postkurier'),
      vacancy('landboten', 'Landbotendienst', 'Bringt die Gwynthorer Ausgabe ins Umland und nimmt Antworten für die Redaktion mit.', 'postkurier'),
      vacancy('ladehof', 'Ladehof und Bündelung', 'Zählt, bindet und kennzeichnet die Bündel vor der Übergabe an die Boten.', 'werkdienst'),
      vacancy('strassenverkauf', 'Ausrufer und Straßenverkauf', 'Verkauft einzelne Bögen im Stadtgebiet und meldet übrig gebliebene Exemplare.', 'postkurier')
    ])
  ]
};

export function buildSchwarzboteHierarchy() {
  return {
    ...buildTradingPostHierarchy({
      title: 'Die Hauptzentrale in Gwynthor', subtitle: 'Der Schwarzbote · Celtigerns Wacht',
      description: '<p>Bors Brwyn führt das Haus. Neben den fünf bekannten Schreibenden sind Stellen für die Tagesredaktion, die Korrespondenz der Grafschaft, den Druck und die Verteilung vorgesehen.</p>',
      emblem: SCHWARZBOTE_EMBLEM, sideImage: schwarzboteSceneImage('redaktionssaal'),
      motto: 'Nachrichten, Gerüchte und Wahrheiten',
      details: [{ label: 'Standort', value: 'Gwynthor-Stadt' }, { label: 'Zuständigkeit', value: 'Celtigerns Wacht' }],
      chartTitle: 'Redaktion und Betrieb', chartIntro: 'Wähle einen Bereich und öffne eine Karte, um Aufgaben oder Lebenslauf zu lesen.',
      footerNote: 'Die Silhouetten kennzeichnen unbesetzte Stellen.',
      trees: [leadership, editors, correspondence, print, distribution]
    }),
    nodeDisplayMode: 'avatars'
  };
}
