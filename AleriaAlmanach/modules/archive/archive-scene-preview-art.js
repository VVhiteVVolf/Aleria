// Reviewed scene art for modules with legacy covers, opaque URLs, or no scene page.
const ARCHIVE_SCENE_PREVIEW_ART = (() => {
  const publicArt = path => `./public/assets/${path}`;
  const previewArt = id => `/AleriaAlmanach/assets/archive-scene-previews/${id}-v1.webp`;
  const coastalArt = name => `../Ereignisse/assets/coastal-history/${name}.webp`;
  const sixUnnamedGroups = ['iii', 'iv', 'v', 'vi', 'vii', 'viii'].map(group => `zitteraale-gruppe-${group}`);
  const maritimePreviews = [
    'blutsegel-marodeure', 'klauen-des-leviathan', 'graubart-piraten', 'truebwasser-hehler',
    'sturmbucht-schurken', 'doppelkoeder-piraten', 'hoellenpforte', 'schwarzblut-marodeure',
    'sirenenzahn', 'wilde-korsaren', 'flinke-hetzer', 'sirenenschaender'
  ].map(crew => `piraterie-${crew}`);
  const standalonePreviews = [
    'rheunwaith', 'ogham', 'infernal-nharazim', 'futhark', 'kanaanith', 'lingua-argenti', 'stoicheia',
    'roter-drache', 'arkanistenfieber', 'theriantrophie', 'ruinenpforte-merent-trevyrn', 'sanktoren',
    'totenkult-lokan', 'koenigsball', 'celtigerns-wacht-anhoerung', 'herberge-bei-owains-anwesen',
    'owains-anwesen', 'modul-1781813764249', 'zum-roten-drachen-taverne',
    ...sixUnnamedGroups, ...maritimePreviews
  ];

  return Object.freeze({
    ...Object.fromEntries(standalonePreviews.map(id => [id, previewArt(id)])),
    'ph-platzhalter': publicArt('archive-handbook/hochland-v1.webp'),
    'modul-1779145050974': publicArt('arcane-alphabet/ritual-study.png'),
    'vorlage-gruppe': publicArt('skalli-retinue/lagerfeuer-v2.png'),
    'vorlage-bergfried': publicArt('castell-draig/2026-10-15/bergfried-aussenansicht.png'),
    'vorlage-burg-innenhof': publicArt('castell-draig/2026-10-15/aussenanlagen-innenhof.png'),
    'vorlage-burg-verlies': publicArt('castell-draig/2026-10-15/verlies-gang.png'),
    'vorlage-burg-wohntrakte': publicArt('castell-draig/2026-10-15/wohntrakte-korridor.png'),
    'castell-draig-wohntrakte': publicArt('castell-draig/2026-10-15/wohntrakte-korridor.png'),
    'gawain-duncan': publicArt('castell-draig/2026-10-15/aussenanlagen-trainingsplatz.png'),
    'modul-1777055193207': publicArt('castell-draig/2026-10-15/bergfried-thronsaal.png'),
    'vorlage-gro-e-taverne': './assets/krumme-kanne/rooms/schankraum.png',
    'vorlage-kneipe-schenke-spelunke': './assets/kleiner-durst/scenes/schankstube.png',
    'vorlage-freudenhaus': './assets/gestiefelte-muschi/scenes/salon.png',
    'modul-1781474092957': './assets/krumme-kanne/rooms/schankraum.png',
    'draig-leibgarde': publicArt('draig-leibgarde/steffan-burghof-v1.png'),
    'coeddu-schmiede': './assets/coeddu-schmiede/scenes/schmiedewerkstatt.webp',
    'selfaen-schmiede': './assets/selfaen-schmiede/scenes/ordensarbeit.webp',
    'nimuiten': '../Religionen/kulte/nimuiten/assets/nimuiten-kuestenwache-v1.png',
    'gruener-bund': '../Religionen/kulte/gruener-bund/assets/gruener-bund-protest-v1.png',
    'morgar-karnrith': './modules/language/morgar/assets/morgar-hallenrunde-v1.png',
    'laerelis-lichtfluss': './modules/language/laerelis/assets/laerelis-waldrand-v1.png',
    'arkanes-alphabet': publicArt('arcane-alphabet/ritual-study.png'),
    'caer-ysgellfor': '/AleriaAlmanach/assets/caer-ysgellfor/scenes/burghof.webp',
    'gwynthor-fortuna-interessenbuende': './assets/markt-der-fortuna-gwynthor/ratssaal.png',
    'gwynthor-klingende-muenze-interessenbuende': './assets/klingende-muenze-gwynthor/ratssaal.png',
    'zeitungsgilde-celtigerns-echo': publicArt('newspaper-guilds/echo-work-v2.png?v=20260909-young-guilds-v3'),
    'zeitungsgilde-schwarzbote': publicArt('newspaper-guilds/schwarzbote-work-v2.png?v=20260909-young-guilds-v3'),
    'zeitungsgilde-kronenspiegel': publicArt('newspaper-guilds/kronenspiegel-work-v2.png?v=20260909-young-guilds-v3'),
    'zeitungsgilde-fluesterfaecher': publicArt('newspaper-guilds/fluesterfaecher-work-v2.png?v=20260909-young-guilds-v3'),
    'zeitungsgilde-waffengang': publicArt('newspaper-guilds/sport-und-rosszucht/sports-work-v1.png'),
    'zeitungsgilde-ross-und-sporn': publicArt('newspaper-guilds/sport-und-rosszucht/horse-work-v1.png'),
    'comann-braich-alba': publicArt('comann-braich-alba/12-aufsicht.png'),
    'uisge-beatha-hueter': publicArt('uisge-beatha-hueter/05-zusammenkunft.png'),
    'gortach-brauerei': publicArt('gortach-brauerei/04-brauhaus.png'),
    'teyrngarch-brauerzunft': publicArt('brewer-guilds/teyrngarch-handwerk.png'),
    'penderyn-brauer-destillierzunft': publicArt('brewer-guilds/penderyn-handwerk.png'),
    'schwarzdorn-brauerei': publicArt('brewer-guilds/schwarzdorn-handwerk.png'),
    'goldenglanz-brauerei': publicArt('brewer-guilds/goldenglanz-handwerk.png'),
    'drakenschluck-soeldner': publicArt('house-retinues/drakenschluck-torwache.png'),
    'melynwyrrd-bande': publicArt('house-retinues/melynwyrrd-goldener-kuss.png'),
    'windreiter': publicArt('windreiter/windreiter-gildenhaus.png'),
    'schwarzfische-windreiter': publicArt('windreiter/references/fZ71YsH.jpeg'),
    'modul-1781961958641': './assets/schwarzfische/references/Yd773yW.png',
    'zitteraale-gruppe-i': './assets/schwarze-zitteraale/groups/scenes/untote-aale-lager-v1.png',
    'zitteraale-gruppe-ii': './assets/schwarze-zitteraale/groups/scenes/sumpfnattern-lycath-lager-v1.png',
    'skallis-gefolge': publicArt('skalli-retinue/lagerfeuer-v2.png'),
    'albische-gastfreundschaft': publicArt('albische-gastfreundschaft/gastfreundschaft.png'),
    'albische-clans-und-praefixe': publicArt('albische-clans/clan-und-sept.png'),
    'tenebrium-erz': publicArt('natural-resources/tenebrium/handel.png'),
    'drachentanz-volkstanz': publicArt('drachentanz-volkstanz/dorffest.png'),
    'drachentanz-kampfstil': publicArt('drachentanz-kampfstil/grundtechniken.png'),
    'drachentanz-kampfstil-klassen': publicArt('drachentanz-kampfstil-klassen/cantref.png'),
    'piraterie-ueberblick': coastalArt('raubzug-leitheach-1733-v1'),
    'piraterie-piratenbanden': coastalArt('raubzug-leitheach-1733-v1'),
    'piraterie-schwarzbucht-marodeure': coastalArt('schwarzbucht-marodeure-v2'),
    'piraterie-blutegel-piraten': coastalArt('blutegel-piraten-v1'),
    'piraterie-meeres-fledderer': coastalArt('meeres-fledderer-v1'),
    'piraterie-silberne-hand': coastalArt('silberne-hand-v1'),
    'piraterie-koeder-piraten': coastalArt('koeder-piraten-v1'),
    'piraterie-weisspranken-gesindel': coastalArt('weisspranken-gesindel-v1'),
    'piraterie-flutbeisser': coastalArt('flutbeisser-v2'),
    'piraterie-nebelschnitter': coastalArt('nebelschnitter-v1'),
    'piraterie-zungenfresser': coastalArt('zungenfresser-v1')
  });
})();
