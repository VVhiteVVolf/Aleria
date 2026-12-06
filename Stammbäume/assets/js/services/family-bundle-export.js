import { serializeFamily } from './family-transfer.js';
import { loadFamilyBundleZipConstructor } from './family-bundle-zip.js';
import { collectFamilyImageRefs } from './family-bundle-image-refs.js';

export { collectFamilyImageRefs } from './family-bundle-image-refs.js';

const CONTENT_TYPE_EXTENSIONS = Object.freeze({
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
  'image/gif': '.gif'
});

export function extensionForContentType(contentType, fallbackSource = '') {
  const mapped = CONTENT_TYPE_EXTENSIONS[String(contentType || '').toLocaleLowerCase('de').split(';')[0].trim()];
  if (mapped) return mapped;
  const match = /\.([a-z0-9]{2,5})$/i.exec(String(fallbackSource || '').split(/[?#]/, 1)[0]);
  return match ? `.${match[1].toLocaleLowerCase('de')}` : '.png';
}

const ZIP_NAME_PREFIXES = Object.freeze({
  'document.emblem': 'document-emblem',
  'houseProfile.regionEmblems.seat': 'region-seat',
  'houseProfile.regionEmblems.barony': 'region-barony',
  'houseProfile.regionEmblems.county': 'region-county',
  'houseProfile.regionEmblems.kingdom': 'region-kingdom',
  'person.portrait': 'person',
  'house.emblem': 'house',
  'cadetBranch.emblem': 'cadet',
  'lineage.originHouse.emblem': 'origin-house-emblem'
});

const OWNED_KINDS = new Set(['person.portrait', 'house.emblem', 'cadetBranch.emblem']);

export function zipFilenameFor(ref, extension) {
  const folderIconMatch = /^houseProfile\.folderIcons\.(\d+)$/.exec(ref.kind);
  const prefix = folderIconMatch
    ? `region-folder-${folderIconMatch[1]}`
    : ZIP_NAME_PREFIXES[ref.kind] || ref.kind.replaceAll('.', '-');
  const usesOwnerId = OWNED_KINDS.has(ref.kind) || ref.kind.startsWith('personBiography.');
  const suffix = usesOwnerId && ref.ownerId ? `-${encodeURIComponent(ref.ownerId)}` : '';
  return `images/${prefix}${suffix}${extension}`;
}

// Lädt jedes referenzierte Bild einzeln herunter und packt es in die Zip. Ein
// einzelnes fehlschlagendes Bild (z. B. wegen Firebase-Storage-CORS) darf den
// gesamten Export nicht abbrechen — der Fehler landet stattdessen im Manifest,
// und der Aufrufer entscheidet, wie er das dem Nutzer meldet.
export async function buildFamilyBundleZip(family, { runtime = globalThis, fetchImpl, JSZipCtor } = {}) {
  const fetcher = fetchImpl || runtime.fetch?.bind(runtime);
  const ZipConstructor = JSZipCtor || runtime.JSZip;
  if (typeof ZipConstructor !== 'function') throw new Error('JSZip ist nicht verfügbar.');
  if (typeof fetcher !== 'function') throw new Error('Kein fetch verfügbar, um Bilder zu laden.');

  const zip = new ZipConstructor();
  const refs = collectFamilyImageRefs(family);
  const manifestImages = [];
  const sourceResults = new Map();

  for (const ref of refs) {
    if (!sourceResults.has(ref.source)) {
      sourceResults.set(ref.source, await addImageToZip(zip, ref, fetcher));
    }
    manifestImages.push({ ...ref, ...sourceResults.get(ref.source) });
  }

  zip.file('family.json', serializeFamily(family));
  zip.file('manifest.json', JSON.stringify({ images: manifestImages }, null, 2));

  const blob = await zip.generateAsync({ type: 'blob' });
  const failedCount = manifestImages.filter(entry => entry.error).length;
  const packedCount = [...sourceResults.values()].filter(entry => entry.zipPath).length;
  return { blob, failedCount, imageCount: refs.length, packedCount };
}

async function addImageToZip(zip, ref, fetcher) {
  try {
    const response = await fetcher(ref.source);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const contentType = (response.headers?.get?.('content-type') || blob.type || '').split(';', 1)[0].trim();
    if (blob.size === 0 || /^(?:text\/html|application\/(?:xhtml\+xml|json))$/i.test(contentType)) {
      throw new Error('Die Quelle hat kein Bild geliefert.');
    }
    const extension = extensionForContentType(contentType, ref.source);
    const zipPath = zipFilenameFor(ref, extension);
    zip.file(zipPath, blob);
    return { zipPath, contentType };
  } catch (error) {
    return { zipPath: '', contentType: '', error: error.message || 'Unbekannter Fehler beim Laden des Bildes.' };
  }
}

function safeFileNameFor(family) {
  return family.document.title.toLocaleLowerCase('de')
    .replace(/[^a-z0-9äöüß]+/gi, '-')
    .replace(/^-|-$/g, '') || 'stammbaum';
}

export async function downloadFamilyBundle(family, { documentRef = globalThis.document, runtime = globalThis } = {}) {
  const JSZipCtor = await loadFamilyBundleZipConstructor(runtime, documentRef);
  const { blob, ...counts } = await buildFamilyBundleZip(family, { runtime, JSZipCtor });
  const url = URL.createObjectURL(blob);
  const anchor = documentRef.createElement('a');
  anchor.href = url;
  anchor.download = `${safeFileNameFor(family)}.zip`;
  anchor.click();
  URL.revokeObjectURL(url);
  return counts;
}
