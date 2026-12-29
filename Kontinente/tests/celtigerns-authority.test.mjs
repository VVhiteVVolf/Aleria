import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { OFFICE_CAST } from '../../shared/cenyr-administration/office-cast.generated.mjs';
import { celtigernsAuthority } from '../modules/territory-directory/celtigerns-authority.mjs';

const county = 'grafschaft-celtigerns-wacht';
const at = (name, territoryId) => celtigernsAuthority(county, { territoryId }, { name });

test('named local contacts retain their exact office, person and family on both levels', () => {
  const people = new Map(OFFICE_CAST.people.map(person => [person.id, person]));
  let checked = 0;
  for (const house of OFFICE_CAST.houses) for (const contact of house.contacts) {
    if (!contact.id || contact.scope || !house.places.some(place => place.name === contact.seat)) continue;
    const person = people.get(contact.id);
    const familyId = new URL(person.href || '', 'https://aleria.local').searchParams.get('family');
    const entries = at(contact.seat, house.territoryId);
    assert.deepEqual(celtigernsAuthority(house.territoryId, {}, { name: contact.seat }), entries);
    const matches = entries.filter(role => (role.person || role.name) === person.name);
    assert.equal(matches.length, 1, contact.seat + ' · ' + person.name);
    assert.ok(contact.title.startsWith(matches[0].label));
    if (familyId) assert.equal(matches[0].familyId, familyId, person.name);
    checked++;
  }
  assert.ok(checked >= 19);
});

test('an office abroad stays linked to its own house without a local residence', async () => {
  const roles = at('Gwaulwyn');
  assert.deepEqual(roles.map(role => role.familyId), ['haus-caws', 'haus-von-hochreuth']);
  const steward = roles[1];
  assert.equal(new URL(steward.href, 'https://aleria.local').searchParams.get('haus'), steward.familyId);
  await access(new URL('../..' + steward.crest, import.meta.url));
  assert.ok(!roles.some(role => role.familyId === 'haus-bwach'));
});

test('recognised aliases, separate local posts and current grants survive projection', () => {
  assert.deepEqual(at('Llysfaen'), at('Lysfaen'));
  assert.deepEqual(at('Bronhir').map(r => r.person || r.name), ['Rhain Cludwyr', 'Trachmyr Trevandir']);
  assert.equal(at('Mwyncraig')[0].name, 'Pendaran Maelorin');
  assert.equal(at('Tŵr Gwyntstorm')[0].familyId, 'haus-gelyn');
  assert.equal(at('twr-traethlan')[0].familyId, 'haus-cymrath-o-traethlan');
  assert.equal(at('twr-gwaunhir')[0].familyId, 'angor');
  assert.deepEqual(at('twr-creigfryn').map(role => role.familyId), ['haus-merek']);
  assert.equal(at('Aberllan')[0].familyId, 'haus-garrael');
  assert.deepEqual(at('Oilean'), []);
});

test('recorded associations and a named innkeeper are distinct from ownership by inference', () => {
  assert.equal(at('Ath Fynach')[0].name, 'Achatorden');
  assert.equal(at('Twr Dragwyn')[0].name, 'Arkanum von Avallorn');
  assert.equal(at('Lynthor')[0].name, 'Bewahrer von Avallorn');
  assert.equal(at('Maesglann')[0].name, 'Rhosmeres Rösser');
  const [owner, operator] = at('Zum Roten Drachen');
  assert.equal(owner.name, 'Egan Gochwyr');
  assert.match(owner.href, /entry=zum-roten-drachen-taverne$/);
  assert.equal(operator.name, 'Mairead Gochwyr');
  for (const name of ['Der rostige Haken', 'Morfaen', 'Gwynthor', 'Mwyncairn', 'Lycath']) {
    assert.deepEqual(at(name), [], name);
  }
});

test('neither a matching name nor a shared lord transfers authority to another area', () => {
  const place = { id: 'morddyn', name: 'Morddyn' };
  assert.equal(celtigernsAuthority(county, {}, place)[0].familyId, 'haus-penwyn');
  assert.deepEqual(celtigernsAuthority('herrschaft-wyrm', {}, place), []);
  assert.deepEqual(celtigernsAuthority('grafschaft-sonnenkueste', { territoryId: 'baronie-gwendolyns-ufer' }, place), []);
  assert.deepEqual(at('Morddyn', 'baronie-arthus-streben'), []);
  assert.deepEqual(celtigernsAuthority(county, {}, { id: 'unrelated', name: 'Morddyn' }), []);
});
