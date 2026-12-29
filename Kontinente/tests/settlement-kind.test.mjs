import assert from 'node:assert/strict';
import test from 'node:test';
import { classifySettlementPlace, isUnassignedGroup } from '../modules/territory-directory/settlement-kind.mjs';

test('ruins, wrecks and natural sites stay independent of recorded house and settlement names', () => {
  for (const type of ['Siedlungsruine', 'Stadtruine', 'Festungsruine', 'Turmruine', 'Ruine',
    'Wrack', 'Schiffswrack', 'Höhle', 'Hügelgrab', 'Heiße Quellen', 'Schlachtfeld']) {
    assert.equal(classifySettlementPlace({ type, house: 'Haus Draig', hasBannkreis: true }), 'poi', type);
  }
  for (const type of ['Taverne', 'Heiligtum', 'Turnierplatz', 'Mine', 'Bauernhof', 'Magierturm', 'Gestüt']) {
    assert.equal(classifySettlementPlace({ type, iconSrc: '/Bauernsiedlung.png' }), 'site', type);
  }
});

test('authoritative settlement types take precedence over obsolete pins and mixed group titles', () => {
  for (const type of ['Großstadt', 'Stadt · Größe offen', 'Burgsiedlung', 'Hafensiedlung',
    'Befestigte Siedlung', 'Turmsitz', 'Festung', 'Inselburg · neu an Merek vergeben', 'Dorf']) {
    assert.equal(classifySettlementPlace({ type, iconSrc: 'ruine2.png' }, 'Ruinen und Wiederaufbau'), 'settlement', type);
  }
  assert.equal(classifySettlementPlace({
    name: 'Tŵr Brynmawr', type: 'Siedlung/Ort', registeredType: 'Turmsiedlung', iconSrc: '/Zerstörter%20Turm.png',
  }), 'settlement');
  assert.equal(classifySettlementPlace({
    name: 'Ath Fynach', type: 'Achatorden', registeredType: 'Heiligtum', iconSrc: '/Antike%20Ruine.png',
  }), 'site');
});

test('legacy affiliation labels fall back to the actual pin or its type caption', () => {
  for (const [iconSrc, expected] of [
    ['/pins/H%C3%B6hle.png?v=12', 'poi'], ['/h-hle.png', 'poi'], ['/SchiffswrackPin.png', 'poi'],
    ['/zerst-rte-siedlung.png', 'poi'], ['/Antike%20Ruine.png', 'poi'], ['/taverne.png', 'site'],
    ['/Gest%C3%BCt.png', 'site'], ['/bardensiedlung.png', 'settlement'],
  ]) assert.equal(classifySettlementPlace({ type: 'Siedlung/Ort', iconSrc }), expected, iconSrc);
  assert.equal(classifySettlementPlace({ type: 'Rhosmeres Rösser', iconSrc: 'Pferdezuchtsiedlung.png' }), 'settlement');
  assert.equal(classifySettlementPlace({ type: 'Rhosmeres Rösser', iconSrc: 'Gestüt.png' }), 'site');
  assert.equal(classifySettlementPlace({ iconSrc: '/%zz.png', iconAlt: 'Höhle: Blutfels' }), 'poi');
});

test('unassigned settlements and independently governed towers stay in the domain', () => {
  for (const title of ['Nicht zugeteilte Orte', 'Nicht zugeteilt', 'Unvergebene Siedlungen', 'Orte mit offener Zuordnung']) {
    assert.equal(isUnassignedGroup(title), true, title);
  }
  for (const title of ['Stadt · Größe offen', 'Höhlen · Position noch offen', 'Direkte gräfliche Orte']) {
    assert.equal(isUnassignedGroup(title), false, title);
  }
  for (const [name, registeredType] of [['Côr Ffynnonfaen', 'Befestigte Siedlung'], ['Mwynfaen', 'Bergbausiedlung'],
    ['Tŵr Gwyntstorm', 'Turmsiedlung'], ['Tŵr Rhewgorn', 'Turm']]) {
    assert.equal(classifySettlementPlace({ name, registeredType }, 'Nicht zugeteilte Orte'), 'settlement', name);
  }
  assert.equal(classifySettlementPlace({ type: 'Turm', hasBannkreis: true }), 'settlement');
  assert.equal(classifySettlementPlace({ type: 'Turm' }), 'site');
  assert.equal(classifySettlementPlace({ type: 'Taverne' }, 'Nicht zugeteilte Orte'), 'site');
});

test('only clear section headings can stand in for missing type information', () => {
  assert.equal(classifySettlementPlace({}, 'Höhlen · Position noch offen'), 'poi');
  assert.equal(classifySettlementPlace({}, 'Tavernen und Herbergen'), 'site');
  assert.equal(classifySettlementPlace({ name: 'Wachstadt am Wrack', type: 'Ungeklärt' }, 'Ruinen und Wiederaufbau'), 'settlement');
  assert.equal(classifySettlementPlace({ name: 'Alte Ruine', iconSrc: null }), 'settlement');
});
