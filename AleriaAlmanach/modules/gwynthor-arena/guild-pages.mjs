import { buildLeagueGallery } from './guild-gallery.mjs';
import { TEAM_NAME, guildArt } from './guild-identity.js';
import { buildArenaAdministrationPage, buildGuildRanksPage } from './guild-hierarchy.mjs';
import { GUILD_ROSTER, GUILD_RANKS, buildGuildRosterPage } from './guild-roster.mjs';
import { buildRivalClubsPage } from './guild-rivals.mjs';
import { buildGuildCompetitionPages } from './guild-competitions.mjs';

const emblem = guildArt('gildenwappen');

function clubPage() {
  const capacity = GUILD_RANKS.reduce((total, rank) => total + rank.capacity, 0);
  return {
    schemaVersion: 1, pageTitle: TEAM_NAME, commentThreadKey: 'gwynthor-gilde-verein',
    image: emblem, imageWidth: 32, imageFit: 'contain', imagePosition: 'center',
    stats: [
      ['Stadtverein', TEAM_NAME],
      ['Heimstätte', 'Kampfarena von Gwynthor'],
      ['Stadtkader', `${GUILD_ROSTER.length} Aktive · ${capacity - GUILD_ROSTER.length} freie Plätze`],
      ['Aufsicht', 'Hochbund des Herion']
    ],
    description:
      `<p>Wenn sich in Gwynthor das rechte Tor öffnet, tritt zuerst der goldene Drache in die Sonne. Ihn tragen die Kämpfer der Stadt auf der Brust. Von den Rängen antwortet der Ruf <strong>„${TEAM_NAME}!“</strong></p>` +
      '<p>Die Drachen ehren <strong>Celtigern</strong> als ihren Gründervater. Als er Avallorn verließ, führte sein Weg an die Südküste Cenyrs. Gwynthor wurde zum Sitz seines Hauses. Der Drache im roten Rund hält Celtigerns Schwert. Im Heft sitzt ein roter Stein wie an seinem Stirnreif.</p>' +
      '<p>In der örtlichen Liga messen sich die Drachen mit Abergwint, Castellbryn und Rhosmere. Der Sieger zieht im Folgejahr in den <strong>Pokal von Cenyr</strong> ein. Dort zählen die Drachen zu den stärksten Vereinen. Als Maßstab gilt Talgarth.</p>' +
      '<p>Für die <strong>Siegerliga des Kontinents</strong> beruft die Landesgilde die besten Kämpfer aus ganz Cenyr. Hier können Rivalen aus der heimischen Liga Seite an Seite kämpfen.</p>'
  };
}

function armorPage() {
  const kit = (id, name, role, note) => ({
    id, name, role, banner: TEAM_NAME, img: guildArt('ruestung-' + id), note, fields: [], stamp: ''
  });
  const profiles = [
    kit('rekrut', 'Rekrut', 'Gambeson und Eisenhut',
      'Unter dem Wappenrock schützt ein gesteppter Waffenrock den Rumpf. Die beweglichen Ärmel lassen den Rekruten den Speer weit vorstrecken.'),
    kit('gildenkaempfer', 'Gildenkämpfer', 'Kettenhemd und Schulterplatten',
      'Über dem Ringgeflecht liegen bewegliche Schulterplatten. Die Armschienen lassen genug Spiel für schnelle Paraden mit dem Buckler.'),
    kit('champion', 'Champion', 'Plattenharnisch und Visierhelm',
      'Geschobene Platten decken Schultern und Oberschenkel. Auf dem Wappenrock hält der goldene Drache Celtigerns Schwert, wie bei allen Kämpfern aus Gwynthor.')
  ];
  return {
    schemaVersion: 1, pageTitle: 'Kämpfer', commentThreadKey: 'gwynthor-gilde-farben',
    profilePage: true, profileTitle: 'Die Rüstungen von Celtigerns Drachen', profiles,
    profileLayout: [{ id: 'ruestungen', type: 'row', columns: 3, cardIds: profiles.map(card => card.id) }]
  };
}

export function buildGuildPages() {
  return [
    clubPage(), buildArenaAdministrationPage(), buildGuildRanksPage(), buildGuildRosterPage(),
    armorPage(), buildRivalClubsPage(), ...buildGuildCompetitionPages(), buildLeagueGallery()
  ];
}