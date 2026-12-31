import { registerShip } from '../bordorte/schiffsregister.mjs';
import { shipArtwork } from '../bordorte/schiffsbilder.mjs';
import art from '../../assets/tiefenwyrm/manifest.json' with { type: 'json' };
import { sceneCast } from './besatzung.mjs';
import { decks, passages, sceneAliases } from './deckplan.mjs';
import { shipBook } from './schiffsbuch.mjs';

const ship = {
  id: 'tiefenwyrm', title: 'Tiefenwyrm', type: 'Schiff',
  symbol: '../Kontinente/modules/administration/assets/tiefenwyrm-mannschaft.png'
};

export function buildTiefenwyrmRegistrations() {
  return registerShip({
    ship, description: 'Sir Idwal Draigs schwere Kriegskogge aus Gwynthor.',
    decks, passages, artwork: shipArtwork(art), shipBook, sceneCast, sceneAliases
  });
}
