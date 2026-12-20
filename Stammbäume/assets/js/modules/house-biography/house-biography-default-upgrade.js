import { houseBiographyDefaultFingerprint } from './house-biography-fingerprint.js';
import { loadPreparedBiographyReplacements } from '../family-registry/prepared-family-registry.js';
export { houseBiographyDefaultFingerprint } from './house-biography-fingerprint.js';

const prepared = typeof document === 'undefined' ? null : await loadPreparedBiographyReplacements();
const catalog = prepared ? null : (await import('./house-biography-default-catalog.js?v=20261104-content-lore-v1')).HOUSE_BIOGRAPHY_DEFAULT_CATALOG;

const REPLACED_DEFAULTS = Object.freeze({
  // Draig revision 8: full biography, replaced by the requested short overview.
  'haus-draig': ['13197:966c96ad:860ab92b', '13211:8bc11338:f9fd47ae'],
  // Die Ortsfamilien erhalten ihre gemeinsamen Geschichten nur bei unverändertem Alttext.
  'haus-ysgellfor': ['2552:b60102d9:ab1c87db', '3069:6e2f7847:f8a22a19'],
  'haus-gwenithen': ['1931:3ce46239:4d8c6ddb', '2257:5f13d0d8:c48a1356'],
  'haus-maesren': ['2148:e53ed385:14a656ef'],
  'haus-haelarn': ['2070:57746d18:402234be'],
  'haus-caeonwydd': ['1997:7a091cf9:d353fee3'],
  'haus-brynlaeth': ['2018:3c6f4757:f046c81d'],
  'haus-porthonnen': ['2057:d6d7bbd7:cb2cafa9'],
  // Erstfassung der 22 Ortsfamilien vor dem Ausbau auf mehrere Generationen.
  'haus-nanthelyn': ['1957:1d535044:fcc3af52'],
  'haus-penrhos': ['2000:f971f0ec:dbc6f03a'],
  'haus-cwmderi': ['1891:f22eac35:d03eeae3'],
  'haus-rhosgarn': ['1963:fa09bc4d:a2a965d3'],
  'haus-penllan': ['2090:835637c3:c7808cfd'],
  'haus-coedlas': ['1835:2371d703:9514d22d'],
  'haus-rhoslan': ['1905:9686c2e:363f2684'],
  'haus-dolhelyg': ['1911:1859627c:c8807bca'],
  'haus-llechwen': ['1928:b911efa1:987b66b'],
  'haus-ffynnonlas': ['1858:94dc6977:21c69f65'],
  'haus-talwrn': ['1776:8d1e82da:1a1fad90'],
  'haus-glanfaen': ['1940:1b613413:e43f1759'],
  'haus-glynarth': ['1888:47b8db48:3a6ca85a'],
  'haus-penhydd': ['1802:7a41b9c0:688d155e'],
  'haus-gwernddu': ['1803:89e271f3:4871bd95'],
  'haus-cefnlas': ['1685:c6c901f6:6a10dc38'],
  'haus-birkhavn': ['1754:8c120ee3:ed2f8945'],
  'haus-maenglas': ['1769:39ed6225:528ed8d3'],
  'haus-llynor': ['1753:a8c7cf6:421f2a04', '1891:e201a36b:a13e1a75'],
  'haus-llysderi': ['1791:4d395385:a7054777'],
  'haus-kaldvik': ['1712:aa2aa1fc:920d2946'],
  'haus-graufjord': ['1694:c2ad0286:7e50205c'],
});

export function houseBiographyDefaultUpgrade(registered, local) {
  if (registered.document.id !== local.document.id) return {};
  if (Number(registered.extensions.sourceRevision) <= Number(local.extensions.sourceRevision)) return {};
  const oldBiography = local.extensions.houseBiographyModule;
  const newBiography = registered.extensions.houseBiographyModule;
  if (!oldBiography || !newBiography) return {};
  const knownDefaults = [
    ...(REPLACED_DEFAULTS[registered.document.id] || []),
    ...(prepared?.[registered.document.id] || catalog?.[registered.document.id]?.replacedDefaultFingerprints || []),
  ];
  return knownDefaults.includes(houseBiographyDefaultFingerprint(oldBiography))
    ? { houseBiographyModule: newBiography }
    : {};
}
