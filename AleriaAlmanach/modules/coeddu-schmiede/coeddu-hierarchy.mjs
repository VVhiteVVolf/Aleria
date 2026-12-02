import { COEDDU_FORGE_TITLE, COEDDU_SIGN, coedduForgePerson, coedduSceneIllustration } from './coeddu-people.mjs';

const openWork = {
  'anprobe-gehilfe': ['Gehilfe für Aufmaß und Anprobe', 'Unbenannter Angestellter der Werkstatt', 'Hält das vorbereitete Stück und die vorigen Maßvermerke bei der Anprobe bereit.'],
  'kontor-gehilfe': ['Schreibgehilfe im Auftragskontor', 'Unbenannter Angestellter im Kontor', 'Ordnet Bestellzettel und quittierte Übergaben den Auftragsbüchern zu.'],
  'draig-regulaer': ['Abnahme für die reguläre Hausmacht', 'Auftragsrolle · Haus Draig', 'Die zuständige Stelle veranlasst die Aufträge der regulären Waffenknechte und Ritter und bestätigt deren Übergabe.'],
  'draig-leibgarde': ['Abnahme für die Draig-Leibgarde', 'Auftragsrolle · Draig-Leibgarde', 'Die Gardestelle bestätigt Ausführung, Träger und Übergabe auf ihrer eigenen Liste.'],
  'ritterhaus': ['Bevollmächtigte eines bestellenden Ritterhauses', 'Auftragsrolle · anderer Auftraggeber', 'Bringt die schriftliche Bestellung und vereinbart die Abnahme, sobald der Einzelauftrag zugesagt ist.']
};

function node(key) {
  const place = openWork[key];
  if (place) {
    const [title, subtitle, description] = place;
    return { id: `coeddu-schmiede-rolle-${key}`, title, subtitle, portrait: '', text: `<p>${description}</p>` };
  }
  const person = coedduForgePerson(key);
  return {
    id: `coeddu-schmiede-person-${person.id}`, title: person.name, subtitle: `${person.age} Jahre · ${person.role}`,
    portrait: person.portrait, text: `<p>${person.description}</p>`
  };
}

const tree = (id, label, rows) => ({
  id, label, parentTreeId: id === 'werkstatt' ? '' : 'werkstatt',
  levels: rows.map(([rowLabel, ...keys]) => ({ label: rowLabel, nodes: keys.map(node) }))
});

export function buildCoedduHierarchy() {
  const trees = [
    tree('werkstatt', 'Schmiede und Anprobe', [
      ['Werkstattleitung und Ausstattung', 'maelyr', 'perdin'],
      ['Fertigstellung und Anproben', 'ellwen', 'anprobe-gehilfe'],
      ['Lehrplätze', 'cyrban', 'saireth', 'helygeth']
    ]),
    tree('kontor', 'Kontor und Ausgabe', [
      ['Auftragsbuch und Kundschaft', 'rhydian', 'kontor-gehilfe'],
      ['Material und Übergaben', 'thalor']
    ]),
    tree('auftraggeber', 'Bestellung und Abnahme', [
      ['Die reguläre Draig-Hausmacht', 'draig-regulaer'],
      ['Die Draig-Leibgarde', 'draig-leibgarde'],
      ['Andere Ritterhäuser', 'ritterhaus']
    ]),
    tree('familienverbindungen', 'Coeddu im Draig-Dienst', [
      ['Waffenknecht und Ritter im Draig-Dienst', 'neddban', 'firan'],
      ['Angehöriger in der Leibgarde', 'llywelyn']
    ])
  ];
  return {
    organizationTitle: COEDDU_FORGE_TITLE, centerLabel: 'Haus Coeddu', eyebrow: 'Gwynthor-Stadt',
    subtitle: 'Werkstatt, Auftragskontor und Abnahmestellen', emblem: COEDDU_SIGN,
    sideImage: coedduSceneIllustration('hierarchie').image,
    description: '<p>Maelyr leitet die Werkstatt. Perdin hält sie für die angenommenen Arbeiten bereit. Das Kontor nimmt Bestellungen und Material entgegen. Die zuständigen Auftraggeber behalten ihre eigenen Freigaben und Abnahmen.</p>',
    chartTitle: 'Menschen der Werkstatt und ihre Auftraggeber',
    chartIntro: 'Angehörige und Angestellte betreuen die Werkstatt und das Kontor. Die Auftragsrollen der Ritterhäuser begleiten die Arbeiten bis zur Abnahme.',
    layoutMode: 'vertical', treeDisplayMode: 'tabs', portraitScale: 115, cardFontScale: 95,
    details: [
      { label: 'Werkstattleitung', value: 'Maelyr Coeddu' },
      { label: 'Fachgebiet', value: 'Schwerter und maßgefertigte Plattenharnische' },
      { label: 'Vorrang', value: 'Haus Draig · regulärer Dienst und Leibgarde' }
    ],
    trees, levels: structuredClone(trees[0].levels)
  };
}
