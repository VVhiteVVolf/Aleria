import { listSpellCatalogSchools } from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog-schools.js';
import { escapeSpellText as escape } from './spell-list-markup.mjs';
import { getSpellManaCost } from '../../../AleriaAlmanach/modules/combat/combat-resource-progression.js';

const elemente = {
  volume: 'I', subtitle: 'Die Kräfte der stofflichen Welt.',
  intro: 'Feuer bündeln. Wasser formen. Wind und Gewitter lenken.<br>Das Zauberverzeichnis der gelehrten Elementarschule.',
  countLabel: 'Elemente', count: 6, sigil: 'IGNIS · AQUA · AER · TERRA', navigation: 'Elementare Ausrichtungen',
  register: 'Die Elemente werden einzeln erlernt. Donner und Blitz sind eigene Ausrichtungen.',
  noticeTitle: 'Vom Funken zum Großen Feuerball',
  notice: `Feuerball beginnt auf Grad 2 mit 3W6 und wächst bis Grad 6 auf 7W6. Der Große Feuerball ist ein eigener Zauber ab Grad 7: 8W6, ${getSpellManaCost(7)} Mana sowie Aktion + Besondere Aktion + Reaktion. Größere Flächen, längere Wirkungen und zusätzliche Kontrolle zählen bei den Kosten mit.`,
  conventions: [
    '<b>Wirkung und Grenzen.</b> Ein höherer Grad verwendet nur seine aufgeführten Werte. Es gibt keine freie Steigerung einzelner Parameter und keine zusätzlichen Nässe-Schadenswürfel. Flächen können Verbündete treffen; Sicht, Wirkungslinie, vorhandenes Material und Größe gelten weiterhin.',
    '<b>Zeit am Spieltisch.</b> „Eigene Beiträge“ meint die Beiträge des Zaubernden. Konzentrationsabbruch wird im Kampf berücksichtigt; die angegebene Höchstdauer, Gelände und spätere Kontakte werden gemeinsam nachgehalten. Die hier aufgeführten Konzentrationszauber haben keine zusätzlichen Mana-Erhaltungskosten. Rituale werden erst nach der angegebenen Zeit als Abschluss verbucht; bei angekündigten Kampfzaubern ist der erste Beitrag Vorbereitung und der zweite die bezahlte Entladung.',
    '<b>Gemeinsam mit dem Charakterbogen.</b> Die aktuellen Vorlagen stehen im Archiv unter Elemente. Großformen werden separat erlernt; ein verstärkter kleiner Zauber wird nicht automatisch zur Großform. Gelernte Katalogzauber behalten ihre Wirkungsfassung. Die Manakosten aller Zauber richten sich nach der aktuellen gemeinsamen Gradstaffel. Eigene Bearbeitungen werden als eigene Fassung geführt. Die Hinweise „Am Spieltisch“ benennen Wirkungen, die gemeinsam aufgelöst werden.'
  ], pending: []
};

const volumes = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const mottos = {
  restitution: 'VITA · CORPUS · LUMEN',
  verwandlung: 'FORMA · PONDUS · MUTATIO',
  entzauberung: 'NEXUS · VINCULUM · SOLUTIO',
  beschwoerung: 'VOX · LIMEN · REDITUS',
  illusion: 'IMAGO · VELUM · UMBRA',
  verzauberung: 'GEMMA · SIGILLUM · OPUS',
  'schwarze-magie': 'CINIS · CRUOR · DEBITUM',
  toene: 'VOX · SONUS · SILENTIUM',
  erkenntnis: 'OCULUS · VESTIGIUM · SIGNUM',
  bezauberung: 'COR · ANIMUS · VOLUNTAS'
};

// The new volumes describe the active spell selection. The earlier editions
// retain their own rules and descriptions in the spell catalogue.
const introductions = {
  restitution: ['Verletzungen und Vergiftungen', '„Heilsame Berührung“ kostet nur eine Bonusaktion. Mit „Heilender Gefährte“ gibst du einem Verletzten 6 bis 15 TP zurück. Sterbende kannst du auch auf kurze Entfernung stabilisieren.'],
  verwandlung: ['Leib und Material', 'Biege deine Finger durch einen Spalt, schwimme schneller oder setze einen zerbrochenen Gegenstand wieder zusammen.'],
  entzauberung: ['Abwehr und Bann', 'Reagiere mit Schild auf einen Treffer, errichte vorab einen Schutzschild mit temporären TP oder unterbrich einen fremden Zauber.'],
  beschwoerung: ['Geister und magische Waffen', 'Eine schwebende Hand arbeitet auf Entfernung. Ein gerufener Wolf kämpft an deiner Seite. Ein beschworenes Schwert führst du selbst.'],
  illusion: ['Trugbilder und Geräusche', 'Eine Kiste versperrt den Blick. Ein Griff durch den Deckel verrät die Täuschung. Entscheidend ist, welchen Sinn der Zauber erreicht.'],
  verzauberung: ['Magie in Gegenständen', 'Licht lässt sich mit einer Laterne weiterreichen. Verzauberte Steine können auch Gefährten verschießen.'],
  'schwarze-magie': ['Entzug und Flüche', 'Grabeskälte unterbindet die Heilung eines Gegners. Lebensentzug nutzt seine verlorene Kraft, um deine Wunden zu schließen.'],
  toene: ['Stimme, Gehör und Musik', 'Flüstere einem Gefährten vertraulich zu, schirme dich vor Geräuschen ab oder störe die Konzentration eines Magiers.'],
  erkenntnis: ['Spuren und verborgene Gefahren', 'Prüfe ein Getränk auf Gift, bestimme die Lage einer magischen Aura oder erkenne ein Wesen hinter einer verschlossenen Tür.'],
  bezauberung: ['Gefühle und Aufmerksamkeit', 'Du kannst jemandem Mut machen, ein aufgebrachtes Wesen besänftigen oder eine Begegnung durch deinen Blick beeinflussen.']
};

export function getSpellListCopy(catalog, sections) {
  if (catalog === 'elemente') return elemente;
  const index = listSpellCatalogSchools().findIndex(school => school.id === catalog);
  const [subtitle, intro] = introductions[catalog];
  return {
    volume: volumes[index], sigil: mottos[catalog], subtitle: escape(subtitle), intro: escape(intro),
    countLabel: sections.length === 1 ? 'Fachgebiet' : 'Fachgebiete', count: sections.length,
    navigation: 'Fachgebiete', register: 'Öffne eine Karte für Wirkung, Voraussetzungen und Grenzen.',
    noticeTitle: 'Zaubertricks und Zauber der Grade 1 bis 10',
    notice: `Ein Zaubertrick kostet regulär ${getSpellManaCost(0)} Mana. Ein Zauber auf Grad 1 kostet ${getSpellManaCost(1)} Mana, auf Grad 5 ${getSpellManaCost(5)} und auf Grad 10 ${getSpellManaCost(10)}. Die auf der Karte gezeigten Aktionen werden zusammen ausgegeben.`,
    conventions: [
      '<b>Zeit und Auslöser.</b> Bei einem reaktiven Zauber steht der Auslöser auf der Karte. Ist die Reaktion Teil der Kosten einer eigenen Aktion, wird sie beim Wirken mitbezahlt. Schließt ein Ritual erst nach der vollen Vorbereitungszeit ab. Zum späteren Lenken einer Wirkung bezahlt ihr nur die jeweils genannte Folgeaktion.',
      '<b>Am Spieltisch.</b> Prüft Reichweite, Ziel und Voraussetzungen vor dem Wirken. Haltet die Dauer anhaltender Effekte fest. Endet die Konzentration, folgt die Wirkung der Angabe auf der Karte.'
    ], pending: []
  };
}
