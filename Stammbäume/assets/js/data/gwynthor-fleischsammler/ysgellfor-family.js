import { householdHistory } from '../caer-ysgellfor/family-stories.js';
import { birthHouses, nameInTree } from '../caer-ysgellfor/resident-names.js';
import { createFamilyPerson, createMarriage, createParentages, createMarriedAwayBranch } from '../family-record-builders.js';
import { createGwynthorRuralFamily } from './family-foundation.js';

const houseId = 'house-ysgellfor';
const portraitRoot = '/AleriaAlmanach/assets/caer-ysgellfor/portraits';
const draftSource = { authoredSource: 'caer-ysgellfor-20261128', authoredStatus: 'draft' };

function resident({ previousTitle = '', draft = false, ...person }) {
  return createFamilyPerson({
    ...person,
    portrait: `${portraitRoot}/${person.id}.webp`,
    extensions: draft ? draftSource : {
      registryManagedFields: ['portrait', ...(previousTitle ? ['title'] : [])],
      registryManagedFieldRevisions: { portrait: 2, ...(previousTitle ? { title: 2 } : {}) },
      registryManagedFieldPreviousValues: { portrait: [''], ...(previousTitle ? { title: [previousTitle] } : {}) }
    }
  });
}

function draftRelative(person) {
  return createFamilyPerson({
    houseId, ...person, portrait: `${portraitRoot}/${person.id}.webp`,
    extensions: {
      ...draftSource,
      registryManagedFields: ['portrait'],
      registryManagedFieldRevisions: { portrait: 3 },
      registryManagedFieldPreviousValues: { portrait: [''] }
    }
  });
}

const madog = resident({ id: 'madog-ysgellfor', name: 'Madog Ysgellfor', sex: 'male', birth: '1693', houseId,
  lineageRole: 'head', title: 'Burgvogt und Leiter der Vorratsannahme', previousTitle: 'Leiter der Vorratsannahme von Caer Ysgellfor',
  notes: '47 Jahre. Führt die zivile Verwaltung und Vorratsannahme für Gwynthor. Als Burgvogt organisiert er die Annahme und die Weiterfahrt. Der Wachdienst untersteht Hauptmann Rhydric Argall.' });
const angharad = nameInTree(resident({ id: 'angharad-spouse-ysgellfor', name: 'Angharad', sex: 'female', birth: '1696', houseId: '', familyRole: 'married',
  title: 'Hofmeierin für Lager und Ausgabe', previousTitle: 'Verantwortliche für Vorräte und Ausgabe',
  notes: '44 Jahre. Madogs Ehefrau. Führt die Bestandslisten, organisiert die Einlagerung und bestätigt die Ausgabe. Ihre Herkunftsfamilie ist nicht überliefert.' }), 'angharad', 4);
const gwenonwy = resident({ id: 'gwenonwy-ysgellfor', name: 'Gwenonwy Ysgellfor', sex: 'female', birth: '1721', houseId,
  title: 'Schreiberin bei der Vorratsannahme', notes: '19 Jahre. Erfasst Lieferungen und gleicht die Fuhren für Gwynthor mit den Begleitzetteln ab.' });
const iorwerth = resident({ id: 'iorwerth-ysgellfor', name: 'Iorwerth Ysgellfor', sex: 'male', birth: '1725', houseId,
  title: 'Lehrling der Vorratswirtschaft', notes: '15 Jahre. Lernt unter Aufsicht das Zählen, Lagern und Verladen.' });
const rhiwallon = resident({ id: 'rhiwallon-ysgellfor', name: 'Rhiwallon Ysgellfor', sex: 'male', birth: '1697', houseId, draft: true,
  title: 'Zoll- und Abgabenverwalter', notes: '43 Jahre. Madogs jüngerer Bruder und Witwer. Er erhebt die geltenden Abgaben am Tor, stellt Quittungen aus und führt die Zollbücher.' });
const marriage = createMarriage('marriage-madog-angharad-ysgellfor', madog.id, angharad.id);

const idwal = draftRelative({ id: 'idwal-ysgellfor', name: 'Idwal Ysgellfor', sex: 'male', birth: '1665', death: '1729',
  title: 'Früherer Zollschreiber', notes: 'Entwurf. Vater von Madog, Rhiwallon und Eluned. Führte die Ladungslisten der Zollstelle.' });
const idwalsSpouse = draftRelative({ id: 'spouse-idwal-ysgellfor', name: 'Unbekannte Ehefrau', sex: 'female', birth: '1667', death: '1735',
  houseId: '', familyRole: 'married', title: 'Ehefrau Idwals', notes: 'Entwurf. Die Herkunftsfamilie bleibt offen.' });
const idwalMarriage = createMarriage('marriage-idwal-ysgellfor', idwal.id, idwalsSpouse.id,
  { start: '1693', end: '1729', status: 'ended', certainty: 'unknown', extensions: draftSource });
const rhiwallonsSpouse = draftRelative({ id: 'spouse-rhiwallon-ysgellfor', name: 'Unbekannte Ehefrau', sex: 'female', birth: '1700', death: '1737',
  houseId: '', familyRole: 'married', title: 'Ehefrau Rhiwallons', notes: 'Entwurf. Die Herkunftsfamilie bleibt offen.' });
const rhiwallonMarriage = createMarriage('marriage-rhiwallon-ysgellfor', rhiwallon.id, rhiwallonsSpouse.id,
  { start: '1728', end: '1737', status: 'ended', certainty: 'unknown', extensions: draftSource });
const tewdwr = draftRelative({ id: 'tewdwr-ysgellfor', name: 'Tewdwr Ysgellfor', sex: 'male', birth: '1731', death: '1736',
  title: 'Sohn Rhiwallons', notes: 'Entwurf. Starb in der Kindheit.' });
const eluned = draftRelative({ id: 'eluned-ysgellfor', name: 'Eluned Ysgellfor', sex: 'female', birth: '1701', title: 'Wegverheiratete Schwester',
  tags: ['Wegverheiratet'], notes: 'Entwurf. Lebt seit ihrer Heirat im Jahr 1728 auswärts. Das Zielhaus bleibt offen.' });
const elunedsSpouse = draftRelative({ id: 'spouse-eluned-ysgellfor', name: 'Unbekannter Ehemann', sex: 'male', birth: '1699',
  houseId: '', familyRole: 'married', title: 'Ehemann Eluneds', notes: 'Entwurf. Seine Familie bleibt offen.' });
const elunedMarriage = createMarriage('marriage-eluned-ysgellfor', eluned.id, elunedsSpouse.id,
  { start: '1728', certainty: 'unknown', extensions: draftSource });

const family = createGwynthorRuralFamily({
  extraHouses: birthHouses([angharad]),
  slug: 'ysgellfor', householdMarriageId: marriage.id, focusPersonId: madog.id,
  description: 'Bürgerliche Rheunwaith-Familie an der kleinen Straßenfestung Caer Ysgellfor. Sie stellt die zivilen Amtsleute für Zoll, Verkehr und die Vorräte auf dem Weg nach Gwynthor.',
  people: [madog, angharad, gwenonwy, iorwerth],
  partnerships: [marriage], parentages: createParentages([gwenonwy.id, iorwerth.id], marriage.participantIds, marriage.id),
  continuation: {
    people: [idwal, idwalsSpouse, rhiwallonsSpouse, tewdwr, rhiwallon, eluned, elunedsSpouse],
    partnerships: [idwalMarriage, {
      ...rhiwallonMarriage, extensions: { ...draftSource, chartAlignParentPairOverChildPersonId: tewdwr.id }
    }, elunedMarriage],
    parentages: [
      ...createParentages([madog.id, rhiwallon.id, eluned.id], idwalMarriage.participantIds, idwalMarriage.id, { certainty: 'unknown', extensions: draftSource }),
      ...createParentages([tewdwr.id], rhiwallonMarriage.participantIds, rhiwallonMarriage.id, { certainty: 'unknown', extensions: draftSource })
    ],
    lineageChildIds: [idwal.id], alignLineageOrigin: true,
    sourceNote: 'Ortsauftrag vom 28. November 2026. Die Haushaltsmitglieder und ihre früher erfassten Beziehungen bleiben erhalten. Historische und neu ergänzte Verwandtschaft um Idwal, Rhiwallon und Eluned sowie die entsprechenden Lebens- und Heiratsjahre sind ein Entwurf.'
  },
  cadetBranches: [createMarriedAwayBranch({ id: 'wegverheiratet-eluned-ysgellfor', name: 'Unbekanntes Haus', subtitle: 'Wegverheiratet',
    parentPartnershipId: elunedMarriage.id, targetFamilyId: 'haus-unbekannt', crestFrame: 'iron',
    extensions: { ...draftSource, chartAlignBelowPartnership: true }, notes: 'Entwurf. Eluneds Linie endet in dieser Akte.' })],
  biographyText: '<p>Die Ysgellfor regelten bereits an der alten Zollstelle die Abgaben und den Verkehr. Seit dem Bau bewohnt die bürgerliche Amtsfamilie die Festung, die zu ihren Ehren Caer Ysgellfor heißt. Bei einem Wechsel der Obrigkeit führt sie die zivilen Amtsgeschäfte fort.</p><p>Die Festung nimmt Gemüse, Fleisch, Obst, Holz, Felle, Weizen und weiteres Getreide aus dem Umland und von den Lieferwegen aus Bronhir und Bronfelen an. Von hier gehen die gebündelten Transporte nach Gwynthor.</p>',
  historyText: householdHistory('Ysgellfor', '<p>Madog Ysgellfor führt als Burgvogt die Vorratsannahme. Angharad hält als Hofmeierin Lagerung und Ausgabe zusammen. Rhiwallon verwaltet Zoll und Abgaben. Gwenonwy führt die Lieferlisten, Iorwerth lernt die Arbeit im Lager.</p><p>Seit 1738 obliegt die Burg dem Statthalter und Hauptmann Rhydric Argall. Er übernahm das Amt nach dem Tod des früheren Burgherrn. Der zivile Dienst der Familie blieb bestehen.</p>'),
  works: ['Zoll, Abgaben und Ladungslisten an der Hauptstraße.', 'Zwischenlagerung und Ausgabe der gemeldeten Vorräte.',
    'Zusammenstellen der Fuhren nach Gwynthor und Abstimmung mit dem Hauptmann.'],
  documents: [{ title: 'Rhydric Argall · Stammbaum', text: 'Statthalter und Hauptmann von Caer Ysgellfor.',
    link: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-argall&mode=view&person=rhydric-argall' }]
});

export const YSGELLFOR_FAMILY = Object.freeze({
  ...family,
  extensions: {
    ...family.extensions,
    sourceRevision: 4, registryManagedEntitySourceRevision: 3,
    sourceNote: `${family.extensions.sourceNote} Ortsausarbeitung vom 29. November 2026. Eigene Entwurfsporträts für Idwal, Tewdwr und Eluned sowie für die drei bisher unbebilderten Ehepartner. Ergänzung vom 20. Dezember 2026. Angharad stammt aus der Familie Glanfaen.`
  }
});

export const YSGELLFOR_LOCAL_PERSONS = Object.freeze([madog, angharad, rhiwallon, gwenonwy, iorwerth]);
