const normalizeName = value => String(value ?? '').normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').replace(/[’‘]/g, "'").toLowerCase().trim();

function memberCard(family, reference, role, living = false) {
  const byId = family.persons.find(person => person.id === reference);
  const name = normalizeName(reference);
  const candidates = family.persons.filter(person => normalizeName(person.name) === name
    && (!living || person.status !== 'dead'));
  const person = byId || (candidates.length === 1 ? candidates[0] : null);
  if (!person) return { name: reference, role };
  return {
    id: person.id, familyId: family.document.id, name: person.name, role,
    ...(person.portrait ? { image: `../Stammbäume/${person.portrait}` } : {}),
  };
}

export function applyAlbicHousePeople(content, family, editorial, chapters, expelled) {
  const stats = new Map(family.extensions.houseBiographyModule?.stats || []);
  if (editorial.founder) content.founder = memberCard(family, editorial.founder, 'Gründung');
  for (const figure of editorial.figures || []) {
    content.figures.push({ ...memberCard(family, figure.id, figure.role), description: figure.description });
  }
  if (content.extinct) return;
  const head = editorial.currentHead || stats.get('Oberhaupt');
  if (head) {
    const card = memberCard(family, head, 'Oberhaupt', true);
    content.heads = [card];
    content.currentHead = card.name;
    content.sections.court = chapters.court || `${card.name} führt die Familie.`;
  }
  const namedHeirs = editorial.heirs || (stats.get('Erbfolge') || stats.get('Erbe') || '').split('→');
  content.heirs = namedHeirs.map(name => name.trim()).filter(Boolean)
    .map(name => memberCard(family, name, expelled ? 'Überlieferte Familiennachfolge' : 'Erbfolge', true));
  if (content.heirs.length) {
    content.firstHeir = content.heirs[0].name;
    content.sections.succession = chapters.succession || `Die überlieferte Erbfolge nennt ${new Intl.ListFormat('de').format(content.heirs.map(heir => heir.name))}.`;
  }
}
