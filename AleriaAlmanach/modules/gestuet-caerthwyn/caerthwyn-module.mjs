import { readFileSync } from 'node:fs';
import { escapeHtml } from '../../DokumentenWerkstatt/js/document-schema.js';
import { CENYR_PLAY_ARCHIVE_TAB } from '../cenyr-play-regions/location-scene-modules.mjs';
import {
  CAERTHWYN_FAMILY_ID, CAERTHWYN_LOCATION, CAERTHWYN_MODULE_ID, CAERTHWYN_POSITION,
  CAERTHWYN_SIGN, CAERTHWYN_TREE, caerthwynIllustration, paragraphs
} from './caerthwyn-layout.mjs';
import { buildCaerthwynStaffHierarchy } from './caerthwyn-rosters.mjs';
import { buildCaerthwynScenes, caerthwynSceneDirectory } from './caerthwyn-scenes.mjs';
import { caerthwynActorId } from './caerthwyn-identity.mjs';
import { buildCaerthwynServicesPage } from './caerthwyn-services.mjs';
import { buildCaerthwynHorseGoods } from './caerthwyn-horse-goods.mjs';

const content = JSON.parse(readFileSync(new URL('./caerthwyn-content.json', import.meta.url), 'utf8'));
const { title, subtitle, profile, sections, staffGroups, people, breeds, horses, dialogue } = content;
const regionPath = ['Cenyr', 'Celtigerns Wacht', 'Gwendolyns Ufer', CAERTHWYN_LOCATION];
const castellCrest = '../Stammbäume/assets/images/regions/Cenyr/Celtigerns Wacht/Gwendolyns Ufer/Castell Rhewglyn.png';
const castellMap = '../Karten/karte.html?map=cenyr-celtigerns-wacht&amp;pin=mmfmxg7keshu';
const houseLink = `../Familien%20H%C3%A4user%20und%20Clans/haus.html?haus=${CAERTHWYN_FAMILY_ID}`;

function subsection({ title: heading, paragraphs: copy }) {
  return `<h3>${escapeHtml(heading)}</h3>${paragraphs(copy)}`;
}

function buildOverview() {
  return {
    pageTitle: 'Hofübersicht',
    commentThreadKey: 'ueberblick',
    ...caerthwynIllustration('tor'),
    description: paragraphs(sections.introduction.paragraphs)
      + `<p>${CAERTHWYN_POSITION}. <a href="${castellMap}">Castell Rhewglyn auf der Grafschaftskarte</a> · <a href="${houseLink}">Hausakte Caerthwyn</a></p>`
      + caerthwynSceneDirectory(),
    stats: profile.map(({ label, value }) => [label, value])
  };
}

function buildHofalltag() {
  const jobs = staffGroups.map(({ title: heading, entries }) =>
    `<h4>${escapeHtml(heading)}</h4><ul>${entries.map(entry => `<li>${escapeHtml(entry)}</li>`).join('')}</ul>`
  ).join('');
  return {
    pageTitle: 'Hof und Alltag',
    commentThreadKey: 'hofalltag',
    ...caerthwynIllustration('beschlag'),
    description: subsection(sections.layout) + subsection(sections.dailyLife) + `<h3>Arbeitsbereiche</h3>${jobs}`
  };
}

export function createGestuetCaerthwynModule() {
  const picture = caerthwynIllustration('tor');
  const pages = [
    buildOverview(),
    {
      pageTitle: 'Geschichte & Lehen',
      commentThreadKey: 'geschichte-lehen',
      ...picture,
      description: [sections.history, sections.fief, sections.administration].map(subsection).join('')
    },
    buildHofalltag(),
    { pageTitle: 'Personal', commentThreadKey: 'personal', hierarchyPage: true,
      hierarchy: buildCaerthwynStaffHierarchy(people) },
    { pageTitle: 'Familie Caerthwyn', commentThreadKey: 'stammbaum', familyTreePage: true,
      familyTree: { familyId: CAERTHWYN_FAMILY_ID, source: CAERTHWYN_TREE, title: 'Haus Caerthwyn', height: 760,
        intro: 'Die Familienakte verbindet den Stadtzweig in Abergwint mit der Hoflinie am Gestüt.' } },
    buildCaerthwynServicesPage(breeds, sections.services),
    ...buildCaerthwynHorseGoods(horses),
    ...buildCaerthwynScenes(dialogue, people)
  ];
  return {
    schemaVersion: 1,
    id: CAERTHWYN_MODULE_ID,
    title,
    subtitle,
    type: 'Familiengestüt · Pferdezucht und Pflege',
    category: CAERTHWYN_LOCATION,
    icon: '♞',
    symbol: CAERTHWYN_SIGN,
    stamp: 'BESTÄNDIG IM WANDEL',
    ...picture,
    previewImage: picture.image,
    multipage: true,
    appendCommentsPage: false,
    enablePageComments: true,
    sessionCast: people.map(caerthwynActorId),
    pages: pages.map(page => ({ schemaVersion: 1, ...page }))
  };
}

export function buildCaerthwynRegistrations() {
  const tab = CENYR_PLAY_ARCHIVE_TAB;
  const entry = createGestuetCaerthwynModule();
  return [
    { tab, path: [...regionPath], sectionOnly: true, description: 'Höfe und Orte im Umland von Castell Rhewglyn.', icon: castellCrest },
    { tab, path: [...regionPath, entry.title], description: entry.subtitle, icon: CAERTHWYN_SIGN, entry }
  ];
}
