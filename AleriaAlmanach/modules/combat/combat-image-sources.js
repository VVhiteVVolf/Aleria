// Stored paths stay portable. Resolve the project's own assets only at the
// presentation boundary, relative to this module rather than the current page.
const project = new URL('../../../', import.meta.url);

export function resolveCombatImageSource(value) {
  const source = String(value || '').trim();
  if (!source || /[<>"\\\u0000-\u001f]/.test(source) || source.startsWith('//')) return '';
  if (/^(?:https?:\/\/|data:image\/)/i.test(source)) return source;
  if (/^[a-z][a-z\d+.-]*:/i.test(source)) return '';
  const path = source.replace(/^(?:\/|\.\.\/)?(?=AleriaAlmanach\/|IconOrdner\/|Magie\/)/, '')
    .replace(/^(?:\.\/)?public\/assets\//, 'AleriaAlmanach/public/assets/');
  if (/^(?:AleriaAlmanach|IconOrdner|Magie)\//.test(path)) {
    // Node's static renderers must never persist the workstation's file URL.
    if (project.protocol !== 'file:' || globalThis.location?.protocol === 'file:') {
      return new URL(path, project).href;
    }
  }
  // Keep author-provided relative paths intact, but do not load a text glyph.
  return /\/|\.(?:avif|gif|jpe?g|png|svg|webp)(?:[?#]|$)/i.test(source) ? source : '';
}
