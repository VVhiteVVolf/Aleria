import { createWorldPersonId } from '../domain/family-schema.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { GWYNTHOR_COMMONER_HOUSE_PROFILES } from './celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createParentages } from './family-record-builders.js';
import { HOUSE_BRYNFAEL_PORTRAITS } from './house-brynfael-portraits.js';
import {
  BRYNFAEL_HOUSE, BRYNFAEL_APPEARANCE, GLYNMOR_HOUSE, EDRIC_BRYNFAEL,
  FFRAID_GLYNMOR, brynfaelGlynmorMarriage
} from './brynfael-glynmor-marriage.js';

const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: 'haus-brynfael', title: BRYNFAEL_HOUSE.name, emblem: BRYNFAEL_HOUSE.emblem,
  houseProfile: GWYNTHOR_COMMONER_HOUSE_PROFILES.brynfael,
  description: 'Die Brynfael sind ein bürgerliches Waffenknechthaus aus Gwynthor. Sie dienen im Haushalt und unter den Waffen der Draig sowie bei der Stadtwache.',
  toYear: '1675', timeJumpLabel: 'Die überlieferte Linie beginnt mit den drei Brüdern'
});

function member(givenName, sex, birth, title, { death = '', notes = '', lineageRole = 'branch' } = {}) {
  const id = `${givenName.toLowerCase()}-brynfael`;
  return createFamilyPerson({
    id, name: `${givenName} Brynfael`, sex, birth, death, title, notes, lineageRole,
    houseId: BRYNFAEL_HOUSE.id, portrait: HOUSE_BRYNFAEL_PORTRAITS[id],
    extensions: death ? {} : { appearance: BRYNFAEL_APPEARANCE }
  });
}

function unnamedWife(husband, birth, { title = '', death = '' } = {}) {
  const id = `ehefrau-${husband.id}`;
  return createFamilyPerson({
    id, worldPersonId: createWorldPersonId(base.document.id, id),
    name: 'Unbekannte Ehefrau', sex: 'female', birth, death, title,
    familyRole: 'married', houseId: '', notes: `Name und Herkunft der Ehefrau von ${husband.name} sind nicht überliefert.`
  });
}

const cledwyn = member('Cledwyn', 'male', '1675', 'Waffenknecht des Hauses Draig', {
  death: '1720', notes: 'Cledwyn fiel unverheiratet im Großen Krieg.'
});
const brynmor = member('Brynmor', 'male', '1678', 'Familienoberhaupt · Waffenknecht des Hauses Draig', { lineageRole: 'mainline' });
const meilyr = member('Meilyr', 'male', '1682', 'Kammerdiener im Hause Draig');
const brynmorWife = unnamedWife(brynmor, '1681', { title: 'Zofe im Hause Draig' });
const meilyrWife = unnamedWife(meilyr, '1685', { death: '1734' });
const guard = 'Stadtwache von Gwynthor · Cochllamwyr';
const aled = member('Aled', 'male', '1716', guard);
const mabli = member('Mabli', 'female', '1717', guard);
const gethin = member('Gethin', 'male', '1719', 'Waffenknecht des Hauses Draig');
const nia = member('Nia', 'female', '1723', 'Zofe im Hause Draig');
const eira = member('Eira', 'female', '1739', '', { lineageRole: 'mainline' });

const founders = { ...base.partnerships[0], status: 'ended', certainty: 'unknown' };
const jump = {
  ...base.timeJumps[0], childIds: [cledwyn.id, brynmor.id, meilyr.id],
  notes: 'Die Generationen zwischen dem Gründerpaar und den Brüdern sind nicht überliefert.',
  extensions: { preparedPlaceholder: false }
};
const brynmorMarriage = createMarriage('marriage-brynmor-brynfael', brynmor.id, brynmorWife.id, {
  start: '1707', extensions: { chartAlignChildGroupBelowParentPair: true }
});
const meilyrMarriage = createMarriage('marriage-meilyr-brynfael', meilyr.id, meilyrWife.id, {
  start: '1712', status: 'widowed', end: '1734', extensions: { chartAlignParentPairOverChildPersonId: aled.id }
});
const edricMarriage = brynfaelGlynmorMarriage('glynmor');

export const HOUSE_BRYNFAEL_FAMILY = Object.freeze({
  ...base,
  houses: [BRYNFAEL_HOUSE, GLYNMOR_HOUSE],
  persons: [
    ...base.persons.map(person => ({
      ...person, name: person.sex === 'male' ? 'Unbekannter Gründer' : 'Unbekannte Gründerin'
    })),
    cledwyn, brynmor, brynmorWife, meilyr, meilyrWife,
    EDRIC_BRYNFAEL, FFRAID_GLYNMOR, aled, mabli, gethin, nia, eira
  ],
  partnerships: [founders, brynmorMarriage, meilyrMarriage, edricMarriage],
  parentages: [
    ...createParentages(jump.childIds, founders.participantIds, founders.id, {
      type: 'claimed', certainty: 'unknown', notes: jump.notes, extensions: { timeJumpId: jump.id }
    }),
    ...createParentages([EDRIC_BRYNFAEL.id, mabli.id, gethin.id, nia.id], brynmorMarriage.participantIds, brynmorMarriage.id),
    ...createParentages([aled.id], meilyrMarriage.participantIds, meilyrMarriage.id),
    ...createParentages([eira.id], edricMarriage.participantIds, edricMarriage.id)
  ],
  timeJumps: [jump],
  view: { ...base.view, focusPersonId: brynmor.id, limitGenerations: false },
  extensions: {
    blankFamily: false, sourceRevision: 1, authoredOn: '2026-12-28', chartLayoutPolicy: 'strict-v1',
    sourceInventory: 'assets/data/source-inventories/brynfael-20261228.json',
    sourceNote: 'Familienentwurf vom 28.12.2026. Namen, Verwandtschaften und Lebensjahre sind ergänzt. Edric behält seine Gwynthorer Wachakte, Ffraid ihre Herkunft, Lebensdaten und ihr Porträt aus Glynmor.'
  }
});
