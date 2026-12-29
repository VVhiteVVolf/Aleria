import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { GWYNTHOR_COMMONER_HOUSE_PROFILES } from './celtigerns-wacht-house-profiles.js';
import { HOUSE_AELMOR_FAMILY } from './house-aelmor-family.js';
import { HOUSE_BRAGLAS_FAMILY } from './house-braglas-family.js';
import { HOUSE_BRYNFAEL_FAMILY } from './house-brynfael-family.js';
import { HOUSE_DRAENMELYN_FAMILY } from './house-draenmelyn-family.js';
import { HOUSE_FALCHDYN_FAMILY } from './house-falchdyn-family.js';
import { HOUSE_MAERLLYS_FAMILY } from './house-maerllys-family.js';
import { HOUSE_PENDRWN_FAMILY } from './house-pendrwn-family.js';
import { HOUSE_SWYLL_FAMILY } from './house-swyll-family.js';
import { HOUSE_TONNARTH_FAMILY } from './house-tonnarth-family.js?v=20261016-eleganz-v1';
import { HOUSE_YSGRIF_FAMILY } from './house-ysgrif-family.js';
import { HOUSE_COEDDU_FAMILY } from './house-coeddu-family.js';
import { HOUSE_CRAIGDDU_FAMILY } from './house-craigddu-family.js';
import { HOUSE_GLYNNAER_FAMILY } from './house-glynnaer-family.js';
import { HOUSE_LLETHWYN_FAMILY } from './house-llethwyn-family.js';
import { KANNE_HOUSE_FAMILIES } from './krumme-kanne-families.js';
import { KANNE_FAMILY_DEFINITIONS } from './krumme-kanne-family-people.js';
import { HOUSE_RAVES_FAMILY } from './eleganz-family-records.js';
import { HOUSE_GOFRANN_FAMILY } from './gofrann-family-records.js';
import { HOUSE_VANN_FAMILY } from './vann-family-records.js';
import { HOUSE_GWERNANT_FAMILY } from './house-gwernant-family.js';
import { DRAIG_GARDE_COMMONER_HOUSE_DEFINITIONS, DRAIG_GARDE_COMMONER_HOUSE_FAMILIES } from './draig-garde-house-families.js';

const EMBLEM_ROOT = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor';

export const GWYNTHOR_COMMONER_HOUSE_DEFINITIONS = Object.freeze([
  ...DRAIG_GARDE_COMMONER_HOUSE_DEFINITIONS,
  ...KANNE_FAMILY_DEFINITIONS,
  Object.freeze({ slug: 'raves', title: 'Raves', file: 'Raves.png' }),
  Object.freeze({ slug: 'gofrann', title: 'Gofrann', file: 'Gofrann.png' }),
  Object.freeze({ slug: 'vann', title: 'Vann', file: 'Vann.png' }),
  Object.freeze({ slug: 'draenmelyn', title: 'Draenmelyn', file: 'Draenmelyn.png' }),
  Object.freeze({ slug: 'pendrwn', title: 'Pendrwn', file: 'Pendrwn.png' }),
  Object.freeze({ slug: 'swyll', title: 'Swyll', file: 'Swyll.png' }),
  Object.freeze({ slug: 'brynfael', title: 'Brynfael', file: 'Brynfael/brynfael-emblem.png' }),
  Object.freeze({ slug: 'aelmor', title: 'Aelmor', file: 'Aelmor.png' }),
  Object.freeze({ slug: 'maerllys', title: 'Maerllys', file: 'Maerllys.png' }),
  Object.freeze({ slug: 'braglas', title: 'Braglas', file: 'Braglas.png' }),
  Object.freeze({ slug: 'tonnarth', title: 'Tonnarth', file: 'Tonnarth.png' }),
  Object.freeze({ slug: 'ysgrif', title: 'Ysgrif', file: 'Ysgrif.png' }),
  Object.freeze({ slug: 'falchdyn', title: 'Falchdyn', file: 'Falchdyn.png' }),
  Object.freeze({ slug: 'coeddu', title: 'Coeddu', file: 'Coeddu.png' }),
  Object.freeze({ slug: 'gwernant', title: 'Gwernant', file: 'Gwernant/gwernant-emblem.png' }),
  Object.freeze({ slug: 'craigddu', title: 'Craigddu', file: 'Craigddu.png' }),
  Object.freeze({ slug: 'glynnaer', title: 'Glynnaer', file: 'Glynnaer/glynnaer-wappen-v1.png' }),
  Object.freeze({ slug: 'llethwyn', title: 'Llethwyn', file: 'Llethwyn/llethwyn-wappen-v1.png' })
]);

const DEVELOPED_FAMILIES = Object.freeze({
  ...Object.fromEntries(DRAIG_GARDE_COMMONER_HOUSE_FAMILIES.map(family => [family.document.id.replace('haus-', ''), family])),
  raves: HOUSE_RAVES_FAMILY,
  gofrann: HOUSE_GOFRANN_FAMILY,
  vann: HOUSE_VANN_FAMILY,
  ...Object.fromEntries(KANNE_HOUSE_FAMILIES.map(family => [family.document.id.replace('haus-', ''), family])),
  aelmor: HOUSE_AELMOR_FAMILY,
  braglas: HOUSE_BRAGLAS_FAMILY,
  draenmelyn: HOUSE_DRAENMELYN_FAMILY,
  falchdyn: HOUSE_FALCHDYN_FAMILY,
  maerllys: HOUSE_MAERLLYS_FAMILY,
  pendrwn: HOUSE_PENDRWN_FAMILY,
  swyll: HOUSE_SWYLL_FAMILY,
  brynfael: HOUSE_BRYNFAEL_FAMILY,
  tonnarth: HOUSE_TONNARTH_FAMILY,
  ysgrif: HOUSE_YSGRIF_FAMILY,
  coeddu: HOUSE_COEDDU_FAMILY,
  gwernant: HOUSE_GWERNANT_FAMILY,
  craigddu: HOUSE_CRAIGDDU_FAMILY,
  glynnaer: HOUSE_GLYNNAER_FAMILY,
  llethwyn: HOUSE_LLETHWYN_FAMILY
});

export const GWYNTHOR_COMMONER_HOUSE_FAMILIES = Object.freeze(
  GWYNTHOR_COMMONER_HOUSE_DEFINITIONS.map(definition => (
    DEVELOPED_FAMILIES[definition.slug] || createFounderTimeJumpPlaceholderHouseFamily({
      id: `haus-${definition.slug}`,
      title: `Haus ${definition.title}`,
      emblem: `${EMBLEM_ROOT}/${definition.file}`,
      houseProfile: GWYNTHOR_COMMONER_HOUSE_PROFILES[definition.slug],
      description: `Vorbereitete Familienakte des Bürgerhauses ${definition.title} aus Gwynthor. Nachkommen werden erst nach dem Abgleich mit den bestehenden Almanach-Charakteren ergänzt.`,
      toYear: '1600',
      timeJumpLabel: 'Überlieferung ab etwa 1600',
      pendingDescendantReview: true
    })
  ))
);
