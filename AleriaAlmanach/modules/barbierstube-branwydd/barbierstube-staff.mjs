import { HOUSE_BRANWYDD_FAMILY as family } from '../../../Stammbäume/assets/js/data/house-branwydd-family.js';
import { buildTradingPostHierarchy, level, office } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { BARBER_SIGN, BARBER_TREE, paragraphs, sceneImage } from './barbierstube-layout.mjs';

// Drei Angehörige behalten die schon in der Gwyllach-Akte vergebenen Kennungen.
const linked = { iorath: 'unknown-mablen-spouse', emlyn: 'unknown-talaneth-spouse', owain: 'unknown-anelen-spouse' };
const members = new Map(family.persons.map(person => [person.id, person]));

function post(key, role, detail) {
  const person = members.get(linked[key] || key + '-branwydd');
  if (person?.status !== 'alive' || !person.worldPersonId || !person.portrait) {
    throw new Error('Unvollständige Besetzung der Barbierstube für ' + key);
  }
  return { key, person, role, detail };
}

const branches = [
  {
    id: 'leitung', label: 'Leitung', lead: post('iorath', 'Oberhaupt des Hauses',
      'Iorath begrüßt den ersten Gast des Tages. Bei einer Beschwerde lässt er sich von beiden Seiten erzählen, wie es dazu kam.')
  },
  {
    id: 'markt', label: 'Marktstube',
    lead: post('rhun', 'Leitung der Marktstube', 'Rhun teilt die Stühle ein und entscheidet, wer heute am Fenster arbeitet.'),
    groups: [
      ['An den Stühlen', [
        post('llio', 'Barbierin', 'Llio öffnet vor dem ersten Marktruf und nimmt die frühen Haarschnitte an.'),
        post('madog', 'Barbier', 'Die Tuchhändler lassen sich von Madog den Bart stutzen. Er schätzt die stillen Stunden am Fenster.'),
        post('sioned', 'Barbierin', 'Sioned bereitet das Rosenwasser nach Artemirs Rezept und übernimmt die Bartpflege mit warmem Leinen.'),
        post('garan', 'Barbiergeselle', 'Garan kennt die Barttracht der auswärtigen Kaufleute und probiert neue Formen zuerst an seinem Bruder aus.')
      ]],
      ['Annahme und Vorbereitung', [
        post('arianell', 'Verkauf', 'Arianell nimmt leere Flakons entgegen und füllt sie mit Rosenwasser aus dem Hof nach.'),
        post('catrin', 'Gehilfin', 'Catrin führt das kleine Kassenbuch und besorgt die Rosenblätter für Sioned.'),
        post('dyfan', 'Lehrling', 'Dyfan schlägt die Seife in der Schale auf und legt für jeden Gast ein frisches Tuch bereit.')
      ]]
    ]
  },
  {
    id: 'fuhrhoefe', label: 'Fuhrhöfe',
    lead: post('cynog', 'Leitung der Fuhrhöfe', 'Cynog richtet die Arbeit nach den Abfahrten. Er kennt die Kutscher seit ihrer Lehrzeit.'),
    groups: [
      ['Am Wagenplatz', [
        post('emlyn', 'Barbier', 'Emlyn rasiert die Fuhrleute, während die Gespanne gewechselt werden.'),
        post('beda', 'Barbierin', 'Beda nimmt die nächste Kundschaft auf der Bank neben ihrer Schwester in Empfang.')
      ]],
      ['Schreibplatz und Wagen', [
        post('alwen', 'Schreiberin', 'Alwen schreibt die Frachtlisten und hält für Cynog die Abfahrtszeiten fest.'),
        post('eifion', 'Fuhrknecht', 'Eifion begleitet die Wagen und bringt die Körbe mit dem frischen Leinen zum Fuhrhof.'),
        post('enid', 'Gehilfin', 'Enid kümmert sich um die Schalen mit warmem Wasser und sammelt gebrauchte Tücher ein.')
      ]]
    ]
  },
  {
    id: 'besuche', label: 'Hausbesuche',
    lead: post('merfyn', 'Leitung der Hausbesuche', 'Merfyn kennt die älteren Stammgäste und legt die Reihenfolge der Besuche fest.'),
    groups: [
      ['Unterwegs', [
        post('owain', 'Barbier', 'Owain übernimmt die festen Termine in den Häusern der Stadt.'),
        post('aled', 'Barbier', 'Aled geht bei Bedarf bis vor die Tore. Er kennt auch die kleinen Wege hinter den Höfen.'),
        post('elenid', 'Barbiergesellin', 'Elenid begleitet die Barbiere bei ihren Besuchen und merkt sich die Wünsche der Gäste.'),
        post('teilo', 'Lehrling', 'Teilo richtet vor dem Aufbruch die Tasche mit Kämmen, Seife und frischen Tüchern.')
      ]]
    ]
  }
];

export const BARBER_STAFF = Object.freeze(branches.flatMap(({ lead, groups = [] }) =>
  [lead, ...groups.flatMap(([, posts]) => posts)]));
const staffByKey = new Map(BARBER_STAFF.map(person => [person.key, person]));
export function barberAt(key) {
  const member = staffByKey.get(key);
  if (!member) throw new Error('Unbekannte Besetzung der Barbierstube ' + key);
  return member;
}

function position({ key, person, role, detail }, supervisor) {
  const link = BARBER_TREE.replaceAll('&', '&amp;') + '&amp;person=' + encodeURIComponent(person.id);
  return {
    ...office(key, person.name, role, detail + ' <a href="' + link + '">Im Stammbaum ansehen</a>', '../Stammbäume/' + person.portrait),
    details: supervisor ? [{ label: 'Untersteht', value: supervisor.person.name }] : []
  };
}

function branchTree({ id, label, lead, groups = [] }) {
  const head = branches[0].lead;
  const isHead = lead === head;
  return {
    id, label, parentTreeId: isHead ? '' : 'leitung',
    levels: [
      level(isHead ? 'Haus Brânwydd' : label, [position(lead, isHead ? null : head)]),
      ...(isHead ? [level('Die drei Arbeitsbereiche', branches.slice(1).map(branch => position(branch.lead, head)))] : []),
      ...groups.map(([name, posts], index) => ({
        ...level(name, posts.map(item => position(item, lead))), columns: 2, startsGroup: index > 0
      }))
    ]
  };
}

export function buildBarberHierarchy() {
  return {
    ...buildTradingPostHierarchy({
      title: 'Die Barbiere vom Markt', subtitle: 'Zum langen Kamm', emblem: BARBER_SIGN,
      sideImage: sceneImage('bank'), motto: 'Haus Brânwydd · Gwynthor',
      description: paragraphs('Iorath führt das Haus. Sein Sohn Rhun teilt die Arbeit in der Stube ein. Ioraths Brüder Cynog und Merfyn kümmern sich um die Fuhrleute und die Gäste daheim.'),
      details: [
        { label: 'In der Stube', value: 'Rhun Brânwydd' },
        { label: 'Am Wagenplatz', value: 'Cynog Brânwydd' },
        { label: 'Auf Bestellung', value: 'Merfyn Brânwydd' }
      ],
      chartTitle: 'Wer heute den Kamm führt',
      chartIntro: 'Bei den drei Leitern laufen die Bestellungen zusammen. Jeder nimmt auch selbst am Stuhl Maß.',
      trees: branches.map(branchTree)
    }),
    layoutMode: 'vertical', chartScale: 90, nodeDisplayMode: 'avatars'
  };
}
