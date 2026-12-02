import { loadWorkspaceScript } from './workspace-script-loader.js';

const ZIP_LIBRARY = new URL('../../../vendor/jszip/3.10.1/jszip.min.js', import.meta.url);

export async function loadFamilyBundleZipConstructor(runtime, documentRef) {
  if (typeof runtime.JSZip !== 'function') await loadWorkspaceScript(ZIP_LIBRARY, documentRef);
  return runtime.JSZip;
}
