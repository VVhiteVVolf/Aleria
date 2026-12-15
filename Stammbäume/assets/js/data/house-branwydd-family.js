import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { normalizeFamily } from '../domain/family-schema.js';
import { createLlamreisHouseProfile } from './celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';
import { branwyddHouse, gwyllachAlliances, inBranwyddHouse, koruganHouse, withArtemirOrigin } from './branwydd-gwyllach-marriages.js';
import { HOUSE_BRANWYDD_PORTRAITS } from './house-branwydd-portraits.js';
import { addPersonBiography } from './family-chronicle-biography.js';
import { tangwen, gwenfron, mairwen, llysfaenMarriages } from './branwydd-llysfaen-marriages.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

const KORUGAN_REVISION = 2;
const DAUGHTERS_REVISION = 3;
const MADOG_PORTRAIT_REVISION = 4;
const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: 'haus-branwydd', title: branwyddHouse.name, emblem: branwyddHouse.emblem,
  houseProfile: createLlamreisHouseProfile('commoner', 'Gwynthor', {
    liegeHouseId: 'haus-draig', liegeHouseName: 'Haus Draig'
  }),
  description: 'Die „kleinen Gwyllach“ sind eine bürgerliche Familie der Gwynthorer Barbierzunft. Ihre drei Linien führen die Stube am Markt, betreuen die Fuhrhöfe und gehen auf Hausbesuch. Im Verborgenen dienen sie den Draig und den Gwyllach.',
  toYear: '1625', timeJumpLabel: 'Nicht einzeln überlieferte Generationen'
});

function member(givenName, sex, birth, title, notes, death = '') {
  const id = `${givenName.toLowerCase()}-branwydd`;
  return addPersonBiography(createFamilyPerson({
    id, name: `${givenName} Brânwydd`, houseId: branwyddHouse.id, sex, birth, death, title, notes,
    portrait: HOUSE_BRANWYDD_PORTRAITS[id]
  }));
}

// Nur den alten Standardtext ersetzen. Ergänzte Chroniken und Notizen bleiben erhalten.
function updatedChronicle(person, text) {
  const previous = person.extensions.biographyModule;
  const updated = person.notes ? replaceSourceManagedFieldValues(person, { notes: text }, DAUGHTERS_REVISION) : person;
  return {
    ...updated,
    extensions: {
      ...updated.extensions,
      biographyModule: { ...previous, biography: { ...previous.biography, biographyText: text } },
      registryManagedExtensionFields: ['biographyModule'],
      registryManagedExtensionFieldRevisions: { biographyModule: DAUGHTERS_REVISION },
      registryManagedExtensionFieldMergeModes: { biographyModule: 'replace-known-paths' },
      registryManagedExtensionFieldCorrections: { biographyModule: [
        { path: ['biography', 'biographyText'], previousValues: [previous.biography.biographyText], value: text }
      ] }
    }
  };
}

function localCouple(person, start, birth, death = '') {
  const outgoing = person.sex === 'female';
  const partner = createFamilyPerson({
    id: `partner-${person.id}`, name: outgoing ? 'Unbekannter Ehemann' : 'Unbekannte Ehefrau',
    sex: outgoing ? 'male' : 'female', birth, death, familyRole: 'married',
    houseId: outgoing ? `house-unbekannt-${person.id}` : ''
  });
  const end = [person.death, death].filter(Boolean).sort()[0] || '';
  const marriage = createMarriage(`marriage-${person.id}`, person.id, partner.id, {
    start, end, status: end ? 'ended' : 'active'
  });
  return { partner, marriage };
}

const [founders, market, yards, visits] = gwyllachAlliances.map((alliance, index) =>
  inBranwyddHouse(alliance, ['founder', 'head', 'branch', 'branch'][index])
);
const cyffin = member('Cyffin', 'male', '1625', 'Barbier',
  'Cyffin führte das Buch der Hausbesuche. Seine drei Söhne erlernten bei ihm die Bartpflege nach ishtaranischer Art.', '1706');
const cynog = member('Cynog', 'male', '1658', 'Barbier der Fuhrleute',
  'Auf dem Wagenplatz kennt Cynog die Fahrer an ihren Stimmen. Er weiß noch, wer bei welchem Fuhrmann in die Lehre ging.');
const merfyn = member('Merfyn', 'male', '1663', 'Barbier',
  'Merfyn begann mit Hausbesuchen bei alten Kunden, denen der Weg zum Markt zu weit geworden war. Bald baten auch ihre Söhne um einen Termin.');
const rhun = updatedChronicle(member('Rhun', 'male', '1684', 'Barbier',
  'Rhun führt mit seinem Vater Iorath die Stube am Markt. Sechs Kinder wuchsen zwischen dem Laden und dem kleinen Hof dahinter auf.'),
  'Rhun führt mit seinem Vater Iorath die Stube am Markt. Seine acht Kinder wuchsen zwischen dem Laden und dem kleinen Hof dahinter auf.');
const mablen = updatedChronicle(market.wife,
  'Tewrigs Tochter Mablen heiratete Iorath Brânwydd. Ihr Sohn Rhun führt die Barbierstube mit seinem Vater. Meinir versorgt die Familie mit Leinen und Tangwen pflegt in Llysfaen die Rosen ihrer Mutter.');
const talaneth = updatedChronicle(yards.wife,
  'Talaneth ist Rhydderchs Tochter und Mablens Nichte. Mit Emlyn Brânwydd hat sie vier Kinder. Die Zwillinge Beda und Alwen teilen sich auf dem Fuhrhof eine Bank. Eifion begleitet die Wagen und Enid hilft bei der Rasur.');
const meinir = member('Meinir', 'female', '1688', 'Tuchhändlerin',
  'Auch nach ihrer Heirat liefert Meinir das feine Leinen für die warmen Tücher der Familie.');
const aled = member('Aled', 'male', '1708', 'Barbier',
  'Owains jüngerer Bruder nimmt die langen Wege bis vor die Tore auf sich. Bei einem zweiten Besuch braucht er keine Wegbeschreibung mehr.');

const elders = localCouple(cyffin, '1653', '1627', '1698');
const yardParents = localCouple(cynog, '1687', '1661');
const visitParents = localCouple(merfyn, '1690', '1664');
const marketParents = localCouple(rhun, '1712', '1686');
const outgoing = localCouple(meinir, '1716', '1686');

const madog = member('Madog', 'male', '1715', 'Barbier', 'Madog pflegt die Bärte der Tuchhändler. Er kann eine ganze Rasur lang schweigen, wenn sein Gast nachdenken möchte.');
const marketChildren = [
  member('Llio', 'female', '1713', 'Barbierin', 'Llio öffnet die Stube vor dem ersten Marktruf. Die stillen Morgenstunden gehören den Händlern, die ihre Stände noch aufbauen müssen.'),
  replaceSourceManagedFieldValues(madog, { portrait: madog.portrait }, MADOG_PORTRAIT_REVISION, {
    portrait: ['assets/images/portraits/haus-branwydd/madog-branwydd-v1.webp']
  }),
  member('Arianell', 'female', '1716', 'Agentin', 'Arianell verkauft Sioneds Rosenwasser in der Barbierstube am Markt. Ein Kaufmann, der angeblich seit drei Tagen auf See war, kam eines Morgens persönlich vorbei, um seinen Flakon umzufüllen. Seit diesem Tag fragt Iorath zuerst seine Enkelin, wenn die Gwyllach jemanden in Gwynthor suchen. Als Agentin dient sie beiden Häusern, Gwyllach und Draig.'),
  member('Sioned', 'female', '1717', 'Barbierin', 'Sioned mischt Rosenwasser nach einem Rezept, das in der Familie auf Artemir zurückgeht. Wer eine Geschichte zweimal erzählt, sollte sich bei ihr an die erste Fassung erinnern.'),
  member('Garan', 'male', '1719', 'Barbiergeselle', 'Garan lässt sich von fahrenden Händlern die Bartmoden ihrer Heimat beschreiben und probiert sie zuerst an Madog aus.'),
  member('Elenid', 'female', '1719', 'Agentin', 'Garans Zwillingsschwester Elenid begleitet als Barbiergesellin die Hausbesuche ihrer Verwandten. Sie hat ein erstaunliches Ohr für Stimmen. Ihren ersten Auftrag als Agentin der Gwyllach verdankte sie einem Gast der Draig, den sie nach Jahren an seinem heiseren Lachen wiedererkannte.'),
  member('Catrin', 'female', '1721', 'Gehilfin', 'Catrin besorgt die Rosenblätter und führt das kleine Kassenbuch. An Markttagen springt sie für ihre ältere Schwester ein.'),
  member('Dyfan', 'male', '1724', 'Lehrling', 'Dyfan übt das Aufschlagen des Seifenschaums. Für den ersten eigenen Kunden hat er sich seinen Großvater ausgesucht.')
];
const yardChildren = [
  member('Beda', 'female', '1718', 'Barbierin', 'Beda begleitet ihren Vater auf den Wagenplatz. Wenn ein Kutscher seit Wochen überfällig ist, fragt sie zuerst bei ihrer Mutter Talaneth nach.'),
  member('Alwen', 'female', '1718', 'Agentin', 'Alwen schreibt die Frachtlisten auf dem Fuhrhof. Ihre Zwillingsschwester Beda behauptet, sie könne sich an jedes Fass erinnern, das je durch das Tor gerollt sei. Als Agentin der Draig geht Alwen mit den Gwyllach den Lieferungen nach, die auf dem Papier längst in Gwynthor angekommen sind.'),
  member('Eifion', 'male', '1720', 'Fuhrknecht', 'Eifion fährt lieber mit, als am Hof zu warten. Seine ersten Fahrten machte er an der Seite der Gwyllach.'),
  member('Enid', 'female', '1722', 'Gehilfin', 'Enid hält auf den Fuhrhöfen Tücher und Waschschalen bereit. Für jeden Stammgast kennt sie die richtige Wassertemperatur.')
];
const teilo = member('Teilo', 'male', '1723', 'Lehrling',
  'Das einzige Kind von Owain und Anelen begleitet den Vater auf Hausbesuchen und trägt die Tasche mit Kämmen, Seife und frischen Tüchern.');

const households = [
  [elders.marriage, [market.husband, cynog, merfyn]],
  [market.marriage, [rhun, meinir, tangwen.wife]],
  [yardParents.marriage, [yards.husband, gwenfron.wife]],
  [visitParents.marriage, [visits.husband, mairwen.wife, aled]],
  [marketParents.marriage, marketChildren],
  [yards.marriage, yardChildren],
  [visits.marriage, [teilo]]
];

function alignedMarriage([marriage, children]) {
  const alignment = children.length === 1
    ? { chartAlignParentPairOverChildPersonId: children[0].id }
    : { chartAlignChildGroupBelowParentPair: true };
  const extensions = { ...marriage.extensions, ...alignment };
  if (marriage.id === yardParents.marriage.id) {
    // Vor Gwenfrons Eintrag war Emlyn das einzige Kind.
    extensions.registryManagedExtensionFieldRevisions = {
      chartAlignParentPairOverChildPersonId: DAUGHTERS_REVISION,
      chartAlignChildGroupBelowParentPair: DAUGHTERS_REVISION
    };
    extensions.registryManagedExtensionFields = Object.keys(extensions.registryManagedExtensionFieldRevisions);
  }
  return { ...marriage, extensions };
}

const gap = {
  ...base.timeJumps[0], parentPartnershipId: founders.marriage.id,
  fromYear: founders.husband.death, childIds: [cyffin.id],
  notes: 'Zwischen Artemir und Cyffin sind die Generationen nicht einzeln überliefert.',
  extensions: { preparedPlaceholder: false }
};
const destination = { id: outgoing.partner.houseId, name: 'Unbekanntes Haus', emblem: '', status: 'unknown' };
const destinationHouses = new Map(llysfaenMarriages.map(({ house }) => [house.id, house]));

export const HOUSE_BRANWYDD_FAMILY = Object.freeze({
  ...base,
  houses: [branwyddHouse, { id: 'house-gwyllach', name: 'Haus Gwyllach', status: 'active' }, destination, koruganHouse,
    ...destinationHouses.values()],
  persons: [
    withArtemirOrigin(founders.husband, KORUGAN_REVISION), founders.wife, cyffin, elders.partner,
    market.husband, mablen, cynog, yardParents.partner, merfyn, visitParents.partner,
    rhun, marketParents.partner, meinir, outgoing.partner, tangwen.wife, tangwen.husband,
    yards.husband, talaneth, gwenfron.wife, gwenfron.husband,
    visits.husband, visits.wife, mairwen.wife, mairwen.husband, aled, ...marketChildren, ...yardChildren, teilo
  ],
  partnerships: [founders.marriage, ...households.map(alignedMarriage), outgoing.marriage,
    ...llysfaenMarriages.map(entry => entry.marriage)],
  parentages: [
    ...createParentages(gap.childIds, founders.marriage.participantIds, founders.marriage.id, {
      type: 'claimed', certainty: 'probable', extensions: { timeJumpId: gap.id }
    }),
    ...households.flatMap(([marriage, children]) =>
      createParentages(children.map(child => child.id), marriage.participantIds, marriage.id))
  ],
  cadetBranches: [createMarriedAwayBranch({
    id: 'married-away-meinir-branwydd', parentPartnershipId: outgoing.marriage.id,
    houseId: destination.id, name: destination.name, targetFamilyId: 'haus-unbekannt',
    crestFrame: 'iron', extensions: { chartAlignBelowPartnership: true }
  }), ...llysfaenMarriages.map(entry => entry.branch)],
  timeJumps: [gap],
  lineage: {
    ...base.lineage, founderPartnershipId: founders.marriage.id, crestSubtitle: 'Barbiere von Gwynthor',
    originHouse: {
      enabled: true, id: 'korugan-origin', houseId: koruganHouse.id, name: koruganHouse.name,
      subtitle: 'Ishtaran', emblem: koruganHouse.emblem, crestFrame: 'silver', emblemScale: 0.86,
      frameScale: 1, childIds: [founders.husband.id], targetFamilyId: '',
      notes: 'Artemirs Herkunftshaus in Ishtaran führte eine fliegende silberne Krähe auf Smaragdgrün.'
    }
  },
  view: { ...base.view, focusPersonId: cyffin.id, limitGenerations: false },
  extensions: {
    blankFamily: false, sourceRevision: MADOG_PORTRAIT_REVISION, authoredOn: '2026-12-15',
    registryManagedEntitySourceRevision: 1,
    registryManagedLineageFields: ['originHouse'],
    registryManagedLineageFieldRevisions: { originHouse: KORUGAN_REVISION },
    registryManagedLineageFieldPreviousValues: { originHouse: [normalizeFamily(base).lineage.originHouse] },
    chartLayoutPolicy: 'strict-v1', chartAlignLineageOriginOverPersonId: cyffin.id,
    sourceNote: 'Entwurf nach dem Autorenauftrag vom 15.12.2026. Namen, ergänzte Verwandtschaften, Porträts und Lebensjahre sind ausgearbeitet. Die Lebensdaten der bestehenden Gwyllach bleiben erhalten. Die drei bereits belegten Ehen von Mablen, Talaneth und Anelen wurden den drei getrennten Zweigen zugeordnet. Das älteste lebende Mitglied führt das Haus.'
  }
});
