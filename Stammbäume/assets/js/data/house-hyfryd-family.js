import { PORTRAIT_PLACEHOLDERS } from '../config/portrait-placeholders.js';
import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';
import { HYFRYD_PORTRAITS, HYFRYD_PREVIOUS_PORTRAITS, HYFRYD_REPLACED_PORTRAITS } from './house-hyfryd-portraits.js';
import { createTegidAnestMarriage, MELYN_EMBLEM, MELYN_FAMILY_ID, MELYN_HOUSE_ID } from './hyfryd-melyn-marriage.js';
import { HYFRYD_EMBLEM, HYFRYD_FAMILY_ID, HYFRYD_HOUSE_ID, HYFRYD_PEOPLE, TREFRAN_HOUSE_ID } from './hyfryd-people.js';
import { createEmyrModlenMarriage } from './hyfryd-tlawd-marriage.js';
import { sourceManagedFields } from './source-family-field-upgrade.js';

const {
  caradog, eirian, grelod, iorwerth, alys, tegid, anest, meilyr, efa, nerys, celyn, mair,
  emyr, modlen, gwenan, sion, rhidian, delyth, elin, morfudd, ioan, mabli, elis, bethan
} = HYFRYD_PEOPLE;
const revision = 3;
const portraitRevision = 4;
const familyAppearanceRevision = 5;
const melynLinkRevision = 6;
const neutral = PORTRAIT_PLACEHOLDERS.crest;
const TLAWD_FAMILY_ID = 'haus-tlawd';
const gapId = 'gap-hyfryd-fruehe-generationen';
const elinMarriageId = 'marriage-elin-hyfryd';
const unknownDestinationId = 'house-unknown-elin-hyfryd';
const marriedInIds = new Set([eirian.id, grelod.id, anest.id, celyn.id, modlen.id, sion.id, delyth.id]);

const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: HYFRYD_FAMILY_ID,
  title: 'Familie Hyfryd',
  emblem: HYFRYD_EMBLEM,
  houseProfile: createHouseProfileFromFolderPath(['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'], {
    rankId: 'commoner',
    liegeHouseId: 'house-draig',
    liegeHouseName: 'Haus Draig'
  }),
  description: 'Kleine Gwynthorer Bürgerfamilie mit eigener Kanzlei. Die Hyfryd beraten Bürger in Rechtsfragen und vertreten sie je nach Verfahren am gräflichen Hof und vor dem Gericht. Weitere Familienmitglieder arbeiten im Handwerk oder im Rhoslyn-Draig-Haus.',
  toYear: caradog.birth,
  timeJumpLabel: 'Nicht einzeln überlieferte Generationen'
});
const founderMarriage = {
  ...base.partnerships[0],
  status: 'ended',
  certainty: 'unknown',
  notes: 'Historische Gründungsverbindung mit offenen Namen und Daten.'
};

const unknownSpouse = createFamilyPerson({
  id: 'unknown-spouse-elin-hyfryd',
  worldPersonId: `person--${HYFRYD_FAMILY_ID}--unknown-spouse-elin-hyfryd`,
  name: 'Unbekannter Ehepartner',
  familyRole: 'married',
  houseId: unknownDestinationId
});

const caradogEirian = createMarriage('marriage-caradog-hyfryd-eirian-celyn', caradog.id, eirian.id, {
  start: '1665', end: eirian.death, status: 'ended',
  extensions: { chartAlignChildGroupBelowParentPair: true }
});

// Keep the stored relationship ID when correcting the classification of the connection.
const iorwerthAlys = createMarriage('marriage-iorwerth-hyfryd-alys-pridd', iorwerth.id, alys.id, {
  type: 'affair',
  start: '1693',
  end: '1728',
  status: 'ended',
  notes: 'Grelod stimmte der Affäre im Privaten zu. Die beiden Kinder aus der Verbindung wurden später legitimiert.',
  extensions: sourceManagedFields({
    chartAlignChildGroupBelowParentPair: true,
    registryManagedFieldPreviousValues: { notes: [''] }
  }, ['type', 'notes'], revision)
});
const iorwerthGrelod = createMarriage('marriage-iorwerth-grelod-hyfryd', iorwerth.id, grelod.id, {
  start: '1692',
  end: '1738',
  status: 'ended',
  notes: 'Grelods Unfruchtbarkeit ließ ihre Ehe kinderlos bleiben. Die Ehe endete mit Iorwerths Tod.',
  extensions: sourceManagedFields({
    registryManagedFieldPreviousValues: { start: ['', '1735'], notes: ['', 'Die Ehe endete mit Iorwerths Tod.'] }
  }, ['start', 'end', 'notes'], revision)
});
const tegidAnest = createTegidAnestMarriage(tegid.id, anest.id, MELYN_FAMILY_ID, {
  chartAlignChildGroupBelowParentPair: true,
  registryManagedExtensionFields: ['crossFamilyRelationship'],
  registryManagedExtensionFieldRevisions: { crossFamilyRelationship: melynLinkRevision }
});
const nerysCelyn = createMarriage('marriage-nerys-hyfryd-celyn-mabog', nerys.id, celyn.id, {
  start: '1727',
  extensions: { chartAlignParentPairOverChildPersonId: mair.id }
});
const emyrModlen = createEmyrModlenMarriage(TLAWD_FAMILY_ID);
const gwenanSion = createMarriage('marriage-gwenan-hyfryd-sion-trefran', gwenan.id, sion.id, {
  start: '1724',
  extensions: {
    registryManagedExtensionFields: ['chartAlignParentPairOverChildPersonId'],
    registryManagedExtensionFieldRevisions: { chartAlignParentPairOverChildPersonId: revision }
  }
});
const rhidianDelyth = createMarriage('marriage-rhidian-hyfryd-delyth-glas', rhidian.id, delyth.id, {
  start: '1729',
  extensions: {
    chartAlignChildGroupBelowParentPair: true,
    registryManagedExtensionFields: ['chartAlignParentPairOverChildPersonId', 'chartAlignChildGroupBelowParentPair'],
    registryManagedExtensionFieldRevisions: {
      chartAlignParentPairOverChildPersonId: revision, chartAlignChildGroupBelowParentPair: revision
    }
  }
});

// Replace earlier generated defaults without overwriting local biographical edits.
const previousPersonValues = {
  'unknown-father-hyfryd': {
    name: ["Unbekannter Vater"],
    birth: [""],
    death: [""],
    status: ["unknown"],
    title: [""],
    notes: [""]
  },
  'unknown-mother-hyfryd': {
    name: ["Unbekannte Mutter"],
    birth: [""],
    death: [""],
    status: ["unknown"],
    title: [""],
    notes: [""],
    familyRole: ["core"],
    houseId: ["house-hyfryd"]
  },
  'grelod-liebkind': {
    notes: ["Die ehemalige Grenzgesandte aus Roriksheim heiratete in die Gwynthorer Familie Hyfryd ein. Nach dem Tod ihres Mannes wurde sie zur Hausvorsteherin gewählt. Ihr Grundsatz lautet „Hart aber fair“. Sie verlangt viel von den Kindern, weil sie möchte, dass sie später auf eigenen Beinen stehen können."]
  },
  'iorwerth-hyfryd': {
    notes: ["Emyrs älterer Bruder und Vater von Tegid und Nerys aus der ersten Ehe mit Alys Pridd. Iorwerth stammte aus einer kleinen Gwynthorer Familie von Rechtsgelehrten und Fürsprechern. Er arbeitete sich im Waisenhaus bis zur Leitung hoch. In der Taverne Zum Roten Drachen lernte er Grelod Liebkind kennen, die später seine Frau und nach seinem Tod seine gewählte Nachfolgerin wurde."],
    birth: ["","1666"],
    death: ["","1738"]
  },
  'alys-pridd': {
    notes: ["Iorwerths erste Frau und Mutter von Tegid und Nerys. Alys verkaufte Tuche auf dem Gwynthorer Markt. Sie kannte die Werkstätten am Hafen und wusste, bei wem Fuhrleute und Händler verlässliche Ware fanden."],
    familyRole: ["married"]
  },
  'tegid-hyfryd': {
    notes: ["Der ältere Sohn von Iorwerth und Alys arbeitet als Küfer am Hafen. Er bessert Fässer für Händler und Schiffer aus und baut kleine Fässer für Haushalte."]
  },
  'nerys-hyfryd': {
    notes: ["Die jüngere Tochter von Iorwerth und Alys setzt Menschen und kleine Lasten über einen der Flussarme Gwynthors. Ihre regelmäßigen Fahrgäste kommen aus den Werkstätten und Wohnvierteln beider Ufer."]
  },
  'emyr-hyfryd': {
    notes: ["Iorwerths jüngerer Bruder. Er ist mit Modlen Tlawd verheiratet und Vater von Gwenan, Rhidian und Elin. Er begleitet die Mandanten zu Anhörungen und vertritt sie vor dem Gericht. Bei der Vorbereitung geht er ihre Schilderung mit ihnen durch, damit sie auch auf Nachfragen antworten können."]
  },
  'modlen-tlawd': {
    notes: ["Die Tochter von Cadfael Tlawd und Aerona heiratete Emyr Hyfryd. Sie ist die Mutter von Gwenan, Rhidian und Elin. Modlen wurde in Lynthor ausgebildet und tritt weiterhin mit dem Quartett Cymrith der Musen der Maid auf. Ihre Ballade „Krone auf, Herz heraus“ ist in der Grafschaft bekannt."]
  },
  'gwenan-hyfryd': {
    notes: ["Emyrs älteste Tochter führt die Kanzlei Hyfryd. Sie prüft Kauf- und Mietabreden, bereitet Eingaben vor und vertritt Anliegen ihrer Mandanten am gräflichen Hof, soweit sie dort behandelt werden. Ihre Tochter Madlen lernt bei ihr das Kanzleihandwerk."]
  },
  'sion-trefran': {
    notes: ["Gwenans Mann und Madlens Vater handelt in Gwynthor mit Büchern und Handschriften. Er vermittelt Abschriften für Leserinnen und Leser, denen ein eigenes Exemplar zu teuer ist."],
    houseId: [""]
  },
  'rhidian-hyfryd': {
    notes: ["Emyrs Sohn bindet und repariert Bücher in Gwynthor. Zu seinen Aufträgen zählen Register und Geschäftsbücher für Händler und Handwerker. Sein Sohn Ioan hilft ihm gelegentlich beim Sortieren der Lagen."],
    title: ["Buchbinder"]
  },
  'delyth-glas': {
    notes: ["Delyth ist Rhidians Frau und Ioans Mutter. Sie arbeitet als Schneiderin in Gwynthor und übernimmt vor allem Ausbesserungen und Änderungen an Alltagskleidung."]
  },
  'elin-hyfryd': {
    notes: ["Emyrs jüngste Tochter ist Tuchweberin und lebt seit ihrer Heirat in einem eigenen Haushalt. Ihren Beruf übt sie auch nach der Heirat aus."]
  },
  'ioan-hyfryd': {
    notes: ["Rhidians Sohn geht zur Schule. Bei seinem Vater schaut er zu, wie aus losen Lagen ein gebundenes Buch entsteht. Besonders gern fertigt er kleine Hefte für seine eigenen Zeichnungen an."]
  }
};

function hyfrydFamilyPerson({ description, origin, ...person }) {
  const isMarriedIn = marriedInIds.has(person.id);
  const extensions = { birthplace: origin };
  if (person.id === iorwerth.id) {
    extensions.chartCenterBetweenPartnerPersonIds = [alys.id, grelod.id];
    extensions.registryManagedExtensionFields = ['chartCenterBetweenSpousePersonIds', 'chartCenterBetweenPartnerPersonIds'];
    extensions.registryManagedExtensionFieldRevisions = {
      chartCenterBetweenSpousePersonIds: revision, chartCenterBetweenPartnerPersonIds: revision
    };
  }
  const previousValues = previousPersonValues[person.id];
  let managed = previousValues
    ? sourceManagedFields({ ...extensions, registryManagedFieldPreviousValues: previousValues }, Object.keys(previousValues), revision)
    : extensions;
  if (Object.hasOwn(HYFRYD_PORTRAITS, person.id)) {
    const replacedPortrait = HYFRYD_REPLACED_PORTRAITS[person.id];
    managed = sourceManagedFields({
      ...managed,
      registryManagedFieldPreviousValues: {
        ...previousValues,
        portrait: ['', HYFRYD_PREVIOUS_PORTRAITS[person.id], replacedPortrait].filter(value => value !== undefined)
      }
    }, ['portrait'], replacedPortrait ? familyAppearanceRevision : portraitRevision);
  }
  if (person.id === anest.id) {
    managed = sourceManagedFields({
      ...managed,
      registryManagedFieldPreviousValues: { ...managed.registryManagedFieldPreviousValues, houseId: [''] }
    }, ['houseId'], melynLinkRevision);
  }
  return createFamilyPerson({
    ...person,
    notes: description,
    houseId: person.houseId ?? (isMarriedIn || person.familyRole === 'affair' ? '' : HYFRYD_HOUSE_ID),
    familyRole: person.familyRole ?? (isMarriedIn ? 'married' : 'core'),
    extensions: managed
  });
}

function childrenOf(marriage, children, options = {}) {
  return createParentages(children.map(child => child.id), marriage.participantIds, marriage.id, {
    ...options,
    extensions: sourceManagedFields(options.extensions, ['parentIds', 'partnershipId', 'legitimacy'], revision)
  });
}

export const HOUSE_HYFRYD_FAMILY = {
  ...base,
  houses: [
    {
      ...base.houses[0],
      extensions: sourceManagedFields({ registryManagedFieldPreviousValues: { emblem: [neutral] } }, ['emblem'], revision)
    },
    { id: 'house-tlawd', name: 'Haus Tlawd', status: 'active', emblem: 'assets/images/houses/Llamreis Ankunft/haus-tlawd.png' },
    { id: MELYN_HOUSE_ID, name: 'Familie Melyn', status: 'active', emblem: MELYN_EMBLEM },
    { id: TREFRAN_HOUSE_ID, name: 'Familie Trefran', status: 'active', emblem: neutral },
    { id: unknownDestinationId, name: 'Unbekanntes Haus', status: 'unknown', emblem: neutral }
  ],
  persons: [
    ...base.persons.map(founder => createFamilyPerson({
      ...founder,
      name: founder.title === 'Gründer des Hauses' ? 'Unbekannter Gründer' : 'Unbekannte Gründerin'
    })),
    ...Object.values(HYFRYD_PEOPLE).map(hyfrydFamilyPerson),
    unknownSpouse
  ],
  partnerships: [
    founderMarriage,
    caradogEirian,
    iorwerthGrelod,
    iorwerthAlys,
    tegidAnest,
    nerysCelyn,
    emyrModlen,
    gwenanSion,
    rhidianDelyth,
    createMarriage(elinMarriageId, elin.id, unknownSpouse.id)
  ],
  parentages: [
    ...childrenOf(founderMarriage, [caradog], {
      type: 'claimed',
      certainty: 'unknown',
      notes: 'Fortführung der Familie über die nicht einzeln überlieferten Generationen.',
      extensions: { timeJumpId: gapId }
    }),
    ...childrenOf(caradogEirian, [iorwerth, emyr], {
      extensions: {
        registryManagedExtensionFields: ['chartPairParentsWithoutPartnership'],
        registryManagedExtensionFieldRevisions: { chartPairParentsWithoutPartnership: revision }
      }
    }),
    ...childrenOf(iorwerthAlys, [tegid, nerys], {
      legitimacy: 'legitimized',
      notes: 'Nach der Geburt als leibliches Kind Iorwerths und Mitglied der Familie Hyfryd legitimiert.'
    }),
    ...childrenOf(tegidAnest, [meilyr, efa]),
    ...childrenOf(nerysCelyn, [mair]),
    ...childrenOf(emyrModlen, [gwenan, rhidian, elin, morfudd]),
    ...childrenOf(rhidianDelyth, [ioan, mabli, elis, bethan])
  ],
  cadetBranches: [
    createMarriedAwayBranch({
      id: 'married-away-gwenan-hyfryd',
      name: 'Familie Trefran',
      parentPartnershipId: gwenanSion.id,
      houseId: TREFRAN_HOUSE_ID,
      targetFamilyId: 'haus-trefran',
      emblem: neutral,
      crestFrame: 'iron',
      extensions: { chartAlignBelowPartnership: true }
    }),
    createMarriedAwayBranch({
      id: 'married-away-elin-hyfryd',
      name: 'Unbekanntes Haus',
      parentPartnershipId: elinMarriageId,
      houseId: unknownDestinationId,
      targetFamilyId: 'haus-unbekannt',
      emblem: neutral,
      crestFrame: 'iron',
      extensions: { chartAlignBelowPartnership: true }
    })
  ],
  timeJumps: [
    {
      ...base.timeJumps[0],
      id: gapId,
      childIds: [caradog.id],
      extensions: sourceManagedFields({ preparedPlaceholder: false }, ['toYear'], revision)
    }
  ],
  lineage: { ...base.lineage, crestSubtitle: 'Bürgerfamilie und Kanzlei in Gwynthor' },
  view: {
    ...base.view,
    focusPersonId: emyr.id,
    limitGenerations: false,
    showSiblings: true
  },
  extensions: {
    blankFamily: false,
    sourceRevision: melynLinkRevision,
    registryManagedEntitySourceRevision: revision,
    registryManagedDocumentFields: ['emblem'],
    registryManagedDocumentFieldRevisions: { emblem: revision },
    registryManagedDocumentFieldPreviousValues: { emblem: [neutral] },
    registryManagedLineageFields: ['founderPartnershipId'],
    registryManagedLineageFieldRevisions: { founderPartnershipId: revision },
    chartAlignLineageOriginOverPersonId: caradog.id,
    chartLayoutPolicy: 'strict-v1',
    authoredOn: '2026-12-06',
    registryTombstones: { persons: ['madlen-hyfryd'], parentages: ['parentage-madlen-hyfryd'] },
    registryManagedExtensionFields: ['sourceNote'],
    registryManagedExtensionFieldRevisions: { sourceNote: revision },
    sourceNote: 'Autorenkorrektur vom 06.12.2026. Auf das unbekannte Gründerpaar, Wappen und Zeitsprung folgen Caradog und Eirian. Grelod ist Iorwerths einzige Ehefrau. Die von ihr im Privaten gebilligte Affäre mit Alys brachte die später legitimierten Kinder Tegid und Nerys hervor. Beide haben eigene Familien. Gwenan heiratete zu den Trefran und hat keine eingetragenen Kinder. Rhidian ist Fürsprecher und hat mit Delyth vier Kinder. Modlen und Emyr haben vier Kinder. Ihre jüngste Tochter Morfudd ist Bardin. Elins Zielhaus bleibt offen.'
  }
};
