function sanitizeFamilyDirectoryData(value = {}) {
  const readRows = (rows, copyField) => (Array.isArray(rows) ? rows : [])
    .map(row => {
      const name = String(row?.name || '').trim();
      const copy = String(row?.[copyField] || '').trim();
      const image = String(row?.image || '').trim();
      const href = String(row?.href || '').trim();
      return { name, [copyField]: copy, image: sanitizeImageSrc(image) ? image : '', href: sanitizeHref(href) ? href : '' };
    })
    .filter(row => row.name);

  return { families: readRows(value?.families, 'description'), postings: readRows(value?.postings, 'role') };
}

function createDefaultFamilyDirectoryPage(index) {
  return {
    pageTitle: `${getRomanPageLabel(index)} — Familienübersicht`,
    familyDirectoryPage: true,
    familyDirectory: { families: [], postings: [] }
  };
}
