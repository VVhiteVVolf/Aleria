// The shop carries a particular selection, not every new weapon added to
// the global register. These are the market IDs of the original 36 pieces.
const assortment = new Set([
  'stahlschwert', 'langschwert', 'dreizack', 'flegel', 'streitaxt', 'rattenpruegel',
  'ritterschwert', 'hellebarde', 'armbrust', 'streitkolben', 'kriegshammer', 'morgenstern',
  'lanze', 'einfacher-bogen', 'kurzbogen', 'langbogen', 'lederruestung', 'verstaerkte-lederruestung',
  'stoffruestung', 'kettenruestung', 'schuppenpanzer', 'stahlkuerass', 'ritterplatte', 'fellruestung',
  'ringpanzer', 'brigantine', 'lamellenpanzer', 'turnierruestung', 'wappenrock-ruestung', 'gambeson',
  'rundschild', 'kite-schild', 'turmschild', 'buckler', 'pavese', 'saex'
]);

// These three IDs were repurposed in the general register. Keep the existing
// ceremonial pieces, their old offer identities and their own prices here.
const special = new Map([
  ['ritterschwert', {
    title: 'Ritterschwert', priceRange: { minCopper: 2000, maxCopper: 5000 }, tags: ['Ritter', 'Meisterarbeit', 'Prestige'],
    details: 'Das Ritterschwert ist das Beste, was man in einem herkömmlichen Geschäft erwarten kann. Vielleicht stammt es aus altem Adelsbesitz, vielleicht aus einer Werkstatt mit echtem Können. Für einfache Söldner ist es eine grosse Anschaffung.'
  }],
  ['ritterplatte', {
    title: 'Ritter-Plattenrüstung', priceRange: { minCopper: 5000, maxCopper: 40000 },
    details: 'Die Ritterplattenrüstung ist maximaler Schutz und sichtbarer Stand zugleich. Sie hält viel aus, ist teuer, schwer und verlangt Übung sowie Hilfe beim Anlegen.'
  }],
  ['turnierruestung', {
    title: 'Turnierrüstung', priceRange: { minCopper: 5000, maxCopper: 50000 }, tags: ['Prunk', 'Turnier', 'Adel'],
    details: 'Die Turnierrüstung ist Prunkstück, Statussymbol und Schutz für Ritterspiele. Auf dem Schlachtfeld ist sie oft zu schwer und zu auffällig.'
  }]
]);

export function gofrannAssortment(standards) {
  return standards.filter(item => item.id.startsWith('standard:waffen-rustungen:') && assortment.has(item.sourceRefs[0].sourceId))
    .map(item => ({ ...item, ...special.get(item.sourceRefs[0].sourceId) }));
}