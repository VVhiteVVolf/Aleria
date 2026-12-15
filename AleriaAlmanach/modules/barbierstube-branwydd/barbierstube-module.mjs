import { GWYNTHOR_AREA_ICONS, GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';
import { BARBER_ID, BARBER_TITLE, BARBER_SIGN, BARBER_CREST, sceneImage } from './barbierstube-layout.mjs';
import { buildBarberStory, buildBarberGuild, buildBarberFamily } from './barbierstube-pages.mjs';
import { buildBarberHierarchy } from './barbierstube-staff.mjs';
import { buildBarberServicesPage } from './barbierstube-services.mjs';
import { buildBarberScenes } from './barbierstube-scenes.mjs';
import { buildBarberEconomyPage } from './barbierstube-economy.mjs';

export function buildBarberModule() {
  const cover = sceneImage('markt');
  const entry = {
    id: BARBER_ID, title: BARBER_TITLE, subtitle: 'Barbierstube der Brânwydd am Markt von Gwynthor',
    type: 'Handwerksbetrieb', category: 'Gwynthor-Stadt · Geschäfte', stamp: 'BRÂNWYDD · GWYNTHOR',
    symbol: BARBER_SIGN, crest: BARBER_CREST, image: cover, previewImage: cover,
    schemaVersion: 1, multipage: true, appendCommentsPage: false, enablePageComments: true, sessionCast: [],
    pages: [
      buildBarberStory(), buildBarberGuild(), buildBarberFamily(),
      { schemaVersion: 1, pageTitle: 'Betriebsordnung', commentThreadKey: 'branwydd-betriebsordnung',
        hierarchyPage: true, hierarchy: buildBarberHierarchy() },
      buildBarberServicesPage(), ...buildBarberScenes()
    ]
  };
  entry.pages.push(buildBarberEconomyPage(entry));
  return entry;
}

export function buildBranwyddRegistrations() {
  const key = GWYNTHOR_CITY_PATH.at(-1);
  return [{
    key, path: [...GWYNTHOR_CITY_PATH], tab: 'Völker & Kulturen', icon: GWYNTHOR_AREA_ICONS[key],
    description: 'Orte und Geschäfte innerhalb Gwynthors.', entry: buildBarberModule()
  }];
}
