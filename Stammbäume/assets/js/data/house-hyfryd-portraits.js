const portraitDirectory = 'assets/images/portraits/haus-hyfryd';

const portraitSlugs = {
  'unknown-father-hyfryd': 'caradog-hyfryd',
  'unknown-mother-hyfryd': 'eirian-celyn',
  'iorwerth-hyfryd': 'iorwerth-hyfryd',
  'alys-pridd': 'alys-pridd',
  'tegid-hyfryd': 'tegid-hyfryd',
  'anest-melyn': 'anest-melyn',
  'meilyr-hyfryd': 'meilyr-hyfryd',
  'efa-hyfryd': 'efa-hyfryd',
  'nerys-hyfryd': 'nerys-hyfryd',
  'celyn-mabog': 'celyn-mabog',
  'mair-hyfryd': 'mair-hyfryd',
  'emyr-hyfryd': 'emyr-hyfryd',
  'gwenan-hyfryd': 'gwenan-hyfryd',
  'sion-trefran': 'sion-trefran',
  'rhidian-hyfryd': 'rhidian-hyfryd',
  'delyth-glas': 'delyth-glas',
  'elin-hyfryd': 'elin-hyfryd',
  'morfudd-hyfryd': 'morfudd-hyfryd',
  'ioan-hyfryd': 'ioan-hyfryd',
  'mabli-hyfryd': 'mabli-hyfryd',
  'elis-hyfryd': 'elis-hyfryd',
  'bethan-hyfryd': 'bethan-hyfryd'
};

const revisedPortraitIds = [
  'unknown-father-hyfryd', 'iorwerth-hyfryd', 'emyr-hyfryd', 'tegid-hyfryd', 'nerys-hyfryd',
  'gwenan-hyfryd', 'rhidian-hyfryd', 'elin-hyfryd', 'meilyr-hyfryd', 'efa-hyfryd', 'mair-hyfryd',
  'ioan-hyfryd', 'mabli-hyfryd', 'elis-hyfryd', 'bethan-hyfryd'
];

export const HYFRYD_REPLACED_PORTRAITS = Object.freeze(
  Object.fromEntries(revisedPortraitIds.map(id => [id, `${portraitDirectory}/${portraitSlugs[id]}-v2.webp`]))
);

export const HYFRYD_PORTRAITS = Object.freeze({
  ...Object.fromEntries(Object.entries(portraitSlugs).map(([id, slug]) => [
    id, `${portraitDirectory}/${slug}-v${Object.hasOwn(HYFRYD_REPLACED_PORTRAITS, id) ? 3 : 2}.webp`
  ])),
  'grelod-liebkind': '../AleriaAlmanach/assets/gwynthor-waisenhaus/portraits/grelod-v2.webp'
});

const previousPortraits = Object.fromEntries([
  'emyr-hyfryd', 'gwenan-hyfryd', 'rhidian-hyfryd', 'elin-hyfryd', 'ioan-hyfryd'
].map(id => [id, `${portraitDirectory}/${id}-v1.webp`]));

export const HYFRYD_PREVIOUS_PORTRAITS = Object.freeze({
  ...previousPortraits,
  'grelod-liebkind': '../AleriaAlmanach/assets/gwynthor-waisenhaus/portraits/grelod-v1.webp'
});
