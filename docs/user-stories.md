# User Stories – Materialbestand im Aussendienst

Spezifikation aus DTR II (Einzelarbeit Almedin Ismailji, Klasse 25c). Das UML-Zustandsdiagramm liegt in `zustandsdiagramm.png`, die ganze UML-Spezifikation in `UML_Spezifikation_Materialbestand.pdf`.

Rollen: **Aussendienstmitarbeiter**, **Lagerverantwortlicher**, **Teamleiter / Disposition**.

| Nr. | Rolle | Titel | Priorität |
|---|---|---|---|
| US01 | Aussendienst | Materialbestand prüfen | Must |
| US02 | Aussendienst | Verbrauchtes Material erfassen | Must |
| US03 | Aussendienst | Material nachbestellen | Must |
| US04 | Aussendienst | Material suchen | Should |
| US05 | Lager | Bestände der Mitarbeiter einsehen | Must |
| US06 | Lager | Material auffüllen | Must |
| US07 | Lager | Nachbestellungen bearbeiten | Must |
| US08 | Teamleitung | Kritische Materialbestände erkennen | Should |
| US09 | Teamleitung | Gesamtübersicht erhalten | Should |
| US10 | Teamleitung | Materialbewegungen nachvollziehen | Could |
| US11 | Aussendienst | Nachbestellung stornieren | Should |

---

## US01 – Materialbestand prüfen (Must)
Als Aussendienstmitarbeiter möchte ich vor einem Einsatz meinen persönlichen Materialbestand einsehen können, damit ich weiss, ob ich das benötigte Material für meine Arbeiten dabei habe.

**Begründung:** Die Bestandsübersicht ist eine Kernfunktion. Ohne sie kann der Mitarbeiter nicht erkennen, welches Material verfügbar ist.

**Akzeptanzkriterien**
- Alle dem Mitarbeiter zugeordneten Artikel werden angezeigt.
- Die aktuelle Menge wird angezeigt.
- Die Einheit des Artikels wird angezeigt.
- Artikel mit kritischem Bestand sind erkennbar.

## US02 – Verbrauchtes Material erfassen (Must)
Als Aussendienstmitarbeiter möchte ich nach einer Arbeit das verwendete Material erfassen können, damit mein tatsächlicher Lagerbestand aktuell bleibt.

**Begründung:** Ohne die Erfassung des Verbrauchs würde der digitale Bestand nach kurzer Zeit nicht mehr mit dem tatsächlichen Bestand übereinstimmen.

**Akzeptanzkriterien**
- Ein Artikel kann ausgewählt werden.
- Die verbrauchte Menge kann angegeben werden.
- Nach der Buchung wird der Bestand entsprechend reduziert.
- Es kann nicht mehr Material abgebucht werden, als vorhanden ist.

## US03 – Material nachbestellen (Must)
Als Aussendienstmitarbeiter möchte ich Material mit niedrigem Bestand direkt nachbestellen können, damit ich für kommende Einsätze ausreichend Material zur Verfügung habe.

**Begründung:** Die Anwendung soll nicht nur einen Mangel anzeigen, sondern dem Mitarbeiter ermöglichen, darauf zu reagieren.

**Akzeptanzkriterien**
- Ein Artikel kann zur Nachbestellung ausgewählt werden.
- Die gewünschte Menge kann angegeben werden.
- Die Nachbestellung wird gespeichert.
- Der Mitarbeiter sieht den aktuellen Status seiner Bestellung.

## US04 – Material suchen (Should)
Als Aussendienstmitarbeiter möchte ich meinen Bestand nach einem bestimmten Artikel durchsuchen können, damit ich schnell feststellen kann, ob das benötigte Material vorhanden ist.

**Begründung:** Die Suche erleichtert die Bedienung bei vielen verschiedenen Artikeln. Der grundlegende Prozess funktioniert jedoch auch ohne Suchfunktion.

## US05 – Bestände der Mitarbeiter einsehen (Must)
Als Lagerverantwortlicher möchte ich die Materialbestände der einzelnen Aussendienstmitarbeiter einsehen können, damit ich weiss, welches Material sich bei welchem Mitarbeiter befindet.

**Begründung:** Dadurch entsteht eine zentrale Übersicht über die dezentral verteilten Materialien.

**Akzeptanzkriterien**
- Ein Aussendienstmitarbeiter kann ausgewählt werden.
- Dessen Artikel werden angezeigt.
- Die jeweilige Menge wird angezeigt.
- Kritische Bestände sind erkennbar.

## US06 – Material auffüllen (Must)
Als Lagerverantwortlicher möchte ich ausgegebenes Material einem Aussendienstmitarbeiter zuordnen können, damit dessen digitaler Bestand nach dem Auffüllen wieder korrekt ist.

**Begründung:** Nicht nur Materialverbrauch, sondern auch neues Material muss im System berücksichtigt werden.

**Akzeptanzkriterien**
- Ein Mitarbeiter kann ausgewählt werden.
- Ein Artikel kann ausgewählt werden.
- Die ausgegebene Menge kann angegeben werden.
- Der Bestand des Mitarbeiters wird entsprechend erhöht.

## US07 – Nachbestellungen bearbeiten (Must)
Als Lagerverantwortlicher möchte ich die Materialanforderungen der Aussendienstmitarbeiter einsehen und bearbeiten können, damit benötigtes Material rechtzeitig bereitgestellt wird.

**Begründung:** Eine Nachbestellung des Mitarbeiters bringt keinen Nutzen, wenn sie auf der Lagerseite nicht bearbeitet werden kann.

**Akzeptanzkriterien**
- Offene Nachbestellungen werden angezeigt.
- Mitarbeiter, Artikel und Menge sind sichtbar.
- Der Status einer Bestellung kann geändert werden.
- Mögliche Status sind Offen, In Bearbeitung, Bereit (sowie Ausgegeben und Storniert gemäss Zustandsdiagramm).
- Der Aussendienstmitarbeiter kann den neuen Status sehen.

## US08 – Kritische Materialbestände erkennen (Should)
Als Teamleiter möchte ich kritische Materialbestände der Aussendienstmitarbeiter erkennen können, damit Materialengpässe bei zukünftigen Einsätzen frühzeitig vermieden werden.

**Akzeptanzkriterien**
- Kritische Bestände werden hervorgehoben.
- Der betroffene Mitarbeiter ist sichtbar.
- Der aktuelle Bestand wird angezeigt.
- Der definierte Mindestbestand wird angezeigt.

## US09 – Gesamtübersicht erhalten (Should)
Als Teamleiter möchte ich eine Übersicht über die Materialbestände im Aussendienst erhalten, damit ich erkennen kann, wie das Material auf die Mitarbeiter verteilt ist.

## US10 – Materialbewegungen nachvollziehen (Could)
Als Teamleiter möchte ich vergangene Materialbewegungen nachvollziehen können, damit Unstimmigkeiten bei Lagerbeständen geklärt werden können.

## US11 – Nachbestellung stornieren (Should)
Als Aussendienstmitarbeiter möchte ich eine Nachbestellung stornieren können, solange das Lager sie noch nicht übernommen hat, damit nicht benötigtes Material nicht bereitgestellt wird.

**Akzeptanzkriterien**
- Eine Bestellung im Status «Offen» kann storniert werden.
- Danach hat sie den Status «Storniert».
- Bestellungen in einem anderen Status lassen sich nicht stornieren.

---

## Geschäftsregeln
- **R1** Jeder Bestandsposten gehört zu genau einem Mitarbeiter und einem Artikel; jeder Artikel hat einen Mindestbestand.
- **R2** Ein Verbrauch muss grösser als 0 sein und darf den vorhandenen Bestand nicht übersteigen.
- **R3** Ein Bestandsposten ist kritisch, sobald die Menge unter dem Mindestbestand liegt.
- **R4** Pro Mitarbeiter und Artikel gibt es höchstens eine laufende Nachbestellung (Offen, In Bearbeitung, Bereit).
- **R5** Stornieren ist nur im Status Offen möglich.
- **R6** Erst die gebuchte Ausgabe erhöht den Bestand; jede Bestandsänderung wird als Materialbewegung protokolliert.
- **R7** Jeder Statuswechsel wird mit Zeitpunkt und Rolle im Verlauf protokolliert; nicht vorgesehene Übergänge werden verhindert.
