/**
 * Validierungsregeln für Formulareingaben. Liefert Fehlertexte, keine DOM-Zugriffe.
 */
import { MAX_MENGE } from "./konstanten.js";

/**
 * Prüft eine Mengeneingabe: Pflicht, ganze Zahl, grösser 0, höchstens max.
 * @param {string} eingabe Rohwert aus dem Feld
 * @param {number} [max] obere Grenze
 * @returns {string} Fehlertext oder leerer String
 */
export function pruefeMenge(eingabe, max = MAX_MENGE) {
  if (eingabe.trim() === "") {
    return "Bitte eine Menge eingeben.";
  }
  const zahl = Number(eingabe);
  if (!Number.isInteger(zahl)) {
    return "Bitte eine ganze Zahl eingeben.";
  }
  if (zahl <= 0) {
    return "Die Menge muss grösser als 0 sein.";
  }
  if (zahl > max) {
    return `Höchstens ${max} pro Buchung.`;
  }
  return "";
}

/**
 * Prüft, ob in einer Auswahl etwas gewählt wurde.
 * @param {string} wert gewählter Wert
 * @param {string} bezeichnung z. B. "einen Artikel"
 * @returns {string} Fehlertext oder leerer String
 */
export function pruefeAuswahl(wert, bezeichnung) {
  return wert === "" ? `Bitte ${bezeichnung} auswählen.` : "";
}

/**
 * Prüft Artikel- und Mengenfeld eines Formulars gemeinsam.
 * @param {{artikel:string, menge:string}} werte Rohwerte
 * @returns {Object<string,string>} Fehler je Feldname, leer wenn alles gültig
 */
export function pruefeArtikelUndMenge(werte) {
  const fehler = {};
  const artikelFehler = pruefeAuswahl(werte.artikel, "einen Artikel");
  const mengenFehler = pruefeMenge(werte.menge);
  if (artikelFehler !== "") {
    fehler.artikel = artikelFehler;
  }
  if (mengenFehler !== "") {
    fehler.menge = mengenFehler;
  }
  return fehler;
}
