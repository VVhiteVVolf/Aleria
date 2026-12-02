// Redaktionelle Quelle für Hausseite und Stammbaum-Bio.
// Quellenabgleich: diagnostics/celtigerns-house-refresh-2026-10-24/README.md.
import { HOUSE_FALCHDYN_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-falchdyn-family.js';
import { buildFamilyPersonDisplayName } from '../../../../../../js/world-identity/family-person-names.js';

const family = HOUSE_FALCHDYN_FAMILY;
const figures = family.persons.filter(person => person.portrait).map(person => ({
  id: person.id, familyId: family.document.id,
  name: buildFamilyPersonDisplayName(family, person), role: person.title,
  description: [
    /^\d{4}$/.test(person.birth) && `Geboren ${person.birth}`,
    /^\d{4}$/.test(person.death) && `Gestorben ${person.death}`
  ].filter(Boolean).join(' · '),
  image: `../Stammbäume/${person.portrait}`
}));

export const HOUSE_CONTENT = {
  "id": "haus-falchdyn",
  "name": "Haus Falchdyn",
  "type": "Bürgerliches Haus",
  "page": "kleinehaeuser.html",
  "county": "Celtigerns Wacht",
  "liege": "Haus Draig",
  "territoryId": "celtigerns-wacht",
  "territoryName": "Celtigerns Wacht",
  "territoryHref": "../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html",
  "parentHouseId": "",
  "extinct": false,
  "showMotto": true,
  "prepared": true,
  "registerPage": true,
  "biographyIntroTitle": "Über das Haus",
  "biographyHistoryTitle": "Geschichte",
  "biographySummary": {
    "overview": "Volksnahe Schreiber- und Journalistenfamilie aus Gwynthor, die Celtigerns Echo herausgibt, Schreibende ausbildet und mit kleinen Redaktionsstuben in den größeren Orten Celtigerns Wacht vertreten ist.",
    "history": "Folgt …",
    "character": "Folgt …"
  },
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
      "name": "Haus Falchdyn",
      "slug": "haus-falchdyn"
    }
  ],
  "profile": {
    "highestTitle": "Bürgerlich",
    "rank": "Bürgerlich",
    "houseType": "Bürgerliches Haus",
    "motto": "Was gehört wird, geht nicht verloren.",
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
    "origin": "",
    "cadetBranches": "",
    "allies": "",
    "enemies": ""
  },
  "sections": {
    "overview": "Volksnahe Schreiber- und Journalistenfamilie aus Gwynthor, die Celtigerns Echo herausgibt, Schreibende ausbildet und mit kleinen Redaktionsstuben in den größeren Orten Celtigerns Wacht vertreten ist. Weitere Inhalte folgen.",
    "history": "Folgt …",
    "traditions": "Folgt …",
    "knighthood": "Folgt …",
    "succession": "Folgt …",
    "holdings": "Folgt …",
    "cultureReligion": "Folgt …",
    "conflictsAlliances": "Folgt …",
    "values": "Folgt …",
    "court": "Folgt …",
    "familyTree": "Die Hausbio öffnet sich über das Wappen im Stammbaum. Personen und Verbindungen sind in der Familienakte verzeichnet.",
    "historicalFigures": "Folgt …"
  },
  "images": {
    "crest": "../Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Falchdyn.png",
    "scene": "../Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Falchdyn-Hausbild.png",
    "banner": "Estryll/Cenyr/Celtigerns_Wacht/Haus_Draig/assets/gwynthor.png",
    "sceneAlt": "Hausbild der Falchdyn"
  },
  "cadets": [],
  "founder": null,
  "heads": [],
  "heirs": [],
  "offices": [],
  "figuresTitle": "Persönlichkeiten des Hauses",
  "figuresMobileLayout": "stacked",
  "figures": figures,
  "trivia": [
    "Folgt …"
  ],
  "currentHead": "",
  "firstHeir": "",
  "headsNote": "Überlieferte Oberhäupter. Zeitangaben werden nur übernommen, soweit sie belegt sind.",
  "biographyManagedExternally": true,
  "contentVersion": "20261202-falchdyn-portraets-v1",
  "omitMilitaryProfile": true,
  "illustrationCategory": "Bürgerliche Hausdarstellung"
};
