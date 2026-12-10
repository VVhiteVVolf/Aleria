import assert from 'node:assert/strict';
import test from 'node:test';
import '../assets/js/map/map-profiles.js';
import { getInteriorFloors, mountMapFloorNavigation } from '../modules/interior-navigation/map-floor-navigation.mjs';

function floor(id, level, label, options = {}) {
  return {
    id,
    status: 'active',
    link: `karte.html?map=${id}`,
    interior: { id: 'gaststube', level, label, siteTitle: 'Die Gaststube' },
    ...options,
  };
}

test('only active canonical maps of the same building are sorted as floors', () => {
  const ground = floor('gaststube-erdgeschoss', 0, 'Erdgeschoss');
  const cellar = floor('gaststube-keller', -1, 'Keller');
  const upstairs = floor('gaststube-obergeschoss', 1, 'Obergeschoss');
  const planned = floor('gaststube-dach', 2, 'Dachgeschoss', { status: 'planned' });
  const anotherSite = floor('werkstatt', 0, 'Erdgeschoss', { interior: { id: 'werkstatt', level: 0, label: 'Erdgeschoss' } });
  const offsite = floor('gaststube-fehlverweis', 3, 'Fehlverweis', { link: '//anderes.example' });
  const malformed = floor('gaststube-fehler', 'EG', 'Erdgeschoss');
  const hidden = floor('gaststube-privat', 4, 'Privater Testeintrag', { secret: true });
  const maps = Object.freeze([upstairs, malformed, ground, planned, anotherSite, cellar, offsite, hidden]);
  assert.deepEqual(getInteriorFloors(ground, maps), [cellar, ground, upstairs]);
  assert.deepEqual(getInteriorFloors(planned, maps), []);
  assert.deepEqual(getInteriorFloors({ type: 'city' }, maps), []);
});

test('navigation marks the current floor and keeps its return link local', () => {
  function node(tag) {
    return {
      tag, attributes: {}, children: [], hidden: true,
      setAttribute(key, value) { this.attributes[key] = value; },
      append(child) { this.children.push(child); },
    };
  }
  const ground = floor('gaststube-erdgeschoss', 0, 'Erdgeschoss');
  const upstairs = floor('gaststube-obergeschoss', 1, 'Obergeschoss');
  const parentHref = '/AleriaAlmanach/AleriaAlmanach.html?entry=gaststube';
  ground.interior.parentHref = parentHref;
  ground.interior.schematic = true;

  const nav = node('nav');
  mountMapFloorNavigation(ground, [ground, upstairs], { querySelector: () => nav, createElement: node });
  assert.equal(nav.hidden, false);
  assert.equal(nav.attributes['aria-label'], 'Die Gaststube – Geschosse');
  const [list, back, note] = nav.children;
  assert.equal(list.children[0].children[0].attributes['aria-current'], 'page');
  assert.equal(list.children[1].children[0].href, upstairs.link);
  assert.equal(back.href, parentHref);
  assert.equal(note.textContent, 'Schematischer Grundriss');

  ground.interior.parentHref = '/\\extern.example/';
  const otherNav = node('nav');
  mountMapFloorNavigation(ground, [ground], { querySelector: () => otherNav, createElement: node });
  assert.deepEqual(otherNav.children.map(child => child.tag), ['ul', 'span']);
});
