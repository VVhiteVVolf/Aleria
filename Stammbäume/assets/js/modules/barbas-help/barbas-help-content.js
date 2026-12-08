export const barbasWelcome = Object.freeze({
  id: 'welcome',
  text: 'Ich bin Barbas, der Schreiber! Halte die Maus über ein Werkzeug oder wähle es mit Tab. Wenn du einen neuen Zweig brauchst, zeig ich dir den Strukturassistenten.',
  pose: 'wave'
});

export const barbasDismissal = Object.freeze({
  id: 'dismissal',
  text: 'Na schön! Dann geh ich eben meine Schriftrollen sortieren. Pah!',
  pose: 'offended'
});

export const barbasHintText = Object.freeze({
  'structure-wizard': 'Der Strukturassistent baut das Gerüst. Die von dir eingetragenen Gründernamen bleiben erhalten. Neue Personen heißen etwa Kernmitglied001 oder Unbekannter Partner, bis du sie benennst.',
  'open-tree-generator': 'Baue diese Familienakte geführt oder mit einer Vorlage weiter. Der Assistent zeigt dir, welche Schritte für den aktuellen Stand möglich sind.',
  'start-new-family': 'Hier legst du eine eigene Familienakte an. Du kannst mit einem Gründerpaar anfangen oder eine leere Akte öffnen.',
  'open-lineage-settings': 'Wähle das Gründerpaar und das Wappen, unter dem die Hauptlinie im Baum steht.',
  'open-cadet-create': 'Mit einem Hausknoten kannst du einen Zweig als Seitenhaus markieren und eine vorhandene Familienakte verknüpfen.',
  'open-time-jump-create': 'Ein Zeitsprung markiert fehlende Generationen oder einen größeren zeitlichen Abstand zwischen zwei Abschnitten.',
  'open-time-jump-after-person': 'Beginne einen Zeitsprung bei der gewählten Person. Daran kannst du eine spätere Linie anschließen.',
  'open-time-jump-actions': 'Hier kannst du den Zeitsprung bearbeiten oder seine Linie fortsetzen.',
  'edit-lineage-time-gap': 'Hier bearbeitest du die Zeitlücke direkt unter dem Hauswappen.',
  'open-person-create': 'Lege eine einzelne Person an. Ihre Verbindungen kannst du anschließend im Baum hinzufügen.',
  'open-person-edit': 'Hier bearbeitest du die Daten der gewählten Person, etwa Namen, Titel und Lebensdaten.',
  'open-related-person': 'Lege eine Person an und verbinde sie im selben Schritt mit der ausgewählten Person.',
  'open-relation-actions': 'Hier fügst du etwa Kinder, Ehen, Verlobungen oder Vormundschaften hinzu und pflegst bestehende Verbindungen.',
  'open-person-biography': 'Hier bekommt die gewählte Person ihre eigene Biographie mit Abschnitten und Zusatzinformationen.',
  'open-house-biography': 'Hier öffnest du die Clanbeschreibung und kannst im Bearbeitungsmodus ihre Inhalte pflegen.',
  'open-almanach-characters': 'Suche eine bestehende Person aus dem Aleria Almanach und ordne sie deiner Familienakte zu.',
  'open-local-drafts': 'Öffne eine Familienakte, die auf diesem Gerät als Entwurf gespeichert ist.',
  'open-family-save': 'Lege diese Akte mit einem Namen im lokalen Familienregister ab, damit du sie später wiederfindest.',
  'cloud-save': 'Veröffentliche die Änderungen dieser Familienakte. Auch betroffene Gegenakten können Teil derselben Speicherung sein.',
  'cloud-reset-origin': 'Hole den Stand der Projektfassung zurück. Prüfe vorher, ob du deine lokalen Änderungen noch brauchst.',
  'toggle-orientation': 'Drehe die Leserichtung des Stammbaums zwischen senkrecht und waagerecht.',
  'open-line-colors': 'Passe die Farben der Beziehungslinien an. Die Legende zeigt dir, was jede Linie bedeutet.',
  'fit-chart': 'Passe den sichtbaren Baum in den verfügbaren Ausschnitt ein.',
  'zoom-chart-in': 'Vergrößere die Darstellung, damit du einzelne Karten besser lesen kannst.',
  'zoom-chart-out': 'Verkleinere die Darstellung, um mehr vom Baum zu sehen.',
  'person-search': 'Suche nach einer Person in dieser Akte. Wähle einen Treffer, um zu ihrer Karte zu springen.',
  'undo': 'Nimm die letzte Änderung in der geöffneten Akte zurück.',
  'redo': 'Stelle eine zurückgenommene Änderung wieder her.',
  'export-png': 'Speichere die Baumansicht als hochauflösendes Bild.',
  'export-family-bundle': 'Lade den Stammbaum mit seinen Bildern als ZIP-Paket herunter. Das ist praktisch zum Sichern oder Weitergeben.',
  'trigger-bundle-import': 'Öffne ein zuvor exportiertes Stammbaumpaket mit seinen Bildern.',
  'trigger-import': 'Öffne eine ältere Stammbaumdatei im JSON-Format.',
  'tree-generator-commit-phase-1': 'Übernimm die Angaben zur Familienakte und gehe weiter zum Gründerpaar.',
  'tree-generator-commit-phase-2': 'Lege das Gründerpaar als Anfang der neuen Stammlinie an.',
  'structure-wizard-next': 'Die Angaben bleiben im Assistenten erhalten. Die Familienakte ändert sich erst, wenn du den fertigen Entwurf übernimmst.',
  'structure-wizard-back': 'Gehe zum vorherigen Schritt zurück, um dort deine Angaben zu ändern.',
  'tree-generator-select-guided-mode': 'Füge Kinder und Verbindungen Schritt für Schritt selbst hinzu.',
  'tree-generator-select-automatic-mode': 'Lass dir eine Struktur vorschlagen und prüfe sie in der Vorschau, bevor du sie übernimmst.',
  'tree-generator-preview-automatic': 'Erzeuge eine Vorschau zum Durchsehen. Änderungen am Stammbaum werden erst beim Übernehmen angelegt.',
  'tree-generator-accept-automatic': 'Übernimm die angezeigte Vorlage in die Familienakte.',
  'tree-generator-reveal-time-jump': 'Trage einen zeitlichen Abstand ein, wenn die nächste belegte Generation später beginnt.',
  'tree-generator-toggle-child-form': 'Öffne die Eingabefelder für die nächste Person dieser Linie.',
  'tree-generator-delegate-marriage': 'Öffne die vorhandenen Beziehungsaktionen, um eine Ehe oder Verlobung für diese Person anzulegen.',
  'tree-generator-delegate-cadet': 'Schließe diesen Zweig mit einem Hausknoten ab. Eine andere Familienakte kann dort verknüpft werden.',
  'tree-generator-next-generation': 'Gehe eine Generation weiter, sobald die vorherige bereit ist.'
});

const menuHints = Object.freeze({
  'Ansicht': 'Hier stellst du die Ausrichtung und die Farben deiner Baumansicht ein.',
  'Baum & Personen': 'Hier findest du Gründerpaar, Hausknoten, Zeitsprünge und Werkzeuge zum Anlegen von Personen.',
  'Familie': 'Hier öffnest du Entwürfe, bearbeitest die Clanbeschreibung, baust die Akte weiter oder legst eine neue Familie an.',
  'Import & Export': 'Hier sicherst du deine Akte mit Bildern, öffnest eine vorhandene Datei oder lädst die Baumansicht als Bild herunter.'
});

export const barbasAnchorSelector = '[data-help-anchor], [data-action], [data-toolbar-menu] > summary, #person-search';

export function getBarbasHint(anchor) {
  if (!anchor) return null;
  const id = anchor.dataset.helpAnchor || anchor.dataset.action || anchor.id;
  const text = barbasHintText[id];
  if (typeof text === 'string') {
    return { id, text, pose: id === 'structure-wizard' ? 'scroll' : 'writing' };
  }
  if (anchor.matches('[data-toolbar-menu] > summary')) {
    const text = menuHints[anchor.textContent.trim()];
    return text ? { text, pose: 'scroll' } : null;
  }
  if (id === 'relation-action' || id === 'tree-node-action') {
    const detail = anchor.querySelector('small')?.textContent.trim();
    if (detail) return { text: detail, pose: 'scroll' };
  }
  return null;
}
