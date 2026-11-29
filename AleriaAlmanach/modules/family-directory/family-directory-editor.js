const FAMILY_DIRECTORY_EDITOR_LISTS = [
  { key: 'families', heading: 'Ansässige Familien', label: 'Familie', copy: 'description', copyLabel: 'Kurzbeschreibung', imageLabel: 'Wappen', linkLabel: 'Stammbaum' },
  { key: 'postings', heading: 'Von außerhalb stationiert', label: 'Person', copy: 'role', copyLabel: 'Rolle', imageLabel: 'Porträt', linkLabel: 'Figurenakte' }
];

for (const { key, label, copy, copyLabel, imageLabel, linkLabel } of FAMILY_DIRECTORY_EDITOR_LISTS) {
  registerRowSchema(`familyDirectory.${key}`, {
    itemsKey: key, dataNamespace: 'familyDirectory', sanitizeFn: sanitizeFamilyDirectoryData,
    rowClass: 'family-directory-editor-row', rowSelectorClass: `family-directory-editor-${key}-row`,
    listWrapClass: `family-directory-editor-${key}`, newItem: () => ({ name: label }),
    keepRow: item => item.name,
    fields: [
      { key: 'name', kind: 'text', placeholder: label, modalClass: 'me-directory-name' },
      { key: 'image', kind: 'icon', placeholder: imageLabel, modalClass: 'me-directory-image' },
      { key: copy, kind: 'textarea', placeholder: copyLabel, modalClass: 'me-directory-copy' },
      { key: 'href', kind: 'text', placeholder: `Link · ${linkLabel}`, modalClass: 'me-directory-href' }
    ]
  });
}

function buildFamilyDirectoryEditorContent(page, mode) {
  const data = sanitizeFamilyDirectoryData(page.familyDirectory);
  const inline = mode === 'inline';
  const action = inline ? 'data-inline-action' : 'data-module-editor-action';
  return FAMILY_DIRECTORY_EDITOR_LISTS.map(({ key, heading, label }) => {
    const schemaKey = `familyDirectory.${key}`;
    return `<div class="${inline ? 'inline-edit-section' : 'module-editor-field wide'}">
      <div class="module-editor-inline"><strong>${heading}</strong>
        <button type="button" class="module-editor-mini-btn" ${action}="schema-add-row" data-schema-key="${schemaKey}">+ ${label}</button>
      </div>
      <div class="family-directory-editor-${key}">${buildSchemaList(schemaKey, data[key], mode)}</div>
    </div>`;
  }).join('');
}

function buildFamilyDirectoryModuleEditorFields(page) {
  return `<div class="module-page-type-block${page.familyDirectoryPage ? ' visible' : ''}" data-page-type="family-directory">
    ${buildFamilyDirectoryEditorContent(page, 'module')}
  </div>`;
}

function collectFamilyDirectoryModuleEditorPage(card, page) {
  const block = card.querySelector('[data-page-type="family-directory"]') || card;
  const data = Object.fromEntries(FAMILY_DIRECTORY_EDITOR_LISTS.map(({ key }) => [
    key, collectSchemaRows(block, `familyDirectory.${key}`)
  ]));
  page.familyDirectoryPage = true;
  page.familyDirectory = sanitizeFamilyDirectoryData(data);
  return page;
}
