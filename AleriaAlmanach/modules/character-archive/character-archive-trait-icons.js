import { characterIconKey, getCharacterIconArt } from '../combat/character-icon-art.js';
import { DEVELOPMENT_TRAITS } from '../character-development/development-traits.js';

const developmentIcons = new Map(DEVELOPMENT_TRAITS.flatMap(trait => [
  [trait.id, trait.icon], [trait.id.replace(/^development-trait-/, ''), trait.icon],
  [characterIconKey(trait.name), trait.icon]
]));

// Only for older, unlinked descriptions. Exact character and catalog identities
// take priority. Each destination is a registered Aleria illustration.
const suggestions = [
  [/in-die-jahre|gebrech|greis|aged|infirm/, 'In die Jahre gekommen'],
  [/waffenmeister|schwertmeister|duell|duelist/, 'Waffenmeister'],
  [/marschall|stratege|strategie|taktik/, 'Marschall'],
  [/mentor|ausbilder|lehrmeister/, 'Mentor vieler Ritter'],
  [/meister-vieler-formen/, 'Meister vieler Formen'],
  [/ritterfuerst|herrscher|verwalter/, 'Ritterfürst'],
  [/punktlich|puenktlich/, 'Pünktlich'],
  [/pflicht-vor|gewissenhaft|fleiss/, 'Pflicht vor Vergnügen'],
  [/zweifel/, 'Zweifel'],
  [/scharfsinn|jaegerauge|auge-des-jaegers/, 'Scharfsinnig'],
  [/gefolgschaft|treue|loyal/, 'Aldrimarische Gefolgschaftstreue'],
  [/mutters|familie/, 'Familienmensch'],
  [/duefte|duft/, 'Liebt Düfte'],
  [/eitel|gepflegt/, 'Gepflegt'],
  [/tapfer|furchtlos|brave/, 'mutig'],
  [/feig|furchtsam/, 'Feige'],
  [/ritter|crusader/, 'Ritterliche Herkunft und Standespflicht'],
  [/religioes|kirchlich|fromm|glaub/, 'Kirchliche Erziehung'],
  [/naturverbunden|wald|jagd/, 'Jagd- und Fährtengespür'],
  [/widerstand|zaeh|unyielding/, 'zaeh'],
  [/stark|kraeftig|brawny/, 'kraftpaket'],
  [/gelehrt|grundwissen|wissbegier|scholar/, 'Gelehrtes Grundwissen'],
  [/zirkel|verschwiegen|geheimnis/, 'Verschwiegene Zirkelbindung'],
  [/strassenschlau|listig|verschlagen/, 'Straßenschläue'],
  [/buehne|publikum|musik|gesang|kuenstler/, 'Bühnenerfahrung und Publikumsgespür'],
  [/charisma|verhandler/, 'silberzunge'],
  [/aggressiv|offensiv/, 'kampfbereit'],
  [/defensiv|verteidig/, 'standfest'],
  [/ehrlich|aufrichtig/, 'Ehrlich'],
  [/gerecht|ehrenhaft/, 'Gerecht'],
  [/geduldig|besonnen|patient/, 'Geduldig'],
  [/zorn|wut|reizbar|wroth/, 'Jähzornig'],
  [/stolz|hochmut/, 'Stolz'],
  [/bescheiden|demut/, 'Bescheiden'],
  [/guetig|hilfsbereit|mitgefuehl/, 'Gutmensch'],
  [/gesellig|kontaktfreud/, 'Gesellig'],
  [/schuechtern|scheu/, 'Schüchtern'],
  [/ehrgeiz/, 'Ehrgeizig'],
  [/gierig|habgier/, 'Habgierig'],
  [/starrsinn|stur|eigensinn|stubborn/, 'Stur'],
  [/trunk|alkohol|trinkt/, 'Trunkenbold'],
  [/grausam|sadist/, 'Grausam'],
  [/misstrau|paranoi/, 'Misstrauisch'],
  [/grosszuegig|freigebig/, 'Großzügig']
];

function namedArtwork(name) {
  return developmentIcons.get(characterIconKey(name)) || getCharacterIconArt('quirk', { name });
}

export function getArchiveTraitIconSource(entry = {}) {
  const item = entry.data || entry;
  const name = entry.name || item.name;
  const exact = developmentIcons.get(item.developmentTraitId || item.id) || namedArtwork(name);
  if (exact) return exact;
  const key = characterIconKey(name);
  const match = suggestions.find(([pattern]) => pattern.test(key));
  return match ? namedArtwork(match[1]) : '';
}
