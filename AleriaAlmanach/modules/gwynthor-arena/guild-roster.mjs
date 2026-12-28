import { TEAM_NAME, fighterPortrait } from './guild-identity.js';

// Örtlicher Kaderentwurf. Die Titel gelten innerhalb der Gwynthorer Arena.
// Die Waffen sind Vorlieben bei der Ausgabe aus dem gemeinsamen Gildenbestand.

function rankGroup(id, title, capacity, rank, fighters) {
  const members = fighters.map(fighter => Object.freeze({ rank, ...fighter }));
  return Object.freeze({ id, title, capacity, members: Object.freeze(members) });
}

export const GUILD_RANKS = Object.freeze([
  rankGroup('champion', 'Arenachampions', 6, 'Arenachampion', [
    {
      id: 'nerys', name: 'Nerys', origin: 'Cenyri',
      weapon: 'Rapier und Parierdolch',
      style: 'Lässt die Spitze sinken, fängt den Gegenstoß mit dem Dolch ab und trifft am Waffenarm.'
    },
    {
      id: 'sigrun', name: 'Sigrun', origin: 'Aldrimarerin',
      weapon: 'Dreizack',
      style: 'Fängt den Schaft zwischen zwei Zinken und dreht die gegnerische Waffe mit der Hüfte aus der Linie.'
    },
    {
      id: 'geraint', name: 'Geraint', origin: 'Cenyri',
      weapon: 'Großschwert',
      style: 'Versperrt mit weiten Bögen den Weg zur Mitte. Auf kurze Distanz drängt er mit der Parierstange zurück.'
    }
  ]),
  rankGroup('gildenkaempfer', 'Gildenkämpfer', 12, 'Gildenkämpfer', [
    {
      id: 'llinos', name: 'Llinos', rank: 'Gildenkämpferin', origin: 'Cenyri',
      weapon: 'Kurzschwert und Buckler',
      style: 'Schiebt die fremde Klinge mit dem Buckler zur Seite und schlüpft unter der Deckung hindurch.'
    },
    {
      id: 'nuala', name: 'Nuala', rank: 'Gildenkämpferin', origin: 'Albin · Leitheach',
      weapon: 'Kampfstab',
      style: 'Wechselt im Schritt die Griffweite. Auf den hohen Schlag folgt ein Feger mit dem anderen Stabende.'
    },
    {
      id: 'aygul', name: 'Aygul', rank: 'Gildenkämpferin', origin: 'Ishtaran',
      weapon: 'Shamshir',
      style: 'Kreist zur offenen Seite und zieht die gebogene Klinge im Vorbeigehen über den Armschutz.'
    },
    {
      id: 'gethin', name: 'Gethin', origin: 'Cenyri',
      weapon: 'Langschwert',
      style: 'Hält nach der Parade die Klingen in Kontakt und folgt dem nachlassenden Druck mit der Spitze.'
    },
    {
      id: 'carys', name: 'Carys', rank: 'Gildenkämpferin', origin: 'Cenyri',
      weapon: 'Einhand-Kriegshammer und Buckler',
      style: 'Lockt mit dem vorgestreckten Buckler zum Hieb und setzt den Hammer von unten an den Schildrand.'
    },
    {
      id: 'conall', name: 'Conall', origin: 'Albe · Ceitheach',
      weapon: 'Speer',
      style: 'Zielt abwechselnd auf Schulter und Knie, bis sich die Deckung im falschen Augenblick hebt.'
    },
    {
      id: 'rhodri', name: 'Rhodri', origin: 'Cenyri',
      weapon: 'Hellebarde',
      style: 'Deutet einen Stoß an, greift mit dem Haken hinter den Schild und zieht ihn seitlich auf.'
    },
    {
      id: 'egil', name: 'Egil', origin: 'Aldrimarer',
      weapon: 'Zweihand-Kriegshammer',
      style: 'Wartet mit tiefem Hammerkopf, bis der Gegner fest auftritt. Dann hebt er dessen Schild mit dem Stiel aus.'
    },
    {
      id: 'tito', name: 'Tito', origin: 'Kaiserreich Argentum',
      weapon: 'Kurzschwert und Turmschild',
      style: 'Rückt hinter dem Schild in kleinen Schritten vor und stößt abwechselnd an beiden Seiten vorbei.'
    }
  ]),
  rankGroup('rekrut', 'Rekruten', 12, 'Rekrut', [
    {
      id: 'eifion', name: 'Eifion', origin: 'Cenyri',
      weapon: 'Degen',
      style: 'Täuscht zwei kurze Ausfälle an. Beim dritten setzt er den hinteren Fuß nach und gewinnt eine Handbreit.'
    },
    {
      id: 'sten', name: 'Sten', origin: 'Aldrimarer',
      weapon: 'Handaxt und Rundschild',
      style: 'Hakt die Axt am Schildrand ein und zieht den Gegner mit einem Schritt zurück aus dem Stand.'
    },
    {
      id: 'deiniol', name: 'Deiniol', origin: 'Cenyri',
      weapon: 'Stahlschwert und Rundschild',
      style: 'Nimmt den ersten Hieb schräg auf den Schild und antwortet mit einem kurzen Schlag über dessen Rand.'
    },
    {
      id: 'cadell', name: 'Cadell', origin: 'Cenyri',
      weapon: 'Säbel',
      style: 'Weicht einen halben Schritt zurück und trifft die vorgestreckte Hand mit der Rückkehr der Klinge.'
    },
    {
      id: 'rhosyn', name: 'Rhosyn', rank: 'Rekrutin', origin: 'Cenyri',
      weapon: 'Glefe',
      style: 'Führt die Schneide dicht über dem Sand und dreht den Schaft beim Aufsteigen in die Parade.'
    },
    {
      id: 'tadhg', name: 'Tadhg', origin: 'Albe · Leitheach',
      weapon: 'Streitkolben und Rundschild',
      style: 'Bindet den gegnerischen Schild mit der Schulter und schlägt aus der engen Drehung zur Flanke.'
    }
  ])
]);

export const GUILD_ROSTER = Object.freeze(GUILD_RANKS.flatMap(group => group.members));

function fighterProfile(member, rankId) {
  return {
    id: `kader-${member.id}`, name: member.name, role: member.rank, banner: TEAM_NAME,
    img: fighterPortrait('gwynthor', rankId, member.id), stamp: '',
    fields: [['Herkunft', member.origin], ['Aus dem Waffenpool', member.weapon]], note: member.style
  };
}

function vacantProfile(group, slot) {
  return {
    id: `kader-${group.id}-frei-${slot}`, name: `${group.title} · Platz ${slot}`,
    role: 'Freier Kaderplatz', banner: TEAM_NAME, img: fighterPortrait('gwynthor', group.id), stamp: '', fields: [], note: ''
  };
}

export function buildGuildRosterPage() {
  const profiles = [];
  const profileLayout = [];
  for (const group of GUILD_RANKS) {
    const cards = group.members.map(member => fighterProfile(member, group.id));
    while (cards.length < group.capacity) cards.push(vacantProfile(group, cards.length + 1));
    profiles.push(...cards);
    profileLayout.push({ id: `kader-${group.id}`, type: 'heading', title: group.title, subtitle: '' });
    for (let start = 0; start < cards.length; start += 3) {
      profileLayout.push({
        id: `kader-${group.id}-ab-${start + 1}`, type: 'row', columns: 3,
        cardIds: cards.slice(start, start + 3).map(card => card.id)
      });
    }
  }
  return {
    schemaVersion: 1, pageTitle: 'Stadtkader', commentThreadKey: 'gwynthor-gilde-kader',
    profilePage: true, profileTitle: TEAM_NAME, profileBackground: '',
    profiles, profileLayout
  };
}
