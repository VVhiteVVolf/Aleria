import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { TEAM_NAME, guildArt } from '../modules/gwynthor-arena/guild-identity.js';
import {
  buildGuildRosterPage, GUILD_RANKS, GUILD_ROSTER
} from '../modules/gwynthor-arena/guild-roster.mjs';

test('Gwynthor lists its three champions, nine guild fighters and six recruits in rank order', () => {
  assert.deepEqual(GUILD_RANKS.map(({ id, title, capacity, members }) => [id, title, capacity, members.length]), [
    ['champion', 'Arenachampions', 6, 3],
    ['gildenkaempfer', 'Gildenkämpfer', 12, 9],
    ['rekrut', 'Rekruten', 12, 6],
  ]);
  assert.deepEqual(GUILD_ROSTER, GUILD_RANKS.flatMap(group => group.members));
  assert.equal(GUILD_ROSTER.length, 18);
  const expectedRoles = [/^Arenachampion$/, /^Gildenkämpfer(in)?$/, /^Rekrut(in)?$/];
  for (const [index, group] of GUILD_RANKS.entries()) {
    for (const member of group.members) {
      assert.deepEqual(Object.keys(member).sort(), ['id', 'name', 'origin', 'rank', 'style', 'weapon']);
      assert.match(member.name, /^\p{L}+$/u);
      assert.match(member.rank, expectedRoles[index]);
    }
  }
  for (const field of ['id', 'name', 'weapon', 'style']) {
    const values = GUILD_ROSTER.map(member => member[field]);
    assert.ok(values.every(value => value.trim()));
    assert.equal(new Set(values).size, values.length);
  }
  const origins = GUILD_ROSTER.map(member => member.origin);
  assert.equal(origins.filter(value => value === 'Cenyri').length, 10);
  assert.equal(origins.filter(value => value.startsWith('Aldrimar')).length, 3);
  assert.equal(origins.filter(value => /^Alb(e|in) · /.test(value)).length, 3);
  assert.ok(origins.includes('Ishtaran') && origins.includes('Kaiserreich Argentum'));
});

test('Stadtkader shows three cards per row and leaves three, three and six open places by rank', () => {
  const page = buildGuildRosterPage();
  assert.equal(page.commentThreadKey, 'gwynthor-gilde-kader');
  assert.equal(page.pageTitle, 'Stadtkader');
  assert.equal(page.profilePage, true);
  assert.equal(TEAM_NAME, 'Celtigerns Drachen');
  assert.equal(page.profileTitle, TEAM_NAME);
  const { profiles, profileLayout } = page;
  assert.equal(profiles.length, 30);
  assert.equal(new Set(profiles.map(profile => profile.id)).size, profiles.length);
  assert.deepEqual(profileLayout.flatMap(block => block.cardIds || []), profiles.map(profile => profile.id));
  assert.equal(profileLayout.length, 13);
  let offset = 0, block = 0;
  for (const { id, title, capacity, members } of GUILD_RANKS) {
    const cards = profiles.slice(offset, offset + capacity);
    offset += capacity;
    const heading = profileLayout[block++];
    assert.equal(heading.type, 'heading');
    assert.equal(heading.title, title);
    for (let start = 0; start < capacity; start += 3) {
      const row = profileLayout[block++];
      assert.equal(row.type, 'row');
      assert.equal(row.columns, 3);
      assert.deepEqual(row.cardIds, cards.slice(start, start + 3).map(card => card.id));
    }
    for (const [index, member] of members.entries()) {
      const card = cards[index];
      assert.equal(card.id, `kader-${member.id}`);
      assert.equal(card.name, member.name);
      assert.equal(card.banner, TEAM_NAME);
      assert.equal(card.role, member.rank);
      assert.equal(card.note, member.style);
      assert.deepEqual(card.fields.map(([, value]) => value), [member.origin, member.weapon]);
      const shown = member.id === 'nerys';
      assert.equal(card.img, guildArt(shown ? 'portraits/' + member.id : 'kader-' + id));
    }
    for (const vacancy of cards.slice(members.length)) {
      assert.equal(vacancy.role, 'Freier Kaderplatz');
      assert.equal(vacancy.banner, TEAM_NAME);
      assert.equal(vacancy.img, guildArt(`kader-${id}`));
      assert.deepEqual(vacancy.fields, []);
    }
  }
});

test('Named portraits and anonymous vacancies stay separate across all clubs', async () => {
  const { buildGuildPages } = await import('../modules/gwynthor-arena/guild-pages.mjs');
  const pages = buildGuildPages();
  const armor = pages.find(page => page.commentThreadKey === 'gwynthor-gilde-farben');
  assert.equal(armor.pageTitle, 'Kämpfer');
  assert.deepEqual(armor.profiles.map(p => p.name), ['Rekrut', 'Gildenkämpfer', 'Champion']);
  assert.doesNotMatch(JSON.stringify(pages), /Arenafarben|Heimrüstung|Gast · Blau|Heim · Rot|trägt Schwarz|undefined/);
  const gallery = pages.find(page => page.pageTitle === 'Ligakader').hierarchy;
  const nodes = gallery.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  const images = nodes.map(card => card.portrait);
  assert.equal(gallery.trees.length, 4);
  assert.equal(images.filter(src => src.includes('/portraits/')).length, 1);
  assert.equal(images.filter(src => src.includes('/kader-')).length, 59);
  assert.equal(new Set(images).size, 13);
  assert.deepEqual(nodes.filter(n => n.portrait.includes('/portraits/')).map(n => n.title),
    ['Nerys']);
  for (const src of [...images, ...armor.profiles.map(card => card.img)]) {
    const file = readFileSync(new URL('../' + src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});

test('Both editors preserve the roster layout without replacing card or row IDs', () => {
  const context = vm.createContext({});
  for (const script of ['module-editor/module-editor-card-layout.js', 'inline-editor/inline-editor-card-layout.js']) {
    vm.runInContext(readFileSync(new URL(`../modules/${script}`, import.meta.url), 'utf8'), context);
  }
  const page = buildGuildRosterPage();
  const before = structuredClone(page);
  page.profiles = context.normalizeModuleEditorCards(page.profiles, 'profiles');
  page.profileLayout = context.normalizeModuleCardLayoutForEditor(page.profileLayout, page.profiles, 'profiles');
  assert.deepEqual(structuredClone(page), before);
  context.normalizeInlineCardLayout(page, 'profiles');
  assert.deepEqual(structuredClone(page), before);
});
