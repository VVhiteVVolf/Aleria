# Fachregeln für Aleria

Diese Regeln gezielt für die betroffenen Figuren, Inhalte und Spielsysteme
lesen. Detaillierte Modul- und Bildabläufe stehen in der
[Projektanweisung](../../../AGENTS.md) und den [Bildvorgaben](BILDVORGABEN.md).
Unverlinkte Pfade mit `modules/` oder `scripts/` in den Spielregeln beziehen
sich auf `AleriaAlmanach/`.

## Quellen und Identität

- Belegte Namen, IDs, Orte, Daten, Bilder und Beziehungen erhalten. Bei
  unklarem Lebensstatus im Zweifel von lebend ausgehen. Eindeutig belegte
  Todesfälle haben Vorrang. Offene Quellenkonflikte mit Nachweisen
  festhalten. [Abgleich der Lebensstatusfälle](../../../Stammbäume/assets/data/source-inventories/house-life-status-corrections-20261104.json).
- Vorhandene vollständige Biografien aus der maßgeblichen Akte bei
  Familien- und Bildarbeiten erhalten. Generierte Kurzfassungen sind
  Zusammenfassungen für ihre jeweilige Ansicht.
- Gildenmitgliedschaft, Betriebseigentum und territoriale Lehnsherrschaft
  als eigene Beziehungen führen. Verbindlichkeiten, Rechte und Zahlen aus
  der passenden Quelle übernehmen. Bei Rhosmeres Rösser gilt dies auch
  für die unabhängigen Partnerhöfe.

## Familienbäume

Nutzervorgaben vom 27. November 2026 für die weitere Stammbaumarbeit.

- Patricks gelieferte Beschreibungen und ausdrückliche Nutzerangaben zuerst
  auswerten. Die gelieferten Porträts und Bildbeschriftungen ordnen Namen,
  Alterseindruck und nahe Generationen zu. Davon abgeleitete Verwandtschaft
  und geplante Lebensjahre in der jeweiligen Akte als Entwurf kenntlich
  machen. Widersprüche zwischen Beschreibung und Bildbeschriftung festhalten.
- Bei exportierten Orts- und Familientabellen auch die benachbarten
  Bild- und Namenszeilen der vollständigen Quelle auswerten. Vor einer
  Porträtserie die Figur mit Bildbeschriftung und Beschreibung abgleichen,
  die Originaldatei sichern und für die Neufassung als Identitätsvorlage
  mitgeben. Fehlt bei einer bekannten Figur eine vermutete ältere Vorlage,
  vor ihrer Neuzeichnung gezielt nach der vollständigen Quelle fragen.
  Erfundenen Angehörigen passende Familienzüge geben und ihre Bilder
  als Entwürfe kennzeichnen.
- Die vorhandene Akte um ihre tatsächlich gezeigten Personen aufbauen.
  Chamois gibt den ungefähren Umfang und die Reihung vor. Jede Familie
  erhält ihre eigene Hauptlinie, Nebenlinien und ungleich große
  Geschwistergruppen. Ein Kind, fünf Kinder, reine Töchter- oder reine
  Söhnegruppen sind gleichermaßen möglich.
- Unbekannte Gründer, Hauswappen und serieller Zeitsprung stehen am Anfang.
  Dahinter folgen zuerst verstorbene Angehörige und dann die jüngeren
  Generationen bis zur Gegenwart 1740. Für als im Großen Krieg gefallen
  eingeplante Krieger gilt das Todesjahr 1720.
- Eingeheiratete bleiben zunächst namenlos. Sie erhalten die Rolle
  `married` und den grünen Personenrahmen, insbesondere die in die Familie
  eingeheirateten Frauen. Töchter der Blutlinie heiraten überwiegend in
  andere Häuser. Dafür den regulären Wegverheiratet-Knoten verwenden und
  die Linie dort enden lassen.
- Ehe und Verlobung frühestens mit 26. Nur zwei bis drei Erwachsene je
  Familie als ledig einplanen. Junge Personen zählen dabei gesondert.
  Außereheliche Abstammungen und Affären bleiben Ausnahmen um ein Prozent
  oder seltener. Sie sind freiwillige Ausnahmen und keine Quote.

## Venalys: Republik, Hausstände und Geschlechtsnamen

Nutzerfestlegung vom 2. November 2026: Venalys liegt auf **Tirnara** und entstand
aus einer Kolonie des **Marktes der Fortuna**, der ersten Kaufmannsgilde. Die
fünf Patrizier-Gründerhäuser sind **Vinicius, Avenicci, Abor, Tullius und Arentino**.
Patrizier leitet sich von **Patre** (Vater / Gründervater) ab. Avenicci und
Sympathisanten gründeten später die kapitalorientiertere **Klingende Münze**.
Beide Kaufmannsgilden haben ihre Heimat in Venalys. Abor besitzt eine eigene
Söldnergilde, Arentino eine globale Baumeistergilde; beide Gildennamen sind offen.

Geschlechtsbezeichnungen: **Tullius → Tullier**, **Abor → Abori**,
**Vinicius → Vinicier**; **Arentino** und **Avenicci** bleiben unverändert.
Diese Mehrzahlformen nicht automatisch in Personennamen oder neue Haus-IDs
übertragen. Personen folgen dem vorhandenen Sprachmodul Lingua Argenti.

Weitere Nutzerkorrektur vom 2. November 2026: Neue **Familiennamen** sollen
natürlich wie Ergalla und Falto klingen. Klang geht vor einer künstlichen
Ableitung aus Beruf, Schwerpunkt oder Gesinnung. Das Sprachmodul für
Personennamen nicht als Pflichtschema für sprechende Familiennamen verwenden.

Stände: Patrizier = hoher Adel; Magnarier = Lehensadel im Ritterfürstenrang;
Mercantier = kein Adel, annähernd Ritterherrenstellung; Plebejer darunter.
Advena sind Ausländer mit situativer Stellung, keine pauschale unterste Kaste.
Bestätigte Magnarier-Zahlen: **Vinicius 5, Avenicci 5, Abor 3, Tullius 2,
Arentino 2**. Falto und Nerva zählen zu Vinicius, Falveri und Ergalla zu
Avenicci mit. Neue Entwürfe unter `Vorschau/Venalys/` bleiben Entwürfe.

Regierung: **zwei Dogen**, Legat (Militär), Quästor (Finanzen), Advokat
(Justiz), Augur (Religion), Zensor (Kultur/Unterhaltung), Herald (Diplomatie).
Sekundär Ädil (Hafen) und Volkstribun (Bürgersprecher), weitere Ämter offen.
Jeder Mann aus Patrizier- und Magnarierhäusern erhält ab **30 Jahren**
Senatorenstatus. Die **1.000 Mann starke Stadtwache** nimmt ausschließlich
einheimische Venalier auf, untersteht dem Legaten und bleibt von allen Haus-
und Gildenstreitkräften getrennt. Keine Amtsinhaber oder Wahlregeln erfinden.
Staatsreligion ist aus kommerziellem Nutzen die **Alerische Kirche**; andere
Religionen werden akzeptiert. Früherer Staatsglaube: **Celestische Synode**.

Für Hauskrieger spätrömisches Militär mit italienischen Condottieri verbinden;
Helme deutlich variieren. Condottieri: gepanzerter edler Schwertkämpfer;
Gondoleri: leichter gerüstet, Säbel, Rückenköcher; Lancieri: Stangenwaffe,
gegebenenfalls seltene Reiterei; Stralieri: aufgestellte Pavese, lässig
angelehnt, Schwert in der Hand, Rückenköcher. Limita für diese Hausbilder
ausgeschlossen. Wappen römisch/frühitalienisch, untergeordnete Magnarier
schlichter als die fünf gelieferten Patrizierwappen. Namensverbote stehen in
`Vorschau/Venalys/sources/name-ban.json`. Bezirke bleiben manuell benennbar,
Häuser können mehrere Bezirke und Außenorte erhalten.

## Aeldrunmar: Personennamen und Kontinentzuordnung

Nutzerfestlegung vom 2. November 2026 für künftig ausgearbeitete aeldrunmarische
Häuser, Clans und ihre Angehörigen: Adelige Personennamen beginnen mit einem
Präfix entsprechend dem Rang ihres Hauses:

| Hausrang | Namenspräfix | Beispiele / Bedeutung |
| --- | --- | --- |
| Königshaus | **Coel-** | Coelwulf, Coelstan |
| Earlshaus | **Æ-** oder **Æthel-** | Die Ligatur **Æ** verwenden, nicht die Tastaturersatzschreibung Ae/Aethel. |
| Thainhaus | **Wol-** | Thain entspricht dem Baron. |
| Reevehaus | **Dun-** | Reeve entspricht dem Ritterfürsten. |

Diese Vorgabe betrifft **Personennamen**, nicht Orts- oder Regionsnamen.
Keine zusätzlichen Regeln für Zweitnamen oder Vererbung erfinden. Sie gilt für
künftige Ausarbeitungen; vorhandene belegte Personen nicht pauschal umbenennen.

Dieselbe Nutzerkorrektur: **Aeldrunmar, Talyndor, Brevanor und Deitheach gehören
sämtlich zum Kontinent Aldervan.** Bei neuen Seiten, Registerpfaden, Hausbios,
Kartenverweisen und Länderübersichten diese Zuordnung verwenden. Lothir und
Estryll sind für diese vier Länder keine Kontinentzuordnungen. Tatsächliche
Wohnsitze einzelner ausgewanderter Personen bleiben davon unberührt.

## Stammbaumregister: Wohnort und Hauszugehörigkeit

Nutzerkorrektur vom 31. Oktober 2026: Die geografische Einsortierung folgt dem
tatsächlichen Wohnort beziehungsweise Stammsitz, nicht der Dienst- oder
Lehnsherrschaft. Eine Familie aus Lysfaen steht unter Lysfaen, auch wenn sie
Haus Wyrm dient. Dienstbindungen werden separat im Hausprofil erfasst und
begründen keine zusätzlichen Ortsreiter wie „Herrschaft Wyrm“ oder
„Herrschaft Saethwyr“. Echte territoriale Ebenen wie Grafschaften und Baronien
bleiben erhalten.

„Bannkreis Gwynthor“ und „Gwynthor“ bezeichnen im Stammbaumregister dieselbe
örtliche Gruppierung; dafür ausschließlich „Gwynthor“ verwenden. Konkrete
Höfe und Wohnsitze bleiben im Hausprofil und in der Geschichte benannt.
Haus Falto gehört wie Haus Falveri unmittelbar nach Venalys. Seine örtliche
Vertretung in Gwynthor rechtfertigt keinen zweiten Registereintrag des gesamten
Hauses; ein tatsächlich eigenständiger Zweig benötigt eine eigene belegte Akte.

## Bestiarium-Verweise bei Kreaturen

Seit dem 12. Oktober 2026 erhält jede angelegte Kreatur einen Verweis auf ihr tatsächlich vorhandenes Rasse- oder Artprofil oder ihren fest benannten Zuchtbucheintrag im Bestiarium. Menschen sind ausgenommen. Existiert kein passender Einzeleintrag, keinen Verweis auf eine erfundene Rasse oder eine bloße Sammelkategorie setzen. Gemeinsame Zuordnung: `AleriaAlmanach/modules/creatures/creature-bestiary-reference.js`; Index aus den vorhandenen Bestiarium-Profilen und benannten Zuchten mit `npm run build:creature-bestiary` aktualisieren. Bei neuen Zuchten zuerst `node Bestiarium/scripts/build-horse-breeding.mjs` ausführen. Rassentext, Verweis, Kreaturbogen und Inventarbesitz müssen zusammenpassen. Bestehende Online-IDs, Live-Ressourcen und Kampfverläufe bei einem Metadatenabgleich erhalten.

## Projektregeln für Zauberkosten

Die vom Nutzer am 11. September 2026 festgelegte Aktionsökonomie gilt auch für künftig ausgearbeitete und überarbeitete Zauber. Kosten nach tatsächlichem Schaden, Wirkung, Dauer und Rolle wählen; nicht jeden Zauber pauschal mit einer Aktion bepreisen.

| Aktionskosten | Verwendung |
| --- | --- |
| Aktion | Schadenszauber, aktive Zauber und Zauber, die Effekte auslösen |
| Aktion + Besondere Aktion | Starke Zauber, meist starker Schaden oder besonders starke Effekte |
| Aktion + Besondere Aktion + Reaktion **oder** Bonusaktion | Seltene, sehr mächtige Zauber, die fast alle Ressourcen binden |
| Aktion + Reaktion | Vorbereitung, Buffs, Debuffs und mittlere Schadenszauber |
| Aktion + Bonusaktion | Geringer Schaden, kurze Zauber, häufig Zaubertricks |
| Aktion + Reaktion + Bonusaktion | Mächtige Zauber, die alle regulären Aktionsressourcen außer Besonderer Aktion nutzen |
| Reaktion | Buffs, mittlerer Schaden und Effekte |
| Bonusaktion | Schnelle, schwache Zauber und Zaubertricks, geringer Schaden |
| Reaktion + Bonusaktion | Reaktive und alternative Zauber mit respektablem Schaden |

Die Pakete sind Gestaltungsregeln, keine automatische Schadensstaffel. Mana und etwaige zusätzliche Nutzungsgrenzen werden separat behandelt. Aktionskosten müssen in Daten, Anzeige, Reservierung und serverseitigem Verbrauch übereinstimmen. Bestehende gemeinsame Ressourcenlogik wiederverwenden und profilbezogene Anpassungen in einem eigenen Klassenmodul kapseln.

Am 12. September 2026 wurden die Manakosten aller Zaubergrade um 15 % erhöht, auf ganze Punkte aufgerundet. Die zentrale Staffel für Grad 0–10 lautet **2, 3, 4, 6, 7, 9, 11, 12, 13, 15, 18**. Sie gilt auch für ältere Katalogfassungen und bereits gelernte Zauber. `getSpellManaCost` bleibt die gemeinsame Quelle; gespeicherte Kosten niemals erneut mit 1,15 multiplizieren. Manavorräte, Regeneration und Aktionskosten werden durch diese Erhöhung nicht verändert.

Die [Zauberprofile vom 22. Dezember 2026](../../docs/combat/ZAUBERPROFILE_2026-12-22.md) führen die Katalogzauber von Isobel, Freya und Rhiannon mit ihren Aktionskosten auf. Rhiannons INT bestimmt weiterhin Zauberangriff und Rettungswurf-SG. Der zusätzliche INT-Schadensbonus und die [früheren Aktionspakete](../../docs/combat/SPELL_ACTION_ECONOMY.md) gelten für die historischen Eigenzauber. Für Katalogzauber folgen Schadenswurf, Durchschnitt und sichtbare Formel der verknüpften Fassung.

## Automatisch erlernte Kampfform-Techniken

Ergänzung vom 2. November 2026: Der überarbeitete Stufenassistent verwendet für
bearbeitete Figuren den gespeicherten Modus `progression.development.mode =
"purchase"`. In diesem Modus werden keine Attacken automatisch vergeben oder
beim Laden ergänzt. Vorhandene Techniken bleiben erhalten; neue werden einzeln
aus den Klassenkatalogen gekauft, fremde Klassen kosten mehr. Balancepunkte
dürfen negativ werden und blockieren keine Speicherung. Die darunter folgende
automatische Formvergabe bleibt für ältere, noch nicht umgestellte Bögen gültig.
Waffen-, Schild-, Reit- und Mindeststufenvoraussetzungen gelten beim Einsatz
weiterhin. Gemeinsame Quellen: `modules/character-development/` und
`modules/combat/combat-level-up-model.js`; Browser und Servermechanik abgleichen.

Alle Techniken einer zugänglichen Kampfform werden beim Erreichen ihrer Mindeststufe automatisch ins Arsenal übernommen, auch bei bestehenden Bögen. Historische Attackenslots dürfen die Anzahl erlernter Techniken nicht begrenzen; Pfadwahl, Klassenzugang sowie Waffen-, Schild- und Reitvoraussetzungen bleiben verbindlich. Gemeinsame Vergabe: `modules/classes/class-form-arsenal.js` mit Cenyr-Ausbildungsabgleich; Browser und generierte Servermechanik müssen übereinstimmen.

Am 26. September 2026 wurden die generischen **Besonderen Klassenmanöver vollständig gestrichen**, einschließlich ihrer automatischen Stufenvergaben. Reguläre Kampfform-Techniken und persönliche Fähigkeiten mit Besonderen Aktionen bleiben erhalten. Die bisherige Erholungsoption heißt klassenübergreifend **Durchschnaufen**: 1 eigener Klassen-Trefferwürfel + aufgerundete 10 % maximale TP heilen, ohne KON-Bonus; 1 Bonusaktion, einmal pro langer Rast. Jede Nahkampfklasse und alle bisherigen Empfänger erhalten sie. Zentrale Quelle: `modules/classes/martial-recovery.js`; Nutzungen bei wiederholtem Abgleich niemals auffüllen. Gais bleibt Uchelwyr. Selbstfähigkeiten wählen automatisch die eigene Figur. Schild- und Reittierwechsel verwenden die gemeinsame Ausrüstungs- und Kostenlogik und dürfen keine alten Kampfauswertungen verändern.

Ylvas und Asgeirs am 26. September freigegebene Grenzer-Passiven, Ausrüstung und persönliche Angriffsfolgen sind in [Wolfshorn-Verstärkung und Durchschnaufen](../../docs/combat/WOLFSHORN_RECOVERY_RELEASE.md) festgehalten. Ylva erhält keinen Schild. Persönliche Ausbildung darf nicht als übertragbarer Gegenstandsbonus gespeichert werden.

Jungdrachen-Balancing vom 30. September 2026: Geschlossene Schuppe gibt +1 RK. Gemeinsame Waffenart-unabhängige Techniken stehen allen Klassen mit Jungdrachen-Zugang entsprechend ihrer Stufe offen. **Liegend kostet die Bonusaktion im nächsten eigenen Beitrag**, ohne Bewegungsabzug oder Angriffsnachteil. **Lauernde Klaue kostet nur Bonusaktion + Reaktion**, keine Besondere Aktion. Einmalige Vorbereitungen dürfen nicht durch automatische Selbsthaltungen verbraucht werden. Details und Testgrenzen: [Jungdrachen-Balancing](../../docs/combat/JUNGDRACHE_BALANCING.md).

Waffenschaden seit 30. September 2026: Aktion/Reaktion verwenden die echte Waffenbasis; leichte Bonusangriffe höchstens W4 je Waffenwürfel, halbe positive feste Schadensmodifikatoren und keinen Ausbildungswürfel. Weitere reguläre Punkte, Besondere Aktionen und Aura-Fokus kaufen zusätzliche Waffenwürfel gemäß `modules/combat-styles/weapon-technique-budget.js`. Zweiwaffenausbildung wird aus erlernten Techniken ermittelt: gemeinsame Angriffe verwenden beide Waffenwürfel, feste Boni einmal; ausdrückliche persönliche Einzelangriffsfolgen bleiben getrennt. Gemeinsame Quelle für beide Hände: `modules/combat/combat-paired-weapons.js`. Details: [Waffen- und Aktionsbalancing](../../docs/combat/WEAPON_ACTION_BALANCING.md). Releaseabgleiche dürfen nur Arsenal/Ausbildung und Versionskennung aktualisieren, niemals historische Kampfauswertungen oder Live-Ressourcen überschreiben.

Ergänzung vom 15. Oktober 2026: Alle drei Kampfstile verwenden für reguläre Kontrollen SG 10 + tatsächliches Waffenattribut + Kompetenz, mit Besonderer Aktion Grundwert 11; ausdrücklich feste SG bleiben erhalten. Kleine einmalige Stellungswirkungen aus früheren Meterwerten bezahlen nur −1 Schaden, stärkere Kontrollwirkungen den schwächsten zusätzlichen regulären Schadenswürfel. Eigene Nachteile zählen nicht als Zusatznutzen. Einordnung über `getWeaponTechniqueControlTier` und dieselben Technik-Fabriken in Browser und generierter Servermechanik. Vollständiger Check: [Balanceprüfung](../../docs/combat/balance-2026-10-15/README.md).

## Rüstungs- und Beitragsbalancing

Balancing vom 3. Oktober 2026: Jungritter-/vergleichbare schwere Startrüstung RK 15 ohne GES, Grundschutz −1 gegen Hieb/Stich/Wucht. Individueller Schutz ersetzt diesen Grundschutz; Gildas bleibt ohne Stichschutz. Mittlere Rüstung RK 14 + GES bis +2 auf Stufe 1–9, +4 auf 10–15, unbegrenzt ab 16; leichte Rüstung voller GES ab Stufe 1. Nur die stärkste positive Kampfform-RK-Haltung zählt. Je Beitrag höchstens eine zufällige Krittrefferfolge pro Angreifer/Ziel und eine Fehlschlagsfolge pro Angreifer. Neu angewandte Hauptaktionssperren sind nicht verlängerbar; nach Ablauf ein eigener Beitrag Handlungssicherheit. Strukturierte martialische Meterwirkungen werden durch einmalige Stellungseffekte ersetzt. Rhiannon einmalig 35 maximale TP ohne Erhöhung aktueller TP; sonst kein pauschaler TP-Buff. Details: [Rüstungs- und Beitragsbalancing](../../docs/combat/DEFENSE_BALANCING_2026-10-03.md). Veröffentlichung gleicht nur freigegebene Felder ab, erhält sämtliche Live-Ressourcen und verändert keine bisherigen Würfe.

## Kritische Kampfergebnisse

Kritschaden seit 15. Oktober 2026: Bei einem kritischen Treffer zählt ein vollständiger normaler Schadenswürfelpool mit seinen Maximalwerten; ein weiterer gleicher Pool wird normal gewürfelt. Feste Formel-, Attribut-, Ausrüstungs- und Zustandsboni zählen genau einmal. Beispiel: 1W8+3 wird 8+1W8+3. Gemischte Würfel und mehrere Grundwürfel werden entsprechend behandelt; jede Angriffsinstanz prüft ihren Krit separat. Eigenschaden, Heilung, automatische Wirkungen und Rettungswurf-Zauber erhalten dadurch keinen Krit. Gemeinsame Quelle: `buildDamageRollPlan` in `modules/combat/rules/combat-mvp-rules.js`; Browser und Server verwenden denselben Plan. Neue Belege speichern `criticalDamage` Version 1; alte Belege und Krittabellen bleiben unverändert.

Krittabellen seit 3. Oktober 2026: jeweils W20 für kritische Waffen-/Techniktreffer und Fehlschläge, kein zusätzlicher Flavorwurf. Erste zehn Einträge erhalten, zehn ergänzt. Neue Konsequenzbelege Version 2, alte W10-Belege unverändert; bestehende Phasenaktivierung bleibt Version 1. Nachschaden tickt einmal am Anfang eines ganzen eigenen Beitrags, auch bei Rede/Interaktion, ohne Rüstung oder temporäre TP. Einmaleffekte nutzen gemeinsame Regelverbrauchsbelege und gelten bei Angriffsfolgen nur einmal. Details: [Kritische Kampfergebnisse](../../docs/combat/CRITICAL_CONSEQUENCES.md).

## Play-Chronologie

Der **9. Lichtkehr 1740 (09.03.1740)** ist unveränderlich **Tag 1 des Plays**. Der 10. Lichtkehr ist Tag 2, der 11. Tag 3; frühere Daten werden als **Vergangenheit** bezeichnet. Die Zählung gilt szenenübergreifend und verwendet den Aleria-Kalender mit 36 Tagen pro Monat und 13 Monaten pro Jahr. `AleriaCalendar.playStartDate`, `playDay` und `playDayLabel` sind die gemeinsame Quelle. Aktuelles Weltdatum und Szenenbeginn dürfen den Playbeginn nicht verschieben. Gespeicherte relative Szenenuhren und mechanische Erholungsschlüssel dürfen nicht zur Korrektur einer Play-Tagesanzeige umnummeriert werden.

## Angeborene Blutträger-Linien

Autorenfestlegung vom 2. November 2026: Blutträger sind **Menschen**, die einen
infernalen oder celestialen Elternteil beziehungsweise einen solchen Vorfahren
in ihrem Stammbaum haben. Das Erbe kann über mehrere Generationen fortbestehen
und begründet eine angeborene magische Anlage. Es ist keine erlernbare Klasse,
kein Infektionszustand und keine automatische Änderung der menschlichen Rasse.
Myriad Draig ist durch seine Mutter Afallith „Lilith“ Tanwyn (Succubus) ein
Blutträger; Aradin Hyrmgarthr ist durch den vampirischen Ursprung seines Clans
ein Blutträger. Die Kontext- und Traitquelle liegt unter
`AleriaAlmanach/modules/character-development/development-bloodline-traits.js`.
Neue Merkmale dokumentieren dieses Erbe, ohne Vorfahren, Verwandlungen,
vollständige Kräfte des Vorfahren oder Zauberpakete automatisch zu vergeben.

## Theriantrophie und Silvanische Symbiose

Nutzerfestlegung vom 2. November 2026: Bei Zatracher Theriantrophie immer die
Tierform in Klammern benennen, etwa „Zatracher Theriantrophie (Werwolf)“.
Fluchform und Jüngersegen gemäß dem Modul „Theriantrophie & Silvanische Symbiose“
auseinanderhalten. Bei der Silvanischen Symbiose Clan und Tier nennen, etwa
„Silvanische Symbiose der Varulv (Wolf)“. Symbiose ist erblich, nicht ansteckend
und kein Zatrach-Fluch. Die Tierbindung der Varulv an den Wolf ist ausdrücklich
vom Nutzer vorgegeben; die Bärenüberlieferungen der Mac Ard Diuid, Ó Lockart und
Dál Haig stehen in ihren archivierten Mathgham-Quellen. Seltenheit und
Überlieferungsstatus erhalten; nicht jedem Clanmitglied volle Tiergestalt oder
Urform zuschreiben. Trait-Grundprägung, Tierkommunikation, Tiergestalt und
Champion-Urform sind unterschiedliche Ausprägungen. Gemeinsame Quelle:
`AleriaAlmanach/modules/character-development/development-theriantrophie-traits.js`.

## Dauerhafte Leiden, Rauschmittel und Szenenzeit

Nutzerauftrag vom 2. November 2026: Dauerhafte Krankheiten und Beeinträchtigungen
werden nicht durch TP-Heilung oder Rast entfernt. Arkanistenfieber folgt dem
vorhandenen Modul mit vier Hauptstadien und der Druidenvariante ohne Nekrose.
Anzeichen und erste Symptome sind vorgeschaltete Spielausprägungen. Nur die
passende höchste Stufe wirkt; Fortschritt wird bewusst dokumentiert, nicht beim
Laden oder durch frei erfundene Fristen automatisch vergeben.

Alkohol-, Kriss- und Smaragdflux-Abhängigkeiten besitzen drei Stadien. Nur der
jeweils passende aktive Rausch unterdrückt Entzugsabzüge; Belastung unterhalb
der Rauschschwelle und Verkatert genügen nicht. Abhängigkeit bleibt erhalten.
Substanztoleranz immer mit Stoff in Klammern benennen; sie verdoppelt dessen
Rauschschwelle, mindert aber keine Schäden, Nachwirkungen oder Krankheitsrisiken.

Bei allen künftigen Alkoholen und Drogen ein ausdrückliches Wirkprofil führen.
Alkohol benötigt Inhalt in ml und Alkoholgehalt; Drogen die wirksame Dosis pro
ganzem Exemplar. Vorhandene Mengen und Gebinde erhalten: Fass, Flasche, Krug,
Becher und Glas dürfen nicht als dieselbe Trinkmenge zählen. Der Item-Builder
speichert dies unter `useDefinition.substance`; veröffentlichte Quellangebote
prüft `scripts/build-substance-item-catalog.mjs`. Nutzerkorrektur im selben Auftrag:
Für diese Leiden, Fieberstadien, Abhängigkeiten, Toleranzen und Rauschzustände
eigene neue kreisförmige Comicicons generieren. Keine alten Baldur's-Gate-Icons
oder bloßen Neuverknüpfungen vorhandener Traitbilder als Endfassung verwenden.

Rausch und Kater verwenden ausschließlich die interaktive Szenenzeit, niemals
reale Uhrzeit oder bloße Beitragszahlen. Betrunken dauert nach Belastung 1–3
Szenenstunden; nach Rauschende folgen 1–3 Stunden Verkatert. Kriss und Flux haben
eigene Zeitprofile. Zeitsprünge müssen die ganze Übergangskette auswerten; ein
Rücksprung darf abgelaufene Wirkungen nicht wiederbeleben. Historische Belege,
Bestände und Live-Ressourcen bleiben unverändert. Gemeinsame Quellen liegen in
`modules/character-health/` und `modules/scene-time/scene-condition-clock.js`;
Browser, Server, Inventar, Zustandsanzeige und Starthilfe zusammen prüfen.

## Feste psychologische Spielprägungen

Ergänzung vom 2. November 2026: Die sieben ausdrücklich gewünschten Prägungen
stehen in `modules/character-development/development-psychological-traits.js`.
Ihre Namen und Buffs/Mali sind Aleria-Spieldefinitionen, keine klinischen Aussagen.
Die Grenze INT/WEI 3 bei „Geistig beschränkt“ betrifft den **Attributswert**,
nicht einen Modifikator +3. Attributsboni und Obergrenzen werden aus
`mechanics.attributeModifiers` und `mechanics.attributeCaps` gemeinsam in
`modules/combat/combat-attribute-effects.js` berechnet; Grundwerte nicht
destruktiv überschreiben. Grenzen gelten nach Boni und auch für freie
Modifikatoren. Browser und Server müssen dieselben effektiven Werte verwenden.
Alternative kognitive Ausprägungen werden nicht doppelt verrechnet.

## Aktuelle Standardausrüstung vom 1. November 2026

Nutzerkorrektur vom 2. November 2026: Die Charakter-Starthilfe und der
Stufenassistent vergeben durch eine Klassenwahl **keine Standardwaffen,
Rüstungen oder sonstigen Ausrüstungspakete**. Ausrüstung wird je Figur gesondert
ausgearbeitet. Vorhandenen Besitz und Ausrüstungszustand erhalten. Die
Marktstandards bleiben als Katalogeinträge bestehen. Beide Assistenten verwenden
die individuelle Attackenwahl und den gemeinsamen Kaufmodus.

Weitere Nutzerkorrektur vom 2. November 2026: In Schritt 3 werden Fertigkeiten
manuell mit den vorhandenen Fertigkeitsicons gewählt. Klassen und Herkunft
liefern nur Vorschläge, die erst ausdrücklich übernommen werden. Schritt 4
erlaubt mehrere Klassen und eine eigene Ausbildung mit frei gewählten Kenntnissen.
Eine Hauptklasse bestimmt die empfohlenen Stufenwerte; zusätzliche Klassen
zählen für eigene Kaufpreise, geben aber keine zusätzlichen automatischen
Stufenpakete, Items oder Attacken. Typische Klassenwaffen dürfen als bebilderte
Orientierung angezeigt werden. Sichtbare Texte bleiben deutsch.

Für neue Standardköpfe gelten die [Waffen-, Rüstungs- und Schildstandards](../../docs/inventory/EQUIPMENT_STANDARDS_2026-11-01.md): Großschwert ersetzt den bisherigen Standardnamen Ritterschwert, Plattenrüstung die Ritter-Plattenrüstung und Ritterrüstung die Turnierrüstung. Stabile IDs und frühere Lookup-Aliase erhalten; persönliche Jungritterschwerter, vorhandener Besitz, gepinnte Revisionen und historische Würfe werden dadurch weder umbenannt noch umgewertet. Die verlinkte Regelquelle ist auch für die abgestuften Rüstungswerte, Schildnachteile und tatsächlichen Ausrüstungskosten verbindlich.

## Szenenhistorie und Verwaltungsaktionen

- Vor Änderungen an vorhandenen Szenen Kommentarthreads, bestehende
  Auswertungen und aktive Zustände prüfen. Bestehende Züge, Würfe,
  Besitzstände und Live-Ressourcen erhalten. Für den
  [Gildas–Gawain-Verlauf und seine Ausrüstungsgrenze](../../docs/inventory/PENDING_DUEL_EQUIPMENT_RELEASE.md)
  gelten die dort dokumentierten Erhaltungsregeln.
- Animierte Sprechblasen pro interaktiver Seite ausdrücklich per boolescher
  Option aktivieren. Voreinstellung ist aus. Der Schalter betrifft die
  Darstellung neuer Sprechblasen.
- Für gemeinsam nutzbare Verwaltungsvorgänge die bestehenden Berechtigungen
  und die zuständigen Prüfungen auf aktiven Kampf und Datenversion
  erhalten. Prüfe Schreibumfang und Wiederholung anhand des zuständigen
  Features.

## Kämpfergilden

Alle Vereine behalten bei Heimkämpfen, auf Reisen und in Rangduellen ihre eigenen Wappenröcke und Rüstungen. Heimrecht, Gastrolle, Herausforderung, Titelverteidigung und Kampfgericht legen keine Farben fest. Die Ausrüstung der Kämpfer richtet sich nach dem Rang.
