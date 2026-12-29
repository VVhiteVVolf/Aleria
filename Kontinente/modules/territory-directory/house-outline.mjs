import { element, houseCount } from './directory-elements.mjs?v=20261229';

// Keep folding separate from filtering: a closed chapter still counts its
// entries, and printing can reveal the full register without changing state.
export function mountHouseOutline(root, sections, location, folded = []) {
  const bar = element('div', 'house-outline');
  if (location?.name) {
    const caption = element('div', 'house-location');
    const type = location.type || '';
    if (type && !location.name.startsWith(type + ' ')) caption.append(element('span', '', type));
    caption.append(element('strong', '', location.name));
    bar.append(caption);
  }
  const controls = [];
  const all = element('button', 'house-fold-all');
  all.type = 'button';
  all.dataset.action = 'toggle-house-groups';
  const hasOpenGroup = () => controls.some(({ section, button }) => !section.hidden && button.ariaExpanded === 'true');
  function updateLabel() {
    all.textContent = hasOpenGroup() ? 'Alle einklappen' : 'Alle ausklappen';
    all.hidden = !controls.some(({ section }) => !section.hidden);
  }
  for (const section of sections) {
    const heading = section.querySelector('.directory-section-header h3');
    if (!heading) continue;
    const button = element('button', 'house-fold', heading.textContent);
    button.type = 'button';
    button.dataset.action = 'toggle-house-group';
    button.ariaExpanded = String(!folded.includes(section.dataset.directorySection));
    button.addEventListener('click', () => {
      button.ariaExpanded = String(button.ariaExpanded !== 'true');
      updateLabel();
    });
    heading.replaceChildren(button);
    controls.push({ section, button, total: section.querySelectorAll('[data-directory-entry]').length });
  }
  if (controls.length > 1) {
    all.addEventListener('click', () => {
      const expand = !hasOpenGroup();
      for (const { section, button } of controls) if (!section.hidden) button.ariaExpanded = String(expand);
      updateLabel();
    });
    bar.append(all);
  }
  if (bar.childElementCount) root.prepend(bar);
  return function refresh(active) {
    for (const { section, button, total } of controls) {
      if (section.hidden) continue;
      if (active) button.ariaExpanded = 'true';
      const count = section.querySelector('.kingdom-family-count');
      const matches = section.querySelectorAll('[data-directory-entry]:not([hidden])').length;
      count.textContent = houseCount(section.dataset.directorySection, total, matches);
    }
    updateLabel();
  };
}
