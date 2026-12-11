/**
 * Datenzugriff: Laden der Testdaten per fetch und Speichern im localStorage.
 * Enthält keine Fachlogik und keinen DOM-Zugriff.
 */
import { SPEICHER_SCHLUESSEL, TESTDATEN_URL } from "./konstanten.js";

/**
 * Lädt die Testdaten aus der JSON-Datei.
 * @returns {Promise<object>} Datenbestand mit mitarbeiter, artikel, bestaende, bestellungen, bewegungen
 * @throws {Error} wenn die Datei fehlt oder nicht gelesen werden kann
 */
export async function ladeTestdaten() {
  const antwort = await fetch(TESTDATEN_URL, { cache: "no-store" });
  if (!antwort.ok) {
    throw new Error(`Testdaten konnten nicht geladen werden (Status ${antwort.status}).`);
  }
  return antwort.json();
}

/**
 * Liest den gespeicherten Zustand aus dem localStorage.
 * @returns {object|null} gespeicherte Daten oder null, wenn nichts oder Ungültiges gespeichert ist
 */
export function ladeGespeichert() {
  try {
    const text = localStorage.getItem(SPEICHER_SCHLUESSEL);
    return text === null ? null : JSON.parse(text);
  } catch (fehler) {
    console.warn("Gespeicherte Daten unlesbar, Testdaten werden geladen.", fehler);
    return null;
  }
}

/**
 * Speichert den ganzen Datenbestand im localStorage.
 * @param {object} daten aktueller Datenbestand
 */
export function speichere(daten) {
  localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(daten));
}

/** Entfernt die gespeicherten Daten (für «Testdaten zurücksetzen»). */
export function loescheGespeichert() {
  localStorage.removeItem(SPEICHER_SCHLUESSEL);
}
