# Materialbestand Aussendienst

**Modul:** WEB I / DTR II · gibb HF Informatik · Klasse 25c · HS 2026
**Gruppe:** Einzelarbeit – Almedin Ismailji

## Projekt

Aussendienstmitarbeiter führen Material und Ersatzteile für Arbeiten an Elektrokästen und Stromversorgungsanlagen in ihrem Servicefahrzeug mit. Heute ist nicht verlässlich bekannt, welches Material bei wem liegt, was verbraucht wurde und was nachbestellt werden muss. Die Webanwendung digitalisiert den Prozess *Material erhalten → Bestand einsehen → Verbrauch erfassen → niedrigen Bestand erkennen → nachbestellen → Lager stellt bereit und gibt aus*. Das Lager bearbeitet die Nachbestellungen über definierte Status, und die Teamleitung sieht kritische Bestände und alle Materialbewegungen. So soll fehlendes Material vor dem nächsten Einsatz auffallen und nicht erst vor Ort.

## Start

Die Anwendung lädt die Testdaten per `fetch`. Sie muss deshalb über einen lokalen Webserver laufen, nicht per Doppelklick (`file://`).

1. Repository klonen oder ZIP entpacken und im Terminal in den Projektordner wechseln.
2. Einen der folgenden Befehle ausführen:
   - mit Python 3: `python3 -m http.server 8080` (Windows: `py -m http.server 8080`)
   - oder mit Node.js: `npx serve -l 8080`
   - oder in VS Code: Erweiterung «Live Server», Rechtsklick auf `index.html` › «Open with Live Server»
3. Im Browser (aktuelles Chrome oder Firefox) `http://localhost:8080` öffnen.

**Rollen wechseln:** In der Kopfzeile unter «Angemeldet als» die Rolle wählen. Es gibt keine Anmeldung, der Rollenwechsel ist simuliert.

| Auswahl | Rechte |
|---|---|
| Aussendienst – Lukas Meier / Sara Keller / Nino Frei | sieht nur den eigenen Bestand und die eigenen Bestellungen, bucht Verbrauch, bestellt nach, ändert die Menge offener Bestellungen, storniert offene Bestellungen |
| Lager | sieht alle Nachbestellungen (Filter, Sortierung), übernimmt, stellt bereit, gibt aus, ordnet Material zu, sieht Bestände pro Mitarbeiter |
| Teamleitung | nur lesen: kritische Bestände, Gesamtübersicht, Materialbewegungen |

**Testdaten:** Beim ersten Start werden `data/testdaten.json` geladen (3 Mitarbeitende, 8 Artikel, 16 Bestandsposten, 12 Nachbestellungen in allen 5 Status, 9 Bewegungen). Der Knopf **«Testdaten zurücksetzen»** in der Fusszeile verwirft alle Änderungen und lädt die Testdaten neu.

## Technik

- HTML5, CSS3 (Custom Properties, Grid, Flexbox, Media Queries), JavaScript (ES-Module, `type="module"`)
- keine Frameworks, keine Bibliotheken, kein Build-Schritt
- Daten: JSON-Datei `data/testdaten.json` (per `fetch`), Speicherung im `localStorage` des Browsers
- kein eigenes Backend, keine Datenbank

## Struktur

```
index.html            einzige Seite, drei Rollenansichten, zwei Dialoge
css/style.css         gesamtes Styling, Design-Token in :root
js/konstanten.js      Status, Rollen, zulässige Übergänge, feste Werte (zentral)
js/daten.js           Datenzugriff: fetch der Testdaten, localStorage lesen/schreiben
js/logik.js           Prozess- und Zustandslogik: Verbrauch, Nachbestellung, Statuswechsel, Filter, Auswertung
js/validierung.js     Validierungsregeln für Formulareingaben
js/ansicht.js         DOM-Darstellung: Tabellen, Auswahllisten, Meldungen, Dialoge
js/app.js             Steuerung: verbindet Ereignisse mit Logik, Datenzugriff und Darstellung
data/testdaten.json   Testdaten
docs/                 User Stories, Zustandsdiagramm, UML-Spezifikation, Nachweise
```

**Zusammenhang:** `app.js` reagiert auf Ereignisse, prüft Eingaben mit `validierung.js`, ändert die Daten über `logik.js`, speichert über `daten.js` und zeichnet mit `ansicht.js` neu. `logik.js` kennt weder DOM noch Speicher, `ansicht.js` kennt weder Speicher noch Fachregeln. Alle Module beziehen Status und Rollen aus `konstanten.js`.

## Daten und Status

### Datenmodell

| Entität | Felder | Beziehungen |
|---|---|---|
| Mitarbeiter | `id` (M1…), `name` | hat viele Bestandsposten, Bestellungen, Bewegungen |
| Artikel | `id` (A1…), `name`, `einheit`, `mindestbestand` | in vielen Bestandsposten, Bestellungen, Bewegungen |
| Bestandsposten | `id` (P1…), `mitarbeiterId`, `artikelId`, `menge` | gehört zu genau 1 Mitarbeiter und 1 Artikel |
| Nachbestellung | `id` (B1…), `mitarbeiterId`, `artikelId`, `menge`, `status`, `erstellt`, `verlauf[]` | gehört zu 1 Mitarbeiter und 1 Artikel |
| Verlaufseintrag | `zeit`, `rolle`, `von`, `nach` | Teil einer Nachbestellung |
| Bewegung | `id` (V1…), `zeit`, `art` (VERBRAUCH, AUSGABE, ZUORDNUNG), `mitarbeiterId`, `artikelId`, `menge` (± ) | gehört zu 1 Mitarbeiter und 1 Artikel |

Ein Bestandsposten ist **kritisch**, wenn `menge < mindestbestand`.

### Statusmodell der Nachbestellung

Status: **Offen**, **In Bearbeitung**, **Bereit**, **Ausgegeben** (Endzustand), **Storniert** (Endzustand). Siehe `docs/zustandsdiagramm.png`.

| Von | Aktion | Nach | Rolle | Wirkung |
|---|---|---|---|---|
| – | Nachbestellen | Offen | Aussendienst | nur wenn keine laufende Bestellung für denselben Artikel existiert |
| Offen | Übernehmen | In Bearbeitung | Lager | |
| Offen | Stornieren | Storniert | Aussendienst | nur eigene Bestellungen |
| In Bearbeitung | Bereitstellen | Bereit | Lager | |
| Bereit | Ausgeben | Ausgegeben | Lager | Bestand des Mitarbeiters wird um die Menge erhöht, Bewegung «Ausgabe» |

Alle anderen Übergänge sind unzulässig. Die Oberfläche zeigt nur die Knöpfe zulässiger Übergänge der aktiven Rolle. Zusätzlich prüft `aendereStatus()` in `logik.js` jeden Wechsel gegen die Tabelle `UEBERGAENGE` in `konstanten.js`. Jeder Wechsel wird mit Zeitpunkt und Rolle im Verlauf gespeichert, sichtbar über den Knopf «Verlauf».

## Aufgaben

Einzelarbeit: Alle Teile (Spezifikation, HTML, CSS, JavaScript, Testdaten, Dokumentation) wurden von Almedin Ismailji verantwortet, mit KI-Unterstützung gemäss KI-Deklaration.

## Abweichungen

- **Zustandsdiagramm:** keine Abweichung.
- **User Stories:** US11 «Nachbestellung stornieren» ergänzt, damit User Stories und Zustandsdiagramm übereinstimmen. Zusätzlich lässt sich die Menge einer offenen Bestellung ändern (Bearbeiten).
- **US06:** Material kann auf zwei Wegen aufgefüllt werden: über «Ausgeben» einer Nachbestellung oder direkt über «Material zuordnen». Beide erhöhen den Bestand und werden als Bewegung protokolliert.
- **Mockup:** Es wurde kein Figma-Mockup als Grundlage verwendet.

## KI-Deklaration

| Bereich | Einsatz von KI | Prüfung des Ergebnisses |
|---|---|---|
| HTML | Struktur der Seite, Formulare und Dialoge wurden mit KI (Claude, Anthropic) erstellt. | Seite im Browser durchgeklickt, Überschriften- und Label-Struktur geprüft |
| CSS | Stylesheet mit Design-Token und responsivem Layout wurde mit KI erstellt. | Darstellung bei 375 px und Desktop geprüft (Screenshots in `docs/nachweise`) |
| JavaScript | Alle Module (Logik, Datenzugriff, Darstellung, Steuerung, Validierung) wurden mit KI erstellt. | Automatisierter Durchlauf aller Rollen mit Falscheingaben, Doppelklick, unzulässigem Statuswechsel und Neuladen; Konsole ohne Fehler |
| Daten | Testdaten wurden mit KI generiert (frei erfundene Personen und Artikel). | Konsistenz geprüft: höchstens eine laufende Bestellung pro Mitarbeiter und Artikel, Verlauf passend zum Status |
| Spezifikation | User Stories US01–US10 selbst erarbeitet; UML-Diagramme, US11 und die Geschäftsregeln mit KI-Unterstützung erstellt. | Konsistenzcheck zwischen Diagrammen und User Stories |
| Backend | – (kein Backend) | – |

## Quellen

Keine fremden Bibliotheken, Bilder, Icons oder Schriften. Systemschrift (`system-ui`). Kein fremder Code übernommen.

## Bonus

keine

## Nachweis Basisanforderungen

| Prüfpunkt | Erfüllt | Nachweis |
|---|---|---|
| G1.1 W3C-Validator 0 Fehler | offen | **Noch zu erstellen:** `index.html` auf validator.w3.org prüfen und Screenshot als `docs/nachweise/g1-1_w3c.png` ablegen |
| G1.2 genau ein main und ein h1, keine Ebene übersprungen | Ja | `index.html`: ein `<main>`, ein `<h1>`, darunter h2, im Dialog h3 |
| G1.3 mind. 4 semantische Elemente | Ja | header, nav, main, section, article, footer, form, table, dialog |
| G1.4 jedes Feld mit label und passendem type | Ja | alle Felder mit `<label for>`; Mengen `type="number"`, Suche `type="search"` |
| G1.5 klickbar nur button oder a | Ja | Suche nach `addEventListener("click"` → nur auf `#inhalt` (Delegation auf `button[data-aktion]`) und Knöpfe |
| G2.1 nur externe Stylesheets | Ja | Suche nach `style=` in `index.html`: 0 Treffer |
| G2.2 mind. 5 Custom Properties | Ja | 16 Custom Properties in `:root` (`css/style.css`) |
| G2.3 Layout mit Grid/Flexbox | Ja | `main`, `.ansicht`, `.kennzahlen` Grid; Kopfzeile, Filter Flexbox; kein `float` |
| G2.4 kein !important | Ja | Suche nach `!important`: 0 Treffer |
| G2.5 gleiche Komponenten gleich | Ja | gemeinsame Klassen `.knopf`, `.karte`, `.feld`, `.abzeichen` in allen Ansichten |
| G3.1 viewport gesetzt | Ja | `<meta name="viewport" …>` in `index.html` |
| G3.2 kein horizontales Scrollen bei 375 px | Ja | `scrollWidth` = 375 in allen drei Ansichten; `docs/nachweise/g3_375px_*.png` |
| G3.3 Media Query mit Layoutwechsel | Ja | `@media (min-width: 48rem)`: einspaltig → zweispaltig |
| G3.4 Navigation bei 375 px bedienbar | Ja | Navigation bricht um; `docs/nachweise/g3_375px_*.png` |
| G3.5 Tabellen bei 375 px lesbar | Ja | Tabellen in `.tabellen-rahmen` mit `overflow-x: auto`; Screenshots |
| G4.1 keine Konsolenfehler beim Prozessdurchlauf | Ja | `docs/nachweise/g4-1_konsole.txt`, **zusätzlich DevTools-Screenshot als `g4-1_konsole.png` ablegen** |
| G4.2 nur const/let, keine Inline-Handler | Ja | Suche nach `var ` und `onclick`: 0 Treffer |
| G4.3 nur === und !== | Ja | Suche nach ` == ` und ` != `: 0 Treffer |
| G4.4 keine Funktion länger als 40 Zeilen | Ja | längste Funktion `verarbeiteFormular` in `js/app.js` mit 27 Zeilen |
| G4.5 Ausgabe mit textContent/createElement | Ja | Suche nach `innerHTML`: 0 Treffer; Ausgabe über `element()` in `js/ansicht.js` |
| G5.1 Lighthouse Accessibility ≥ 80 | offen | **Noch zu erstellen:** Chrome DevTools › Lighthouse › Accessibility, Screenshot als `docs/nachweise/g5-1_lighthouse.png` |
| G5.2 Kernprozess mit Tastatur bedienbar | Ja | nur native Elemente (select, input, button, dialog); Tab-Reihenfolge = Dokumentreihenfolge |
| G5.3 Fokus sichtbar | Ja | `:focus-visible` mit 3px Outline, kein `outline: none` |
| G5.4 Bilder/Icons mit alt oder aria-label | Ja | keine Bilder oder Icons vorhanden |
| G5.5 Rückmeldung nach jeder Aktion | Ja | `#rueckmeldung` (`aria-live`) nach jeder Buchung, Bestellung, Statusänderung und jedem Rollenwechsel; Feldfehler direkt beim Feld |
