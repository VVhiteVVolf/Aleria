const almanac = '/AleriaAlmanach/AleriaAlmanach.html';
const tavern = 'zum-roten-drachen-taverne';
const dungeon = 'castell-pendrag-koenigliches-felsverlies';

function almanacPage(entry, kind, key) {
  const thread = encodeURIComponent(`${entry}::${kind}:${key}`);
  return `${almanac}?entry=${entry}&thread=${thread}`;
}

const tavernScene = (key, image) => ({
  image: `/AleriaAlmanach/assets/roter-drache/scenes/${image}-v1.webp`,
  href: almanacPage(tavern, 'session', key),
});
const dungeonScene = key => ({
  image: `/AleriaAlmanach/assets/cenyr-play-regions/castell-pendrag/scenes/${key}-v1.webp`,
  href: almanacPage(dungeon, 'session', key),
});
const accommodation = almanacPage(tavern, 'page', 'drache-dienstleistungen');
const transition = (map, anchor) => ({ map, anchor });

export const floorSources = {
  'roter-drache-erdgeschoss': [
    { anchor: 'eingang', title: 'Eingang zur Schankstube', template: 'raumuebergang', icon: 'tuer',
      fields: { Ziel: 'Schankstube und Tresen', Zugang: 'Von der Hauptstraße Gwynthor–Rhosmere' },
      target: transition('roter-drache-erdgeschoss', 'schankraum') },
    { anchor: 'schankraum', title: 'Schankstube', template: 'hausraum', icon: 'raum',
      fields: { Nutzung: 'Ausschank und Essen', Zuständigkeit: 'Mairead Gochwyr führt den Innenbetrieb' },
      scene: tavernScene('5', 'schankraum') },
    { anchor: 'tresen', title: 'Tresen und Empfang', template: 'hausraum', icon: 'tuer',
      fields: { Nutzung: 'Anmeldung, Kammervergabe und Auskunft', Zuständigkeit: 'Eira · besondere Wünsche bei Mairead',
        Zugang: 'Bei der Ankunft zuerst hier melden' }, service: accommodation },
    { anchor: 'kueche', title: 'Küche', template: 'hausraum', icon: 'raum',
      fields: { Nutzung: 'Zubereitung der Speisen', Zuständigkeit: 'Catrin' }, scene: tavernScene('9', 'kueche') },
    { anchor: 'hinterzimmer', title: 'Hinterzimmer', template: 'hausraum', icon: 'raum',
      fields: { Nutzung: 'Ruhige Gespräche abseits der Schankstube', Zugang: 'Hinter der Schankstube' },
      scene: tavernScene('6', 'hinterzimmer') },
    { anchor: 'privatsalon', title: 'Privatsalon', template: 'hausraum', icon: 'tuer',
      fields: { Nutzung: 'Vereinbarte Besuche', Zugang: 'Nach Absprache' }, scene: tavernScene('7', 'privatsalon') },
    { anchor: 'vorratskammer', title: 'Vorratskammer', template: 'hausraum', icon: 'raum',
      fields: { Nutzung: 'Vorräte für den Küchen- und Schankbetrieb' }, scene: tavernScene('8', 'vorratskammer') },
    { anchor: 'treppe', title: 'Treppe zur Gästeetage', template: 'raumuebergang', icon: 'treppe',
      fields: { Ziel: 'Gästeetage' }, target: transition('roter-drache-gaesteetage', 'treppe') },
  ],
  'roter-drache-gaesteetage': [
    { anchor: 'treppe', title: 'Treppe ins Erdgeschoss', template: 'raumuebergang', icon: 'treppe',
      fields: { Ziel: 'Erdgeschoss · Schankstube und Empfang' }, target: transition('roter-drache-erdgeschoss', 'treppe') },
    { anchor: 'einzelkammer', title: 'Einzelkammer', template: 'gastzimmer', icon: 'bett',
      fields: { Betten: 'Ein Schlafplatz', Tarif: 'Standardübernachtung · 10 Kupfertaler je Nacht',
        Buchungsstelle: 'Eira am Tresen', Zugang: 'Nach freier Kammer' },
      description: 'Die Position im Grundriss zeigt eine mögliche Einzelkammer.',
      scene: tavernScene('10', 'gaestezimmer'), service: accommodation },
    { anchor: 'doppelkammer', title: 'Doppelkammer', template: 'gastzimmer', icon: 'bett',
      fields: { Betten: 'Zwei Schlafplätze', Tarif: 'Den Gesamtpreis bei der Vergabe erfragen',
        Buchungsstelle: 'Eira am Tresen', Zugang: 'Nach freier Kammer' },
      description: 'Die Position im Grundriss zeigt eine mögliche Doppelkammer.',
      scene: tavernScene('10', 'gaestezimmer'), service: accommodation },
    { anchor: 'bessere-kammer', title: 'Bessere Kammer', template: 'gastzimmer', icon: 'bett',
      fields: { Tarif: 'Nach Absprache', Buchungsstelle: 'Mairead Gochwyr am Empfang', Zugang: 'Nach freier Kammer' },
      scene: tavernScene('11', 'luxuszimmer'), service: accommodation },
    { anchor: 'waschplatz', title: 'Waschgelegenheit', template: 'hausraum', icon: 'raum',
      fields: { Nutzung: 'Waschgelegenheit für Übernachtungsgäste' },
      description: 'Die Waschgelegenheit ist belegt. Ihre Lage im Gästeplan ist schematisch.' },
  ],
  'koenigliches-felsverlies-untergeschoss': [
    { anchor: 'zugang', title: 'Abstieg vom Bergfried', template: 'raumuebergang', icon: 'treppe',
      fields: { Ziel: 'Gang im Fels', Zugang: 'Treppe unter dem Bergfried' },
      description: 'Der Grundriss setzt am unteren Treppenabsatz ein.',
      target: transition('koenigliches-felsverlies-untergeschoss', 'gang') },
    { anchor: 'gang', title: 'Gang im Fels', template: 'dungeonraum', icon: 'tuer',
      fields: { 'Sichtbare Merkmale': 'Bögen aus Mauerwerk, freiliegender Burgfels', Verbindungen: 'Treppenabsatz, Seitennischen und Wachstube' },
      scene: dungeonScene('felsverlies-gang') },
    { anchor: 'zelle', title: 'Zelle in der Seitennische', template: 'dungeonraum', icon: 'zelle',
      fields: { 'Sichtbare Merkmale': 'Steinbank, Hocker, Wassereimer und hoch gelegenes Fenster',
        Verbindungen: 'Massive Tür zum Gang im Fels' }, scene: dungeonScene('felsverlies-zelle') },
    { anchor: 'wachstube', title: 'Wachstube', template: 'dungeonraum', icon: 'wache',
      fields: { 'Sichtbare Merkmale': 'Schreibbank und Tisch mit Wachbuch',
        Verbindungen: 'Seitentür am Ende des unteren Gangs' }, scene: dungeonScene('felsverlies-wachstube') },
  ],
};
