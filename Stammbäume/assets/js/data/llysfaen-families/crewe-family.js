import { BROGAR_DRAFT } from './brogar-family.js';

const brogarPartnerIds = ['marve-brogar', 'malwyn-brogar'];
const brogarHousehold = BROGAR_DRAFT.people.filter(person => brogarPartnerIds.includes(person.id)).map(person => ({
  ...person, worldFamilyId: 'haus-brogar', lineageRole: 'branch',
  familyRole: person.id === 'marve-brogar' ? 'core' : 'married'
}));

export const CREWE_DRAFT = Object.freeze({
  description: 'Die Crewe bewirtschaften den kleinsten Hof Llysfaens. Nach Uriens Tod führt Anwen den Hof allein weiter. Mehrere Angehörige fielen im Großen Krieg, und die wegverheirateten Frauen leben bei anderen Familien.',
  head: 'anwen-crewe',
  roots: ['arfel-crewe', 'elenydd-crewe'],
  people: [
    ...brogarHousehold,
    {
      id: 'arfel-crewe', name: 'Arfel Crewe', sex: 'male', birth: 1645, death: 1713, lineageRole: 'mainline',
      notes: 'Arfel hielt den Ackerbau und einen kleinen Viehbestand zusammen. Im Saatkorb bewahrte er eine Holzmarke für jedes Feld auf.',
      appearance: { hairColor: 'eisengrau', eyeColor: 'grün', clothing: 'dunkle Wollweste und schlichtes Leinenhemd', look: 'wettergegerbtes kantiges Gesicht, dichtes graues Haar, ausgeglichener prüfender Blick', setting: 'Mauer des Crewe-Hofs im Herbst' }
    },
    {
      id: 'elenydd-crewe', name: 'Elenydd Crewe', sex: 'female', birth: 1648, death: 1716,
      notes: 'Arfels Schwester heiratete in einen anderen Haushalt. Bei ihren Besuchen brachte sie kleine Rollen selbst gesponnenen Fadens mit.',
      appearance: { hairColor: 'grau', eyeColor: 'bernstein', clothing: 'schlichter taubengrauer Wollmantel mit grobem Leinenkragen', look: 'längliches rundkantiges Gesicht, dünner zurückgesteckter Zopf, nachdenklicher freundlicher Blick', setting: 'Veranda eines ländlichen Hauses' }
    },
    {
      id: 'urien-crewe', name: 'Urien Crewe', sex: 'male', birth: 1673, status: 'dead', title: 'Ehemaliger Hofleiter', lineageRole: 'mainline',
      notes: 'Anwens Vater führte den Hof vor ihr. Nach seinem Tod übernahm sie die Leitung. Die Umstände seines Todes sind offen.',
      appearance: { hairColor: 'graubraun', eyeColor: 'grün', clothing: 'schlichte abgetragene Hofkleidung mit steingrauem Leinenkragen', look: 'älterer Mann um 64, kantiges wettergegerbtes Gesicht, kurze graubraune Haare, feste gelassene Haltung', setting: 'vor der alten Hofmauer in Llysfaen' }
    },
    {
      id: 'heddel-crewe', name: 'Heddel Crewe', sex: 'female', birth: 1678,
      notes: 'Uriens Schwester lebt seit ihrer Heirat in einem anderen Haushalt. Ihre Hilfe beim Ausbessern der Schafwolle wird dort geschätzt.',
      appearance: { hairColor: 'braungrau', eyeColor: 'grün', clothing: 'schlichte moosbraune Wolle und sauberes sandfarbenes Halstuch', look: '62-jährige Frau mit schmalem Gesicht, braungrauem Rundknoten und geduldiger Mimik', setting: 'ruhiger ländlicher Hausflur' }
    },
    {
      id: 'rhunor-crewe', name: 'Rhunor Crewe', sex: 'male', birth: 1680, death: 1720,
      notes: 'Uriens jüngerer Bruder versorgte die Schafe am Rand der Weiden. Er zog mit einem Aufgebot in den Großen Krieg und fiel 1720.',
      appearance: { hairColor: 'dunkelbraun', eyeColor: 'bernstein', clothing: 'schlichte gepolsterte Aufgebotskleidung über grobem Leinen', look: '40-jähriger Mann mit schmaler Nase, wettergebräunter Haut und kurzem welligem Haar', setting: 'ruhiger Lagerunterstand des Aufgebots' }
    },
    {
      id: 'rhodwy-crewe', name: 'Rhodwy Crewe', sex: 'male', birth: 1700, death: 1720,
      notes: 'Rhodwy war der ältere von Anwens Brüdern. Vor seinem Aufbruch in den Großen Krieg legte er die Lederriemen des Pflugs in die Truhe am Stalltor. Er fiel 1720.',
      appearance: { hairColor: 'kastanienbraun', eyeColor: 'grün', clothing: 'einfacher gesteppter Waffenrock und etwas abgenutztes Leinen', look: '20-jähriger Mann mit breiten Wangenknochen und unruhiger Fransenfrisur, ernst, ohne Pose', setting: 'gedeckter Ruheplatz vor dem Aufbruch' }
    },
    {
      id: 'cadwan-crewe', name: 'Cadwan Crewe', sex: 'male', birth: 1702, death: 1720,
      notes: 'Cadwan übernahm auf dem Hof früh die Sorge für die Rinder. Er zog ebenfalls in den Großen Krieg und fiel 1720.',
      appearance: { hairColor: 'rötlichbraun', eyeColor: 'bernstein', clothing: 'schlichter brauner Arbeitsrock unter einem gepolsterten Überwurf', look: 'junger 18-jähriger Mann mit rundem Gesicht, kurz gebundenem Haar und einer vorsichtigen ruhigen Miene', setting: 'offener niedriger Holzunterstand auf dem Land' }
    },
    {
      id: 'gwenrhi-crewe', name: 'Gwenrhi Crewe', sex: 'female', birth: 1704,
      notes: 'Anwens ältere Schwester heiratete in einen anderen Haushalt. Im Herbst schickt sie ihrer Schwester Saatgut aus dem eigenen Garten.',
      appearance: { hairColor: 'rötlichbraun', eyeColor: 'grün', clothing: 'gedeckt rote Wolljacke mit schlicht gebundenem Leinentuch', look: '36-jährige Frau mit breiterem Gesicht, kräftiger Flechtfrisur und merklichem Lächeln', setting: 'Vordach an einem Gemüsegarten' }
    },
    {
      id: 'eiliwen-crewe', name: 'Eiliwen Crewe', sex: 'female', birth: 1707,
      notes: 'Auch Eiliwen zog nach ihrer Heirat fort. Sie kennt die Kinderlieder vom Crewe-Hof noch auswendig.',
      appearance: { hairColor: 'braun', eyeColor: 'bernstein', clothing: 'schlichtes dunkelblaues Kleid mit hellem Wollschal', look: '33-jährige Frau mit ovalem Gesicht, kurzem ins Haar gebundenem Band und wachem freundlichem Blick', setting: 'gedeckte Fensterstube eines Bauernhauses' }
    },
    {
      id: 'anwen-crewe', name: 'Anwen Crewe', sex: 'female', birth: 1711, title: 'Hofleiterin', lineageRole: 'head',
      notes: 'Anwens Mutter starb bei ihrer Geburt. Seit dem plötzlichen Tod ihres Vaters Urien führt Anwen den Hof Crewe allein und ist die erste Frau in Llysfaen, die einen Hof eigenständig leitet. Gareth Talfryn hilft ihr aus alter Freundschaft zu Urien. Eilian Talfryn und Cadoc Glyn kennt sie seit Kindertagen. Marve ist ihre Tante und Tilly ihre Cousine und Freundin.',
      sourceCorrections: {
        notes: ['Seit Uriens Tod leitet Anwen den Hof Crewe. Gareth Talfryn hilft ihr aus alter Freundschaft zu ihrem Vater. Anwen ist die letzte lebende Angehörige im eigenen Haushalt.']
      },
      appearance: { hairColor: 'kupferrot', eyeColor: 'bernstein', clothing: 'braunes Arbeitskleid über naturfarbener Leinenbluse mit gekrempelten Ärmeln und heller Schärpe', look: 'voller kupferroter Seitenzopf, entschlossener Blick, natürliche Haltung mit verschränkten Armen', setting: 'Fachwerkhof in Llysfaen' }
    }
  ],
  unions: [
    { person: 'arfel-crewe', partner: { birth: 1645, death: 1716 }, start: 1671, children: ['urien-crewe', 'heddel-crewe', 'rhunor-crewe', 'marve-brogar'], continuingChild: 'urien-crewe', ended: true },
    { person: 'elenydd-crewe', partner: { birth: 1647 }, start: 1674, children: [], marriedAway: true, ended: true },
    { person: 'urien-crewe', partner: { birth: 1673, status: 'dead' }, start: 1699, children: ['rhodwy-crewe', 'cadwan-crewe', 'gwenrhi-crewe', 'eiliwen-crewe', 'anwen-crewe'], continuingChild: 'anwen-crewe', ended: true },
    { person: 'heddel-crewe', partner: { birth: 1676 }, start: 1705, children: [], marriedAway: true },
    { person: 'gwenrhi-crewe', partner: { birth: 1703 }, start: 1731, children: [], marriedAway: true },
    { person: 'eiliwen-crewe', partner: { birth: 1707 }, start: 1734, children: [], marriedAway: true },
    {
      person: 'marve-brogar', partner: 'malwyn-brogar', partnershipKey: 'malwyn-brogar',
      start: BROGAR_DRAFT.unions.find(union => union.person === 'malwyn-brogar')?.start,
      children: [], marriedAway: true,
      targetHouse: {
        id: 'house-brogar', familyId: 'haus-brogar', name: 'Familie Brogar',
        emblem: 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Llysfaen/Brogar.png'
      }
    }
  ]
});
