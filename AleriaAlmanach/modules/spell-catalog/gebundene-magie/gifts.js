import { rite, strike, save, ward, remove, condition } from './form.js';

// Domain rites are kept separate from borrowed spells. Their section is the patron ID.
export const gifts = [
  rite('quellsegen', 'Nimues Quellsegen', 2, 'A', 'Berührung', '2 Beiträge des Ziels', 'Schutz',
    'Reines Wasser löscht Flammen und schützt die Haut',
    'Streiche dem Ziel klares Wasser über die Stirn. Brennend endet sofort. Ein Schleier aus Wasser gewährt 8 temporäre TP.',
    'Du verbrauchst eine Handvoll sauberes Wasser. Der Segen macht das Ziel nicht Nass.', {
      section: 'nimue', effects: [remove('burning'), ward('quellsegen', 'Nimues Quellsegen', 8, 2)] }),
  rite('hueterin', 'Sylvanaeths Obhut', 3, 'A+R', '12 m', '2 Beiträge der Ziele', 'Schutz',
    'Ein Tier und sein Gefährte finden Schutz',
    'Wähle ein freiwilliges Tier und eine vertraute Person. Beide erhalten je 10 temporäre TP und verlieren Verängstigt.',
    'Beide müssen bei Bewusstsein und höchstens 3 m voneinander entfernt sein. Der Zauber erzwingt keinen Gehorsam.', {
      section: 'sylvana', maximumTargets: 2, effects: [remove('fear', 'selected'), ward('obhut', 'Sylvanaeths Obhut', 10, 2, 'selected')] }),
  rite('letzter-nachhall', 'Ordans letzter Nachhall', 4, 'R', '12 m', 'Sofort', 'Schutz',
    'Wiederhole eine soeben misslungene Rettung', 'Ein Verbündeter wiederholt die misslungene Rettung mit denselben Modifikatoren. Der zweite Wurf gilt.',
    'Nur eine Wiederholung je Rettung und einmal je Wesen und Kampf.', { section: 'ordan', trigger: 'Ein Verbündeter scheitert an einer Rettung, bevor die Folgen eintreten.' }),
  rite('faehrgeld', 'Kharons Fährgeld', 1, 'A', 'Berührung', 'Bis zum nächsten Sonnenaufgang', 'Weihe',
    'Eine Münze verrät eine gebundene Seele', 'Lege einem Verstorbenen eine Silbermünze auf die Zunge. Ist die Seele gegen ihren Willen gebunden, haftet die Münze fest. Löst sich die Fessel, fällt sie ab.',
    'Verrät weder Täter noch Aufenthaltsort. Nur bis drei Tage nach dem Tod möglich.', { section: 'kharon', ritual: '1 Minute' }),
  rite('muttersegen', 'Mariels Muttersegen', 2, 'A', 'Berührung', 'Sofort', 'Heilung',
    'Trost lindert Schmerz und Furcht', 'Ein williges Lebewesen gewinnt 2W6 + 2 TP zurück und verliert den Zustand Verängstigt.',
    'Höchstens bis zum TP-Maximum. Die Quelle der Furcht kann erneut wirken.', { section: 'mariel', targetPolicy: 'living', outcomeKind: 'healing', previewFormula: '2d6+2',
      effects: [{ type: 'healing', formula: '2d6+2', target: 'target', magical: true, on: 'always' }, remove('fear')] }),
  rite('eidwache', 'Baldrans Eidwache', 2, 'R', '1,5 m', '1 Beitrag des Ziels', 'Schutz',
    'Fange einen Schlag für den Nebenmann auf', 'Decke einen benachbarten Gefährten mit deinem Schild. Er erhält vor dem Schaden des Treffers 9 temporäre TP.',
    'Du brauchst einen geführten Schild. Restpunkte verfallen am Ende seines nächsten Beitrags.', {
      section: 'baldran', trigger: 'Ein benachbarter Gefährte wird von einer Waffe getroffen.', effects: [ward('eidwache', 'Eidwache', 9, 1)] }),
  rite('meisterhand', 'Aurons Meisterhand', 1, 'A', 'Berührung', '1 Stunde', 'Handwerk',
    'Ertaste verborgene Risse im Werkstück', 'Prüfe ein höchstens 2 m langes Werkstück aus Stein oder Metall. Du erkennst jeden Bruch im Inneren und erhältst Vorteil auf die nächste Probe zum Ausbessern.',
    'Reparatur erfordert weiterhin Material, Werkzeug und Arbeitszeit.', { section: 'auron', ritual: '1 Minute' }),
  rite('sturmauge', 'Aelthars Sturmauge', 5, 'A+R', 'Selbst · 3 m Radius', '3 eigene Beiträge', 'Schutz',
    'Gewitter teilen sich um deine Gefährten', 'Wesen im beweglichen Auge erleiden halben Blitz- und Donnerschaden und können durch Wind nicht verschoben werden.',
    'Gilt auch für Gegner. Gleichartige Resistenzen werden nur einmal angewandt.', { section: 'aelthar', concentration: true, selfOnly: true }),
  rite('rudelruf', 'Zatrachs Rudelruf', 3, 'A', '18 m', '3 Beiträge der Beute', 'Jagd',
    'Bestimme die Beute des Rudels', 'Ein hörendes Wesen ist bei misslungener Weisheitsrettung deine Beute. Der erste Nahkampfangriff deiner Seite je Runde gegen die Beute hat Vorteil, wenn zwei Jäger deiner Seite die Beute mit ihren Nahkampfwaffen erreichen.',
    'Du kannst nur eine Beute markieren. Die Markierung verbraucht sich je Runde schon beim Angriffswurf.', {
      section: 'zatrach', concentration: true, ...save('wisdom'),
      effects: [condition('zatrach-beute', 'Beute des Rudels', 3, { on: 'save-failure', description: 'Vorteil für den ersten Nahkampfangriff des Rudels je Runde, wenn zwei Jäger das Ziel erreichen.' })] }),
  rite('blutzoll', 'Bhaals Blutzoll', 4, 'A+R', '12 m', 'Sofort', 'Schaden',
    'Blut für Blut', 'Bezahle vor dem Wirken 5 echte TP. Ein blutendes Lebewesen erleidet 8W8 nekrotischen Schaden. Eine Konstitutionsrettung halbiert ihn.',
    'Du brauchst mindestens 6 echte TP. Die Kosten fallen auch bei gelungener Rettung an.', {
      section: 'bhaal', targetPolicy: 'living', ...strike('8d8', 'Nekrotisch', 'constitution'), manualResolution: 'Vor dem Wurf Blutung prüfen und 5 eigene TP abziehen.' }),
  rite('ebbe', 'Thraals schwarze Ebbe', 4, 'A+R', '18 m · 4,5 m Radius', 'Sofort', 'Fläche',
    'Ein Sog reißt Schwimmer in die Tiefe', 'Bis zu sechs schwimmende Wesen erleiden 5W8 Wuchtschaden und sinken bis zu 3 m. Eine Stärkerettung halbiert den Schaden und verhindert das Sinken.',
    'Nur in offenem Wasser. Der Grund stoppt die Bewegung ohne weiteren Schaden.', {
      section: 'thraal', ...strike('5d8', 'Wucht', 'strength'), maximumTargets: 6, manualResolution: 'Bei Misserfolg die Tiefe um bis zu 3 m ändern.' }),
  rite('traumfessel', 'Nymhras falsches Erwachen', 3, 'A', '9 m', '10 Minuten', 'Täuschung',
    'Ein Schläfer träumt, bereits erwacht zu sein', 'Misslingt einem natürlich schlafenden Wesen die Weisheitsrettung, erlebt es im Traum seine vertraute Umgebung. Normale Geräusche wecken es nicht.',
    'Berührung, Schaden oder eine Aktion zum Wecken beendet den Traum sofort. Kein Zugriff auf Erinnerungen.', { section: 'nymhra', concentration: true, ...save('wisdom') }),
  rite('pfand', 'Migdals Pfand', 2, 'A', 'Berührung', '24 Stunden', 'Pakt',
    'Eine Zusage wird mit Kraft besiegelt', 'Übergebe einem willigen Wesen ein Pfand und vereinbare eine überprüfbare Leistung mit Frist. Einmal erhält es Vorteil auf eine Probe dafür. Bei Nichterfüllung verliert es mit Fristende 2W6 TP, höchstens bis auf 1 TP.',
    'Die Frist endet spätestens nach 24 Stunden. Beide Seiten müssen den Preis kennen. Nur ein Pfand je Person.', { section: 'migdal', ritual: '1 Minute' }),
  rite('leihstimme', 'Maelachs Leihstimme', 1, 'A', 'Selbst', '10 Minuten', 'Täuschung',
    'Sprich mit der Stimme eines anderen', 'Ahme eine Stimme nach, die du heute mindestens eine Minute gehört hast. Aufmerksame Zuhörer dürfen mit einer Weisheitsrettung die Täuschung erkennen.',
    'Du lernst weder die Sprache noch Geheimnisse des Vorbilds. Der Zauber überträgt keine Befehlsgewalt.', { section: 'maelach', concentration: true }),
  rite('heimweh', 'Nhaeras verlorener Heimweg', 3, 'A', '18 m', '1 Stunde', 'Fluch',
    'Vertraute Wege werden fremd', 'Bei misslungener Weisheitsrettung kann das Ziel den Rückweg nicht aus dem Gedächtnis bestimmen und hat Nachteil auf Orientierungsproben.',
    'Sichtbare Spuren, Karten und Wegweiser bleiben lesbar. Keine Wirkung auf die Bewegung im Kampf.', { section: 'nhaera', ...save('wisdom') }),
  rite('widerhaken', 'Nemsaras Widerhaken', 2, 'R', '18 m', 'Sofort', 'Schaden',
    'Ein Verrat schlägt auf seinen Urheber zurück', 'Ein Angreifer, der dich gerade mit Vorteil getroffen hat, erleidet 4W6 psychischen Schaden. Eine Weisheitsrettung halbiert ihn.',
    'Der ursprüngliche Treffer wird vollständig ausgeführt.', { section: 'nemsara', trigger: 'Du erleidest Schaden durch einen Angriff mit Vorteil.', ...strike('4d6', 'Psychisch', 'wisdom') })
];
