// Redaktionelle Quelle für Hausseite und Stammbaum-Bio.
// Quellenabgleich: diagnostics/celtigerns-house-refresh-2026-10-24/README.md.
import { klauePerson } from '../../../../../../AleriaAlmanach/modules/rote-klaue/klaue-people.mjs';

const decianPortrait = klauePerson('decian').portrait.replace('./assets/', '../AleriaAlmanach/assets/');

export const HOUSE_CONTENT = {
  "id": "haus-valerus",
  "name": "Haus Valerus",
  "type": "Bürgerliches Haus",
  "page": "kleinehaeuser.html",
  "county": "Celtigerns Wacht",
  "liege": "",
  "territoryId": "celtigerns-wacht",
  "territoryName": "Celtigerns Wacht",
  "territoryHref": "../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html",
  "parentHouseId": "",
  "extinct": false,
  "showMotto": true,
  "registerPage": true,
  "biographyIntroTitle": "Über das Haus",
  "biographyHistoryTitle": "Geschichte des Hauses",
  "biographySummary": {
    "overview": "Haus Valerus ist eine venalysisch geprägte Bürgerfamilie in Gwynthor. Ihre geschäftliche Grundlage ist die Rote Klaue, ein Geld- und Pfandverleih im Umfeld der Klingenden Münze. Die Zwillinge Lucan und Camilla führen das Geschäft gemeinsam.",
    "history": "Decian Valerus diente lange bei der Roten Kompanie. Mit angespartem Sold und seiner Pension gründete er 1712 die Rote Klaue. Seine Gemahlin Severina starb 1729, Decian 1736 an einer Lebensmittelvergiftung. Einzelne Nachlassforderungen und die abschließende Teilung seines Vermögens bleiben ungeklärt.",
    "character": "Die Geschwister teilen Kasse und Entscheidungen. Der Betrieb ist Kooperationspartner der Klingenden Münze; Decians frühere Zugehörigkeit zur Roten Kompanie macht die heutige Familie nicht zu einem militärischen Verband.",
    "holdings": "Lucan betreut Darlehen und Kundenverträge, Camilla Bewertungen und Pfandfreigaben. Aerwen, Lucans Gemahlin aus Aberon in der Sonnenküste, empfängt ausgewählte Kundschaft. Ihre Ehe überträgt ihr keinen Anteil an Camillas Geschäftshälfte."
  },
  "placeholders": {
    "male": "../Stammbäume/assets/images/placeholders/male.png",
    "female": "../Stammbäume/assets/images/placeholders/female.png"
  },
  "allies": [],
  "hierarchy": [
    {
      "type": "Sammlung",
      "name": "Familien Häuser und Clans",
      "slug": "familien-hauser-und-clans"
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
      "name": "Bürgerliche",
      "slug": "burgerliche"
    },
    {
      "type": "Ort",
      "name": "Gwynthor",
      "slug": "gwynthor"
    },
    {
      "type": "Haus",
      "name": "Haus Valerus",
      "slug": "haus-valerus"
    }
  ],
  "profile": {
    "highestTitle": "Bürgerlich",
    "rank": "Bürgerlich",
    "houseType": "Geld- und Pfandverleih · Rote Klaue",
    "motto": "Was bleibt, hat Wert.",
    "quoteAuthor": "",
    "seat": "Gwynthor",
    "affiliation": "Celtigerns Wacht",
    "liege": "",
    "troopStrength": "",
    "tiarna": "",
    "kerns": "",
    "fleet": "",
    "founding": "",
    "people": "",
    "wealth": "",
    "religion": "",
    "patronDeities": "",
    "origin": "",
    "cadetBranches": "",
    "allies": "",
    "enemies": ""
  },
  "sections": {
    "overview": "Haus Valerus ist eine venalysisch geprägte Bürgerfamilie in Gwynthor. Ihre geschäftliche Grundlage ist die Rote Klaue, ein Geld- und Pfandverleih im Umfeld der Klingenden Münze. Die Zwillinge Lucan und Camilla führen das Geschäft gemeinsam.",
    "history": "Decian Valerus diente lange bei der Roten Kompanie. Mit angespartem Sold und seiner Pension gründete er 1712 die Rote Klaue. Seine Gemahlin Severina starb 1729, Decian 1736 an einer Lebensmittelvergiftung. Einzelne Nachlassforderungen und die abschließende Teilung seines Vermögens bleiben ungeklärt.",
    "values": "Die Geschwister teilen Kasse und Entscheidungen. Der Betrieb ist Kooperationspartner der Klingenden Münze; Decians frühere Zugehörigkeit zur Roten Kompanie macht die heutige Familie nicht zu einem militärischen Verband.",
    "holdings": "Lucan betreut Darlehen und Kundenverträge, Camilla Bewertungen und Pfandfreigaben. Aerwen, Lucans Gemahlin aus Aberon in der Sonnenküste, empfängt ausgewählte Kundschaft. Ihre Ehe überträgt ihr keinen Anteil an Camillas Geschäftshälfte.",
    "traditions": "Besondere Hausbräuche sind bislang nicht überliefert.",
    "cultureReligion": "Eine besondere religiöse Überlieferung des Hauses ist bislang nicht beschrieben.",
    "conflictsAlliances": "Weitere Hausallianzen und Fehden sind bisher nicht belegt.",
    "knighthood": "Die Familie gehört dem bürgerlichen Stand an. Persönliche Dienststellungen einzelner Angehöriger sind in der Familienakte verzeichnet.",
    "succession": "Der aktuelle Familienkreis und die belegten Verbindungen stehen in der bestehenden Stammbaumakte. Eine nicht überlieferte Erb- oder Amtsfolge wird nicht ergänzt.",
    "court": "Der Familienhaushalt und seine belegten Aufgaben sind unten aufgeführt. Ein adliger Hofstaat gehört nicht zur Überlieferung.",
    "familyTree": "Die bestehende Familienakte ist hier eingebettet. Personen, Beziehungen und Quellenlücken bleiben dort erhalten; das Hauswappen öffnet die Hausbiografie.",
    "historicalFigures": "Die folgenden Persönlichkeiten gehören zur belegten Geschichte der Familie."
  },
  "images": {
    "crest": "../Stammbäume/assets/images/houses/Venalys/haus-valerus.png",
    "scene": "Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Valerus/assets/hausfigur-2026-10-24.png",
    "banner": "../Stammbäume/assets/images/regions/celtigerns-wacht.png",
    "sceneAlt": "Bürgerliche Hausdarstellung · Haus Valerus"
  },
  "cadets": [],
  "founder": {
    "id": "klaue-decian",
    "familyId": "haus-valerus",
    "name": "Decian Valerus",
    "role": "Gründer · ehemaliger Söldner der Roten Kompanie",
    "image": decianPortrait,
    "detail": "Gründer · ehemaliger Söldner der Roten Kompanie"
  },
  "heads": [
    {
      "id": "klaue-lucan",
      "familyId": "haus-valerus",
      "name": "Lucan Valerus",
      "role": "Mitinhaber · Darlehen und Kundenverträge",
      "image": "../Stammbäume/../AleriaAlmanach/assets/rote-klaue/portraits/lucan.png",
      "detail": "Mitinhaber · Darlehen und Kundenverträge"
    },
    {
      "id": "klaue-camilla",
      "familyId": "haus-valerus",
      "name": "Camilla Valerus",
      "role": "Mitinhaberin · Bewertung und Pfandfreigaben",
      "image": "../Stammbäume/../AleriaAlmanach/assets/rote-klaue/portraits/camilla.png",
      "detail": "Mitinhaberin · Bewertung und Pfandfreigaben"
    }
  ],
  "heirs": [],
  "offices": [
    {
      "id": "klaue-aerwen",
      "familyId": "haus-valerus",
      "name": "Aerwen",
      "role": "Lucans Gemahlin · Empfang und vermögende Kundschaft",
      "image": "../Stammbäume/../AleriaAlmanach/assets/rote-klaue/portraits/aerwen.png",
      "detail": "Lucans Gemahlin · Empfang und vermögende Kundschaft"
    }
  ],
  "figuresTitle": "Prägende historische Persönlichkeiten",
  "figures": [
    {
      "id": "klaue-decian",
      "familyId": "haus-valerus",
      "name": "Decian Valerus",
      "role": "Gründer · ehemaliger Söldner der Roten Kompanie",
      "image": decianPortrait,
      "detail": "Gründer · ehemaliger Söldner der Roten Kompanie",
      "description": "1667–1736. Nach langen Dienstjahren bei der Roten Kompanie gründete Decian 1712 mit seinem angesparten Sold und seiner Pension die Rote Klaue in Gwynthor. Er starb an einer Lebensmittelvergiftung. Einzelne Nachlassforderungen und die abschließende Teilung seines Vermögens sind weiterhin ungeklärt."
    }
  ],
  "trivia": [
    "Geld- und Pfandverleih · Rote Klaue"
  ],
  "currentHead": "Lucan und Camilla Valerus",
  "firstHeir": "",
  "contentVersion": "20261202-valerus-portraet-v1",
  "omitMilitaryProfile": true,
  "prepared": false,
  "biographyManagedExternally": false,
  "illustrationCategory": "Bürgerliche Hausdarstellung",
  "biographySourceRevision": 2,
  "biographyPreviousDefaultFingerprints": [],
  "headsTitle": "Familienführung und Haushalt",
  "headsNote": "Belegte Aufgaben im heutigen Familienkreis; keine erfundene historische Amtsfolge.",
  "officesTitle": "Angehörige und Aufgaben"
};
