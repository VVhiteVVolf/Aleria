import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { normalizeFamily } from '../assets/js/domain/family-schema.js';
import { buildFamilyBundleZip, collectFamilyImageRefs } from '../assets/js/services/family-bundle-export.js';
import { buildImageRefKey, parseFamilyBundleZip, rewriteFamilyImageRefs } from '../assets/js/services/family-bundle-import.js';

const crest = 'assets/images/wappen.svg';
const portrait = 'data:image/png;base64,AAAA';
const missing = 'assets/images/fehlend.png';

function familyWithImages() {
  return normalizeFamily({
    document: { id: 'haus-fixture', title: 'Haus Fixture', emblem: crest },
    houses: [{ id: 'house-fixture', name: 'Haus Fixture', emblem: crest }],
    persons: [{
      id: 'elia', name: 'Elia', portrait,
      extensions: { biographyModule: { biography: {
        portrait,
        portraitStages: ['', missing],
        abilities: [{ icon: crest }],
        connections: [{ image: portrait }],
        documents: [{ image: crest }],
        knightMentors: [{ image: portrait }]
      } } }
    }],
    extensions: { houseBiographyModule: { image: crest, house: { crestImage: crest } } }
  });
}

class TestZip {
  #files = new Map();

  file(path, data) {
    if (arguments.length === 2) {
      this.#files.set(path, data);
      return this;
    }
    return this.#files.has(path) ? { async: async () => this.#files.get(path) } : null;
  }

  async loadAsync(files) {
    this.#files = files;
    return this;
  }

  async generateAsync() {
    return this.#files;
  }
}

test('Das Stammbaumpaket bündelt verwendete Bilddateien einmal und behält ihre Zuordnungen', async () => {
  const family = familyWithImages();
  const requests = [];
  const fetchImpl = async source => {
    requests.push(source);
    if (source === missing) return new Response('<html>Fehlerseite</html>', { headers: { 'Content-Type': 'text/html' } });
    return source === portrait ? fetch(portrait) : new Response('<svg/>', { headers: { 'Content-Type': 'image/svg+xml' } });
  };

  const result = await buildFamilyBundleZip(family, { JSZipCtor: TestZip, fetchImpl });
  const manifest = JSON.parse(result.blob.get('manifest.json')).images;
  assert.deepEqual(requests, [crest, portrait, missing]);
  assert.equal(result.packedCount, 2);
  assert.equal(result.failedCount, 1);
  assert.equal(result.imageCount, manifest.length);
  assert.equal(result.blob.get('images/document-emblem.svg').size, 6);
  assert.equal(manifest.find(entry => entry.kind === 'houseBiography.crestImage').zipPath, 'images/document-emblem.svg');
  assert.match(manifest.find(entry => entry.source === missing).error, /kein Bild/);

  const { family: restored, images } = await parseFamilyBundleZip(result.blob, { JSZipCtor: TestZip });
  const replacements = new Map(images.map(image => [buildImageRefKey(image.kind, image.ownerId), `https://example.test/${image.zipPath}`]));
  const rewritten = rewriteFamilyImageRefs(restored, replacements);
  const rewrittenRefs = collectFamilyImageRefs(rewritten);
  assert.deepEqual(rewrittenRefs.filter(entry => entry.source === missing).map(entry => entry.kind), ['personBiography.portraitStages.1']);
  assert.equal(rewrittenRefs.filter(entry => entry.source.endsWith('/document-emblem.svg')).length, 6);
  assert.equal(rewritten.persons[0].extensions.biographyModule.biography.portraitStages[0], '');
  assert.equal(restored.document.emblem, crest);
});

test('Der Editor bietet den Bildexport als einzigen Stammbaum-Datenexport an', async () => {
  const html = await readFile(new URL('../Stammbaum.html', import.meta.url), 'utf8');
  assert.match(html, /data-action="export-family-bundle">Stammbaum mit Bildern exportieren/);
  assert.doesNotMatch(html, /data-action="export-family"/);
  assert.match(html, /data-action="trigger-import"/);
});
