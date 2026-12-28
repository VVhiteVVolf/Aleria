// These URLs are relative to the Almanach page, including its local file view.
const assets = './assets/';
const crest = name => `../Stammbäume/assets/images/houses/Llamreis Ankunft/${name}.png`;
const icon = id => `${assets}gwynthor-sidebar-icons/${id}-v1.webp`;
const klingendeMuenze = '../Fraktionen/assets/emblems/gilden/klingende-muenze.webp';
const fortuna = '../Fraktionen/assets/emblems/gilden/markt-der-fortuna.webp';

export const RHOSLYN_DRAIG_HAUS_EMBLEM = `${assets}gwynthor-waisenhaus/hauszeichen-v1.png`;
export const HYFRYD_KANZLEI_EMBLEM = crest('Bürgerliche/Gwynthor/hyfryd');

export const GWYNTHOR_CITY_ENTRY_ICONS = Object.freeze({
  'die-goldene-fassung': `${assets}goldene-fassung/schild.png`,
  'zum-silberhalm-halenrhyd': `${assets}gwynthor-horse-studs/signs/halenrhyd-schild-v1.png`,
  'rhosmeres-roesser-gwynthor': `${assets}gwynthor-horse-studs/signs/rhosmere-schild-v1.png`,
  'zum-schiefen-nagel-ruddgraen': `${assets}gwynthor-horse-resale/signs/schiefer-nagel-schild-v1.png`,
  'zum-honigtoertchen': icon('zum-honigtoertchen'),
  'gwynthor-marktplatz': icon('gwynthor-marktplatz'),
  'gwynthor-osttor': icon('gwynthor-osttor'),
  'gwynthor-westtor': icon('gwynthor-westtor'),
  'gwynthor-hafen': icon('gwynthor-hafen'),
  'gwynthor-stadtzentrum': icon('gwynthor-stadtzentrum'),
  'gwynthor-altstadt': icon('gwynthor-altstadt'),
  'gwynthor-nordtor': icon('gwynthor-nordtor'),
  'gwynthor-vorstadt': icon('gwynthor-vorstadt'),
  'lothaires-arkaneum': `${assets}herluin-lothaire/module-art/ladenschild.png`,
  'heim-der-fearnan': `${assets}gwynthor-heime/fearnan/wappen.png`,
  'heim-der-torvik': `${assets}gwynthor-heime/torvik/wappen.png`,
  'heim-der-celynfor': `${assets}gwynthor-heime/celynfor/wappen.png`,
  'gwynthor-waisenhaus-rhoslyn-draig': RHOSLYN_DRAIG_HAUS_EMBLEM,
  'gwynthor-kanzlei-hyfryd': HYFRYD_KANZLEI_EMBLEM,
  'coeddu-schmiede': `${assets}coeddu-schmiede/schild.webp`,
  'selfaen-schmiede': `${assets}selfaen-schmiede/ladenschild-v1.webp`,
  'gwynthor-kerzenmacherei-glynmor': `${assets}glynmor/ladenschild-v1.webp`,
  'branwydd-barbierstube': `${assets}barbierstube-branwydd/ladenschild-v1.webp`,
  'glynnaer-gruene-sehne': `${assets}gwynthor-handwerksfamilien/glynnaer-shop/ladenschild.webp`,
  'llethwyn-bunte-stube': `${assets}gwynthor-handwerksfamilien/llethwyn-toys/branding/schild.webp`,
  'llethwyn-drei-saiten': `${assets}gwynthor-handwerksfamilien/llethwyn-instruments/branding/schild.webp`,
  'modul-1781474092957': `${assets}krumme-kanne/references/kanne-schild.png`,
  'gwynthorer-theater': `${assets}gwynthor-theater/schild.png`,
  'gwynthor-kampfarena': `${assets}gwynthor-arena/gilde/gildenwappen.webp`,
  'gwynthor-kathedrale-der-neun': icon('gwynthor-kathedrale-der-neun'),
  'gwynthor-badehaus-fontani': icon('gwynthor-badehaus-fontani'),
  'gwynthor-zum-kleinen-durst': icon('gwynthor-zum-kleinen-durst'),
  'gwynthor-gestiefelte-muschi': `${assets}gestiefelte-muschi/schild-v2.png`,
  'zum-dritten-funken': `${assets}gofrann-schmiede/schild.png`,
  'gwynthor-zum-letzten-heller': icon('gwynthor-zum-letzten-heller'),
  'gwynthor-rattenweg': icon('gwynthor-rattenweg'),
  'gwynthor-zuberhaus-reine-ratte': `${assets}gwynthor-underworld/signs/reine-ratte-v1.png`,
  'gwynthor-handelshof-markt-der-fortuna': fortuna,
  'gwynthor-fortuna-interessenbuende': fortuna,
  'goettliche-eleganz': `${assets}goettliche-eleganz/schild.png`,
  'nadel-und-faden-gwniwr': `${assets}gwniwr/schild.png`,
  'naht-und-siegel': `${assets}maerllys/schild.png`,
  'celtigerns-letzte-rast': `${assets}letzte-rast/references/schild.png`,
  'gwynthor-zum-vollen-korb': icon('gwynthor-zum-vollen-korb'),
  'gwynthor-handelsposten-klingende-muenze': klingendeMuenze,
  'gwynthor-klingende-muenze-interessenbuende': klingendeMuenze,
  'gwynthor-zur-klingenden-krone': icon('gwynthor-zur-klingenden-krone'),
  'gwynthor-gwregysdu-lagerhaeuser': crest('Bürgerliche/Gwynthor/Gwregysdu'),
  'der-sternenfang-aurdden': `${assets}loer-hofjuwelier/schild.png`,
  'die-lachende-nixe': `${assets}lachende-nixe/references/schild.png`,
  'gwynthor-die-rote-klaue': `${assets}rote-klaue/ladenschild.png`,
  'gwynthor-federkiel': '../Fraktionen/assets/emblems/gilden/federkiel-v2.webp',
  'schwarzbote-gwynthor': '../Fraktionen/assets/emblems/gilden/schwarzbote.webp',
  ...Object.fromEntries(['postzentrale', 'schreibstube', 'druckerei', 'kurierstation', 'lager']
    .map(branch => [`gwynthor-federkiel-${branch}`, `${assets}federkiel-gwynthor/aushangeschild-v1.webp`]))
});
