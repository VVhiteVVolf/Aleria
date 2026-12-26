// Ready-to-edit examples for the existing scene element editor. No special damage path.
const traps = {
  plate: {
    title:'Lose Druckplatte', label:'Zur Seite springen', visible:true, damage:'stich', amount:4,
    description:'Eine Bodenplatte kippt. Ein kurzer Bolzen schnellt auf Knöchelhöhe aus der Wand.',
    detected:'Im Licht zeichnet sich ein schmaler Spalt rund um die Platte ab.',
    missed:'Du hörst das Klicken erst, als der Bolzen losschnellt.',
    success:'Du springst über den Bolzen hinweg.', failure:'Der Bolzen trifft dein Bein.'
  },
  wire: {
    title:'Stolperdraht', label:'Das Gleichgewicht halten', visible:false, damage:'wucht', amount:3,
    description:'Ein dünner Draht spannt sich quer über den Weg. Hinter ihm ragen scharfe Steinkanten aus dem Boden.',
    detected:'Ein Lichtreflex verrät den Draht gerade noch rechtzeitig.',
    missed:'Der Draht schneidet dir den nächsten Schritt ab.',
    success:'Du fängst dich ab und setzt den Fuß sicher auf.', failure:'Du stürzt mit der Schulter auf den Stein.'
  }
};

export function trapDraft(key, pos) {
  const t=traps[key];
  if (!t) throw new Error('Unbekannte Fallenvorlage.');
  return {elementType:'danger',title:t.title,publicDescription:t.description,completionMode:'any',
    activation:{enabled:true,mode:'any',field:{mode:'enter',x:pos.x,y:pos.y,...(t.visible?{visible:true}:{})},
      conditions:[{type:'interaction',sourceId:''}],target:{mode:'random'},
      detection:{enabled:true,skillId:'perception',difficulty:13,requiredSense:'vision',
        detectedText:t.detected,missedText:t.missed}},
    approaches:[{approachId:'avoid',label:t.label,preferredSkills:['save:dexterity'],difficulty:12,attemptLimit:1,
      insight:t.success,failureConsequence:t.failure,
      failureEffects:{combatEffects:[{type:'damage',effectId:'trap-impact',amount:t.amount,damageType:t.damage}]}}]};
}
