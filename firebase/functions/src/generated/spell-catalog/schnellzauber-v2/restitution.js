export const spells = [
  {
    slug: "heilsame-beruehrung",
    sourceId: "ZT02-1",
    name: "Heilsame Berührung",
    section: "versorgung",
    art: "restitution/r04",
    actions: "B",
    role: "Heilung",
    summary: "1 TP",
    range: "Berührung · eine Person",
    duration: "Sofort",
    requirements: "Berühre eine lebende Person.",
    effect: "Die berührte Person erhält 1 TP zurück, höchstens bis zu ihrem TP-Maximum.",
    limits: "Dieselbe Person kann innerhalb von 24 Stunden nur einmal von diesem Zauber profitieren, auch wenn mehrere Heiler ihn beherrschen.",
    manualResolution: "Prüfe vor der Anwendung, ob die Person in den letzten 24 Stunden bereits so geheilt wurde. Halte den Zeitpunkt fest. Bei 0 TP kann diese Bonusaktion einen noch lebenden Gefährten auf 1 TP bringen.",
    targetPolicy: "living",
    outcomeKind: "healing",
    effects: [
      {
        type: "healing",
        amount: 1,
        target: "target",
        magical: true,
        on: "always"
      }
    ]
  },
  {
    slug: "sterbende-stabilisieren",
    sourceId: "ZT02-2",
    name: "Sterbende stabilisieren",
    section: "versorgung",
    art: "restitution/r01",
    actions: "B",
    role: "Stabilisierung",
    summary: "Stabilisiert bei 0 TP",
    range: "4,5 m · ein lebendes Wesen mit 0 TP",
    duration: "Sofort",
    requirements: "Sprich die Formel und zeige auf das sterbende Wesen.",
    effect: "Du stabilisierst ein sterbendes Wesen. Es bleibt bei 0 TP und muss keine weiteren Rettungen gegen den Tod ablegen, solange es stabil bleibt.",
    limits: "Der Zauber gibt keine TP zurück. Neue Verletzungen können das Wesen erneut in Lebensgefahr bringen. Tote lassen sich so nicht zurückholen.",
    manualResolution: "Markiere das Ziel als stabil. Es bleibt bewusstlos. Laufende Schadensquellen wie Gift oder Feuer wirken weiter.",
    targetPolicy: "living",
    requiresZeroHp: true
  },
  {
    slug: "heilender-balsam",
    sourceId: "ZT02-3",
    name: "Heilender Balsam",
    section: "koerper",
    art: "restitution/r17",
    actions: "A+B",
    role: "Selbstheilung",
    summary: "3W4 TP",
    range: "Selbst",
    duration: "Sofort",
    requirements: "Du musst leben und die Formel selbst wirken können.",
    effect: "Du heilst deine eigenen Verletzungen und erhältst 3W4 TP zurück.",
    limits: "Überschüssige Heilung verfällt. Der Balsam wirkt ausschließlich auf dich.",
    manualResolution: "Die Heilung wird auf deine fehlenden TP begrenzt. Gift und Krankheiten bleiben bestehen.",
    selfOnly: true,
    targetPolicy: "living",
    outcomeKind: "healing",
    previewFormula: "3d4",
    effects: [
      {
        type: "healing",
        formula: "3d4",
        target: "self",
        magical: true,
        on: "always"
      }
    ]
  },
  {
    slug: "gegengift",
    sourceId: "ZT02-4",
    name: "Gegengift",
    section: "reinigung",
    art: "restitution/r18",
    actions: "A+B",
    role: "Entgiftung",
    summary: "Neutralisiert Gift",
    range: "Berührung · ein lebendes Wesen",
    duration: "Sofort",
    requirements: "Berühre das vergiftete Wesen.",
    effect: "Du neutralisierst das Gift im Körper. Die Vergiftung endet und richtet keinen weiteren Giftschaden an.",
    limits: "Verlorene TP bleiben verloren. Der Zauber schützt weder vor einer neuen Dosis noch vor Krankheiten oder Flüchen.",
    manualResolution: "Der Kampf entfernt „Vergiftet“ und als Gift gekennzeichnete Zustände. Prüfe bei einer ausgespielten Vergiftung auch die noch ausstehenden Folgen.",
    targetPolicy: "living",
    effects: [
      {
        type: "remove-condition",
        conditionId: "poisoned",
        conditionTags: "gift,poison",
        target: "target",
        magical: true,
        on: "always"
      }
    ]
  },
  {
    slug: "heilender-gefaehrte",
    sourceId: "ZT02-5",
    name: "Heilender Gefährte",
    section: "versorgung",
    art: "restitution/r45",
    actions: "A+B",
    role: "Heilung",
    summary: "1W10 + 5 TP",
    range: "Berührung · ein anderes lebendes Wesen",
    duration: "Sofort",
    requirements: "Lege deine Hand auf den Verletzten.",
    effect: "Du heilst die Wunden eines anderen Wesens. Es erhält 1W10 + 5 TP zurück, höchstens bis zu seinem TP-Maximum.",
    limits: "Du kannst dich damit nicht selbst heilen. Gift, Krankheiten und Flüche wirken weiter.",
    manualResolution: "Die Heilung wird direkt verbucht. Du kannst einen lebenden Gefährten auch bei 0 TP versorgen.",
    targetPolicy: "living",
    otherOnly: true,
    outcomeKind: "healing",
    previewFormula: "1d10+5",
    effects: [
      {
        type: "healing",
        formula: "1d10+5",
        target: "target",
        magical: true,
        on: "always"
      }
    ]
  },
  {
    slug: "giftresistenz",
    sourceId: "ZT02-6",
    name: "Giftresistenz",
    section: "koerper",
    art: "schnellzauber/giftresistenz",
    actions: "B",
    role: "Schutz",
    summary: "20 % weniger Giftschaden",
    range: "Selbst",
    duration: "1 Runde",
    requirements: "Wirke den Schutz, bevor das Gift Schaden anrichtet.",
    effect: "Bis zum Beginn deines nächsten Zuges erleidest du ein Fünftel weniger Giftschaden.",
    limits: "Die Vergiftung selbst bleibt bestehen. Bereits erlittene Schäden und andere Schadensarten bleiben unverändert.",
    manualResolution: "Ziehe bei jedem Treffer ein Fünftel des Giftschadens ab. Runde den verbleibenden Schaden auf ganze TP. Bei 10 Giftschaden bleiben 8 TP Schaden.",
    selfOnly: true
  },
  {
    slug: "speisen-und-getraenke-reinigen",
    sourceId: "ZT02-7",
    name: "Speisen und Getränke reinigen",
    section: "reinigung",
    art: "schnellzauber/speisen-und-getraenke-reinigen",
    actions: "A+B",
    role: "Reinigung",
    summary: "Reinigt bis zu 28 Liter je Stufe",
    range: "3 m · Nahrung und Trinkwasser",
    duration: "Sofort",
    requirements: "Zeige auf die betroffenen Vorräte und sprich die Formel.",
    effect: "Du machst verdorbene, verschmutzte oder vergiftete Nahrung und Getränke wieder genießbar. Pro Stufe kannst du etwa 28 Liter reinigen.",
    limits: "Die Vorräte können erneut verderben. Der Zauber wirkt weder auf Lebewesen noch auf magische Tränke.",
    manualResolution: "Ein versiegeltes Wasserfass lässt sich vor dem Aufbruch reinigen. Wer vorher davon getrunken hat, braucht bei einer Vergiftung ein Gegengift."
  }
];
