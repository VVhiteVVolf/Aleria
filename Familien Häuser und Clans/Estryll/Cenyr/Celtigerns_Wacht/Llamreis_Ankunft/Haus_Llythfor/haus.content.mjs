// Current curated house source. Genealogy remains in its existing family record.
import { HOUSE_LLYTHFOR_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-llythfor-family.js';
import { buildFamilyPersonDisplayName } from '../../../../../../js/world-identity/family-person-names.js';

const family = HOUSE_LLYTHFOR_FAMILY;
const figures = family.persons.filter(person => person.portrait).map(person => ({
  id: person.id, familyId: family.document.id,
  name: buildFamilyPersonDisplayName(family, person), role: person.title,
  image: `../Stammbäume/${person.portrait}`,
  description: [person.birth && `Geboren ${person.birth}`, person.death && `Gestorben ${person.death}`].filter(Boolean).join(' · ')
}));

export const HOUSE_CONTENT = {
  "id": "haus-llythfor",
  "name": "Haus Llythfor",
  "type": "Bürgerliches Haus",
  "page": "kleinehaeuser.html",
  "county": "Celtigerns Wacht",
  "liege": "",
  "territoryId": "grafschaft-celtigerns-wacht",
  "territoryName": "Celtigerns Wacht",
  "territoryHref": "../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html",
  "parentHouseId": "",
  "extinct": false,
  "showMotto": false,
  "registerPage": true,
  "prepared": false,
  "contentVersion": "20261202-llythfor-portraets-v1",
  "biographyManagedExternally": false,
  "biographySourceRevision": 8,
  "biographyPreviousDefaultFingerprints": [
    "2483:3012c5dc:4215020a"
  ],
  "biographyIntroTitle": "Über das Haus",
  "biographyHistoryTitle": "Bisherige Überlieferung",
  "biographySummary": {
    "overview": "Haus Llythfor ist eine bürgerliche Familie mit Sitz in Gwynthor in der Grafschaft Celtigerns Wacht. Gwynthor liegt in Llamreis Ankunft.",
    "history": "Die Llythfor sind eine bescheidene Gwynthorer Familie. Schuhflicken, Wasch- und Näharbeiten sowie Cynddelws Berichte bei Celtigerns Echo tragen die Haushalte. Gwyddno und Gwenddydd, ihre Kinder und die jüngere Generation verbinden diese unterschiedlichen Aufgaben.",
    "character": "Besondere Hausbräuche und Wertvorstellungen sind bislang nicht näher überliefert.",
    "relations": "Einzelne Bündnisse und Fehden sind bislang nicht näher überliefert.",
    "holdings": "Eine kleine Schuhflickerwerkstatt und die Arbeit der einzelnen Haushalte bilden die Lebensgrundlage."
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
      "name": "Haus Llythfor",
      "slug": "haus-llythfor"
    }
  ],
  "profile": {
    "highestTitle": "Bürgerlich",
    "rank": "Bürgerlich",
    "houseType": "Bürgerliches Haus",
    "motto": "",
    "quoteAuthor": "",
    "seat": "Gwynthor",
    "affiliation": "Celtigerns Wacht",
    "liege": "",
    "troopStrength": "",
    "tiarna": "",
    "kerns": "",
    "fleet": "",
    "founding": "",
    "milestoneOne": "",
    "milestoneTwo": "",
    "patron": "",
    "knightingPatron": "",
    "people": "",
    "wealth": "",
    "religion": "",
    "patronDeities": "",
    "origin": "",
    "cadetBranches": "",
    "allies": "",
    "enemies": ""
  },
  "omitMilitaryProfile": true,
  "sections": {
    "overview": "Haus Llythfor ist eine bürgerliche Familie mit Sitz in Gwynthor in der Grafschaft Celtigerns Wacht. Gwynthor liegt in Llamreis Ankunft.",
    "history": "Die Llythfor sind eine bescheidene Gwynthorer Familie. Schuhflicken, Wasch- und Näharbeiten sowie Cynddelws Berichte bei Celtigerns Echo tragen die Haushalte. Gwyddno und Gwenddydd, ihre Kinder und die jüngere Generation verbinden diese unterschiedlichen Aufgaben.",
    "traditions": "Besondere Hausbräuche sind bisher nicht überliefert.",
    "knighthood": "Schuhflicken, Nähen, Wascharbeit und das Berichten für Celtigerns Echo gehören zu den belegten Tätigkeiten der Angehörigen.",
    "holdings": "Eine kleine Schuhflickerwerkstatt und die Arbeit der einzelnen Haushalte bilden die Lebensgrundlage.",
    "cultureReligion": "Eine besondere religiöse Überlieferung ist bislang nicht näher bekannt.",
    "conflictsAlliances": "Einzelne Bündnisse und Fehden sind bislang nicht näher überliefert.",
    "values": "Besondere Hausbräuche und Wertvorstellungen sind bislang nicht näher überliefert.",
    "succession": "Eine namentlich gesicherte Erbfolge ist bislang nicht überliefert.",
    "court": "Die Angehörigen leben in mehreren Haushalten. Ein gemeinsames Familienoberhaupt ist nicht überliefert.",
    "familyTree": "Der Stammbaum zeigt die überlieferten Angehörigen und Verbindungen der Familie.",
    "historicalFigures": "Einzelne historische Persönlichkeiten sind bislang nicht näher überliefert."
  },
  "images": {
    "crest": "../Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Llythfor.png",
    "scene": "Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Llythfor/assets/hausdarstellung-2026-11-03.png",
    "sceneAlt": "Bürgerliche Hausdarstellung · Haus Llythfor",
    "banner": ""
  },
  "illustrationCategory": "Bürgerliche Hausdarstellung",
  "cadets": [],
  "founder": null,
  "heads": [
    {
      "id": "cynddelw-llythfor",
      "familyId": "haus-llythfor",
      "name": "Cynddelw Llythfor",
      "role": "Berichterstatter",
      "detail": "Berichterstatter bei Celtigerns Echo",
      "image": "../Stammbäume/../AleriaAlmanach/assets/gwynthor-troetzli/portraits/cynddelw-llythfor.png",
      "silhouette": "male"
    }
  ],
  "heirs": [],
  "offices": [],
  "figuresTitle": "Historische Persönlichkeiten",
  "figuresMobileLayout": "stacked",
  "figures": figures,
  "trivia": [],
  "currentHead": "",
  "firstHeir": "",
  "headsTitle": "Bekannte Angehörige",
  "officesTitle": "Angehörige und Aufgaben"
};
