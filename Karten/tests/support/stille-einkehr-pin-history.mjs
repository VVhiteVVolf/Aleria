import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { KLOSTER_IMAGE, KLOSTER_PARENT_PIN } from '../../modules/stille-einkehr/kloster-map.mjs';
import { KLOSTER_MAP_URL } from '../../../shared/stille-einkehr/kloster-orte.mjs';

const source = JSON.parse(readFileSync(new URL('../../Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/stille-einkehr.source.json', import.meta.url), 'utf8'));
const identities = [
  { id: 'gwynthor-marking-060', position: [0.77001953125, 0.2758730158730159], category: 'location-ahnenbaum', template: 'natur', title: 'Ahnenbaum des Fionnbharr' },
  { id: 'gwynthor-marking-065', position: [0.738037109375, 0.30391111111111113], category: 'location-heiligtum', template: 'institution', title: 'Asketenkloster der Stillen Einkehr' }
];
const ids = identities.map(item => item.id).sort();
const fields = ['region', 'table', 'text', 'title'];

// The new local map adds only two media fields and a final link to the
// existing monastery pin. Verify the complete preceding pin (revision 45).
export function projectPriorKlosterMap(pins) {
  const found = pins.filter(pin => pin.id === KLOSTER_PARENT_PIN);
  assert.equal(found.length, 1);
  const [pin] = found;
  const suffix = `\n\n[URL=${KLOSTER_MAP_URL}]Ortskarte der Stillen Einkehr öffnen[/URL]`;
  assert.equal(pin.img, '/Karten/' + KLOSTER_IMAGE);
  assert.equal(pin.imgLink, KLOSTER_MAP_URL);
  assert.ok(pin.text.endsWith(suffix));
  const previous = { ...pin, img: '', imgLink: '', text: pin.text.slice(0, -suffix.length) };
  assert.equal(createHash('sha256').update(JSON.stringify(previous)).digest('hex'),
    '504762cc1be57f2ec85c34c248736b08ba3da90ea9f568c01c5f2afde5a218e8');
  return pins.map(item => item === pin ? previous : item);
}

// Verify the current records against their sources before projecting the
// original pair for preservation checks predating the monastery's admission.
export function projectStilleEinkehrOriginalPins(pins, admission = source) {
  assert(Array.isArray(pins));
  projectPriorKlosterMap(pins);
  assert.equal(admission.mapId, 'cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis');
  assert.equal(admission.publicProjection?.baseCommit, '9f33049750f6620162e93493721b036f76219373');
  const originals = admission.publicProjection.originalPins;
  assert.equal(admission.locations?.length, 2);
  assert.equal(originals?.length, 2);
  assert.deepEqual(admission.locations.map(item => item.id).sort(), ids);
  assert.deepEqual(originals.map(item => item.id).sort(), ids);
  for (const identity of identities) {
    const location = admission.locations.find(item => item.id === identity.id);
    const original = originals.find(item => item.id === identity.id);
    const actual = pins.filter(item => item.id === identity.id);
    assert.equal(actual.length, 1, identity.id + ': exactly one current pin');
    assert.deepEqual(location.position, identity.position);
    assert.deepEqual([original.x, original.y], identity.position);
    assert.equal(original.cat, identity.category);
    assert.equal(original.templateId, identity.template);
    const allowed = identity.id === KLOSTER_PARENT_PIN ? ['img', 'imgLink', ...fields] : fields;
    assert.deepEqual(Object.keys(location.patch).sort(), allowed);
    assert.equal(location.patch.title, identity.title);
    assert.deepEqual(actual[0], { ...original, ...location.patch }, identity.id + ': only the reviewed admission is projectable');
  }
  const byId = new Map(originals.map(item => [item.id, item]));
  return pins.map(pin => byId.has(pin.id) ? structuredClone(byId.get(pin.id)) : pin);
}
