import { createFounderTimeJumpPlaceholderHouseFamily } from '../blank-house-family-factory.js';
import { createFamilyPerson } from '../family-record-builders.js';
import { sourceManagedFields } from '../source-family-field-upgrade.js';
import { createLlamreisHouseProfile } from '../celtigerns-wacht-house-profiles.js';
import { CELTIGERNS_WACHT_FAMILY_SOURCE, CELTIGERNS_WACHT_FAMILY_SOURCES } from './family-sources.js';
import { CELTIGERNS_WACHT_STRUCTURE_REVISION, withCeltigernsWachtStructureDraft } from './structure-draft.js';

const metadataRevision = 3;
const placementRevision = 9;
const placementFields = ['seat', 'folderPath', 'folderIcons', 'regionEmblems'];

function buildPersonBiography(person, familyTitle) {
  const age = person.age === undefined ? person.ageEstimate : `${person.age} Jahre`;
  return {
    schema: 'aleria.biography-module',
    schemaVersion: 1,
    pageTitle: person.name,
    stats: [
      { label: 'Name', value: person.name },
      { label: 'Familie', value: familyTitle },
      ...(person.title ? [{ label: 'Einordnung', value: person.title }] : []),
      ...(age ? [{ label: 'Alter', value: age }] : []),
    ],
    biography: {
      biographyTitle: person.title || 'Biografie',
      biographyText: person.bio,
    },
  };
}

function buildPersonExtensions(person, familyTitle) {
  const biographyModule = buildPersonBiography(person, familyTitle);
  const extensions = {
    authoredSource: CELTIGERNS_WACHT_FAMILY_SOURCE,
    biographyModule,
    ...(person.age !== undefined ? { portraitAge: person.age } : {}),
    ...(person.ageEstimate ? { ageEstimate: person.ageEstimate } : {}),
  };
  if (!person.previous) return extensions;

  const { title, bio } = person.previous;
  const previousValues = { notes: [bio] };
  const corrections = [{ path: ['biography', 'biographyText'], previousValues: [bio], value: person.bio }];
  let revision = CELTIGERNS_WACHT_STRUCTURE_REVISION;
  if (title !== undefined) {
    revision = metadataRevision;
    const previousBiography = buildPersonBiography({ ...person, ...person.previous }, familyTitle);
    previousValues.title = [title];
    corrections.push(
      { path: ['biography', 'biographyTitle'], previousValues: [title], value: person.title },
      {
        path: ['stats'],
        previousValues: [previousBiography.stats, previousBiography.stats.map(({ label, value }) => [label, value])],
        value: biographyModule.stats,
      },
    );
  }
  return sourceManagedFields({
    ...extensions,
    registryManagedFieldPreviousValues: previousValues,
    registryManagedExtensionFields: ['biographyModule'],
    registryManagedExtensionFieldRevisions: { biographyModule: revision },
    registryManagedExtensionFieldMergeModes: { biographyModule: 'replace-known-paths' },
    registryManagedExtensionFieldCorrections: { biographyModule: corrections },
  }, Object.keys(previousValues), revision);
}

function buildFamily(source) {
  const base = createFounderTimeJumpPlaceholderHouseFamily({
    id: source.id,
    title: source.title,
    emblem: source.emblem,
    houseProfile: createLlamreisHouseProfile(source.rank, source.seat),
    description: source.summary,
    toYear: '',
    timeJumpLabel: 'Ältere Generationen und Verbindungen offen',
  });
  const persons = source.people.map(person => createFamilyPerson({
    id: person.id,
    name: person.name,
    sex: person.sex,
    status: person.status,
    title: person.title,
    notes: person.bio,
    houseId: base.lineage.houseId,
    portrait: source.portraits[person.id],
    lineageRole: source.head === person.id ? 'head' : 'branch',
    extensions: buildPersonExtensions(person, source.title),
  }));
  const jump = {
    ...base.timeJumps[0],
    id: `gap-${source.slug}-unrecorded-generations`,
    fromYear: '',
    notes: 'Die einzelnen Karten hinter der Lücke sind die Ansatzpunkte der belegten Linien und der noch nicht zugeordneten Angehörigen.',
  };

  const baseFamily = {
    ...base,
    houses: base.houses.map(house => ({
      ...house,
      extensions: sourceManagedFields({
        registryManagedFieldPreviousValues: { emblem: ['', source.previousEmblem] },
      }, ['emblem'], metadataRevision),
    })),
    persons: [
      ...base.persons.map((person, index) => ({
        ...person,
        name: person.sex === 'female' ? 'Unbekannte Gründerin' : 'Unbekannter Gründer',
        status: 'dead',
        death: '',
        title: index === 0 && source.founderTitle ? source.founderTitle : '',
        notes: 'Name und Lebensdaten der Gründerfigur sind nicht überliefert.',
        extensions: sourceManagedFields({
          preparedPlaceholder: true,
          registryManagedFieldPreviousValues: {
            name: ['???'],
            status: ['unknown'],
            title: ['Gründergeneration · offen'],
            notes: ['Platzhalter für eine frühere Generation. Name, Lebensdaten und genaue Verbindungen sind offen.'],
          },
        }, ['name', 'status', 'title', 'notes'], CELTIGERNS_WACHT_STRUCTURE_REVISION),
      })),
      ...persons,
    ],
    partnerships: base.partnerships.map(pair => ({
      ...pair, certainty: 'unknown', status: 'ended',
      notes: 'Platzhalter für die offene Gründergeneration.',
      extensions: sourceManagedFields({
        preparedPlaceholder: true,
        registryManagedFieldPreviousValues: { status: ['active'] },
      }, ['status'], CELTIGERNS_WACHT_STRUCTURE_REVISION),
    })),
    timeJumps: [jump],
    lineage: {
      ...base.lineage,
      crestSubtitle: source.rank === 'commoner' ? 'Bürgerfamilie' : 'Ritterhaus',
    },
    view: { ...base.view, limitGenerations: false },
    extensions: {
      ...base.extensions,
      blankFamily: false,
      chartLayoutPolicy: 'strict-v1',
      sourceRevision: 1,
      authoredOn: '2026-11-27',
      sourceNote: source.sourceNote,
    },
  };
  const draft = withCeltigernsWachtAgeRevision(withCeltigernsWachtStructureDraft(baseFamily, source));
  const documentRevisions = { emblem: metadataRevision, ...(source.slug === 'caws' ? { description: metadataRevision } : {}) };
  return Object.freeze({
    ...draft,
    extensions: {
      ...draft.extensions,
      sourceRevision: placementRevision,
      registryManagedDocumentFields: Object.keys(documentRevisions),
      registryManagedDocumentFieldRevisions: documentRevisions,
      registryManagedHouseProfileFields: placementFields,
      registryManagedHouseProfileFieldRevisions: Object.fromEntries(placementFields.map(field => [field, placementRevision])),
      registryManagedRecordFields: ['folderPath'],
    },
  });
}

export const CELTIGERNS_WACHT_SERVICE_FAMILIES = Object.freeze(CELTIGERNS_WACHT_FAMILY_SOURCES.map(buildFamily));
import { withCeltigernsWachtAgeRevision } from './age-revision.js';
