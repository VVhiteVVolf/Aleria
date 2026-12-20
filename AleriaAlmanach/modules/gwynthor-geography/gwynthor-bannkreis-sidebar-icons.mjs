import { HOF_AREAS } from '../../../shared/tirfelyn-hof/hof-areas.mjs';

const houseRoot = '../Stammbäume/assets/images/houses/Llamreis Ankunft';
const localHouse = name => `${houseRoot}/Bürgerliche/Gwynthor/fleischsammler/haus-${name}.png`;
const caerHouse = name => `./assets/caer-ysgellfor/icons/${name}-wappen.webp`;

const draig = `${houseRoot}/haus-draig.png`;
const penrudd = `${houseRoot}/Bürgerliche/Bannkreis Gwynthor/Penrudd.png`;
const tirfelyn = localHouse('tirfelyn');
const helfaen = localHouse('helfaen');
const marchwern = localHouse('marchwern');
const ysgellfor = localHouse('ysgellfor');

export const BANNKREIS_ENTRY_ICONS = Object.freeze({
  'modul-1781813764249': draig,
  'owains-anwesen': draig,
  'herberge-bei-owains-anwesen': draig,
  'zum-roten-tor': penrudd,
  ...Object.fromEntries(HOF_AREAS.map(area => [area.id, tirfelyn])),
  'jagdhaus-helfaen': helfaen,
  'marchwern-gestuet': marchwern,
  'caer-ysgellfor': ysgellfor,
  'caer-ysgellfor-haus-ysgellfor': ysgellfor,
  'caer-ysgellfor-herberge': caerHouse('gwenithen'),
  'caer-ysgellfor-schmiede': caerHouse('haelarn'),
  'caer-ysgellfor-vorratshof': caerHouse('porthonnen'),
  'caer-ysgellfor-ackerhof': caerHouse('caeonwydd'),
  'caer-ysgellfor-viehhof': caerHouse('brynlaeth'),
  'caer-ysgellfor-kraemerladen': caerHouse('maesren'),
  'caer-ysgellfor-gestuet': caerHouse('rhoslan'),
  'caer-ysgellfor-sattlerei': caerHouse('rhoslan'),
  'caer-ysgellfor-baeckerei': caerHouse('nanthelyn'),
  'caer-ysgellfor-muehle': caerHouse('nanthelyn'),
  'caer-ysgellfor-kueferei': caerHouse('porthonnen'),
  'caer-ysgellfor-zimmerei': ysgellfor,
  'caer-ysgellfor-lagerhaus-bau': ysgellfor,
  'caer-ysgellfor-schafott': ysgellfor,
  'castell-ysgellfor': './assets/gwynthor-sidebar-icons/caer-ysgellfor-innenhof-v1.webp'
});

export const BANNKREIS_SECTION_ICONS = Object.freeze({
  'Owains Anwesen & Gestüt': draig,
  'Zum Roten Tor': penrudd,
  'Tirfelyn-Hof': tirfelyn,
  ...Object.fromEntries(HOF_AREAS.filter(area => area.id !== 'tirfelyn-hof').map(area => [area.title, tirfelyn])),
  'Jagdhaus Helfaen': helfaen,
  'Marchwern-Gestüt': marchwern,
  'Caer Ysgellfor': ysgellfor
});
