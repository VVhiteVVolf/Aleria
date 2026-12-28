import { escapeHtml } from '../../DokumentenWerkstatt/js/document-schema.js';
import { RHOSLYN_DRAIG_HAUS_EMBLEM } from '../gwynthor-geography/gwynthor-city-sidebar-icons.mjs';
import { GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';
import { WAISENHAUS_CHILDREN } from './waisenhaus-children.mjs';
import { childCharacterId } from './waisenhaus-characters.mjs';
import { buildWaisenhausHierarchy } from './waisenhaus-hierarchy.mjs';
import { WAISENHAUS_HISTORY, WAISENHAUS_OVERVIEW } from './waisenhaus-history.mjs';
import { buildWaisenhausScenes } from './waisenhaus-scenes.mjs';

export const WAISENHAUS_MODULE_ID = 'gwynthor-waisenhaus-rhoslyn-draig';
export const WAISENHAUS_SECTION = Object.freeze({
  key: GWYNTHOR_CITY_PATH.at(-1),
  tab: 'Völker & Kulturen',
  path: GWYNTHOR_CITY_PATH
});

const cover = './assets/gwynthor-waisenhaus/cover.webp';
const coverLayout = {
  image: cover,
  imageWidth: 34,
  imageTall: true,
  imageFit: 'cover',
  imagePosition: 'center'
};

function renderParagraphs(paragraphs) {
  return paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join('');
}

function buildHistoryPage() {
  const { title, description, sections, storyLinks } = WAISENHAUS_HISTORY;
  const sectionsHtml = sections.map(section =>
    `<div><h3><strong>${escapeHtml(section.title)}</strong></h3>${renderParagraphs(section.paragraphs)}</div>`
  ).join('');
  const linksHtml = storyLinks.map(({ href, label }) =>
    `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`
  ).join('');
  return {
    pageTitle: title,
    commentThreadKey: 'stiftung-und-hausleitung',
    description: renderParagraphs([description]) + sectionsHtml + `<ul>${linksHtml}</ul>`
  };
}

export function createWaisenhausModule() {
  const { title, subtitle, description, highlights, stats } = WAISENHAUS_OVERVIEW;
  const pages = [
    {
      pageTitle: 'Übersicht',
      commentThreadKey: 'uebersicht',
      ...coverLayout,
      description: renderParagraphs([...description, ...highlights]),
      stats: stats.map(row => [...row])
    },
    buildHistoryPage(),
    {
      pageTitle: 'Hausgemeinschaft',
      commentThreadKey: 'hausgemeinschaft',
      hierarchyPage: true,
      hierarchy: buildWaisenhausHierarchy()
    },
    ...buildWaisenhausScenes()
  ];
  return {
    schemaVersion: 1,
    id: WAISENHAUS_MODULE_ID,
    title,
    subtitle,
    type: 'Waisenhaus',
    category: 'Gwynthor-Stadt · Hafenrand',
    icon: '⌂',
    symbol: RHOSLYN_DRAIG_HAUS_EMBLEM,
    stamp: 'Gwynthor · Hafenrand',
    ...coverLayout,
    previewImage: cover,
    multipage: true,
    appendCommentsPage: false,
    enablePageComments: true,
    sessionCast: WAISENHAUS_CHILDREN.map(child => childCharacterId(child.id)),
    pages: pages.map(page => ({ schemaVersion: 1, ...page }))
  };
}
