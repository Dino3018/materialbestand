/**
 * Darstellung: baut Tabellen, Auswahllisten, Meldungen und Dialoge im DOM.
 * Gibt Benutzereingaben ausschliesslich mit textContent bzw. createElement aus.
 */
import { STATUS_TEXT, ROLLE_TEXT, BEWEGUNG_TEXT } from "./konstanten.js";

/**
 * Erzeugt ein Element mit Text und optionaler CSS-Klasse.
 * @param {string} tag HTML-Tag
 * @param {string|number} [text] Textinhalt
 * @param {string} [klasse] CSS-Klasse
 */
export function element(tag, text = "", klasse = "") {
  const knoten = document.createElement(tag);
  knoten.textContent = String(text);
  if (klasse !== "") {
    knoten.className = klasse;
  }
  return knoten;
}

/** Formatiert einen ISO-Zeitpunkt als Schweizer Datum mit Uhrzeit. */
export function formatiereZeit(iso) {
  return new Date(iso).toLocaleString("de-CH", { dateStyle: "short", timeStyle: "short" });
}

/**
 * Füllt einen Tabellenkörper; zeigt bei leerer Liste einen Leerzustand (U4.4).
 * Wiederverwendbar für alle Tabellen der Anwendung (U5.4).
 * @param {HTMLElement} tbody Ziel
 * @param {Array} eintraege Daten
 * @param {number} spalten Anzahl Spalten für den Leerzustand
 * @param {string} leerText Text bei leerer Liste
 * @param {(eintrag:any) => Array<HTMLElement|string|number>} zellen liefert die Zellinhalte
 */
export function fuelleTabelle(tbody, eintraege, spalten, leerText, zellen) {
  tbody.replaceChildren();
  if (eintraege.length === 0) {
    const zeile = document.createElement("tr");
    const zelle = element("td", leerText, "leer");
    zelle.colSpan = spalten;
    zeile.append(zelle);
    tbody.append(zeile);
    return;
  }
  for (const eintrag of eintraege) {
    const zeile = document.createElement("tr");
    for (const inhalt of zellen(eintrag)) {
      const zelle = document.createElement("td");
      zelle.append(inhalt instanceof Node ? inhalt : element("span", inhalt));
      zeile.append(zelle);
    }
    tbody.append(zeile);
  }
}

/**
 * Füllt eine Auswahlliste mit Optionen.
 * @param {HTMLSelectElement} auswahl Ziel
 * @param {Array<{wert:string, text:string}>} optionen Optionen
 * @param {string} [platzhalter] erste, leere Option
 */
export function fuelleAuswahl(auswahl, optionen, platzhalter = "") {
  const bisher = auswahl.value;
  auswahl.replaceChildren();
  if (platzhalter !== "") {
    auswahl.append(new Option(platzhalter, ""));
  }
  for (const option of optionen) {
    auswahl.append(new Option(option.text, option.wert));
  }
  if (optionen.some((o) => o.wert === bisher)) {
    auswahl.value = bisher;
  }
}

/** Abzeichen für den Status einer Bestellung. */
export function statusAbzeichen(status) {
  return element("span", STATUS_TEXT[status], `abzeichen status-${status.toLowerCase()}`);
}

/** Abzeichen «kritisch» oder «ok» für einen Bestandsposten. */
export function bestandAbzeichen(kritisch) {
  return kritisch ? element("span", "kritisch", "abzeichen kritisch") : element("span", "ok", "abzeichen ok");
}

/**
 * Erzeugt einen Aktionsknopf; die Aktion wird über data-Attribute ausgewertet.
 * @param {string} text Beschriftung
 * @param {string} aktion z. B. "status", "detail"
 * @param {Object<string,string>} daten weitere data-Attribute
 */
export function aktionsKnopf(text, aktion, daten = {}) {
  const knopf = element("button", text, "knopf knopf-klein");
  knopf.type = "button";
  knopf.dataset.aktion = aktion;
  Object.assign(knopf.dataset, daten);
  return knopf;
}

/** Gruppiert mehrere Knöpfe in einer Zelle. */
export function knopfGruppe(knoepfe) {
  const gruppe = element("div", "", "knopfgruppe");
  gruppe.append(...knoepfe);
  return gruppe;
}

/**
 * Zeigt eine Rückmeldung nach einer Aktion (G5.5).
 * @param {string} text Meldung
 * @param {"erfolg"|"fehler"|"info"} [art] Darstellung
 */
export function zeigeRueckmeldung(text, art = "erfolg") {
  const ziel = document.querySelector("#rueckmeldung");
  ziel.textContent = text;
  ziel.className = `rueckmeldung rueckmeldung-${art}`;
}

/**
 * Zeigt Fehlermeldungen direkt bei den Feldern eines Formulars an (U4.2).
 * @param {HTMLFormElement} formular Formular
 * @param {Object<string,string>} fehler Fehlertext je Feldname
 */
export function zeigeFeldfehler(formular, fehler) {
  for (const feld of formular.querySelectorAll("input, select")) {
    const meldung = document.getElementById(feld.getAttribute("aria-describedby") ?? "");
    const text = fehler[feld.name] ?? "";
    if (meldung !== null) {
      meldung.textContent = text;
    }
    feld.setAttribute("aria-invalid", text === "" ? "false" : "true");
  }
  const erstesFehlerfeld = formular.querySelector('[aria-invalid="true"]');
  if (erstesFehlerfeld !== null) {
    erstesFehlerfeld.focus();
  }
}

/** Setzt die Kennzahlen der Auswertung. */
export function zeigeKennzahlen(werte) {
  document.querySelector("#kz-laufend").textContent = String(werte.laufend);
  document.querySelector("#kz-kritisch").textContent = String(werte.kritisch);
  document.querySelector("#kz-verbraucht").textContent = String(werte.verbraucht);
}

/**
 * Füllt den Detaildialog einer Bestellung mit Daten und Statusverlauf (U2.4).
 * @param {object} bestellung Bestellung
 * @param {{artikel:string, mitarbeiter:string}} namen Anzeigenamen
 */
export function zeigeDetail(bestellung, namen) {
  document.querySelector("#detail-titel").textContent = `Bestellung ${bestellung.id}`;
  const daten = document.querySelector("#detail-daten");
  daten.replaceChildren();
  const felder = [
    ["Mitarbeiter", namen.mitarbeiter],
    ["Artikel", namen.artikel],
    ["Menge", bestellung.menge],
    ["Status", STATUS_TEXT[bestellung.status]],
  ];
  for (const [begriff, wert] of felder) {
    daten.append(element("dt", begriff), element("dd", wert));
  }
  const verlauf = document.querySelector("#detail-verlauf");
  verlauf.replaceChildren();
  for (const eintrag of bestellung.verlauf) {
    const von = eintrag.von === null ? "erstellt" : STATUS_TEXT[eintrag.von];
    const text = `${formatiereZeit(eintrag.zeit)} · ${ROLLE_TEXT[eintrag.rolle]} · ${von} → ${STATUS_TEXT[eintrag.nach]}`;
    verlauf.append(element("li", text));
  }
  document.querySelector("#detail").showModal();
}

/** Text einer Bewegungsart. */
export function bewegungText(art) {
  return BEWEGUNG_TEXT[art];
}

/**
 * Zeigt den Lade- bzw. Fehlerzustand beim Start (U3.5, U4.5).
 * @param {"laden"|"fehler"|"fertig"} zustand aktueller Zustand
 * @param {string} [text] Fehlertext
 */
export function zeigeLadezustand(zustand, text = "") {
  document.querySelector("#ladezustand").hidden = zustand !== "laden";
  document.querySelector("#ladefehler").hidden = zustand !== "fehler";
  document.querySelector("#ladefehler-text").textContent = text;
  document.querySelector("#auswertung").hidden = zustand !== "fertig";
}
