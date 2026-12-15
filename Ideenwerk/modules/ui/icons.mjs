export function icon(name) {
  const key = /^[a-z-]+$/.test(name) ? name : 'note';
  return `<i class="icon icon-${key}" aria-hidden="true"></i>`;
}

export function mountIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
}
