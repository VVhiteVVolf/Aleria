import { HOUSE_CAERTHWYN_FAMILY } from '../../../Stammbäume/assets/js/data/house-caerthwyn-family.js';
import { CAERTHWYN_LOCATION, CAERTHWYN_TREE, caerthwynIllustration, paragraphs } from './caerthwyn-layout.mjs';
import { caerthwynActorId, caerthwynFamilyPerson } from './caerthwyn-identity.mjs';

const hierarchyTabs = [
  {
    id: 'leitung', label: 'Hofleitung', levels: [
      { label: 'Gesamtleitung des Gestüts', members: ['sath-caerthwyn'] },
      { label: 'Bücher, Verträge und Verkauf', coordinator: 'sath-caerthwyn', members: ['ffion-caerthwyn'] }
    ]
  },
  {
    id: 'zucht', label: 'Zucht und Aufzucht', levels: [
      { label: 'Stellvertretung und Zuchtplanung', coordinator: 'sath-caerthwyn', members: ['reece-caerthwyn'] },
      { label: 'Ausbildung und Fohlenbetreuung', coordinator: 'reece-caerthwyn', members: ['ioan-caerthwyn', 'jowna-caerthwyn', 'gwenifer', 'larna-caerthwyn'] }
    ]
  },
  {
    id: 'stall', label: 'Stall und Versorgung', levels: [
      { label: 'Stallleitung', coordinator: 'sath-caerthwyn', members: ['brynn'] },
      { label: 'Stallhilfe und Stalldienst', coordinator: 'brynn', members: ['heston', 'idwal', 'celyn', 'taran'] },
      { label: 'Hofgerät und Vorräte', startsGroup: true, members: ['cadog'] }
    ]
  },
  {
    id: 'pflege', label: 'Pferdepflege', levels: [
      { label: 'Pflege in direkter Abstimmung mit Sath Caerthwyn', coordinator: 'sath-caerthwyn', members: ['mair'] }
    ]
  },
  {
    id: 'wache', label: 'Wache', levels: [
      { label: 'Torhauptmann', members: ['maelor'] },
      { label: 'Torwache und Rundgänge', coordinator: 'maelor', members: ['brychan', 'rhydderch'] }
    ]
  },
  {
    id: 'gasthaus', label: 'Gasthaus', levels: [
      { label: 'Offizielle Wirtin und Leitung im Alltag', members: ['brinley', 'hollie'] },
      { label: 'Küche und Ausschank', members: ['eira', 'madog'] }
    ]
  }
];

function portraitFor(member) {
  return member?.portrait ? `../Stammbäume/${member.portrait}` : '';
}

function staffNode(person, coordinator) {
  const member = caerthwynFamilyPerson(person);
  const portrait = portraitFor(member) || person.image || '';
  const familyLink = member
    ? ` · <a href="${CAERTHWYN_TREE.replaceAll('&', '&amp;')}&amp;person=${encodeURIComponent(member.id)}">Im Stammbaum ansehen</a>`
    : '';
  const profileLink = `<a href="./AleriaAlmanach.html?character=${encodeURIComponent(caerthwynActorId(person))}">Figurenakte öffnen</a>`;
  const details = [];
  if (coordinator) details.push({ label: 'Koordination', value: coordinator });
  if (person.relationship) details.push({ label: 'Bezug zum Hof', value: person.relationship });
  return {
    id: person.id,
    title: person.name,
    subtitle: person.role,
    portrait,
    details,
    text: paragraphs(person.paragraphs) + `<p>${profileLink}${familyLink}</p>`
  };
}

export function buildCaerthwynStaffHierarchy(people) {
  const byId = new Map(people.map(person => [person.id, person]));
  const getPerson = personId => {
    const person = byId.get(personId);
    if (!person) throw new Error(`Missing Gestüt Caerthwyn staff member: ${personId}`);
    return person;
  };
  const trees = hierarchyTabs.map(({ id, label, levels }) => ({
    id,
    parentTreeId: id === 'leitung' ? '' : 'leitung',
    label,
    levels: levels.map(({ label: levelLabel, members, coordinator, startsGroup }) => {
      const coordinatorName = coordinator ? getPerson(coordinator).name : '';
      return {
        label: levelLabel,
        columns: Math.min(2, members.length),
        ...(startsGroup ? { startsGroup } : {}),
        nodes: members.map(personId => staffNode(getPerson(personId), coordinatorName))
      };
    })
  }));
  return {
    organizationTitle: 'Wer das Gestüt führt',
    eyebrow: CAERTHWYN_LOCATION,
    subtitle: 'Leitung und Hofpersonal',
    centerLabel: 'Gestüt Caerthwyn',
    motto: 'Beständig im Wandel',
    emblem: `../Stammbäume/${HOUSE_CAERTHWYN_FAMILY.document.emblem}`,
    sideImage: caerthwynIllustration('tor').image,
    description: paragraphs([
      'Sath hat die Gesamtleitung. Reece koordiniert den Tagesbetrieb und die Zucht. Ffion führt die Bücher und betreut den Verkauf.',
      'Brynn führt den Stall, Maelor die Wache. Brinley ist offiziell Wirtin, Hollie hält den Gasthausbetrieb im Alltag zusammen. Mair arbeitet in der Pflege direkt mit Sath.'
    ]),
    detailsTitle: 'Hof',
    details: [{ label: 'Leitung', value: 'Sath Caerthwyn' }],
    chartTitle: 'Leitung und Hofpersonal',
    chartIntro: 'Wähle einen Bereich. Die verbundenen Ebenen zeigen seine Leitung und die zugehörigen Aufgaben.',
    treeDisplayMode: 'tabs',
    layoutMode: 'vertical',
    chartScale: 80,
    nodeDisplayMode: 'avatars',
    trees,
    levels: []
  };
}
