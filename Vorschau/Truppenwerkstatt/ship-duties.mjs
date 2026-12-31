// Suggested reporting lines and reusable job descriptions. Actual seats and names come from the ship books.
const duties = [
  ['captain', '', 'Schiffskapitän|Schiffskapitänin', 'Kommando', 'role-anchor',
    'Trägt die Verantwortung für Schiff, Besatzung und Auftrag. Entscheidet über Kurs, Manöver und den Einsatz der Mannschaft.', 'Erfahrung in der Schiffsführung'],
  ['first', 'captain', 'Erster Maat', 'Stellvertretung', 'role-horn',
    'Vertritt das Kommando, teilt die Wachen ein und gibt die Befehle an die Mannschaft weiter.', 'Wachdienst und Manöverleitung'],
  ['second', 'captain', 'Zweiter Maat', 'Stellvertretung', 'role-bell',
    'Übernimmt die Ablösung und führt die anvertraute Wache. Unterstützt das Kommando beim Schutz des Schiffs.', 'Wachführung'],
  ['quarter', 'captain', 'Quartiermeister|Quartiermeisterin', 'Offiziersdienst', 'supplies',
    'Prüft die Ladung, führt Buch über Wasser und Proviant und teilt die Vorräte für die Überfahrt ein.', 'Vorratswirtschaft'],
  ['navigation', 'captain', 'Navigator|Navigatorin', 'Offiziersdienst', 'role-compass',
    'Peilt die Küste, trägt den Kurs in die Karte ein und warnt die Schiffsführung vor Untiefen.', 'Kartenkunde und Peilung'],
  ['helm', 'navigation', 'Steuermann|Steuerfrau', 'Fachdienst', 'role-wheel',
    'Hält den befohlenen Kurs und meldet jede Abweichung.', 'Ruderführung'],
  ['lookout', 'navigation', 'Ausguck|Ausguck im Krähennest|Ausguck auf dem Krähennest', 'Fachdienst', 'scouting',
    'Hält nach Segeln, Riffen und Land Ausschau und ruft die Peilung an Deck.', 'Höhensicherheit'],
  ['chaplain', 'first', 'Schiffskaplan|Schiffskaplanin', 'Fachdienst', 'faith',
    'Leitet die Andachten und steht der Mannschaft bei Krankheit und Verlust zur Seite.', 'Seelsorge'],
  ['boatswain', 'first', 'Bootsmann|Bootsfrau', 'Deckleitung', 'role-knot',
    'Leitet die Decksmannschaft und sorgt für den ordnungsgemäßen Zustand von Schiff, Takelage und Ausrüstung.', 'Takelage und Seemannschaft'],
  ['arms', 'second', 'Waffenmeister|Waffenmeisterin', 'Waffenführung', 'arms',
    'Leitet die Verteidigung und prüft Waffen und Schilde vor der Ausgabe.', 'Waffendienst und Ausbildung'],
  ['carpenter', 'boatswain', 'Schiffszimmermann|Schiffszimmerfrau', 'Meisterdienst', 'role-saw',
    'Prüft Rumpf, Deck und Masten und leitet Reparaturen.', 'Schiffszimmerei'],
  ['surgeon', 'first', 'Feldscher|Feldscherin', 'Fachdienst', 'care',
    'Versorgt Kranke und Verwundete und meldet Ausfälle an die Wachführung.', 'Wundversorgung'],
  ['bursar', 'quarter', 'Schiffsmeier|Schiffsmeierin', 'Fachdienst', 'money',
    'Führt die Schiffskasse und rechnet Ausgaben im Hafen ab.', 'Buchführung'],
  ['bard', 'first', 'Schiffsbarde|Schiffsbardin|Schiffsmusikant', 'Fachdienst', 'role-lute',
    'Gibt den Takt beim Hieven vor und pflegt die Lieder der Mannschaft.', 'Gesang oder Instrumentenspiel'],
  ['sailmaster', 'boatswain', 'Segelmeister|Segelmeisterin', 'Meisterdienst', 'role-sail',
    'Prüft Tuch und Tauwerk und leitet das Setzen und Bergen der Segel.', 'Segelführung'],
  ['watch', 'second', 'Wachmeister|Wachmeisterin', 'Wachführung', 'watch',
    'Verteilt die Posten an den Zugängen und nimmt die Wachmeldungen entgegen.', 'Wachdienst'],
  ['knight', 'arms', 'Ritter zur See', 'Ritter', 'role-helmet',
    'Führt die Verteidigung eines Decks und weist die Bewaffneten ein.', 'Ritterschlag und Kampferfahrung an Bord'],
  ['soldier', 'watch', 'Waffenknecht zur See', 'Waffendienst', 'role-pike',
    'Sichert die Zugänge und unterstützt die Wache bei Annäherung fremder Boote.', 'Waffentraining'],
  ['squire', 'knight', 'Knappe zur See|Knappin zur See', 'Ausbildung', 'role-gauntlet',
    'Hält die Ausrüstung bereit und lernt den Wachdienst an Bord.', 'Grundlagen des Waffendienstes'],
  ['page', 'squire', 'Page zur See', 'Ausbildung', 'courier',
    'Überbringt Meldungen und lernt die ersten Handgriffe des Borddienstes.', ''],
  ['scribe', 'quarter', 'Schreiber & Adjutant|Schreiberin & Adjutantin|Schreiber / Adjutant', 'Fachdienst', 'quill',
    'Hält Befehle fest, verfasst Meldungen und führt das Logbuch.', 'Lesen und Schreiben'],
  ['cook', 'quarter', 'Schiffskoch|Schiffsköchin', 'Fachdienst', 'role-stew',
    'Bereitet Mahlzeiten zu und meldet den Tagesbedarf der Kombüse.', 'Kochen auf See'],
  ['provisions', 'quarter', 'Proviantmeister|Proviantmeisterin', 'Meisterdienst', 'role-bread',
    'Prüft die Fässer, lagert Proviant und gibt Tagesrationen aus.', 'Lagerhaltung'],
  ['caulker', 'carpenter', 'Kalfaterer', 'Handwerk', 'works',
    'Dichtet die Planken ab und prüft die Nähte am Rumpf.', 'Kalfatern'],
  ['ropemaker', 'sailmaster', 'Reepschläger / Seiler', 'Handwerk', 'role-knot',
    'Schlägt neues Tauwerk und prüft die Festigkeit der Leinen.', 'Seilerei'],
  ['craft', 'carpenter', 'Seiler & Handwerker', 'Handwerk', 'role-needle',
    'Spleißt gerissene Leinen und setzt Tauwerk und Beschläge instand.', 'Arbeit mit Tauwerk'],
  ['storesHelp', 'provisions', 'Vorratsgehilfe', 'Hilfsdienst', 'role-barrel',
    'Verstaut Vorräte und hilft bei der Ausgabe.', ''],
  ['helper', 'craft', 'Gehilfe', 'Hilfsdienst', 'works',
    'Reicht Werkzeug an und hält Material an der Werkbank bereit.', ''],
  ['senior', 'boatswain', 'Altmatrose', 'Deckaufsicht', 'role-lantern',
    'Führt eine Arbeitsgruppe bei Manövern und weist neue Seeleute ein.', 'Mehrjährige Erfahrung an Deck'],
  ['sailor', 'senior', 'Matrose', 'Decksdienst', 'role-oars',
    'Bedient Segel und Anker, hält Deckswache und hilft beim Aussetzen der Jolle.', 'Sicherer Umgang mit Leinen'],
  ['youth', 'sailor', 'Schiffsjunge', 'Ausbildung', 'learning',
    'Lernt unter Aufsicht das Aufschießen der Leinen und erledigt Botengänge.', '']
];

const profiles = new Map();
for (const [id, parent, titles, rank, icon, description, requirements] of duties) {
  for (const title of titles.split('|')) profiles.set(title, { id, parent, rank, icon, description, requirements });
}

// Personal service specified on the original role cards takes precedence over a proposed branch.
const personalService = new Map([
  ['person--haus-trydar--talon-trydar', 'captain'],
  ['person--haus-beryn--eirlys-beryn', 'captain'],
  ['person--haus-penry--meleri-penry', 'captain'],
  ['person--haus-dyfrgi--una-dyfrgi', 'boatswain'],
  ['person--haus-morgwynt--cadyn-morgwynt', 'captain']
]);

export function shipRoles(ship, vacant = false) {
  return ship.roles.map(({ title, division, seats, description }) => {
    const profile = profiles.get(title);
    if (!profile) throw Error(`Für „${title}“ fehlt die Zuordnung im Schiffsplan.`);
    const duties = ship.id === 'arians-schiff' && profile.id === 'captain'
      ? 'Stimmt die Fahrt mit Anaraut Draig ab. Entscheidet an Bord über Kurs, Manöver und den Einsatz der Mannschaft.'
      : description || profile.description;
    const assignments = vacant ? seats.map(() => null) : seats;
    return { ...profile, title, division, description: duties, seats: assignments,
      reporting: assignments.map(person => personalService.get(person?.id) || profile.parent) };
  });
}
