---
name: aleria-release
description: "Bereite öffentliche Aleria-Releases vor, prüfe und veröffentliche sie über den bestehenden isolierten Git-/Netlify-Releaseweg und bereinige anschließend belegbar entbehrliche Releasekopien. Verwenden bei Aleria-Aufträgen zu Release, Push, Deploy oder Releasebereinigung; nicht für reine lokale Featurearbeit."
---

# Öffentliche Aleria-Releases

## Projekt und Auftrag bestimmen

Ermittle die aktive Aleria-Projektwurzel über `AGENTS.md` und
`netlify/release/release.mjs`; der bekannte lokale Standort ist `E:\Aleria`.
Alle Projektpfade unten beziehen sich auf diese Wurzel, nicht auf den
Installationsordner dieses Skills. Bei einem anderen Checkout dessen aktuelle
Regeln und Dateien verwenden.

Lies die aktuelle `AGENTS.md`, `netlify/docs/LOCAL_RELEASES.md` und bei einem
Release mit gemischten Quellen die zugehörigen aktuellen Freigabe-/Projektionsbelege.
Unterscheide Vorbereitung, Veröffentlichung und Bereinigung anhand des
Nutzerauftrags. Bereits erteilte, passende Freigaben gelten weiter; die bloße
Installation oder Auswahl dieses Skills erteilt keinen Veröffentlichungsauftrag.
Historische Lokalstopps und alte Backendfehler nicht gegen neuere belegte
Entscheidungen anwenden.

## Öffentliche Quelle kapseln

- Ermittle den tatsächlichen öffentlichen Basiscommit und den Arbeits-/Indexstand.
  Erhalte unabhängige Änderungen; kein pauschales Staging, Checkout oder Reset.
- Übernimm nur den freigegebenen öffentlichen Umfang. Bei gemischten privaten und
  öffentlichen Arbeitsquellen eine isolierte öffentliche Quelle aus geprüften
  Git-Objekten und gezielt geprüften Änderungen herstellen. Die Hauptarbeitskopie
  nicht ungefiltert als Releasequelle verwenden.
- Private Lore, Identitäten und Verknüpfungen auch aus Repository, Tests,
  Suchindizes, Diagnosen und generierten Katalogen ausschließen. Vollständige
  lokale Originale erhalten; öffentliche Projektion und Redaktionsquelle trennen.
- Die kanonische Byte-/Gitprüfung beibehalten. Windows-Releasecheckouts verwenden
  die in der Releaseanleitung dokumentierte lokale `core.autocrlf=false`-Option;
  keine globalen Git-Einstellungen oder geschützten Originalbytes ändern.
- Große Assets nur nach dem bestehenden kanonischen Verfahren innerhalb der
  eigenen isolierten Quelle verlinken. Bearbeitbare Main-Dateien sind keine
  Hardlinkquelle. Dependency-Preparer und deren Junction-Schutz erhalten;
  `npm ci` nicht durch Dependency-Junctions laufen lassen.

## Prüfen und versiegeln

Lies für konkrete Einstiege [references/releasewege.md](references/releasewege.md).
Verwende die gepflegten Release-/Buildskripte; keine zweite Prüflogik im Skill
oder frei erfundene Prepared-/Validierungsbelege erstellen.

Ermittle die aktuell vorgeschriebenen Prüfgruppen aus den vorhandenen Aufgaben
und Projektregeln, statt eine historische Anzahl festzuschreiben. Prüfe den
endgültigen öffentlichen Stand einschließlich gezielter Inhalts-, Bild- und
Browserkontrolle. Bereits gültige Prüfergebnisse nur über das vorhandene
Fingerprint-/Laufzeitverfahren wiederverwenden; ausdrückliche Vollprüfungen
bleiben verbindlich. Nach relevanten Änderungen betroffene Nachweise erneuern.

Für Tests lokale Fixtures oder Emulatoren verwenden. Bestehende Inventare,
Ressourcen und historische Spielbelege bleiben erhalten; einmalig vergebene
Gegenstände nicht erneut vergeben. Gerenderte Browserprüfungen und tatsächlich
angesehene Bildbelege von Syntax-, Modell- und Fixturemessungen unterscheiden.

Firebase-Functions, Regeln und Indizes haben einen eigenen Veröffentlichungsweg.
Bei einer Änderung gemeinsamer Frontend-/Backendverträge die benötigten Teile
zusammenhängend prüfen und entsprechend dem Auftrag veröffentlichen. Eine reine
Webänderung begründet keinen Backenddeploy oder Eingriff in Abrechnung und Secrets.

## Netlify-Credits sparen

Plane einen Produktionsdeploy pro freigegebener Veröffentlichung mit wirksamen
Website-Änderungen. Bündele Änderungen für denselben Veröffentlichungstermin und
nutze lokale Vorschauen für die Vorabprüfung. [Netlify-Creditabrechnung](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/)

- Gleiche den Zielbranch und den tatsächlich aktiven Netlify-Deploy zuerst lesend
  mit dem geprüften Zielstand ab. Vergleiche die ausgelieferten Dateien samt
  erzeugter Ausgaben, die Website-Funktionen samt Abhängigkeiten und die wirksame
  Hosting-Konfiguration. Bei gleicher Auslieferung genügt der Abgleich. Das gilt
  auch, wenn sich nur die Commit-ID oder der Validierungsbeleg unterscheidet.
  Ein ausdrücklich gewünschter Redeploy hat Vorrang.
- Wenn der Auftrag einen reinen Git-Push vorsieht oder ein beauftragter Push bei
  gleicher Auslieferung genügt, pushe den fehlenden Stand mit `[skip netlify]`.
  Ist der Zielbranch bereits aktuell, entfällt der Push.
  [Netlify-Dokumentation zum Überspringen automatischer Deploys](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/#skip-a-deploy)
- Verwende bei einem erforderlichen Website-Deploy `--publish --push`, wenn der
  geprüfte Commit noch gepusht werden muss. Andernfalls reicht `--publish`.
  Der Publish-Befehl bereitet das Paket selbst vor und verwendet ein gültiges
  vorbereitetes Paket. Verwende `--prepare` separat für eine reine Vorbereitung
  oder wenn das fertige Paket vor dem Push eigens geprüft werden muss.
- Prüfe nach einem Timeout oder unklarem Ergebnis zuerst den Status bei Netlify
  und den öffentlichen Commitbeleg. Warte auf einen bereits laufenden Deploy des
  Zielstands. Wiederhole den Upload nach Klärung der Ursache, falls der Zielstand
  noch veröffentlicht werden muss.

## Veröffentlichen und kontrollieren

Veröffentliche bei vorliegender Nutzerfreigabe und belegtem Deploybedarf über
`netlify/release/release.mjs`. Der lokale Release-Push verwendet den dokumentierten
`[skip netlify]`-Commitmarker und einen normalen Push auf den vorgesehenen Branch.
Keine Force-Pushs, Hostmigration oder Umgehung fehlgeschlagener Schutzprüfungen.

Prüfe danach lesend den tatsächlich aktiven Deploy, Commitbeleg, Paketbytes,
benötigte Publisher und die gezielt betroffenen HTTP-Ressourcen. Ein erfolgreicher
Upload allein ist noch kein verifizierter Produktionsstand. Bei einem Fehler die
Diagnose erhalten und die Ursache beheben; keinen Erfolg aus fehlenden Belegen ableiten.

## Bereinigen und abschließen

Bereinige bei entsprechendem Auftrag erst nach erfolgreicher Produktionskontrolle.
Lies `netlify/docs/TEMPORARY_STORAGE.md` und die Eigentums-/Bereinigungsbelege der
konkreten Releasekopie. Der dortige Altbuild-Cleaner hat einen begrenzten Umfang
und ist kein allgemeiner Temp-Cleaner.

Prüfe vor Löschungen die aufgelösten absoluten Ziele, Eigentum und unveränderten
Dateisatz. Junctions nur an ihren eigenen Einträgen lösen; deren Ziele sowie
Originale, private Sicherungen, Abhängigkeiten, Browserentwürfe und Methoden
erhalten. Fremde oder nicht belegbar entbehrliche Kopien stehen lassen.

Dokumentiere knapp Umfang, Commit/Deploy, geprüfte Gruppen und besondere
Sichtprüfungen, offene Punkte und tatsächlich bereinigte Daten. Verweise auf die
erhaltenen Nachweise; keine Secrets oder privaten Quellen in öffentliche Belege kopieren.
