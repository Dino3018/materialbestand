/**
 * Zentrale Konstanten: Status, Rollen, zulässige Übergänge und feste Werte.
 * Alle anderen Module importieren diese Werte, damit keine Status-Texte verstreut sind.
 */

/** Fachliche Status einer Nachbestellung (gemäss UML-Zustandsdiagramm). */
export const STATUS = Object.freeze({
  OFFEN: "OFFEN",
  IN_BEARBEITUNG: "IN_BEARBEITUNG",
  BEREIT: "BEREIT",
  AUSGEGEBEN: "AUSGEGEBEN",
  STORNIERT: "STORNIERT",
});

/** Anzeigetexte der Status. */
export const STATUS_TEXT = Object.freeze({
  OFFEN: "Offen",
  IN_BEARBEITUNG: "In Bearbeitung",
  BEREIT: "Bereit",
  AUSGEGEBEN: "Ausgegeben",
  STORNIERT: "Storniert",
});

/** Status, in denen eine Bestellung noch läuft (Regel R4). */
export const LAUFENDE_STATUS = Object.freeze([STATUS.OFFEN, STATUS.IN_BEARBEITUNG, STATUS.BEREIT]);

/** Rollen der Anwendung. */
export const ROLLE = Object.freeze({
  AUSSENDIENST: "AUSSENDIENST",
  LAGER: "LAGER",
  TEAMLEITUNG: "TEAMLEITUNG",
});

/** Anzeigetexte der Rollen. */
export const ROLLE_TEXT = Object.freeze({
  AUSSENDIENST: "Aussendienst",
  LAGER: "Lager",
  TEAMLEITUNG: "Teamleitung",
});

/** Zulässige Übergänge: von → nach, auslösende Aktion und berechtigte Rolle. */
export const UEBERGAENGE = Object.freeze([
  { von: STATUS.OFFEN, nach: STATUS.IN_BEARBEITUNG, aktion: "Übernehmen", rolle: ROLLE.LAGER },
  { von: STATUS.OFFEN, nach: STATUS.STORNIERT, aktion: "Stornieren", rolle: ROLLE.AUSSENDIENST },
  { von: STATUS.IN_BEARBEITUNG, nach: STATUS.BEREIT, aktion: "Bereitstellen", rolle: ROLLE.LAGER },
  { von: STATUS.BEREIT, nach: STATUS.AUSGEGEBEN, aktion: "Ausgeben", rolle: ROLLE.LAGER },
]);

/** Arten von Materialbewegungen (Historie, US10). */
export const BEWEGUNG = Object.freeze({
  VERBRAUCH: "VERBRAUCH",
  AUSGABE: "AUSGABE",
  ZUORDNUNG: "ZUORDNUNG",
});

/** Anzeigetexte der Bewegungsarten. */
export const BEWEGUNG_TEXT = Object.freeze({
  VERBRAUCH: "Verbrauch",
  AUSGABE: "Ausgabe (Nachbestellung)",
  ZUORDNUNG: "Zuordnung durch Lager",
});

export const SPEICHER_SCHLUESSEL = "materialbestand-v1";
export const TESTDATEN_URL = "data/testdaten.json";
export const MAX_MENGE = 500;
