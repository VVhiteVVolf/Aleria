// Authoring sources remain in the source repository. Their public counterparts
// (crests, previews, production images and explicit original downloads) stay live.
const SOURCE_ARCHIVE_ROOTS = [
  'Legacy/',
  'Markt/Legacy/',
  'Magie/docs/zauberzeichen-20261218/',
  'Magie/docs/zauberzeichen-20261220/',
  'Magie/docs/grundzauber-20261220/',
  'Magie/docs/gebundene-magie-20261222/',
  'Magie/docs/schnellzauber-20261220/',
  'Charakter Archiv Exporte/Ortsabgleich-20261220/',
  'Charakter Archiv Exporte/Zauberprofile 2026-12-22/',
  'Charakter Archiv Exporte/Clogwyn-20261220/',
  'Charakter Archiv Exporte/Craig-20261220/',
  'Stammbäume/assets/data/source-inventories/clogwyn-20261220/',
  'Stammbäume/assets/data/source-inventories/gafyr-ritterhaeuser-20261219/',
  'AleriaAlmanach/docs/art/craig-portraets-20261220/portrait-series-v1.json',
  'AleriaAlmanach/docs/art/gestuet-caerthwyn-20261205/',
  'AleriaAlmanach/docs/art/tiefenwyrm-20261228/',
  'AleriaAlmanach/assets/tiefenwyrm/manifest.json',
  'Charakter Archiv Exporte/Module/Tiefenwyrm/',
  'AleriaAlmanach/docs/art/bordorte-20261230/',
  'AleriaAlmanach/assets/bordorte/manifest.json',
  'Charakter Archiv Exporte/Module/Bordorte/',
  'AleriaAlmanach/docs/art/gwynthor-waisenhaus-20261206/',
  'AleriaAlmanach/docs/art/hyfryd-20261206/',
  'AleriaAlmanach/docs/art/hyfryd-korrektur-20261206/',
  'AleriaAlmanach/docs/art/melyn-20261206/',
  'AleriaAlmanach/modules/gestuet-caerthwyn/sources/',
  'AleriaAlmanach/docs/art/glynmor-20261122/',
  'AleriaAlmanach/docs/art/federkiel-gwynthor-20261122/',
  'AleriaAlmanach/docs/art/federkiel-couriers-20261122/',
  'AleriaAlmanach/docs/art/sumpfnattern-20261122/',
  'AleriaAlmanach/AvatarWerkstatt/Charaktere/Gruppen/Federkiel - Gwynthor/',
  'AleriaAlmanach/assets/glynmor/manifest.json',
  'AleriaAlmanach/assets/federkiel-gwynthor/manifest.json',
  'AleriaAlmanach/assets/federkiel-gwynthor/couriers/manifest.json',
  'Stammbäume/assets/data/source-inventories/glynmor-20261122/',
  'AleriaAlmanach/assets/loading-screen/source/refri-anprobe-',
  'AleriaAlmanach/assets/loading-screen/refri-anprobe-v',
  'AleriaAlmanach/assets/loading-screen/carys-schiessuebung-v',
  'AleriaAlmanach/assets/loading-screen/source/carys-schiessuebung-',
  'AleriaAlmanach/assets/loading-screen/source/carys-schiesshalle-',
  'AleriaAlmanach/assets/loading-screen/source/carys-bogen-posen-',
  'AleriaAlmanach/assets/loading-screen/source/einion-block-posen-',
  'AleriaAlmanach/assets/loading-screen/source/carys-pfeil-',
  'AleriaAlmanach/assets/loading-screen/source/einion-weinen-',
  'AleriaAlmanach/assets/loading-screen/source/wynonna-schimpfen-',
  'AleriaAlmanach/docs/art/comment-action-icons-20261117/',
  'AleriaAlmanach/assets/loading-screen/source/highland-road-v5.png',
  'AleriaAlmanach/assets/loading-screen/source/travellers-stride-v5.png',
  'AleriaAlmanach/assets/loading-screen/journey-v5-prompts.json',
  'AleriaAlmanach/assets/loading-screen/journey-v6-prompts.json',
  'AleriaAlmanach/docs/combat/WAFFENGATTUNGEN_SPIELTEST.md',
  'AleriaAlmanach/docs/art/tirfelyn-hof-20261115/',
  'AleriaAlmanach/docs/art/gwynthor-warrior-families-20261124/',
  'AleriaAlmanach/docs/art/rheinallt-20261115/',
  'AleriaAlmanach/docs/art/ysabel-bronnor-20261121/',
  'AleriaAlmanach/docs/art/creature-card-scenes-20261121/',
  'AleriaAlmanach/docs/art/register-navigation-20261113/',
  'AleriaAlmanach/docs/art/speech-frame-lab/',
  'AleriaAlmanach/docs/art/gwynthor-castles-20261114/',
  'AleriaAlmanach/assets/loading-screen/source/owetas-quartett-innenhof-v7.png',
  'AleriaAlmanach/assets/loading-screen/oweta-courtyard-v7-prompts.json',
  'AleriaAlmanach/assets/loading-screen/source/owetas-quartett-innenhof-chibi-v8.png',
  'AleriaAlmanach/assets/loading-screen/oweta-courtyard-v8-prompts.json',
  'AleriaAlmanach/assets/loading-screen/source/oweta-courtyard-',
  'AleriaAlmanach/assets/loading-screen/source/rosenflucht-',
  'AleriaAlmanach/assets/loading-screen/rosenflucht-v',
  ...['trahern-tal-', 'versunkene-strand-', 'steffan-musterung-', 'fenrir-freya-weglager-', 'landtroll-bruecke-']
    .map(name => `AleriaAlmanach/assets/loading-screen/source/${name}`),
  'AleriaAlmanach/assets/loading-screen/ruhige-szenen-v1-prompts.json',
  'AleriaAlmanach/public/assets/loading-screen/owetas-quartett-innenhof-v7-',
  'AleriaAlmanach/public/assets/loading-screen/oweta-courtyard-v7-manifest.json',
  ...['castle-art', 'castle-houses', 'castle-modules', 'gafyr-rooms', 'saethwyr-rooms', 'wyrm-rooms']
    .map(name => `AleriaAlmanach/modules/gwynthor-castles/${name}.mjs`),
  'AleriaAlmanach/docs/art/fleischsammler-report-20261114/',
  'assets/source/comment-foreign-voice/',
  'AleriaAlmanach/docs/art/character-style/experiments/',
  'shared/world-directory/tests/',
  'AleriaAlmanach/docs/art/combat-technique-icons/',
  'AleriaAlmanach/docs/art/character-icons-20261222/',
  'AleriaAlmanach/docs/art/stille-einkehr-ortsplan-20261223/',
  'AleriaAlmanach/docs/art/weapon-standards/',
  'AleriaAlmanach/docs/art/ability-icons/',
  'AleriaAlmanach/docs/art/character-origins/',
  'AleriaAlmanach/docs/art/gwynthor-horse-studs-20261113/',
  'AleriaAlmanach/docs/art/gwynthor-horse-resale-20261113/',
  'AleriaAlmanach/docs/art/gwynthor-underworld-20261114/',
  'AleriaAlmanach/assets/gwynthor-underworld/owner-candidates/',
  'AleriaAlmanach/modules/character-inventory/scripts/',
  'AleriaAlmanach/assets/inventory-ui/',
  'js/biography/sources/',
  'AleriaAlmanach/modules/gwynthor-seven/source/',
  'AleriaAlmanach/assets/castell-draig/wohntrakte-zimmer-2026-11-01-v2/',
  'AleriaAlmanach/assets/castell-draig/wohnfluegel-2026-11-02/',
  'shared/accepted-realms/sources/',
  'shared/accepted-realms/scripts/',
  'shared/accepted-realms/authoring/',
  'shared/world-directory/tests/',
  'Vorschau/Venalys/sources/',
  'Vorschau/Venalys/scripts/',
  'Vorschau/Ishtaran/sources/',
  'Vorschau/Ishtaran/scripts/',
  'Vorschau/Leukonia/sources/',
  'Vorschau/Leukonia/scripts/',
  'Vorschau/Calidaria/sources/',
  'Vorschau/Calidaria/scripts/',
  'Vorschau/Sylvarant/sources/',
  'Vorschau/Sylvarant/scripts/',
  'Vorschau/Solestia/sources/',
  'Vorschau/Solestia/scripts/',
  'Vorschau/Phalantia/sources/',
  'Vorschau/Phalantia/scripts/',
  'Vorschau/Klythesia/sources/',
  'Vorschau/Klythesia/scripts/',
  'Vorschau/Kemetara/sources/',
  'Vorschau/Kemetara/scripts/',
  'Vorschau/Kemetara/tests/',
  'Vorschau/Mathringen/sources/',
  'Vorschau/Mathringen/scripts/',
  'Vorschau/Mathringen/tests/',
  'Vorschau/Adharath/sources/',
  'Vorschau/Adharath/scripts/',
  'Vorschau/Adharath/tests/',
  'Vorschau/Adharath/assets/originals/',
  'Vorschau/Herrschaftsverwaltung/scripts/',
  'Vorschau/Truppenwerkstatt/build-ship-templates.mjs',
  'Vorschau/Truppenwerkstatt/scripts/',
  'AleriaAlmanach/docs/art/truppenwerkstatt-rollen-20261231/',
  'Vorschau/Partnerwahl/scripts/',
  'Vorschau/Regelwerkstatt/scripts/',
  'Magie/docs/zauberzeichen-20261215/',
  'Charakter Archiv Exporte/Barbierstube Branwydd/',
  'Charakter Archiv Exporte/Module/Barbierstube Branwydd/',
  'AleriaAlmanach/assets/barbierstube-branwydd/manifest.json',
  'AleriaAlmanach/modules/roter-drache/source/',
  'Vorschau/shared/heraldic-artifacts/',
  'AleriaAlmanach/assets/gwynthor-marktplatz/',
  'AleriaAlmanach/assets/gwynthor-stadtorte/',
  'AleriaAlmanach/modules/gwynthor-stadtorte/stadtorte-art.mjs',
  'AleriaAlmanach/modules/gawain-duncan/source/',
  'AleriaAlmanach/modules/group-adventures/source/',
  'AleriaAlmanach/AvatarWerkstatt/Charaktere/Einzelcharaktere/Gwen Hamnett/',
  'AleriaAlmanach/AvatarWerkstatt/Output/Gwen Hamnett/',
  'AleriaAlmanach/backups/scenes/'
];

const HOUSE_SOURCE_ROOT = 'Familien Häuser und Clans/';
const HOUSE_ARCHIVE_FILENAME = /^(?:animexx-(?:original|source)(?:-\d{4}-\d{2}-\d{2}(?:-v\d+)?)?\.html|SOURCE_DECISIONS\.md|REDAKTION\.md|sources\.json|quellen\.json|source-manifest\.json|image-generation(?:-v\d+)?\.json)$/;

// Supplied language packages retain their complete authoring history in Git.
// Only their font files are runtime assets. The module imports reference data
// and specimen images into its own public paths; no raw-package downloads are
// offered. Keep the complete original packages available in the source tree.
const LANGUAGE_PACKAGE_ROOT = /^Fonts\/(?:Tlapanui-Gesamtpaket-2\.000|Ishtaran-Gesamtpaket-1\.000)\//;
function isLanguagePackageArchive(file) {
  if (!LANGUAGE_PACKAGE_ROOT.test(file)) return false;
  const relative = file.replace(LANGUAGE_PACKAGE_ROOT, '');
  return !/^Fonts\/[^/]+\.(?:woff2?|ttf|otf)$/.test(relative);
}

function isLanguageSceneSource(file) {
  return /^AleriaAlmanach\/modules\/language\/(tlapanui|ishtaran)\/assets\/language-\1-scene\.(?:png|prompt\.md)$/.test(file);
}

// House source filenames own this boundary regardless of the house's region.
// Active page data, iframe targets, artwork and explicit downloads are separate.
function isHouseSourceArchive(file) {
  return file.startsWith(HOUSE_SOURCE_ROOT)
    && HOUSE_ARCHIVE_FILENAME.test(file.slice(file.lastIndexOf('/') + 1));
}

export function isAuthoringArchive(file) {
  return file.startsWith('diagnostics/')
    || file.startsWith('Stammbäume/docs/art/barbas/')
    || file === 'Magie/scripts/build-spell-icon-overview.mjs'
    || file === 'Magie/scripts/fire-spell-preview.mjs'
    || file.startsWith('Charakter Archiv Exporte/Gwynthorer Handwerksfamilien/')
    || file.startsWith('Charakter Archiv Exporte/Module/Gwynthorer Handwerksfamilien/')
    || file === 'shared/world-directory/source-reader.mjs'
    || file === 'shared/world-directory/build-house-directories.mjs'
    || file === 'shared/world-directory/house-placement.mjs'
    || file === 'shared/world-directory/place-residents.mjs'
    || file === 'shared/world-directory/territory-residents.mjs'
    || file === 'Kontinente/modules/territory-page/realm-house-source.mjs'
    || isHouseSourceArchive(file)
    || isLanguagePackageArchive(file)
    || isLanguageSceneSource(file)
    || /^AleriaAlmanach\/assets\/loading-screen\/source\/[^/]+-v6\.png$/.test(file)
    || file === 'AleriaAlmanach/modules/language/package-language-build.mjs'
    || (file.startsWith('Fonts/Ishtaran-Web-1.001/')
      && file !== 'Fonts/Ishtaran-Web-1.001/AyluunMondbogen-Regular.woff')
    || file === 'Familien Häuser und Clans/modules/house-content/prepared-house-content.mjs'
    || file === 'Familien Häuser und Clans/Estryll/Cenyr/Silberinsel/Silberbucht/Haus_Delvor/assets/hausdarstellung-2026-11-03.png'
    || file === 'Familien Häuser und Clans/Estryll/Cenyr/Sonnenkueste/Gerstekueste/Haus_Rhavorn/assets/hausdarstellung-2026-11-03.png'
    || file === 'Familien Häuser und Clans/Estryll/Cenyr/Sonnenkueste/Gerstekueste/Haus_Grianlaoch/assets/hausdarstellung-2026-11-03.png'
    || /^Familien Häuser und Clans\/Estryll\/Cenyr\/Tal_der_Milane\/Yvains_Klamm\/Haus_(?:Caerfran|Coedrudd|Barcud|Durdynn|Gwylen|Faelwyn|Gwyliadwr|Helyg)\/assets\/hausdarstellung-2026-11-03\.png$/.test(file)
    || file === 'Vorschau/Ishtaran/assets.source.json'
    || file === 'Vorschau/Ishtaran/warrior-art-direction.mjs'
    || file === 'Vorschau/Ishtaran/assets/warriors/manifest.json'
    || file === 'Vorschau/Leukonia/assets.source.json'
    || /^Vorschau\/Leukonia\/assets\/(?:warriors|emblems|banners|castes)\/manifest\.json$/.test(file)
    || file === 'Vorschau/Calidaria/assets.source.json'
    || file === 'Vorschau/Sylvarant/assets.source.json'
    || file === 'Vorschau/Sylvarant/source-import.json'
    || file === 'Vorschau/Solestia/assets.source.json'
    || file === 'Vorschau/Solestia/source-import.json'
    || file === 'Vorschau/Solestia/assets/warriors/manifest.json'
    || file === 'Vorschau/Solestia/assets/estates/manifest.json'
    || file === 'Vorschau/Phalantia/assets.source.json'
    || file === 'Vorschau/Phalantia/source-import.json'
    || file === 'Vorschau/Klythesia/assets.source.json'
    || file === 'Vorschau/Klythesia/source-import.json'
    || file === 'Vorschau/Kemetara/assets.source.json'
    || file === 'Vorschau/Kemetara/source-import.json'
    || /^Vorschau\/Kemetara\/assets\/(?:estates|warriors|emblems|regions)\/(?:[a-z-]*manifest\.json|generated(?:-archive)?\/)/.test(file)
    || file === 'Vorschau/Mathringen/assets.source.json'
    || file === 'Vorschau/Adharath/assets.source.json'
    || /^Vorschau\/Adharath\/assets\/(?:warriors|castes)\/manifest\.json$/.test(file)
    || file === 'Vorschau/Mathringen/source-import.json'
    || /^Vorschau\/Mathringen\/assets\/(?:estates|warriors|emblems)\/(?:[a-z-]*manifest\.json|generated(?:-archive)?\/)/.test(file)
    || /^Vorschau\/(?:Phalantia|Klythesia)\/assets\/(?:warriors|emblems|estates)\/(?:house-|realm-)?manifest\.json$/.test(file)
    || /^Vorschau\/(?:Phalantia|Klythesia)\/assets\/(?:warriors|emblems|estates)\/originals\//.test(file)
    || file === 'Vorschau/Venalys/assets/estates/manifest.json'
    || file.startsWith('Vorschau/Venalys/assets/estates/generated/')
    || file.startsWith('Vorschau/Solestia/assets/estates/generated/')
    || /^Vorschau\/Solestia\/assets\/warriors\/(?:production|previews)\/house-pool-07\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Solestia\/assets\/warriors\/(?:production|previews)\/house-pool-04\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Solestia\/assets\/emblems\/(?:production|previews)\/pool-04\.(?:png|webp)$/.test(file)
    || file === 'Vorschau/shared/art-catalog-source.mjs'
    || file === 'Vorschau/shared/warrior-artifacts/category.py'
    || /^Vorschau\/Sylvarant\/assets\/(?:warriors|emblems)\/manifest\.json$/.test(file)
    || /^Vorschau\/Sylvarant\/assets\/emblems\/(?:production|previews)\/(?:province-sylvarant|pool-02-v1)\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Sylvarant\/assets\/warriors\/(?:production|previews)\/(?:house-(?:cerunia|rinia|maborel|stalitia|pool-(?:07|10|11))|prototype-03)\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Calidaria\/assets\/(?:warriors|emblems)\/manifest\.json$/.test(file)
    || /^Vorschau\/Calidaria\/assets\/warriors\/(?:production|previews)\/prototype-03\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Calidaria\/assets\/warriors\/(?:production|previews)\/house-tlapanui-11\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Calidaria\/assets\/emblems\/(?:production|previews)\/tlapanui-11\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Calidaria\/assets\/emblems\/(?:production|previews)\/(?:province-calidaria|ancient-tlapatlan)\.(?:png|webp)$/.test(file)
    // Explicitly retired proposals remain source files, alongside their generator originals.
    || /^Vorschau\/Leukonia\/assets\/emblems\/(?:production|previews)\/(?:leukonia|pool-33|pool-34)\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Leukonia\/assets\/banners\/(?:production|previews)\/bolar\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Leukonia\/assets\/warriors\/(?:production|previews)\/house-mede\.(?:png|webp)$/.test(file)
    || /^Vorschau\/Ishtaran\/assets\/warriors\/(?:production|previews)\/(?:aschik|derwisch|keman|lewent|nefer|nizet|sipahi)\.(?:png|webp)$/.test(file)
    || file === 'AleriaAlmanach/public/assets/inventory-ui/dark-hide-v1.png'
    || file === 'js/biography/build-public-biographies.mjs'
    || /^AleriaAlmanach\/assets\/development-traits\/[^/]+\.png$/.test(file)
    || SOURCE_ARCHIVE_ROOTS.some(root => file.startsWith(root))
    || file === 'AleriaAlmanach/assets/currency/image-prompts.json'
    || file.startsWith('output/heraldry/')
    || /^Vorschau\/[^/]+\/assets\/(?:(?:warriors|emblems|banners|castes)\/)?(?:generated(?:-archive)?|alternates)\//.test(file)
    || /^Klassenordner\/assets\/images\/brevanor\/icons\/generated\//.test(file);
}
