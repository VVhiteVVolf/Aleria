// The same full asset travels with the action and any status it grants.
// The presentation layer selects the 96px variant for lists.
const motifs = Object.freeze({
  'combat:wait':'basis-abwarten',
  'combat:dodge':'basis-ausweichen',
  'combat:help':'basis-helfen',
  'combat:stabilize':'basis-stabilisieren',
  'combat:disengage':'basis-sicher-loesen',
  'combat:dash':'basis-spurten',
  'combat:hide':'basis-verstecken',
  'torch:light':'fackel-entzuenden',
  'torch:snuff':'fackel-loeschen',
  'torch:strike':'fackelschlag',
  'torch:throw':'fackel-werfen',
  'torch:pass':'fackel-zuwerfen',
  'torch:hand':'fackel-hand'
});

export function combatActionArt(id) {
  return Object.hasOwn(motifs,id) ? '/AleriaAlmanach/public/assets/character-icons/attacks/' + motifs[id] + '.webp' : '';
}
