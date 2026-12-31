import { ARIAN_SHIP_PAGE } from '../bordorte/arians-mannschaft.mjs';
import { ARIAN_SHIP_NAME } from '../bordorte/arians-schiff.mjs';

export const ARIAN_HIERARCHY_KEY = 'anaraut-arian-ship-hierarchy';

const duties = {
  anführer: 'Trägt die Verantwortung für das Gefolge, entscheidet über den Einsatz und hält die Verbindung zum Marschall. Seine Leute handeln in einem klaren Auftrag und melden Ergebnis und Verluste zurück.',
  leutnant: 'Führt einen Teil des Gefolges, teilt Wachen und Aufgaben ein und vertritt den Anführer im übertragenen Auftrag. Hält Meldungen, Bereitschaft und das Zusammenwirken der Ritter im Blick.',
  ritter: 'Übernimmt bewaffneten Schutz, Erkundung und die Ausführung erteilter Aufträge. Trägt Verantwortung für die ihm anvertrauten Menschen und meldet Gefahren an die Führung.',
  knappe: 'Begleitet den Ritter im Dienst, hält Ausrüstung und Pferde bereit und lernt Führung, Waffendienst und den Umgang mit Verantwortung. Eigenständige Aufgaben bleiben seinem Ausbildungsstand angemessen.',
  page: 'Lernt den Alltag des Gefolges, unterstützt bei Botengängen und einfachen Vorbereitungen. Schutz und Ausbildung gehen einer Verwendung in gefährlichen Aufträgen vor.'
};

export function buildArianShipHierarchy() {
  return { ...structuredClone(ARIAN_SHIP_PAGE), commentThreadKey: ARIAN_HIERARCHY_KEY, commentSequence: [] };
}

export function enrichAnaraut(entry) {
  const intro = entry.pages[0];
  const introduction = '<p>Anaraut Draig ist der Erbe von Celtigerns Wacht und dient als Adjutant des Marschalls. Sein Gefolge steht dort bereit, wo eine Meldung verlässlich geprüft, ein Schutzauftrag übernommen oder eine Entscheidung ohne unnötigen Aufschub ausgeführt werden muss.</p><p>Die Arbeit führt zwischen Hof, Wegen und Dienststellen hindurch: Berichte aufnehmen, die Lage vor Ort klären, gefährdete Menschen schützen und Aufträge mit nachvollziehbarem Ergebnis zurückmelden. Rang und Familienname nehmen den Beteiligten diese Verantwortung nicht ab.</p><p>An Land verbinden Führung, Ritter und Knappen den bewaffneten Dienst mit der Ausbildung der Jüngeren. Zur See trägt Arian Saethwyr das Kommando. Wo ihre Wege zusammenführen, müssen Auftrag und Zuständigkeit ebenso klar sein wie der Kurs: Ein dringender Befehl verträgt keine Ungewissheit darüber, wer ihn ausführt.</p>';
  if (/^Erzählerischer Einstieg:/.test(intro.description || '') || !intro.description) intro.description = introduction;
  else if (!intro.description.includes(introduction)) intro.description += introduction;
  if ((intro.stats || []).every(row => row[1] === 'Wert')) intro.stats = [
    ['Anführer', 'Anaraut Draig'], ['Stellung', 'Erbe von Celtigerns Wacht'], ['Dienst', 'Adjutant des Marschalls'],
    ['Auftrag', 'Verlässliche Meldungen · Schutz · dringende Einsätze'], ['Zur See', `Arian Saethwyr · ${ARIAN_SHIP_NAME}`]
  ];
  const hierarchy = entry.pages.find(page => page.hierarchyPage)?.hierarchy;
  if (hierarchy) {
    const levels = [hierarchy.levels || [], ...(hierarchy.trees || []).map(tree => tree.levels || [])];
    for (const list of levels) for (const level of list) for (const node of level.nodes || []) {
      if (String(node.text || '').trim()) continue;
      const role = String(node.subtitle || '').toLocaleLowerCase('de');
      node.text = Object.entries(duties).find(([key]) => role.includes(key))?.[1]
        || 'Dieser Platz ist noch nicht besetzt. Zuständigkeit und Ausbildung werden bei der tatsächlichen Besetzung festgelegt.';
    }
    if (!hierarchy.description || hierarchy.description === '....') hierarchy.description = 'Anarauts Landgefolge verbindet Führung, Ritter sowie Knappen und Pagen im Dienst für Celtigerns Wacht. Erfahrung wird weitergegeben, Verantwortung nach Auftrag und Ausbildung getragen.';
    if (/Die Gilde ist/.test(hierarchy.chartIntro || '')) hierarchy.chartIntro = 'Die Dienstordnung des Gefolges verbindet Führung, bewaffneten Schutz und Ausbildung. Leere Plätze sind keine zusätzlichen Mitglieder.';
    if (/Gildensatzung/.test(hierarchy.footerNote || '')) hierarchy.footerNote = 'Die Rangfolge des Landgefolges bleibt vom gesonderten Schiffskommando unberührt.';
  }
  const bio = entry.pages.find(page => page.biographyPage);
  if (bio) {
    for (const row of bio.stats || []) {
      if (row[0] === 'Vollständiger Name' && row[1] === 'Anaraut Drag') row[1] = 'Anaraut Draig';
      if (row[0] === 'Titel' && row[1] === 'Kronprinz, Ritter') row[1] = 'Erbe von Celtigerns Wacht · Ritter';
    }
    if (/^Beschreibe Herkunft/.test(bio.description || '')) bio.description = 'Anaraut Draig · Erbe von Celtigerns Wacht und Adjutant des Marschalls.';
    if (/^Beschreibe Herkunft/.test(bio.biography?.biographyText || '')) bio.biography.biographyText = '<p>Als Erbe von Celtigerns Wacht verbindet Anaraut seine Herkunft mit dem Dienst als Adjutant des Marschalls. Das Gefolge unterstützt ihn bei Meldungen, Schutzaufträgen und der Ausführung erteilter Befehle.</p>';
  }
  if (!entry.pages.some(page => page.commentThreadKey === ARIAN_HIERARCHY_KEY)) {
    const landingIndex = entry.pages.findIndex(page => page.landingPage);
    entry.pages.splice(landingIndex + 1, 0, buildArianShipHierarchy());
  }
  return entry;
}
