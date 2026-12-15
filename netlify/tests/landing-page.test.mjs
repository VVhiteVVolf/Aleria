import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const almanach = new URL('AleriaAlmanach/AleriaAlmanach.html', root);

test('Startseite und alte Archivadresse öffnen den Almanach direkt', async () => {
  await access(almanach);
  for (const path of ['index.html', 'Hauptseite/index.html']) {
    const source = new URL(path, root);
    const html = await readFile(source, 'utf8');
    const redirect = html.match(/<meta http-equiv="refresh" content="0;\s*url=([^"]+)"/i);
    const link = html.match(/<a href="([^"]+)"/);
    assert.ok(redirect && link, path);
    assert.equal(new URL(redirect[1], source).href, almanach.href);
    assert.equal(new URL(link[1], source).href, almanach.href);
  }
});

test('Der separate Seitenindex enthält nur erreichbare lokale Verweise', async () => {
  const source = new URL('SeitenIndex/index.html', root);
  const html = await readFile(source, 'utf8');
  const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1]);
  assert.ok(links.some(link => new URL(link, source).href === almanach.href));
  for (const link of links) {
    if (link.startsWith('#')) {
      assert.ok(html.includes(`id="${link.slice(1)}"`), link);
      continue;
    }
    const target = new URL(link, source);
    assert.ok(target.href.startsWith(root.href), link);
    assert.ok(!target.href.startsWith(new URL('Hauptseite/', root).href), link);
    await access(target);
  }
});
