import { parseFamilyJson } from './family-transfer.js';
import { loadFamilyBundleZipConstructor } from './family-bundle-zip.js';
import { buildImageRefKey, rewriteFamilyImageRefs } from './family-bundle-image-refs.js';

export { buildImageRefKey, rewriteFamilyImageRefs } from './family-bundle-image-refs.js';

// Entpackt family.json + manifest.json + die referenzierten Bilder aus einer zuvor
// über family-bundle-export.js erzeugten Zip. Fehlt manifest.json (z. B. bei einer
// manuell gebastelten Zip), wird das nicht als Fehler behandelt — nur eben keine
// Bilder mitgeliefert.
export async function parseFamilyBundleZip(arrayBuffer, { JSZipCtor } = {}) {
  const ZipConstructor = JSZipCtor || globalThis.JSZip;
  if (typeof ZipConstructor !== 'function') throw new Error('JSZip ist nicht verfügbar.');
  const zip = await new ZipConstructor().loadAsync(arrayBuffer);

  const familyEntry = zip.file('family.json');
  if (!familyEntry) throw new Error('Die Zip-Datei enthält keine family.json.');
  const family = parseFamilyJson(await familyEntry.async('string'));

  let manifestImages = [];
  const manifestEntry = zip.file('manifest.json');
  if (manifestEntry) {
    try {
      const parsed = JSON.parse(await manifestEntry.async('string'));
      manifestImages = Array.isArray(parsed?.images) ? parsed.images : [];
    } catch (error) {
      manifestImages = [];
    }
  }

  const images = [];
  const blobsByPath = new Map();
  for (const entry of manifestImages) {
    if (!entry?.zipPath || entry.error) continue;
    if (!blobsByPath.has(entry.zipPath)) {
      const imageEntry = zip.file(entry.zipPath);
      if (!imageEntry) continue;
      blobsByPath.set(entry.zipPath, await imageEntry.async('blob'));
    }
    images.push({ ...entry, blob: blobsByPath.get(entry.zipPath) });
  }

  return { family, images };
}

function fileNameFromZipPath(zipPath) {
  return String(zipPath || 'image').split('/').pop();
}

// Die Bildablage entscheidet, wie übernommene Bilder gespeichert werden. Scheitert
// die Ablage, bleibt das Bild über eine Objekt-URL für die laufende Sitzung sichtbar.
export async function importFamilyBundle({
  file,
  store,
  assetRepository = null,
  runtime = globalThis,
  documentRef = globalThis.document,
  notify = () => {}
}) {
  if (!file) return { uploadedCount: 0, sessionOnlyCount: 0 };
  const [arrayBuffer, JSZipCtor] = await Promise.all([
    file.arrayBuffer(), loadFamilyBundleZipConstructor(runtime, documentRef)
  ]);
  const { family, images } = await parseFamilyBundleZip(arrayBuffer, { JSZipCtor });

  const resolvedByKey = new Map();
  const resolvedByPath = new Map();
  let uploadedCount = 0;
  let sessionOnlyCount = 0;

  for (const image of images) {
    const reference = buildImageRefKey(image.kind, image.ownerId);
    if (resolvedByPath.has(image.zipPath)) {
      resolvedByKey.set(reference, resolvedByPath.get(image.zipPath));
      continue;
    }
    const imageFile = new File([image.blob], fileNameFromZipPath(image.zipPath), {
      type: image.contentType || image.blob.type || 'image/png'
    });
    let resolvedUrl = '';
    if (assetRepository) {
      try {
        const result = await assetRepository.uploadImage({
          familyId: family.document.id,
          file: imageFile,
          kind: image.kind
        });
        resolvedUrl = result?.url || '';
        if (resolvedUrl) uploadedCount += 1;
      } catch (error) {
        // Kein Login/Netzwerk/Kontingent — fällt unten auf eine Session-Blob-URL zurück.
      }
    }
    if (!resolvedUrl) {
      resolvedUrl = (runtime.URL || globalThis.URL).createObjectURL(imageFile);
      sessionOnlyCount += 1;
    }
    resolvedByPath.set(image.zipPath, resolvedUrl);
    resolvedByKey.set(reference, resolvedUrl);
  }

  const rewritten = rewriteFamilyImageRefs(family, resolvedByKey);
  store.replaceFamily(rewritten, { source: 'bundle-import' });
  store.selectPerson(rewritten.view.focusPersonId || rewritten.persons[0]?.id || '');

  if (sessionOnlyCount > 0) {
    notify(
      `${rewritten.persons.length} Personen importiert · ${sessionOnlyCount} Bild(er) nur für diese Sitzung geladen (nicht dauerhaft gespeichert).`,
      { duration: 8000 }
    );
  } else {
    notify(`${rewritten.persons.length} Personen und ${uploadedCount} Bild(er) importiert.`);
  }
  return { uploadedCount, sessionOnlyCount };
}
