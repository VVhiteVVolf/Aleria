// Redaktionelle Quelle für Hausseite und Stammbaum-Bio.
// Quellenabgleich: diagnostics/celtigerns-house-refresh-2026-10-24/README.md.
// Die Spezialisierung und die Draig-Aufträge folgen der Nutzervorgabe vom 2. Dezember 2026.
const familyForge = 'Maelyrs Haushalt führt die Waffenschmiede der Coeddu. Die Werkstatt fertigt vor allem Schwerter und Plattenrüstungen. Zu ihren wiederkehrenden Aufträgen gehören die regulären Draig-Rüstungen und die Rüstungen der Draig-Leibgarde.';

export const HOUSE_CONTENT = {
  "id": "haus-coeddu",
  "name": "Haus Coeddu",
  "type": "Bürgerliches Haus",
  "page": "kleinehaeuser.html",
  "county": "Celtigerns Wacht",
  "liege": "Haus Draig",
  "territoryId": "celtigerns-wacht",
  "territoryName": "Celtigerns Wacht",
  "territoryHref": "../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html",
  "parentHouseId": "",
  "extinct": false,
  "showMotto": false,
  "prepared": false,
  "registerPage": true,
  "biographySourceRevision": 11,
  "biographyPreviousDefaultFingerprints": [
    "3003:a901ad8d:a5e6fdbb",
    "2223:5a8fd8ce:2d6090ec",
    "2237:9f388769:e74117ff",
    "3425:4b60914f:81ca0081",
    "3270:90b2e9e6:5dc9af94",
    "3349:64b02109:c18a5837",
    "3528:fcb56d3b:e0660579"
  ],
  "biographyIntroTitle": "Über das Haus",
  "biographyHistoryTitle": "Geschichte",
  "biographySummary": {
    "overview": "Kriegerisches Bürgerhaus aus Gwynthor im Dienst der Draig. Brenrics Linie stellt Waffenknechte und Ritter. Der Zweig seines Vetters Dyrban führt die Waffenschmiede und versieht ebenfalls Wachdienst.",
    "history": "Brenric Coeddu diente im Großen Krieg unter Sir Maredudd. Gelenk- und Fußbeschwerden führten zunächst zum Rückzug aus dem Felddienst. Heute dient er den Draigs als persönlicher Ritter und Kriegswart der Aufklärung: Unter Sir Maredudd wertet er Meldungen aus, führt Lagekarten und ordnet Boten- sowie Signalberichte in Abstimmung mit Efael. Mit Gweneth hat er die Kinder Rhydian, Llywelyn, Maelwen und Thalor. Llywelyn ist Waffenknecht und mit Catrin Craigddu verheiratet; ihr Sohn heißt Ellian.\n\nNeben Brenric führt die Linie seines Vetters Dyrban weiter. Dyrban fiel 1720 im Großen Krieg. Maelyrs Haushalt führt die Waffenschmiede. Neddban und Firan dienen den Draig im Wachdienst beziehungsweise als Ritter.",
    "character": "Llywelyns Freundschaft mit Hywel Craigddu und die Ehe mit dessen Schwester Catrin verbinden die beiden Bürgerhäuser. Maelwens Ehe mit Tiberian Raves führt in den kaufmännischen Familienkreis. Brenrics neues Amt ist eine persönliche Aufgabe im Dienst der Draigs; Haus Coeddu bleibt bürgerlich.",
    "holdings": `${familyForge} Tätigkeiten einzelner Angehöriger in anderen Betrieben bleiben eigenständige Arbeitsverbindungen.`
  },
  "relatedRecords": [
    { title: 'Coeddu-Auftragsschmiede', text: 'Maelyrs Werkstatt für Schwerter und maßgefertigte Plattenharnische.', link: '../AleriaAlmanach/AleriaAlmanach.html?entry=coeddu-schmiede' }
  ],
  "placeholders": {
    "male": "../Stammbäume/assets/images/placeholders/male.png",
    "female": "../Stammbäume/assets/images/placeholders/female.png"
  },
  "allies": [
    {
      "name": "Haus Draig",
      "detail": "Lehnsherr",
      "image": "../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-draig.png",
      "imageFormat": "square"
    }
  ],
  "hierarchy": [
    {
      "type": "Sammlung",
      "name": "Familien Häuser und Clans",
      "slug": "familien-hauser-und-clans"
    },
    {
      "type": "Kontinent",
      "name": "Estryll",
      "slug": "estryll"
    },
    {
      "type": "Königreich",
      "name": "Cenyr",
      "slug": "cenyr"
    },
    {
      "type": "Grafschaft",
      "name": "Celtigerns Wacht",
      "slug": "celtigerns-wacht"
    },
    {
      "type": "Region",
      "name": "Llamreis Ankunft",
      "slug": "llamreis-ankunft"
    },
    {
      "type": "Sitz",
      "name": "Gwynthor",
      "slug": "gwynthor"
    },
    {
      "type": "Haus",
      "name": "Haus Coeddu",
      "slug": "haus-coeddu"
    }
  ],
  "profile": {
    "highestTitle": "Bürgerlich",
    "rank": "Bürgerlich",
    "houseType": "Waffenschmiede und Dienst für Draig",
    "motto": "",
    "quoteAuthor": "",
    "seat": "Gwynthor",
    "affiliation": "Haus Draig",
    "liege": "Haus Draig",
    "patron": "",
    "knightingPatron": "",
    "troopStrength": "",
    "tiarna": "",
    "kerns": "",
    "fleet": "",
    "founding": "",
    "milestoneOne": "",
    "milestoneTwo": "",
    "people": "",
    "wealth": "",
    "religion": "",
    "patronDeities": "",
    "origin": "Gwynthor · Waffendienst und Waffenschmiede",
    "cadetBranches": "",
    "allies": "",
    "enemies": ""
  },
  "sections": {
    "overview": "Kriegerisches Bürgerhaus aus Gwynthor im Dienst der Draig. Brenrics Linie stellt Waffenknechte und Ritter. Der Zweig seines Vetters Dyrban führt die Waffenschmiede und versieht ebenfalls Wachdienst.",
    "history": "Brenric Coeddu diente im Großen Krieg unter Sir Maredudd. Gelenk- und Fußbeschwerden führten zunächst zum Rückzug aus dem Felddienst. Heute dient er den Draigs als persönlicher Ritter und Kriegswart der Aufklärung: Unter Sir Maredudd wertet er Meldungen aus, führt Lagekarten und ordnet Boten- sowie Signalberichte in Abstimmung mit Efael. Mit Gweneth hat er die Kinder Rhydian, Llywelyn, Maelwen und Thalor. Llywelyn ist Waffenknecht und mit Catrin Craigddu verheiratet; ihr Sohn heißt Ellian.\n\nNeben Brenric führt die Linie seines Vetters Dyrban weiter. Dyrban fiel 1720 im Großen Krieg. Maelyrs Haushalt führt die Waffenschmiede. Neddban und Firan dienen den Draig im Wachdienst beziehungsweise als Ritter.",
    "traditions": "Besondere Hausbräuche sind bislang nicht überliefert.",
    "knighthood": "Die Familie gehört dem bürgerlichen Stand an. Persönliche Dienststellungen einzelner Angehöriger sind in der Familienakte verzeichnet.",
    "succession": "Der aktuelle Familienkreis und die belegten Verbindungen stehen in der bestehenden Stammbaumakte. Eine nicht überlieferte Erb- oder Amtsfolge wird nicht ergänzt.",
    "holdings": `${familyForge} Tätigkeiten einzelner Angehöriger in anderen Betrieben bleiben eigenständige Arbeitsverbindungen.`,
    "cultureReligion": "Eine besondere religiöse Überlieferung des Hauses ist bislang nicht beschrieben.",
    "conflictsAlliances": "Weitere Hausallianzen und Fehden sind bisher nicht belegt.",
    "values": "Llywelyns Freundschaft mit Hywel Craigddu und die Ehe mit dessen Schwester Catrin verbinden die beiden Bürgerhäuser. Maelwens Ehe mit Tiberian Raves führt in den kaufmännischen Familienkreis. Brenrics neues Amt ist eine persönliche Aufgabe im Dienst der Draigs; Haus Coeddu bleibt bürgerlich.",
    "court": "Der Familienhaushalt und seine belegten Aufgaben sind unten aufgeführt. Ein adliger Hofstaat gehört nicht zur Überlieferung.",
    "familyTree": "Die bestehende Familienakte ist hier eingebettet. Personen, Beziehungen und Quellenlücken bleiben dort erhalten; das Hauswappen öffnet die Hausbiografie.",
    "historicalFigures": "Weitere historische Persönlichkeiten sind bisher nicht namentlich ausgearbeitet."
  },
  "images": {
    "crest": "../Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Coeddu.png",
    "scene": "Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Coeddu/assets/coeddu-krieger.png",
    "sceneAlt": "Krieger des Hauses Coeddu mit Speer und rot-elfenbeinfarbenem Waffenrock",
    "banner": "Estryll/Cenyr/Celtigerns_Wacht/Haus_Draig/assets/gwynthor.png"
  },
  "cadets": [],
  "founder": null,
  "heads": [],
  "heirs": [],
  "offices": [
    {
      "id": "brenric-coeddu",
      "familyId": "haus-coeddu",
      "name": "Brenric Coeddu",
      "role": "Kriegswart der Aufklärung · Ritter im Dienst von Haus Draig",
      "image": "../Stammbäume/assets/images/portraits/haus-coeddu/brenric-coeddu.png",
      "detail": "Kriegswart der Aufklärung · Ritter im Dienst von Haus Draig"
    },
    {
      "id": "llywelyn-coeddu",
      "familyId": "haus-coeddu",
      "name": "Llywelyn Coeddu",
      "role": "Waffenknecht in Gwynthor",
      "image": "../Stammbäume/assets/images/portraits/haus-coeddu/llywelyn-coeddu.png",
      "detail": "Waffenknecht in Gwynthor"
    },
    {
      "id": "maelwen-coeddu",
      "familyId": "haus-coeddu",
      "name": "Maelwen Coeddu",
      "role": "Empfangsmeisterin · Kundschaft & Termine",
      "image": "../Stammbäume/../AleriaAlmanach/assets/goettliche-eleganz/portraits/maelwen-v2.png",
      "detail": "Empfangsmeisterin · Kundschaft & Termine"
    },
    {
      "id": "tiberian-raves",
      "familyId": "haus-coeddu",
      "name": "Tiberian Raves",
      "role": "Handelsmeister · Seeroute & Fortuna",
      "image": "../Stammbäume/../AleriaAlmanach/assets/goettliche-eleganz/portraits/tiberian.png",
      "detail": "Handelsmeister · Seeroute & Fortuna"
    }
  ],
  "figuresTitle": "Prägende historische Persönlichkeiten",
  "figures": [],
  "trivia": [
    "Waffenschmiede und Dienst für Draig"
  ],
  "currentHead": "",
  "firstHeir": "",
  "headsNote": "Belegte Aufgaben im heutigen Familienkreis; keine erfundene historische Amtsfolge.",
  "contentVersion": "20261202-coeddu-auftragsschmiede-v1",
  "omitMilitaryProfile": true,
  "biographyManagedExternally": false,
  "illustrationCategory": "Bürgerliche Hausdarstellung",
  "headsTitle": "Familienführung und Haushalt",
  "officesTitle": "Angehörige und Aufgaben"
};
