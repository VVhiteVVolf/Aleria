import { GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';
import { DRAIG_HOUSEHOLDS, DRAIG_WINGS, WING_IMAGE_DIRECTORY } from './wing-households.mjs';
import { roomModuleId } from './wing-layout.mjs';

const tab = 'Völker & Kulturen';
const wingGuidePath = [...GWYNTHOR_CITY_PATH, 'Castell Draig', 'Wohntrakte'];
const localWingArt = WING_IMAGE_DIRECTORY.replace('AleriaAlmanach/', './');
const wingCovers = {
  grafen: './public/assets/castell-draig/2026-10-15/wohntrakte-grafengemaecher.png',
  meurig: `${localWingArt}meurig-heledd-v1.png`,
  odyar: `${localWingArt}odyar-beibhinn-v1.png`,
  trahern: `${localWingArt}trahern-v1.png`,
  'aelterer-zweig': `${localWingArt}myrddin-v1.png`,
  gaeste: `${localWingArt}generis-v1.png`
};

function roomLink(room) {
  const entryId = roomModuleId(room);
  const threadId = `${entryId}::session:wohntrakte-${room.existingRoom || room.id}`;
  return `<li><a href="./AleriaAlmanach.html?entry=${encodeURIComponent(entryId)}&amp;thread=${encodeURIComponent(threadId)}">${room.title}</a></li>`;
}

export function buildDraigWingGuideRegistrations() {
  return DRAIG_WINGS.map(wing => {
    const rooms = DRAIG_HOUSEHOLDS.filter(room => room.wingId === wing.id);
    const image = wingCovers[wing.id];
    if (!rooms.length || !image) throw Error(`Unvollständige Wohnflügel-Übersicht: ${wing.id}`);
    const list = `<ul>${rooms.map(roomLink).join('')}</ul>`;
    return {
      tab,
      path: [...wingGuidePath],
      entry: {
        id: `castell-draig-wohnfluegel-${wing.id}`,
        title: wing.title,
        subtitle: 'Castell Draig',
        type: 'Übersicht',
        category: 'Wohntrakte',
        stamp: 'Gwynthor · Castell Draig · Wohntrakte',
        image,
        previewImage: image,
        schemaVersion: 1,
        moduleWidth: 100,
        moduleHeight: 100,
        multipage: true,
        appendCommentsPage: false,
        enablePageComments: false,
        pages: [{
          schemaVersion: 1,
          pageTitle: wing.title,
          description: `<p>${wing.description}</p>${list}`,
          image,
          imageWidth: 30,
          imageTall: true,
          enableComments: false
        }]
      }
    };
  });
}
