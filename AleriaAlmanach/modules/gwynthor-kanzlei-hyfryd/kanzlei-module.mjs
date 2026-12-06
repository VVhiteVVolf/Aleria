import { HYFRYD_FAMILY_ID, HYFRYD_PEOPLE } from '../../../Stammbäume/assets/js/data/hyfryd-people.js';
import { escapeHtml } from '../../DokumentenWerkstatt/js/document-schema.js';
import { CENYR_PLAY_ARCHIVE_TAB, locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';
import { HYFRYD_KANZLEI_EMBLEM } from '../gwynthor-geography/gwynthor-city-sidebar-icons.mjs';
import { GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';

export const HYFRYD_KANZLEI_ID = 'gwynthor-kanzlei-hyfryd';
export const HYFRYD_KANZLEI_SECTION = Object.freeze({
  key: GWYNTHOR_CITY_PATH.at(-1),
  tab: CENYR_PLAY_ARCHIVE_TAB,
  path: GWYNTHOR_CITY_PATH
});

const title = 'Kanzlei Hyfryd';
const introThread = 'erstgespraech';
const art = {
  image: './assets/gwynthor-kanzlei-hyfryd/cover.webp',
  imageWidth: 34,
  imageTall: true,
  imageFit: 'cover',
  imagePosition: 'center 62%'
};
const { gwenan, emyr, rhidian } = HYFRYD_PEOPLE;
const houseHref = `../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=${HYFRYD_FAMILY_ID}`;

function familyMemberLink(person) {
  const treeHref = `../Stammb%C3%A4ume/Stammbaum.html?family=${HYFRYD_FAMILY_ID}&amp;mode=view&amp;person=${person.id}`;
  return `<a href="${treeHref}">${escapeHtml(person.name)}</a>`;
}

function overview() {
  return {
    schemaVersion: 1,
    pageTitle: 'Übersicht',
    commentThreadKey: 'uebersicht',
    ...art,
    description: '<p>Die Familie Hyfryd führt in Gwynthor eine eigene Kanzlei. Je nach Zuständigkeit vertritt sie Bürger in Rechtsstreitigkeiten bei Gericht oder am gräflichen Hof.</p>'
      + '<p>In der Kanzlei kann man ein Anliegen schildern, Unterlagen vorlegen und besprechen, ob die Hyfryd die Vertretung übernehmen können.</p>'
      + `<p><a href="${houseHref}">Familienakte Hyfryd</a> · ${locationSceneLink(HYFRYD_KANZLEI_ID, introThread, 'Zum Erstgespräch')}</p>`,
    stats: [['Ort', 'Gwynthor-Stadt'], ['Tätigkeit', 'Fürsprache in Rechtsstreitigkeiten'], ['Kanzleileitung', gwenan.name]]
  };
}

function advocacy() {
  return {
    schemaVersion: 1,
    pageTitle: 'Fürsprache',
    commentThreadKey: 'fuersprache',
    description: '<p>Wer sich in einer Rechtsstreitigkeit vertreten lassen möchte, kann sein Anliegen in der Kanzlei schildern. Bei einer offenen Forderung, einem umstrittenen Vertrag oder einer unklaren Besitzfrage prüfen die Hyfryd, welche Schriftstücke vorliegen, was sich daraus belegen lässt und wer etwas bezeugen kann.</p>'
      + '<p>Übernimmt die Kanzlei die Vertretung, bereitet sie die Eingabe und die Unterlagen vor. Die Hyfryd tragen das Anliegen bei Gericht oder am gräflichen Hof vor, je nachdem, wer für die Sache zuständig ist.</p>'
      + `<p>${familyMemberLink(gwenan)} leitet die Kanzlei als Rechtsgelehrte und prüft die Fälle und Eingaben. Sie lebt mit ihrem Mann Sion Trefran in Gwynthor. ${familyMemberLink(emyr)} und ${familyMemberLink(rhidian)} vertreten Mandanten als Fürsprecher vor Gericht.</p>`
      + '<p><a href="./AleriaAlmanach.html?entry=celtigerns-wacht-anhoerung">Das Offene Gericht in Celtigerns Wacht</a></p>'
  };
}

function interview() {
  return {
    schemaVersion: 1,
    pageTitle: 'Erstgespräch',
    commentThreadKey: introThread,
    ...art,
    imagePosition: 'center 52%',
    sessionPage: true,
    sessionLocation: `${title} · Gwynthor-Stadt`,
    sessionIntro: '<p>Am Besuchertisch liegen ein Bogen für Notizen und ein Steingewicht, damit die Blätter im Luftzug liegen bleiben. Wer ein Schriftstück mitgebracht hat, kann es neben dem Tintenfass ausbreiten. Zwei Stühle stehen für Besucher bereit.</p>'
      + '<p>Zu Beginn wird gefragt, was geschehen ist, wer am Streit beteiligt ist und was die Partei erreichen möchte. Auch wer noch keine Unterlagen hat, kann sein Anliegen schildern.</p>'
      + `<p>${escapeHtml(gwenan.name)} kann das Anliegen entgegennehmen und die Unterlagen prüfen. Für die Vorbereitung auf eine Anhörung kann das Gespräch mit ${escapeHtml(emyr.name)} oder ${escapeHtml(rhidian.name)} geführt werden.</p>`,
    sessionHint: 'Ein Anliegen schildern, Unterlagen vorlegen oder um Vertretung bitten.',
    sessionEmptyTitle: 'Ein freier Stuhl am Besuchertisch',
    sessionEmptyText: 'Wer ein Anliegen hat, kann das Gespräch beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  };
}

export function createHyfrydKanzleiModule() {
  return {
    schemaVersion: 1,
    id: HYFRYD_KANZLEI_ID,
    title,
    subtitle: 'Fürsprache und Vertretung in Gwynthor',
    type: 'Bürgerliche Kanzlei',
    category: 'Gwynthor-Stadt',
    symbol: HYFRYD_KANZLEI_EMBLEM,
    stamp: 'Gwynthor-Stadt',
    image: art.image,
    previewImage: art.image,
    multipage: true,
    appendCommentsPage: false,
    enablePageComments: true,
    pages: [overview(), advocacy(), interview()]
  };
}
