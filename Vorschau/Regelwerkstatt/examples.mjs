import { newEntry } from './entries.mjs';
import { normalizeEffect } from './effects.mjs';

export const examples = {
  spell: {
    name:'Die neunte Welle', group:'elemente', section:'W', level:'2', role:'Kontrolle',
    description:'Eine Woge schlägt über den Kai. Wer der Strömung nicht standhält, erleidet Wuchtschaden und wird für eine Minute nass.',
    requirements:'Offenes Wasser in Reichweite.',limits:'Die Woge bleibt am Boden. Sie erreicht kein erhöhtes Deck.',
    example:'Am Fährhaus bringt die Welle den Verfolger aus dem Tritt. Nun kann die Fähre ablegen.',
    rules:{ resolutionType:'saving-throw',saveAttribute:'strength',range:'12 m',target:'Ein Wesen am Wasser' },
    effects:[
      {type:'damage',on:'save-failure',formula:'2W6',damageType:'Wucht',magical:true},
      {type:'apply-condition',on:'save-failure',conditionId:'wet',durationKind:'scene-time',durationAmount:'1',timeUnit:'minutes'}
    ]
  },
  attack: {
    name:'Kreis des Jungdrachen', group:'drachentanz', section:'drachentanz-form-i-jungdrache',
    classId:'cenyr-milwr',level:'3',role:'Nahkampf',
    description:'Nach einem Treffer kann sich die Figur zwei Meter aus dem Gedränge lösen.',
    limits:'Der Zielort muss frei und erreichbar sein.',
    rules:{range:'Nahkampf',target:'Ein Gegner',attackAttribute:'strength'},
    effects:[
      {type:'damage',on:'hit',formula:'1W6',bonusAttribute:'strength',damageType:'Wucht'},
      {type:'move',on:'hit',target:'self',movementMeters:'2'}
    ]
  },
  ability: {
    name:'Ruf des Ausgucks', group:'active', role:'Erkundung',
    description:'Du unterscheidest selbst im Hafentreiben einen verabredeten Pfiff. Für die nächste Minute bist du besonders aufmerksam.',
    rules:{activationType:'bonus-action',usesMaximum:'1',recovery:'short-rest',duration:'Eine Minute',target:'Selbst'},
    effects:[{type:'modifier',stat:'skill',skillId:'perception',amount:'2',target:'self'}]
  },
  trait: {
    name:'Kind der Gezeiten', group:'aptitude', points:'2', role:'Herkunft',
    description:'Du bist zwischen den Pfählen des alten Hafens aufgewachsen. Die Strömung verrät dir, wo du Halt findest.',
    limits:'Nur auf Proben zum Schwimmen in fließendem Wasser.',
    rules:{},effects:[{type:'modifier',stat:'skill',skillId:'athletics',amount:'2',target:'self'}]
  }
};

export function fromExample(kind) {
  const draft=newEntry(kind);
  const {rules,effects,...fields}=examples[kind];
  return {...draft,...fields,rules:{...draft.rules,...rules},effects:effects.map(normalizeEffect)};
}
