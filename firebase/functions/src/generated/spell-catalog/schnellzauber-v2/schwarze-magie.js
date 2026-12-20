export const spells = [
  {
    slug: "grabeskaelte",
    sourceId: "ZT08-1",
    name: "Grabeskälte",
    section: "entzug",
    art: "schwarze-magie/sm19",
    actions: "A+B",
    role: "Schaden",
    summary: "1W10 nekrotischer Schaden und Heilsperre",
    range: "Berührung · ein Wesen",
    duration: "Bis zum Ende deines nächsten Zuges",
    requirements: "Sprich die Formel und führe einen Nahkampfzauberangriff aus.",
    effect: "Bei einem Treffer verursacht deine Berührung 1W10 nekrotischen Schaden. Das getroffene Wesen kann bis zum Ende deines nächsten Zuges keine TP zurückgewinnen.",
    limits: "Ein Fehlschlag verursacht weder Schaden noch eine Heilsperre.",
    manualResolution: "Der Kampf würfelt Angriff und Schaden. Halte die Heilsperre beim getroffenen Wesen fest und prüfe sie auch bei Regeneration.",
    resolutionType: "spell-attack",
    damage: [
      {
        formula: "1d10",
        damageType: "Nekrotisch"
      }
    ]
  },
  {
    slug: "lebensentzug",
    sourceId: "ZT08-2",
    name: "Lebensentzug",
    section: "entzug",
    art: "schnellzauber/lebensentzug",
    actions: "A+B",
    role: "Entzug",
    summary: "5 nekrotischer Schaden und bis zu 5 TP Heilung",
    range: "Berührung · ein lebendes Wesen",
    duration: "Sofort",
    requirements: "Berühre ein anderes lebendes Wesen mit freier Hand.",
    effect: "Du entziehst dem Ziel bei einem gelungenen Nahkampfzauberangriff 5 TP. Die entzogene Lebenskraft heilt deine Wunden.",
    limits: "Du erhältst höchstens 5 TP zurück, begrenzt durch die tatsächlich verlorenen regulären TP des Ziels und dein eigenes TP-Maximum.",
    manualResolution: "Der Kampf überträgt nur tatsächlich verlorene reguläre TP. Ein Fehlschlag, Immunität oder ein vollständig durch temporäre TP abgefangener Treffer bringt keine Heilung.",
    resolutionType: "spell-attack",
    targetPolicy: "living",
    damage: [
      {
        amount: 5,
        damageType: "Nekrotisch"
      }
    ],
    effects: [
      {
        type: "healing",
        amount: 5,
        scaling: "target-hit-points-lost",
        magical: true,
        target: "self",
        on: "hit"
      }
    ],
    otherOnly: true
  },
  {
    slug: "erschoepfende-beruehrung",
    sourceId: "ZT08-3",
    name: "Erschöpfende Berührung",
    section: "entzug",
    art: "schnellzauber/erschoepfende-beruehrung",
    actions: "B",
    role: "Schwächung",
    summary: "Erschöpft bei misslungener Rettung",
    range: "Berührung · ein Wesen",
    duration: "1 Runde",
    requirements: "Eine Berührung, Worte, eine Geste und ein Tropfen Schweiß.",
    effect: "Misslingt die Konstitutionsrettung, ermüdet das Ziel. Seine Stärke und sein Geschick sinken um jeweils 2. Es kann weder rennen noch einen Sturmangriff ausführen.",
    limits: "Ein bereits ermüdetes Wesen wird durch den Spruch nicht weiter geschwächt.",
    manualResolution: "Prüfe zuerst den Kontakt. Bei misslungener Rettung gelten die Abzüge für eine Runde. Danach endet diese Erschöpfung ohne Rast.",
    resolutionType: "saving-throw",
    saveAttribute: "constitution"
  },
  {
    slug: "uebergangen",
    sourceId: "ZT08-4",
    name: "Übergangen",
    section: "flueche",
    art: "schwarze-magie/sm35",
    actions: "B",
    role: "Fluch",
    summary: "Andere übergehen die Person",
    range: "Berührung · eine Person",
    duration: "5 Minuten",
    requirements: "Berühre die Person, die du verfluchen willst.",
    effect: "Andere Menschen übergehen die verfluchte Person im alltäglichen Umgang. Sie nehmen etwa eine Bestellung nach der anderen auf und lassen ihre Bitte unbeachtet.",
    limits: "Die Person bleibt sichtbar. Der Fluch schützt sie weder vor Angriffen noch vor sonstigen Nachteilen.",
    manualResolution: "Wer die Person sucht oder festnehmen will, verliert sie durch den Fluch nicht aus den Augen. Spiele den Effekt bei normalen sozialen Begegnungen aus."
  },
  {
    slug: "seelenfalle",
    sourceId: "ZT08-5",
    name: "Seelenfalle",
    section: "grab",
    art: "schnellzauber/seelenfalle",
    actions: "A+B",
    role: "Seelenbindung",
    summary: "Fängt die Seele eines sterbenden Wesens",
    range: "Berührung · eine Kreatur",
    duration: "1 Minute",
    requirements: "Berühre die Kreatur und trage einen passenden leeren Seelenstein bei dir.",
    effect: "Stirbt die Kreatur während der Wirkungsdauer, fährt ihre Seele in den kleinsten deiner leeren Seelensteine, der sie fassen kann.",
    limits: "Der Zauber verletzt die Kreatur nicht. Überlebt sie die Minute oder fehlt beim Tod ein geeigneter Stein, bleibt die Falle leer.",
    manualResolution: "Prüfe, ob die Kreatur eine bindbare Seele hat. Markiere beim Tod den passenden Stein als gefüllt. Ein bewusstloses Wesen lebt noch."
  },
  {
    slug: "totenglocke",
    sourceId: "ZT08-6",
    name: "Totenglocke",
    section: "grab",
    art: "schnellzauber/totenglocke",
    actions: "A+B",
    role: "Verfall",
    summary: "1W8 nekrotisch, gegen Verletzte 1W12",
    range: "18 m · ein sichtbares Wesen",
    duration: "Sofort",
    requirements: "Zeige auf das Wesen und sprich die Formel.",
    effect: "Ein dumpfer Glockenschlag ertönt beim Ziel. Misslingt ihm die Weisheitsrettung, erleidet es 1W8 nekrotischen Schaden. Fehlen ihm bereits TP, erleidet es stattdessen 1W12.",
    limits: "Bei erfolgreicher Rettung bleibt das Ziel unverletzt. Fehlende temporäre TP zählen nicht als Wunde.",
    manualResolution: "Der Kampf wählt den Würfel anhand der regulären TP unmittelbar vor dem Treffer.",
    resolutionType: "saving-throw",
    saveAttribute: "wisdom",
    halfDamageOnSave: false,
    damage: [
      {
        formula: "1d8",
        woundedFormula: "1d12",
        damageType: "Nekrotisch"
      }
    ]
  },
  {
    slug: "gedankensplitter",
    sourceId: "ZT08-7",
    name: "Gedankensplitter",
    section: "flueche",
    art: "schnellzauber/gedankensplitter",
    actions: "A+B",
    role: "Geistesangriff",
    summary: "1W6 psychisch und −1W4 auf die nächste Rettung",
    range: "18 m · ein sichtbares Wesen",
    duration: "Bis zum Ende deines nächsten Zuges",
    requirements: "Sprich die Formel, während du das Ziel siehst.",
    effect: "Misslingt dem Ziel die Intelligenzrettung, erleidet es 1W6 psychischen Schaden. Es zieht außerdem 1W4 vom nächsten Rettungswurf innerhalb der Wirkungsdauer ab.",
    limits: "Gelingt die erste Rettung, bleiben beide Wirkungen aus. Der Abzug gilt nur für einen späteren Rettungswurf.",
    manualResolution: "Der Schaden wird verbucht. Vermerke bei misslungener Rettung den Abzug und würfle ihn erst bei der nächsten Rettung aus. Danach entfällt er.",
    resolutionType: "saving-throw",
    saveAttribute: "intelligence",
    halfDamageOnSave: false,
    damage: [
      {
        formula: "1d6",
        damageType: "Psychisch"
      }
    ]
  }
];
