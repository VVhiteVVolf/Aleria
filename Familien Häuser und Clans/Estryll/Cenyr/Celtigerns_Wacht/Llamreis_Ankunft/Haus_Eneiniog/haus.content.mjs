// Redaktionelle Quelle für Hausseite und Stammbaum-Bio.
// Quellenabgleich: diagnostics/celtigerns-house-refresh-2026-10-24/README.md.
// Die Sêlfaen sind die neue Handwerkerfamilie aus der Nutzervorgabe vom 2. Dezember 2026.
const churchWorkshop = 'Die Sêlfaen sind eine bürgerliche Gwynthorer Handwerkerfamilie im Dienst der Eneiniog. Für die Kirchen fertigen und reparieren sie Reliquienfassungen, Kelche, Leuchter, Siegel und Weihezeichen. Für Kleriker im Waffendienst fertigen sie auch Waffen und Harnische. Ihre kirchlichen Arbeiten folgen dem schlichten, haltbaren Stil der Eneiniog.';

export const HOUSE_CONTENT = {
  "id": "haus-eneiniog",
  "name": "Haus Eneiniog",
  "type": "Ritterhaus",
  "page": "kleinehaeuser.html",
  "county": "Celtigerns Wacht",
  "liege": "Haus Saethwyr",
  "territoryId": "herrschaft-saethwyr",
  "territoryName": "Herrschaft der Saethwyr",
  "territoryHref": "../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Herrschaft der Saethwyr/Herrschaft der Saethwyr.html",
  "parentHouseId": "",
  "extinct": false,
  "showMotto": false,
  "prepared": false,
  "registerPage": true,
  "biographySourceRevision": 5,
  "biographyIntroTitle": "Über das Haus",
  "biographyHistoryTitle": "Geschichte",
  "biographySummary": {
    "overview": "Die Eneiniog sind ein ruhiges, pflichtbewusstes Ritterhaus, das Ordnung, Glauben und Dienst über Ruhm und Macht stellt. Als loyale Vasallen der Saethwyr handeln sie offen, meiden Intrigen und tragen Verantwortung lieber selbst, als sie weiterzugeben. Ihr Ansehen gründet nicht auf Glanz, sondern auf Verlässlichkeit, Maß und einer tief verankerten Menschlichkeit.",
    "history": "Der Kämmerer Tyrnog minderte eigenmächtig überhöhte Forderungen, damit die Schuldner zahlen und auf ihrem Land bleiben konnten. Sein Herr erkannte die Weitsicht dieser Tat und erhob ihn zum Ritterherrn.",
    "character": "Pflicht, Maß und Menschlichkeit gelten als zentrale Werte. Maredog führt das Haus; Owain ist sein erster Erbe.",
    "customs": "Die Eneiniog bauen ihr Haus nicht auf Blutlinien oder prunkvolle Titel, sondern auf drei feste Säulen: Verwaltung, Glaube und Rittertum. Diese Dreiteilung gilt nicht als Ideal, sondern als Pflicht – jedes Mitglied des Hauses muss in mindestens einem dieser Bereiche dienen, viele in mehr als einem. Talent entscheidet über den Weg, nicht Geburt oder Rang.",
    "holdings": `Der Besitz der Eneiniog ist überschaubar, zweckmäßig und bewusst unspektakulär. Ihr Sitz ist eine beschauliche Burg innerhalb Gwynthors, mehr Verwaltungs- und Wehrpunkt als repräsentatives Machtzeichen. Die Mauern sind alt, gepflegt und funktional; nichts an ihr soll beeindrucken, alles soll bestehen.\n\n${churchWorkshop}`,
    "culture": "Die Eneiniog sind fromme Mitglieder der Alerischen Kirche und fördern den geistlichen Dienst aktiv, ohne ihn zu erzwingen. In nahezu jeder Generation finden sich ein oder zwei Priester oder Paladine, ohne dass dies für alle Familienmitglieder erwartet wird."
  },
  "placeholders": {
    "male": "../Stammbäume/assets/images/placeholders/male.png",
    "female": "../Stammbäume/assets/images/placeholders/female.png"
  },
  "allies": [
    {
      "name": "Haus Saethwyr",
      "detail": "Lehnsherr",
      "image": "../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-saethwyr.png",
      "imageFormat": "square"
    }
  ],
  "relatedRecords": [
    { title: 'Familie Sêlfaen', text: 'Bürgerliche Metallhandwerkerfamilie in Gwynthor im Dienst der Eneiniog.', link: '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-selfaen' },
    { title: 'Kirchenschmiede Sêlfaen', text: 'Die beauftragte Familienwerkstatt im Almanach.', link: '../AleriaAlmanach/AleriaAlmanach.html?entry=selfaen-schmiede' }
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
      "name": "Haus Eneiniog",
      "slug": "haus-eneiniog"
    }
  ],
  "profile": {
    "highestTitle": "Ritterherr",
    "rank": "Ritterherr",
    "houseType": "Ritterhaus",
    "motto": "",
    "quoteAuthor": "",
    "seat": "Gwynthor",
    "affiliation": "Haus Saethwyr",
    "liege": "Haus Saethwyr",
    "patron": "",
    "knightingPatron": "",
    "troopStrength": "",
    "tiarna": "",
    "kerns": "",
    "fleet": "",
    "founding": "",
    "milestoneOne": "",
    "milestoneTwo": "",
    "people": "Cenyri",
    "wealth": "Beschaulich",
    "religion": "Die Alerische Kirche",
    "patronDeities": "Keine gemeinsame Vorgabe",
    "origin": "Tyrnog Eneiniog",
    "cadetBranches": "",
    "allies": "",
    "enemies": ""
  },
  "sections": {
    "overview": [
      "Die Eneiniog sind ein ruhiges, pflichtbewusstes Ritterhaus, das Ordnung, Glauben und Dienst über Ruhm und Macht stellt. Als loyale Vasallen der Saethwyr handeln sie offen, meiden Intrigen und tragen Verantwortung lieber selbst, als sie weiterzugeben. Ihr Ansehen gründet nicht auf Glanz, sondern auf Verlässlichkeit, Maß und einer tief verankerten Menschlichkeit."
    ],
    "history": [
      "Die Eneiniog führen ihren Ursprung nicht auf Schlachtenruhm oder große Eroberungen zurück, sondern auf einen einzelnen Akt kluger, bewusst grenzwertiger Barmherzigkeit. Ihr Ahnherr Tyrnog Eneiniog war kein geborener Fürst, sondern Kämmerer und Diener des Hauses Saethwyr, selbst Kadetten des Draig-Geschlechts. Er verwaltete Pacht, Abgaben und Löhne für einen Herrn, der verschwenderisch, dekadent und blind für die Folgen seines Lebenswandels war. Jahr um Jahr wuchsen die Schulden der Untertanen, nicht aus Faulheit, sondern aus Unvermögen – und Tyrnog sah, was sein Herr nicht sehen wollte: Am Ende dieser Kette stand nicht Goldverlust, sondern Elend.",
      "Als das Jahr sich neigte und klar wurde, dass viele ihre Schuld nicht würden begleichen können, handelte Tyrnog eigenmächtig. Er rief die Schuldner einzeln zu sich und fragte jeden dieselbe einfache Frage: „Wie viel schuldest du?“ Und wenn die Antwort lautete „Hundert“, dann sprach Tyrnog: „Schreib siebzig.“ So tat er es bei vielen – nicht, um Schulden zu erlassen, sondern um sie einziehbar zu machen. Der Lehnsherr erhielt seine Pacht, die Bücher wurden geschlossen, und die Menschen blieben aufrecht auf ihrem Land.",
      "Als der Herr der Saethwyr davon erfuhr, erwartete Tyrnog Strafe. Was er getan hatte, war in den Augen der Ordnung Betrug: Er hatte den Wert der Forderungen geschmälert und damit seinem Herrn theoretisch Schaden zugefügt. Doch die Reaktion war eine andere. Der Lehnsherr erkannte, dass Tyrnog nicht aus Eigennutz handelte, sondern die Konsequenz selbst trug, um größeres Unrecht zu verhindern. Er hatte nicht das Gesetz gebrochen, um sich zu bereichern, sondern um es wirksam zu machen. Dafür wurde Tyrnog nicht verstoßen, sondern erhoben – zum Ritterherren, und sein Name wurde zum Namen eines Hauses.",
      "Diese Geschichte prägt die Eneiniog bis heute. Sie gelten als treue Vasallen, aber auch als Haus, das weiß, dass Ordnung ohne Menschlichkeit zur Grausamkeit wird. Ihr Wappen erinnert nicht an Sieg oder Blut, sondern an eine ausgestreckte Hand – Sinnbild einer Überzeugung, die sie von ihrem Gründer erbten: Dass es Zeiten gibt, in denen es ehrenhafter ist, selbst schuldig zu werden, als Unschuldige zahlen zu lassen."
    ],
    "traditions": [
      "Die Eneiniog bauen ihr Haus nicht auf Blutlinien oder prunkvolle Titel, sondern auf drei feste Säulen: Verwaltung, Glaube und Rittertum. Diese Dreiteilung gilt nicht als Ideal, sondern als Pflicht – jedes Mitglied des Hauses muss in mindestens einem dieser Bereiche dienen, viele in mehr als einem. Talent entscheidet über den Weg, nicht Geburt oder Rang.",
      "Das Rittertum bildet den Kern der eneiniogschen Identität. Jeder Spross des Hauses durchläuft die klassischen Stufen: Page, Knappe, Ritter. Diese Ausbildung ist verpflichtend, unabhängig davon, welchen späteren Aufgabenbereich man anstrebt. Selbst jene, die später Verwaltung oder Glauben wählen, sollen das Gewicht von Rüstung, Eid und Verantwortung aus eigener Erfahrung kennen. Ein Eneiniog, der nie gedient hat, gilt als unvollständig.",
      "Die Verwaltung folgt dem Erbe Tyrnogs. Zahlen, Abgaben, Verträge und Verantwortung werden als Waffen betrachtet, nicht als niedere Tätigkeiten. Wer hier ausgebildet wird, lernt früh, dass Ordnung nicht Selbstzweck ist, sondern den Menschen dienen muss, die unter ihr leben. Härte ohne Maß gilt als Versagen, Nachsicht ohne Weitsicht als Schwäche.",
      "Der Glaube nimmt eine besondere Stellung ein. Mitglieder, die einen klar klerikalen Fokus zeigen, werden frühzeitig in kirchliche Obhut gegeben und beginnen eine priesterliche Ausbildung bis hin zur Weihe. Dabei folgt das Haus einer ungewöhnlich offenen Tradition: Weder einer der Neun Göttlichen noch einer der Fünf Souveräne wird vorgegeben oder bevorzugt. Die Wahl der Gottheit gilt als persönliche Sache zwischen dem Spross und dem Göttlichen – Einmischung durch das Haus ist untersagt.",
      "So entsteht ein Haus, dessen Mitglieder verschieden dienen, aber gleich geprägt sind. Ob mit Schwert, Schriftrolle oder Gebet: Ein Eneiniog soll wissen, was er tut, warum er es tut – und wer am Ende die Konsequenzen trägt."
    ],
    "knighthood": "Folgt …",
    "succession": "Folgt …",
    "holdings": [
      churchWorkshop,
      "Der Besitz der Eneiniog ist überschaubar, zweckmäßig und bewusst unspektakulär. Ihr Sitz ist eine beschauliche Burg innerhalb Gwynthors, mehr Verwaltungs- und Wehrpunkt als repräsentatives Machtzeichen. Die Mauern sind alt, gepflegt und funktional; nichts an ihr soll beeindrucken, alles soll bestehen.",
      "Zum Hausgut gehören mehrere Minen im Umland Gwynthors, deren Erträge das wirtschaftliche Rückgrat der Eneiniog bilden. Eisen, einfache Metalle und begrenzte Edelmetalladern werden nicht auf maximale Ausbeutung getrieben, sondern stetig und kontrolliert. Ergänzt wird dies durch Schmieden, Werkstätten und Handwerksbetriebe, die direkt dem Haus unterstehen und vor allem der regionalen Versorgung dienen. Besondere Bedeutung kommt den Gold- und Schmuckschmieden der Eneiniog zu. Diese existieren ausdrücklich nicht für Prunk, Reichtum oder Selbstdarstellung des Hauses. Ihr Hauptzweck liegt im Dienst am Klerus: Reliquienfassungen, liturgische Geräte, Siegel, Weihezeichen und sakrale Arbeiten. Schlicht, würdig und haltbar – Wert ohne Überfluss. Ein Eneiniog-Werkstück soll im Gottesdienst bestehen, nicht im Bankettssaal glänzen. Für das Haus Saethwyr gelten sie als erste Anlaufstelle, wenn es darum geht, kirchliche Ämter zu besetzen oder geistliche Aufgaben mit weltlicher Verantwortung zu verbinden. Ihre Nähe zur Verwaltung, ihr Ruf für Maß und ihre traditionsgeprägte Frömmigkeit machen sie zu natürlichen Mittlern zwischen Altar und Amt. So bleibt der Besitz der Eneiniog kein Zeichen von Macht, sondern von Verfügbarkeit: Land, Erz und Handwerk stehen nicht für Expansion, sondern dafür bereit, gebraucht zu werden – von Lehnsherr, Kirche und Ordnung gleichermaßen."
    ],
    "cultureReligion": [
      "Die Eneiniog sind fromme Mitglieder der Alerischen Kirche und fördern den geistlichen Dienst aktiv, ohne ihn zu erzwingen. In nahezu jeder Generation finden sich ein oder zwei Priester oder Paladine, ohne dass dies für alle Familienmitglieder erwartet wird. Eine Bevorzugung unter den Neun Göttlichen besteht offiziell nicht; die Wahl der Gottheit liegt allein beim Einzelnen. Dennoch zeigt sich eine deutliche Häufung von Dienern des Vaters (Autorität, Zeit, Drachen) und der Mutter (Barmherzigkeit, Güte, Liebe) – ein Spiegel der Werte des Hauses: Ordnung mit Maß und Gnade mit Verantwortung."
    ],
    "conflictsAlliances": [
      "Die Eneiniog gelten als pflegeleichte, verlässliche Vasallen. Ihre Loyalität gegenüber den Saethwyr ist alt, ungebrochen und frei von Hintergedanken. Sie dienen, ohne zu feilschen, und halten Zusagen ein – Eigenschaften, die sie in politischen Kreisen berechenbar, aber wenig spektakulär machen.",
      "Intrigen, Machtspiele und verdeckte Agenden interessieren das Haus kaum. Konflikte suchen sie nicht, und wenn sie hineingezogen werden, handeln sie offen und direkt. Allianzen knüpfen die Eneiniog ohne große Vorbedingungen: Wer ehrlich anklopft und klare Absichten zeigt, findet Gehör. Ihre Bündnisse beruhen weniger auf Kalkül als auf Pflichtgefühl und dem Wunsch nach stabiler Ordnung."
    ],
    "values": [
      "Die Eneiniog folgen keinem komplizierten Ehrenkodex, sondern wenigen, klaren Grundsätzen. Pflicht steht über persönlichem Vorteil; wer Verantwortung trägt, hat sie zu erfüllen, auch wenn es unbequem wird. Loyalität gilt als unverhandelbar – einmal gegeben, wird sie nicht taktisch relativiert.",
      "Maß und Menschlichkeit bestimmen ihr Handeln. Ordnung ist notwendig, aber niemals Selbstzweck; Gesetze sollen tragen, nicht erdrücken. Offenheit statt Intrige gilt als Tugend: Ein Eneiniog spricht, was er meint, und handelt danach.",
      "Schließlich glauben sie an Dienst statt Glanz. Ehre entsteht nicht durch Ruhm, sondern dadurch, die Konsequenzen des eigenen Handelns selbst zu tragen. Wer anderen Lasten abnimmt, darf dafür selbst schwerer gehen."
    ],
    "court": "Überlieferte Personen und Aufgaben. Nicht belegte Angaben bleiben offen.",
    "familyTree": "Die Hausbio öffnet sich über das Wappen im Stammbaum. Personen und Verbindungen sind in der Familienakte verzeichnet.",
    "historicalFigures": "Überlieferte Persönlichkeiten und ihre Bedeutung für das Haus."
  },
  "images": {
    "crest": "../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-eneiniog.png",
    "scene": "Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Eneiniog/assets/hausmotiv.png",
    "banner": "Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Saethwyr/assets/herrschaftsbanner.png",
    "sceneAlt": "Hausmotiv · Haus Eneiniog"
  },
  "cadets": [],
  "founder": {
    "id": "tyrnog-eneiniog",
    "familyId": "haus-eneiniog",
    "name": "Tyrnog Eneiniog",
    "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/tyrnog-eneiniog.jpg",
    "silhouette": "male",
    "detail": ""
  },
  "heads": [
    {
      "id": "tyrnog-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Tyrnog Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/tyrnog-eneiniog.jpg",
      "silhouette": "male",
      "detail": ""
    },
    {
      "id": "urien-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Urien Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/urien-eneiniog.jpg",
      "silhouette": "male",
      "detail": ""
    },
    {
      "id": "maredog-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Maredog Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/maredog-eneiniog.jpg",
      "silhouette": "male",
      "detail": ""
    }
  ],
  "heirs": [
    {
      "id": "owain-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Owain Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/owain-eneiniog.jpg",
      "silhouette": "male",
      "detail": ""
    },
    {
      "id": "meriadog-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Meriadog Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/meriadog-eneiniog.jpg",
      "silhouette": "male",
      "detail": ""
    }
  ],
  "offices": [],
  "figuresTitle": "Persönlichkeiten des Hauses",
  "figures": [
    {
      "id": "peredur-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Peredur Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/peredur-eneiniog.jpg",
      "silhouette": "male",
      "detail": "",
      "role": "Persönlichkeit des Hauses",
      "description": "Peredur ist ein hochrangiger Geistlicher aus Gwynthor und steht im direkten Dienst des Patriarchen. Als Priester des Vaters verkörpert er Autorität, Maß und zeitliche Ordnung, ohne je hart oder unnahbar zu wirken. Sein Auftreten ist ruhig und gütig, doch seine Worte tragen Gewicht – Peredur spricht selten, aber nie leichtfertig."
    },
    {
      "id": "lywell-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Lywell Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/lywell-eneiniog.jpg",
      "silhouette": "male",
      "detail": "",
      "role": "Persönlichkeit des Hauses",
      "description": "Lywell heiratete nie; er legte den Eid der Enthaltsamkeit ab und zog als fahrender Paladin durch das gesamte Land Cenyr. Nur einmal im Jahr kehrt er heim, um den Jahreswechsel im Kreis der Familie zu verbringen. In ganz Cenyr spricht man von ihm mit höchstem Respekt – als von einem, der seinen Eid lebt, nicht nur führt."
    },
    {
      "id": "angharad-eneiniog",
      "familyId": "haus-eneiniog",
      "name": "Angharad Eneiniog",
      "image": "../Stammbäume/assets/images/portraits/haus-eneiniog/angharad-eneiniog.jpg",
      "silhouette": "female",
      "detail": "",
      "role": "Persönlichkeit des Hauses",
      "description": "Angharad dient als Paladin im Auftrag der Kirche von Gwynthor. Sie trägt den Wunsch in sich, eines Tages wie Sir Lywell durch das Land zu ziehen, doch noch bindet sie Pflicht und Zweifel zugleich. Ihre Bestimmung liegt vor ihr – erkannt, aber noch nicht entschieden."
    }
  ],
  "trivia": [
    "Folgt …"
  ],
  "currentHead": "Maredog Eneiniog",
  "firstHeir": "Owain Eneiniog",
  "scenes": [],
  "headsNote": "Überlieferte Oberhäupter. Zeitangaben werden nur übernommen, soweit sie belegt sind.",
  "contentVersion": "20261202-eneiniog-selfaen-v1",
  "omitMilitaryProfile": true,
  "illustrationCategory": "Hausdarstellung",
  "biographyPreviousDefaultFingerprints": [
    "2526:7329ebef:bd0ac4c9",
    "3978:ab71256c:ed4d4ad2",
    "4322:ddaca94f:77cc2581"
  ]
};
