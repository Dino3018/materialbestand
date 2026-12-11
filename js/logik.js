/**
 * Prozess- und Zustandslogik: Bestände, Verbrauch, Nachbestellungen und Statusübergänge.
 * Arbeitet nur auf dem Datenobjekt, ohne DOM und ohne Speicherzugriff.
 */
import { STATUS, LAUFENDE_STATUS, UEBERGAENGE, BEWEGUNG, ROLLE } from "./konstanten.js";

/** Fachlicher Fehler mit optionalem Feldnamen für die Anzeige beim Feld. */
export class FachFehler extends Error {
  constructor(meldung, feld = "") {
    super(meldung);
    this.feld = feld;
  }
}

/**
 * Erzeugt eine neue, eindeutige ID mit Präfix.
 * @param {string} praefix z. B. "B" für Bestellung
 * @param {Array<{id:string}>} liste vorhandene Einträge
 */
export function neueId(praefix, liste) {
  const hoechste = liste.reduce((max, eintrag) => {
    const nummer = Number(eintrag.id.slice(praefix.length));
    return Number.isNaN(nummer) ? max : Math.max(max, nummer);
  }, 0);
  return `${praefix}${hoechste + 1}`;
}

/** Sucht einen Artikel per ID. */
export function findeArtikel(daten, artikelId) {
  return daten.artikel.find((artikel) => artikel.id === artikelId);
}

/** Sucht einen Mitarbeiter per ID. */
export function findeMitarbeiter(daten, mitarbeiterId) {
  return daten.mitarbeiter.find((person) => person.id === mitarbeiterId);
}

/** Sucht den Bestandsposten eines Mitarbeiters für einen Artikel. */
export function findePosten(daten, mitarbeiterId, artikelId) {
  return daten.bestaende.find((p) => p.mitarbeiterId === mitarbeiterId && p.artikelId === artikelId);
}

/** Regel R3: kritisch, sobald die Menge unter dem Mindestbestand liegt. */
export function istKritisch(daten, posten) {
  return posten.menge < findeArtikel(daten, posten.artikelId).mindestbestand;
}

/**
 * Liefert Bestandszeilen mit Artikel, Mitarbeiter und Kritisch-Kennzeichen.
 * @param {object} daten Datenbestand
 * @param {string} [mitarbeiterId] nur Bestände dieses Mitarbeiters; leer = alle
 */
export function bestandsZeilen(daten, mitarbeiterId = "") {
  return daten.bestaende
    .filter((p) => mitarbeiterId === "" || p.mitarbeiterId === mitarbeiterId)
    .map((posten) => ({
      posten,
      artikel: findeArtikel(daten, posten.artikelId),
      mitarbeiter: findeMitarbeiter(daten, posten.mitarbeiterId),
      kritisch: istKritisch(daten, posten),
    }));
}

/** Protokolliert eine Materialbewegung (US10). */
function protokolliereBewegung(daten, art, mitarbeiterId, artikelId, menge) {
  daten.bewegungen.push({
    id: neueId("V", daten.bewegungen),
    zeit: new Date().toISOString(),
    art,
    mitarbeiterId,
    artikelId,
    menge,
  });
}

/**
 * Bucht einen Verbrauch (US02, Regel R2).
 * @returns {{kritisch:boolean, posten:object}} neuer Stand des Postens
 * @throws {FachFehler} bei unzulässiger Menge
 */
export function bucheVerbrauch(daten, mitarbeiterId, artikelId, menge) {
  const posten = findePosten(daten, mitarbeiterId, artikelId);
  if (posten === undefined) {
    throw new FachFehler("Dieser Artikel ist nicht in Ihrem Bestand.", "artikel");
  }
  if (menge > posten.menge) {
    throw new FachFehler(`Nur ${posten.menge} vorhanden – Sie können nicht mehr abbuchen.`, "menge");
  }
  posten.menge -= menge;
  protokolliereBewegung(daten, BEWEGUNG.VERBRAUCH, mitarbeiterId, artikelId, -menge);
  return { kritisch: istKritisch(daten, posten), posten };
}

/** Erhöht einen Bestand und legt den Posten bei Bedarf neu an (Regel R6). */
export function erhoeheBestand(daten, mitarbeiterId, artikelId, menge, art = BEWEGUNG.ZUORDNUNG) {
  let posten = findePosten(daten, mitarbeiterId, artikelId);
  if (posten === undefined) {
    posten = { id: neueId("P", daten.bestaende), mitarbeiterId, artikelId, menge: 0 };
    daten.bestaende.push(posten);
  }
  posten.menge += menge;
  protokolliereBewegung(daten, art, mitarbeiterId, artikelId, menge);
  return posten;
}

/** Liefert die laufende Bestellung eines Mitarbeiters für einen Artikel (Regel R4). */
export function laufendeBestellung(daten, mitarbeiterId, artikelId) {
  return daten.bestellungen.find(
    (b) => b.mitarbeiterId === mitarbeiterId && b.artikelId === artikelId && LAUFENDE_STATUS.includes(b.status)
  );
}

/** Fügt der Bestellung einen Verlaufseintrag hinzu (Regel R7, U2.4). */
function protokolliereStatus(bestellung, von, nach, rolle) {
  bestellung.verlauf.push({ zeit: new Date().toISOString(), rolle, von, nach });
}

/**
 * Erstellt eine Nachbestellung im Status Offen (US03).
 * @throws {FachFehler} wenn bereits eine laufende Bestellung für den Artikel existiert
 */
export function erstelleNachbestellung(daten, mitarbeiterId, artikelId, menge) {
  if (laufendeBestellung(daten, mitarbeiterId, artikelId) !== undefined) {
    throw new FachFehler("Für diesen Artikel läuft bereits eine Bestellung.", "artikel");
  }
  const bestellung = {
    id: neueId("B", daten.bestellungen),
    mitarbeiterId,
    artikelId,
    menge,
    status: STATUS.OFFEN,
    erstellt: new Date().toISOString(),
    verlauf: [],
  };
  protokolliereStatus(bestellung, null, STATUS.OFFEN, ROLLE.AUSSENDIENST);
  daten.bestellungen.push(bestellung);
  return bestellung;
}

/** Sucht eine Bestellung per ID. */
export function findeBestellung(daten, bestellId) {
  return daten.bestellungen.find((b) => b.id === bestellId);
}

/** Liefert die Übergänge, die diese Rolle bei dieser Bestellung auslösen darf. */
export function erlaubteUebergaenge(bestellung, rolle) {
  return UEBERGAENGE.filter((u) => u.von === bestellung.status && u.rolle === rolle);
}

/**
 * Ändert den Status einer Bestellung, nur entlang eines zulässigen Übergangs.
 * Beim Übergang nach «Ausgegeben» wird der Bestand des Mitarbeiters erhöht.
 * @throws {FachFehler} bei unzulässigem Übergang oder fehlender Berechtigung
 */
export function aendereStatus(daten, bestellId, nach, rolle) {
  const bestellung = findeBestellung(daten, bestellId);
  if (bestellung === undefined) {
    throw new FachFehler("Bestellung nicht gefunden.");
  }
  const uebergang = erlaubteUebergaenge(bestellung, rolle).find((u) => u.nach === nach);
  if (uebergang === undefined) {
    throw new FachFehler("Dieser Statuswechsel ist nicht zulässig.");
  }
  const von = bestellung.status;
  bestellung.status = nach;
  protokolliereStatus(bestellung, von, nach, rolle);
  if (nach === STATUS.AUSGEGEBEN) {
    erhoeheBestand(daten, bestellung.mitarbeiterId, bestellung.artikelId, bestellung.menge, BEWEGUNG.AUSGABE);
  }
  return bestellung;
}

/**
 * Ändert die Menge einer eigenen, noch offenen Bestellung (Bearbeiten, U3.2).
 * @throws {FachFehler} wenn die Bestellung nicht mehr offen ist oder nicht dem Mitarbeiter gehört
 */
export function aendereBestellmenge(daten, bestellId, menge, mitarbeiterId) {
  const bestellung = findeBestellung(daten, bestellId);
  if (bestellung === undefined || bestellung.mitarbeiterId !== mitarbeiterId) {
    throw new FachFehler("Sie können nur eigene Bestellungen bearbeiten.");
  }
  if (bestellung.status !== STATUS.OFFEN) {
    throw new FachFehler("Nur offene Bestellungen können bearbeitet werden.", "menge");
  }
  bestellung.menge = menge;
  return bestellung;
}

/**
 * Filtert Bestellungen kombiniert nach Status und Mitarbeiter (U3.3).
 * @param {Array} bestellungen Liste
 * @param {{status:string, mitarbeiterId:string}} kriterien leere Werte = kein Filter
 */
export function filtereBestellungen(bestellungen, kriterien) {
  return bestellungen.filter(
    (b) =>
      (kriterien.status === "" || b.status === kriterien.status) &&
      (kriterien.mitarbeiterId === "" || b.mitarbeiterId === kriterien.mitarbeiterId)
  );
}

/** Sortiert eine Kopie der Bestellungen nach Datum (neueste zuerst) oder Menge. */
export function sortiereBestellungen(bestellungen, feld) {
  const kopie = [...bestellungen];
  if (feld === "menge") {
    return kopie.sort((a, b) => b.menge - a.menge);
  }
  return kopie.sort((a, b) => b.erstellt.localeCompare(a.erstellt));
}

/**
 * Fachliche Auswertung (U3.4): laufende Bestellungen, kritische Posten, verbrauchte Stückzahl.
 * @param {object} daten Datenbestand
 * @param {string} [mitarbeiterId] nur für diesen Mitarbeiter; leer = alle
 */
export function auswertung(daten, mitarbeiterId = "") {
  const gehoert = (eintrag) => mitarbeiterId === "" || eintrag.mitarbeiterId === mitarbeiterId;
  return {
    laufend: daten.bestellungen.filter((b) => gehoert(b) && LAUFENDE_STATUS.includes(b.status)).length,
    kritisch: daten.bestaende.filter((p) => gehoert(p) && istKritisch(daten, p)).length,
    verbraucht: daten.bewegungen
      .filter((v) => gehoert(v) && v.art === BEWEGUNG.VERBRAUCH)
      .reduce((summe, v) => summe + Math.abs(v.menge), 0),
  };
}

/** Bewegungen, optional für einen Mitarbeiter, neueste zuerst (US10). */
export function bewegungsListe(daten, mitarbeiterId = "") {
  return daten.bewegungen
    .filter((v) => mitarbeiterId === "" || v.mitarbeiterId === mitarbeiterId)
    .sort((a, b) => b.zeit.localeCompare(a.zeit));
}
