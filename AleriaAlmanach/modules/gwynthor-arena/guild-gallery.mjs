import { buildTradingPostHierarchy, level, office } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { fighterPortrait } from './guild-identity.js';
import { GUILD_RANKS, GUILD_ROSTER } from './guild-roster.mjs';
import { clubs, gwynthor } from './guild-league.mjs';
import { rivalFighters } from './guild-rivals.mjs';

function memberCard(club, name, rankId) {
  const { weapon, style } = club === gwynthor
    ? GUILD_ROSTER.find(member => member.name === name)
    : rivalFighters[name];
  return office(`${club.id}-${name.toLowerCase()}`, name, club.name,
    `<strong>${weapon}</strong> · ${style}`, fighterPortrait(club.id, rankId, name.toLowerCase()));
}

function galleryTree(club) {
  const levels = GUILD_RANKS.map(({ id, title, capacity }) => {
    const cards = club.ranks[id].map(name => memberCard(club, name, id));
    const local = club === gwynthor;
    const free = local ? `${capacity - cards.length} freie Plätze` : 'Freier Platz';
    cards.push(office(`${club.id}-${id}-frei`, free, club.name,
      `Für weitere Kämpfer im Rang „${title}“ vorgemerkt.`, fighterPortrait(club.id, id)));
    return { ...level(title, cards), startsGroup: true };
  });
  return { id: `kader-${club.id}`, label: club.city, levels };
}

export function buildLeagueGallery() {
  return {
    schemaVersion: 1, pageTitle: 'Ligakader', commentThreadKey: 'gwynthor-gilde-ligakader',
    enableComments: false, hierarchyPage: true,
    hierarchy: {
      ...buildTradingPostHierarchy({
        title: 'Die vier Stadtvereine', subtitle: 'Ligakader · Celtigerns Wacht',
        eyebrow: 'Kämpfergilden', emblem: gwynthor.sign, sideImage: './assets/gwynthor-arena/scenes/kaempferraeume.png',
        motto: 'Vom Rekruten zum Champion',
        description: '<p>Die Wappenröcke begleiten die Kämpfer auf jede Reise. Vor dem Aufruf holen sie ihre Waffen in der Kammer der gastgebenden Arena ab.</p>',
        chartTitle: 'Kämpfer nach Rang', chartIntro: 'Wähle eine Stadt und öffne eine Karte für die Waffe und den Kampfstil.',
        details: clubs.map(({ name, ranks }) => ({ label: name, value: `${Object.values(ranks).flat().length} Aktive` })),
        trees: clubs.map(galleryTree), footerNote: 'Silhouetten kennzeichnen Kämpfer ohne Porträt und freie Plätze.'
      }),
      detailsTitle: 'Stadtkader', nodeDisplayMode: 'avatars', portraitScale: 100
    }
  };
}