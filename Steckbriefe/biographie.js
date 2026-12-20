// Compatibility for bookmarks of the retired profile reader, including fragment links.
(() => {
  const identities = [
    ['gawain-draig', 'cenyr-celtigernswacht-adelshaeuser-hausdraig-gawain-draig', 'q1QtSIug74FzzwUAqWrs'],
    ['guinevere-neidr', 'cenyr-silberinsel-adelshaeuser-hausneidr-guinevere-neidr', 'person--haus-neidr--guinevere-neidr'],
    ['freya-skald', 'aldrimar-roriksheim-klangheim-clans-skald-freya-skald', 'ksJQe8Ai4KbRE9jOAvb7'],
    ['fenrir-varulv', 'aldrimar-roriksheim-varulv-fenrir', 'FKiXsSWVoV74rTgmpPip']
  ];
  const query = new URLSearchParams(location.search);
  const oldId = (query.get('id') || query.get('charakter') || location.hash.slice(1))
    .trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const match = identities.find(([slug, id]) => oldId === slug || oldId === id);
  const target = new URL('../AleriaAlmanach/AleriaAlmanach.html', location.href);
  if (match) {
    target.searchParams.set('character', match[2]);
    target.searchParams.set('view', 'biography');
  }
  location.replace(target.href);
})();
