import { guildArt } from './guild-identity.js';
import { GUILD_RANKS } from './guild-roster.mjs';

function club(id, name, city, style, ranks) {
  return {
    id, name, city, sign: guildArt(id),
    style, ranks,
  };
}

export const RIVALS = Object.freeze({
  abergwint: club('abergwint', 'Abergwints Sturmsegel', 'Abergwint',
    'Ein weißes Segel, eine Messingkrone und Wellen auf Blau zieren ihr Wappen. Auch die Angriffe kommen in Wellen. Die Sturmsegel weichen kurz zurück und fallen dem Gegner in die Flanke.', {
      champion: ['Morgan', 'Eirlys'],
      gildenkaempfer: ['Branwen', 'Tegid', 'Enfys', 'Rhun', 'Osian'],
      rekrut: ['Gwenan', 'Iestyn', 'Aled'],
    }),
  castellbryn: club('castellbryn', 'Rhonwens Schilde', 'Castellbryn',
    'Über den Zinnen von Castellbryn weht Rhonwens Banner. Auf dem violetten Wappen der Schilde trägt sie einen Schleier und eine silberne Träne. Die Kämpfer von Castellbryn halten die Mitte, fangen den Hieb am Schildrand ab und antworten mit einem kurzen Stoß.', {
      champion: ['Eluned', 'Caradog'],
      gildenkaempfer: ['Bleddyn', 'Gwawr', 'Idris', 'Meinir', 'Taran'],
      rekrut: ['Ffion', 'Cynan', 'Lowri'],
    }),
  rhosmere: club('rhosmere', 'Rhosmeres Silberlanzen', 'Rhosmere',
    'Ein Hengst im Rossharnisch und zwei gekreuzte Lanzen auf Grün erinnern an die Turnierritter von Rhosmere. Sie halten Abstand, bis sich die Deckung öffnet, und stoßen mit einem langen Ausfallschritt vor.', {
      champion: ['Owain', 'Rhiain'],
      gildenkaempfer: ['Madog', 'Eleri', 'Aneirin', 'Nesta', 'Brychan'],
      rekrut: ['Ifor', 'Heledd', 'Guto'],
    }),
});

export function buildRivalClubsPage() {
  const profiles = Object.values(RIVALS).map(team => ({
    id: team.id, name: team.name, role: team.city, banner: 'Lokale Liga',
    img: team.sign, stamp: '', note: team.style,
    fields: GUILD_RANKS.map(({ id, title }) => [title, team.ranks[id].join(', ')]),
  }));
  return {
    schemaVersion: 1, pageTitle: 'Ligavereine', commentThreadKey: 'gwynthor-gilde-vereine',
    profilePage: true, profileTitle: 'Die Rivalen der Drachen', enableComments: false,
    profiles, profileLayout: [
      { id: 'ligavereine', type: 'row', columns: 3, cardIds: profiles.map(profile => profile.id) },
    ],
  };
}

export const rivalFighters = Object.freeze({
  Morgan: {
    weapon: 'Seemannssäbel',
    style: 'Wartet mit gesenktem Säbel auf den ersten Schritt. Dreht sich der Gegner zur Klinge, wechselt Morgan mit einem Ausfallschritt die Seite.'
  },
  Eirlys: {
    weapon: 'Flügelspeer',
    style: 'Fängt den Schaft der gegnerischen Waffe zwischen Speerblatt und Flügel auf und lenkt ihn knapp an der Schulter vorbei.'
  },
  Branwen: {
    weapon: 'Streitkolben',
    style: 'Schlägt zweimal kurz gegen den Schild. Beim dritten Mal dreht sie den Streitkolben am Schildrand vorbei.'
  },
  Tegid: {
    weapon: 'Langschwert',
    style: 'Geht der Klinge im Rückzug nach und setzt die Spitze an, sobald sein Gegenüber zu weit ausholt.'
  },
  Enfys: {
    weapon: 'Kurzschwert und Buckler',
    style: 'Verbirgt die Schwertspitze hinter dem Buckler. Ein kleiner Schritt nach außen reicht für den Stoß.'
  },
  Rhun: {
    weapon: 'Bartaxt',
    style: 'Greift mit dem Bart der Axt an den oberen Schildrand und zieht ihn mit seinem ganzen Gewicht herab.'
  },
  Osian: {
    weapon: 'Rapier',
    style: 'Wechselt im Ausfall das Ziel von der Brust zur Waffenhand und springt sofort aus der Reichweite.'
  },
  Gwenan: {
    weapon: 'Einhand-Kriegshammer',
    style: 'Weicht dem ersten Hieb seitlich aus und bringt den Hammer mit einer kurzen Drehung von unten an den Armschutz.'
  },
  Iestyn: {
    weapon: 'Kampfstab',
    style: 'Führt den Stab weit hinten am Ende. Beim Näherkommen schiebt er die Hände auseinander und blockt mit der Mitte.'
  },
  Aled: {
    weapon: 'Kurzspeer',
    style: 'Hält den Speer nahe am Blatt und wechselt zwischen zwei kurzen Stößen die Führungshand.'
  },
  Eluned: {
    weapon: 'Kurzschwert und Rundschild',
    style: 'Nimmt einen Hieb auf der schrägen Schildfläche an und setzt das Kurzschwert über den abgleitenden Waffenarm.'
  },
  Caradog: {
    weapon: 'Streithammer',
    style: 'Lässt den Hammer dicht am Körper kreisen. Erst im letzten Augenblick streckt er den Arm zum Schlag.'
  },
  Bleddyn: {
    weapon: 'Flügelspeer',
    style: 'Hält die Mitte mit kurzen Speerstößen und fängt einen Gegenhieb mit den Flügeln am Speerblatt ab.'
  },
  Ffion: {
    weapon: 'Hölzernes Übungsschwert',
    style: 'Zählt die Schritte ihres Gegenübers mit und schlägt im Augenblick des Fußwechsels gegen die offene Seite.'
  },
  Gwawr: {
    weapon: 'Bartaxt',
    style: 'Führt die Bartaxt tief und mit kurzem Griff. Hebt sich der gegnerische Schild, zieht sie ihn am unteren Rand zur Seite.'
  },
  Idris: {
    weapon: 'Streitkolben',
    style: 'Drängt mit der Schulter in die Deckung und braucht für seinen kurzen Schlag kaum eine Handbreit Platz.'
  },
  Meinir: {
    weapon: 'Einhandfalchion',
    style: 'Täuscht mit der schweren Spitze einen Hieb von oben an und dreht die Schneide in die offene Flanke.'
  },
  Cynan: {
    weapon: 'Übungskeule und Buckler',
    style: 'Rückt hinter dem Buckler vor und setzt die Keule erst ein, wenn der Gegner beim Zurückweichen die Füße kreuzt.'
  },
  Taran: {
    weapon: 'Zweihandschwert',
    style: 'Stellt die breite Klinge schräg vor den Körper und dreht einen aufgefangenen Hieb in einen weiten Gegenangriff.'
  },
  Lowri: {
    weapon: 'Kampfstab',
    style: 'Lässt ihr Gegenüber auf das obere Stabende achten und tippt mit dem unteren gegen den vorderen Fuß.'
  },
  Owain: {
    weapon: 'Partisane',
    style: 'Lockt mit zwei halben Schritten und überbrückt die letzte Distanz mit der Partisane in einem einzigen langen Stoß.'
  },
  Rhiain: {
    weapon: 'Langschwert',
    style: 'Lässt die Spitze über der gegnerischen Klinge stehen und gleitet bei der Parade bis an die Parierstange heran.'
  },
  Madog: {
    weapon: 'Streitkolben',
    style: 'Geht mit erhobenem Kolben vor. Gegen lange Waffen duckt er sich unter der Spitze hindurch und schlägt aus der Drehung.'
  },
  Eleri: {
    weapon: 'Rapier',
    style: 'Zeigt beim Ausfall die Schulter als Ziel und entzieht sie dem Gegenstoß mit einer schmalen Körperdrehung.'
  },
  Aneirin: {
    weapon: 'Speer',
    style: 'Hält den Speer am hinteren Drittel und lässt den Schaft beim Stoß durch die vordere Hand gleiten.'
  },
  Nesta: {
    weapon: 'Glefe',
    style: 'Streicht mit der Glefe flach über den Sand und reißt die Schneide im letzten Schritt bis auf Schulterhöhe hoch.'
  },
  Brychan: {
    weapon: 'Handaxt',
    style: 'Setzt mit kurzen Schritten nach und schlägt mit dem Axtblatt gegen den Schaft einer zu weit vorgestreckten Waffe.'
  },
  Ifor: {
    weapon: 'Kurzschwert',
    style: 'Lässt den ersten Stoß an sich vorbeiziehen und kommt mit einem langen Schritt in Reichweite seines Kurzschwerts.'
  },
  Heledd: {
    weapon: 'Kampfstab',
    style: 'Dreht den Kampfstab beim Vorstoß und wechselt so von einer hohen Finte in einen tiefen Feger.'
  },
  Guto: {
    weapon: 'Speer',
    style: 'Holt den Speer nach jeder Finte ganz zurück. Der nächste Stoß kommt aus derselben Haltung, aber mit doppelter Schrittlänge.'
  }
});
