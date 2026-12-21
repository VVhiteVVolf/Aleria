import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';

// Names also resolve materialised copies of a built-in archive record.
const portraits = [
  ["vk0xAa3ZcEhVvGC1CzNq","","Oweta Draig","../Stammbäume/assets/images/portraits/haus-draig/oweta-draig.jpg"],
  ["person--haus-wyrm--rianna-wyrm","","Rianna Wyrm","../Stammbäume/assets/images/portraits/haus-wyrm/rianna-wyrm.jpg"],
  ["person--haus-gafyr--lefraye-gafyr","","Lefraye Gafyr","../Stammbäume/assets/images/portraits/haus-gafyr/lefraye-gafyr.jpg"],
  ["Eka4z7TWpzEgx8KjhIzy","","Caralyn Chwedonol","../Stammbäume/assets/images/portraits/haus-chwedlonol/caralyn-chwedlonol.jpg"],
  ["ksJQe8Ai4KbRE9jOAvb7","","Freya Skald","../Stammbäume/assets/images/portraits/haus-skald/freya-skald.png"],
  ["FKiXsSWVoV74rTgmpPip","","Fenrir Varulv","../Stammbäume/assets/images/portraits/haus-varulv/fenrir-varulv.png"],
  ["q1QtSIug74FzzwUAqWrs","","Gawain Draig","../Stammbäume/assets/images/portraits/haus-draig/gawain-draig.jpg"],
  ["person--haus-neidr--guinevere-neidr","","Guinevere Neidr","../Stammbäume/assets/images/portraits/haus-draig/guinevere-neidr.jpg"],
  ["bSYZYAEOwiRgy44f6OmO","","Ylva Wolfshorn","../Stammbäume/assets/images/portraits/haus-wolfshorn/ylva-wolfshorn.png"],
  ["oUlhJyX6C4Q69mtLS9u1","","Asgeir Wolfshorn","../Stammbäume/assets/images/portraits/haus-wolfshorn/asgeir-wolfshorn.png"],
  ["gildas-gafyr","person--haus-gafyr--gildas-gafyr","Gildas Gafyr","../Stammbäume/assets/images/portraits/haus-gafyr/gildas-gafyr.jpg"],
  ["person--haus-wyrm--gais-wyrm","","Gais Wyrm","../Stammbäume/assets/images/portraits/haus-wyrm/gais-wyrm.jpg"],
  ["wnS8JOFUR3oS1izRzObH","","Isobel Draig","../Stammbäume/assets/images/portraits/haus-draig/isobel-1719-draig.jpg"],
  ["y7MBxDiAaesbWHBtmw5Q","","Rhiannon Draig","../Stammbäume/assets/images/portraits/haus-draig/rhiannon-draig.jpg"],
  ["yg7RonBDX5ctbr7icLWe","","Refri Thornwick","../Stammbäume/assets/images/portraits/haus-thornwick/refri-thornwick.png"]
];

export function fieldPortrait(token, actors, side) {
  const local = portraits.find(([id, alias, name]) => id === token.id || alias === token.id || name === token.name);
  const avatar = actors.get(token.id)?.portrait;
  const src = local?.[3] || (typeof avatar === 'string' && /^(?:https?:\/\/|data:image\/|\.{0,2}\/|assets\/)/i.test(avatar) ? avatar : '');
  const face = local?.[2].split(' ')[0];
  const focus = ({ Gildas: '57% 0%', Refri: '36% 21%', Rhiannon: '60% 19%', Freya: '57% 0%' })[face] || '50% 4%';
  const zoom = face === 'Gawain' || !face ? 1.04 : face === 'Refri' ? 1.7 : 1.28;
  const initials = token.name.split(/\s+/).slice(0, 2).map(s => s[0]).join('');
  return '<span class="bf-hex" data-side="' + (token.extra ? 'extra' : side % 5) + '"><span>' + esc(initials) +
    (src ? '<img alt="" draggable="false" style="--crop:' + zoom + ';object-position:' + focus + '" src="' + esc(src) + '">' : '') + '</span></span>';
}
