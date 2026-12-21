// Owns the shareable register entry URLs; the register keeps ownership of its UI.
const sectionsByHash = new Map([
  ['#markt', 'standard'],
  ['#laender-ruestungen-waffen', 'regional'],
]);
export const isItemRegisterRoute = hash => sectionsByHash.has(hash);

export function mountRegisterNavigation({ openSection, close, isEditing = () => false }, host = window) {
  let openedFromRoute = false;
  function navigate() {
    // History traversal can be cancelled by an open editor. Keep its draft in place.
    if (isEditing()) return;
    const section = sectionsByHash.get(host.location.hash);
    if (section) {
      openedFromRoute = true;
      openSection(section);
    } else if (openedFromRoute) {
      openedFromRoute = false;
      close();
    }
  }
  host.addEventListener('hashchange', navigate);
  navigate();
  return {
    closed() {
      openedFromRoute = false;
      if (!isItemRegisterRoute(host.location.hash)) return;
      const url = new URL(host.location.href);
      url.hash = '';
      host.history.replaceState(host.history.state, '', url.href);
    }
  };
}
