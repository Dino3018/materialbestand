/**
 * Steuerung: verbindet Ereignisse der Oberfläche mit Logik, Datenzugriff und Darstellung.
 * Enthält selbst keine Fachregeln und keinen direkten Speicherzugriff.
 */
import { ROLLE, ROLLE_TEXT, STATUS, STATUS_TEXT } from "./konstanten.js";
import { ladeTestdaten, ladeGespeichert, speichere, loescheGespeichert } from "./daten.js";
import * as logik from "./logik.js";
import { pruefeArtikelUndMenge, pruefeAuswahl, pruefeMenge } from "./validierung.js";
import * as ansicht from "./ansicht.js";

const NAVIGATION = {
  AUSSENDIENST: [["#mein-bestand", "Bestand"], ["#verbrauch", "Verbrauch"], ["#nachbestellen", "Nachbestellen"], ["#meine-bestellungen", "Bestellungen"]],
  LAGER: [["#lager-bestellungen", "Bestellungen"], ["#zuordnen", "Zuordnen"], ["#lager-bestaende", "Bestände"]],
  TEAMLEITUNG: [["#kritische", "Kritisch"], ["#uebersicht", "Übersicht"], ["#bewegungen", "Bewegungen"]],
};

const sitzung = { daten: null, rolle: ROLLE.AUSSENDIENST, mitarbeiterId: "" };
const $ = (selektor) => document.querySelector(selektor);

/** Speichert und zeichnet die Oberfläche neu. */
function speichereUndZeichne() {
  speichere(sitzung.daten);
  zeichne();
}

/** Anzeigenamen von Artikel und Mitarbeiter einer Bestellung oder eines Postens. */
function namen(eintrag) {
  const artikel = logik.findeArtikel(sitzung.daten, eintrag.artikelId);
  const person = logik.findeMitarbeiter(sitzung.daten, eintrag.mitarbeiterId);
  return { artikel: artikel.name, einheit: artikel.einheit, mitarbeiter: person.name };
}

/** Optionen für Auswahllisten. */
function artikelOptionen(posten = sitzung.daten.artikel.map((a) => ({ artikelId: a.id }))) {
  return posten.map((p) => {
    const artikel = logik.findeArtikel(sitzung.daten, p.artikelId);
    return { wert: artikel.id, text: `${artikel.name} (${artikel.einheit})` };
  });
}

function mitarbeiterOptionen() {
  return sitzung.daten.mitarbeiter.map((m) => ({ wert: m.id, text: m.name }));
}

/** Rollenwahl in der Kopfzeile: jede Aussendienst-Person einzeln, dazu Lager und Teamleitung. */
function fuelleRollenwahl() {
  const optionen = sitzung.daten.mitarbeiter.map((m) => ({ wert: `${ROLLE.AUSSENDIENST}|${m.id}`, text: `${ROLLE_TEXT.AUSSENDIENST} – ${m.name}` }));
  optionen.push({ wert: `${ROLLE.LAGER}|`, text: ROLLE_TEXT.LAGER }, { wert: `${ROLLE.TEAMLEITUNG}|`, text: ROLLE_TEXT.TEAMLEITUNG });
  ansicht.fuelleAuswahl($("#rolle"), optionen);
  $("#rolle").value = `${sitzung.rolle}|${sitzung.mitarbeiterId}`;
}

/** Zeigt nur die Ansicht der aktuellen Rolle und deren Navigation. */
function zeigeRollenansicht() {
  for (const rolle of Object.values(ROLLE)) {
    $(`#ansicht-${rolle}`).hidden = rolle !== sitzung.rolle;
  }
  const liste = $("#navigation-liste");
  liste.replaceChildren();
  for (const [ziel, text] of NAVIGATION[sitzung.rolle]) {
    const link = ansicht.element("a", text);
    link.href = ziel;
    const punkt = document.createElement("li");
    punkt.append(link);
    liste.append(punkt);
  }
}

/** Ansicht Aussendienst: eigener Bestand, Formulare, eigene Bestellungen. */
function zeichneAussendienst() {
  const suche = $("#suche").value.trim().toLowerCase();
  const nurKritisch = $("#nur-kritisch").checked;
  const zeilen = logik.bestandsZeilen(sitzung.daten, sitzung.mitarbeiterId)
    .filter((z) => z.artikel.name.toLowerCase().includes(suche) && (!nurKritisch || z.kritisch));
  ansicht.fuelleTabelle($("#tabelle-mein-bestand"), zeilen, 5, "Keine passenden Artikel in Ihrem Bestand.", (z) => [
    z.artikel.name, z.posten.menge, z.artikel.einheit, z.artikel.mindestbestand, ansicht.bestandAbzeichen(z.kritisch),
  ]);
  const eigene = logik.bestandsZeilen(sitzung.daten, sitzung.mitarbeiterId).map((z) => z.posten);
  ansicht.fuelleAuswahl($("#verbrauch-artikel"), artikelOptionen(eigene), "– Artikel wählen –");
  ansicht.fuelleAuswahl($("#bestell-artikel"), artikelOptionen(), "– Artikel wählen –");
  const bestellungen = logik.sortiereBestellungen(logik.filtereBestellungen(sitzung.daten.bestellungen, { status: "", mitarbeiterId: sitzung.mitarbeiterId }), "datum");
  ansicht.fuelleTabelle($("#tabelle-meine-bestellungen"), bestellungen, 6, "Noch keine Nachbestellungen. Nutzen Sie «Material nachbestellen».", (b) => [
    b.id, namen(b).artikel, b.menge, ansicht.formatiereZeit(b.erstellt), ansicht.statusAbzeichen(b.status), aktionenFuer(b),
  ]);
}

/** Aktionsknöpfe einer Bestellung: nur zulässige Übergänge der aktuellen Rolle. */
function aktionenFuer(bestellung) {
  const knoepfe = logik.erlaubteUebergaenge(bestellung, sitzung.rolle).map((u) =>
    ansicht.aktionsKnopf(u.aktion, "status", { id: bestellung.id, nach: u.nach })
  );
  if (sitzung.rolle === ROLLE.AUSSENDIENST && bestellung.status === STATUS.OFFEN) {
    knoepfe.push(ansicht.aktionsKnopf("Menge ändern", "bearbeiten", { id: bestellung.id }));
  }
  knoepfe.push(ansicht.aktionsKnopf("Verlauf", "detail", { id: bestellung.id }));
  return ansicht.knopfGruppe(knoepfe);
}

/** Ansicht Lager: Bestellungen filtern/sortieren, Material zuordnen, Bestände pro Mitarbeiter. */
function zeichneLager() {
  ansicht.fuelleAuswahl($("#filter-status"), Object.values(STATUS).map((s) => ({ wert: s, text: STATUS_TEXT[s] })), "Alle Status");
  ansicht.fuelleAuswahl($("#filter-mitarbeiter"), mitarbeiterOptionen(), "Alle Mitarbeiter");
  const kriterien = { status: $("#filter-status").value, mitarbeiterId: $("#filter-mitarbeiter").value };
  const liste = logik.sortiereBestellungen(logik.filtereBestellungen(sitzung.daten.bestellungen, kriterien), $("#sortierung").value);
  ansicht.fuelleTabelle($("#tabelle-lager-bestellungen"), liste, 7, "Keine Nachbestellungen für diese Auswahl.", (b) => [
    b.id, namen(b).mitarbeiter, namen(b).artikel, b.menge, ansicht.formatiereZeit(b.erstellt), ansicht.statusAbzeichen(b.status), aktionenFuer(b),
  ]);
  ansicht.fuelleAuswahl($("#zuordnen-mitarbeiter"), mitarbeiterOptionen(), "– Mitarbeiter wählen –");
  ansicht.fuelleAuswahl($("#zuordnen-artikel"), artikelOptionen(), "– Artikel wählen –");
  ansicht.fuelleAuswahl($("#lager-bestand-mitarbeiter"), mitarbeiterOptionen());
  const zeilen = logik.bestandsZeilen(sitzung.daten, $("#lager-bestand-mitarbeiter").value);
  ansicht.fuelleTabelle($("#tabelle-lager-bestaende"), zeilen, 4, "Dieser Mitarbeiter hat noch kein Material.", (z) => [
    z.artikel.name, z.posten.menge, z.artikel.einheit, ansicht.bestandAbzeichen(z.kritisch),
  ]);
}

/** Ansicht Teamleitung: kritische Bestände, Gesamtübersicht, Bewegungen (nur lesen). */
function zeichneTeamleitung() {
  const alle = logik.bestandsZeilen(sitzung.daten);
  ansicht.fuelleTabelle($("#tabelle-kritische"), alle.filter((z) => z.kritisch), 4, "Zurzeit gibt es keine kritischen Bestände.", (z) => [
    z.mitarbeiter.name, z.artikel.name, `${z.posten.menge} ${z.artikel.einheit}`, z.artikel.mindestbestand,
  ]);
  ansicht.fuelleTabelle($("#tabelle-uebersicht"), alle, 4, "Noch kein Material verteilt.", (z) => [
    z.mitarbeiter.name, z.artikel.name, `${z.posten.menge} ${z.artikel.einheit}`, ansicht.bestandAbzeichen(z.kritisch),
  ]);
  ansicht.fuelleAuswahl($("#bewegung-mitarbeiter"), mitarbeiterOptionen(), "Alle Mitarbeiter");
  const bewegungen = logik.bewegungsListe(sitzung.daten, $("#bewegung-mitarbeiter").value);
  ansicht.fuelleTabelle($("#tabelle-bewegungen"), bewegungen, 5, "Noch keine Materialbewegungen.", (v) => [
    ansicht.formatiereZeit(v.zeit), namen(v).mitarbeiter, namen(v).artikel, ansicht.bewegungText(v.art), v.menge > 0 ? `+${v.menge}` : v.menge,
  ]);
}

/** Zeichnet die ganze Oberfläche für die aktuelle Rolle neu. */
function zeichne() {
  zeigeRollenansicht();
  const eigeneId = sitzung.rolle === ROLLE.AUSSENDIENST ? sitzung.mitarbeiterId : "";
  ansicht.zeigeKennzahlen(logik.auswertung(sitzung.daten, eigeneId));
  const zeichner = { AUSSENDIENST: zeichneAussendienst, LAGER: zeichneLager, TEAMLEITUNG: zeichneTeamleitung };
  zeichner[sitzung.rolle]();
}

/**
 * Gemeinsamer Ablauf für alle Formulare: kein Neuladen, kein Doppel-Absenden (U4.3),
 * Fehler beim Feld oder als Rückmeldung.
 * @param {SubmitEvent} event Ereignis
 * @param {(werte:Object<string,string>) => string} verarbeite liefert die Erfolgsmeldung
 */
function verarbeiteFormular(event, verarbeite) {
  event.preventDefault();
  const formular = event.currentTarget;
  if (formular.dataset.beschaeftigt === "ja") {
    return;
  }
  formular.dataset.beschaeftigt = "ja";
  const knopf = formular.querySelector('button[type="submit"]');
  knopf.disabled = true;
  try {
    const werte = Object.fromEntries(new FormData(formular));
    const meldung = verarbeite(werte);
    ansicht.zeigeFeldfehler(formular, {});
    formular.reset();
    speichereUndZeichne();
    ansicht.zeigeRueckmeldung(meldung, "erfolg");
  } catch (fehler) {
    behandleFehler(formular, fehler);
  } finally {
    setTimeout(() => {
      formular.dataset.beschaeftigt = "nein";
      knopf.disabled = false;
    }, 400);
  }
}

/** Zeigt Validierungs- und Fachfehler an; unerwartete Fehler werden weitergeworfen. */
function behandleFehler(formular, fehler) {
  if (fehler instanceof logik.FachFehler) {
    ansicht.zeigeFeldfehler(formular, fehler.feld === "" ? {} : { [fehler.feld]: fehler.message });
    ansicht.zeigeRueckmeldung(fehler.message, "fehler");
    return;
  }
  if (fehler instanceof EingabeFehler) {
    ansicht.zeigeFeldfehler(formular, fehler.felder);
    ansicht.zeigeRueckmeldung("Bitte die markierten Felder korrigieren.", "fehler");
    return;
  }
  throw fehler;
}

/** Fehler mit mehreren Feldmeldungen aus der Validierung. */
class EingabeFehler extends Error {
  constructor(felder) {
    super("Eingabe ungültig");
    this.felder = felder;
  }
}

/** Wirft einen EingabeFehler, wenn die Validierung Fehler gefunden hat. */
function verlangeGueltig(felder) {
  if (Object.keys(felder).length > 0) {
    throw new EingabeFehler(felder);
  }
}

function beiVerbrauch(werte) {
  verlangeGueltig(pruefeArtikelUndMenge(werte));
  const ergebnis = logik.bucheVerbrauch(sitzung.daten, sitzung.mitarbeiterId, werte.artikel, Number(werte.menge));
  const name = namen(ergebnis.posten).artikel;
  return ergebnis.kritisch
    ? `Verbrauch gebucht. ${name} ist jetzt kritisch – bitte nachbestellen.`
    : `Verbrauch gebucht. Neuer Bestand ${name}: ${ergebnis.posten.menge}.`;
}

function beiNachbestellung(werte) {
  verlangeGueltig(pruefeArtikelUndMenge(werte));
  const bestellung = logik.erstelleNachbestellung(sitzung.daten, sitzung.mitarbeiterId, werte.artikel, Number(werte.menge));
  return `Nachbestellung ${bestellung.id} gespeichert – Status «${STATUS_TEXT[bestellung.status]}».`;
}

function beiZuordnung(werte) {
  const felder = pruefeArtikelUndMenge(werte);
  const mitarbeiterFehler = pruefeAuswahl(werte.mitarbeiter, "einen Mitarbeiter");
  if (mitarbeiterFehler !== "") {
    felder.mitarbeiter = mitarbeiterFehler;
  }
  verlangeGueltig(felder);
  const posten = logik.erhoeheBestand(sitzung.daten, werte.mitarbeiter, werte.artikel, Number(werte.menge));
  const n = namen(posten);
  return `${werte.menge} × ${n.artikel} an ${n.mitarbeiter} zugeordnet. Neuer Bestand: ${posten.menge}.`;
}

function beiBearbeitung(werte) {
  const fehler = pruefeMenge(werte.menge);
  verlangeGueltig(fehler === "" ? {} : { menge: fehler });
  const bestellung = logik.aendereBestellmenge(sitzung.daten, werte.bestellId, Number(werte.menge), sitzung.mitarbeiterId);
  $("#bearbeiten").close();
  return `Menge von Bestellung ${bestellung.id} auf ${bestellung.menge} geändert.`;
}

/** Klicks auf Aktionsknöpfe in Tabellen (Statuswechsel, Verlauf, Bearbeiten). */
function beiTabellenKlick(event) {
  const knopf = event.target.closest("button[data-aktion]");
  if (knopf === null) {
    return;
  }
  const bestellung = logik.findeBestellung(sitzung.daten, knopf.dataset.id);
  if (knopf.dataset.aktion === "detail") {
    ansicht.zeigeDetail(bestellung, namen(bestellung));
  } else if (knopf.dataset.aktion === "bearbeiten") {
    $("#bearbeiten-id").value = bestellung.id;
    $("#bearbeiten-menge").value = String(bestellung.menge);
    $("#bearbeiten").showModal();
  } else if (knopf.dataset.aktion === "status") {
    wechsleStatus(bestellung.id, knopf.dataset.nach);
  }
}

/** Führt einen Statuswechsel aus; unzulässige Wechsel lehnt die Logik ab (U2.2). */
function wechsleStatus(bestellId, nach) {
  try {
    logik.aendereStatus(sitzung.daten, bestellId, nach, sitzung.rolle);
    speichereUndZeichne();
    ansicht.zeigeRueckmeldung(`Bestellung ${bestellId}: Status «${STATUS_TEXT[nach]}».`, "erfolg");
  } catch (fehler) {
    if (!(fehler instanceof logik.FachFehler)) {
      throw fehler;
    }
    ansicht.zeigeRueckmeldung(fehler.message, "fehler");
  }
}

/** Wechselt die Rolle gemäss Auswahl in der Kopfzeile. */
function beiRollenwechsel() {
  const [rolle, mitarbeiterId] = $("#rolle").value.split("|");
  sitzung.rolle = rolle;
  sitzung.mitarbeiterId = mitarbeiterId;
  ansicht.zeigeRueckmeldung(`Ansicht gewechselt: ${$("#rolle").selectedOptions[0].textContent}.`, "info");
  zeichne();
}

/** Registriert alle Ereignis-Handler. */
function verbindeEreignisse() {
  $("#rolle").addEventListener("change", beiRollenwechsel);
  $("#rollenwahl").addEventListener("submit", (event) => event.preventDefault());
  $("#form-verbrauch").addEventListener("submit", (e) => verarbeiteFormular(e, beiVerbrauch));
  $("#form-nachbestellen").addEventListener("submit", (e) => verarbeiteFormular(e, beiNachbestellung));
  $("#form-zuordnen").addEventListener("submit", (e) => verarbeiteFormular(e, beiZuordnung));
  $("#form-bearbeiten").addEventListener("submit", (e) => verarbeiteFormular(e, beiBearbeitung));
  for (const auswahl of ["#suche", "#nur-kritisch", "#filter-status", "#filter-mitarbeiter", "#sortierung", "#lager-bestand-mitarbeiter", "#bewegung-mitarbeiter"]) {
    $(auswahl).addEventListener("input", zeichne);
  }
  $("#bestand-filter").addEventListener("submit", (event) => event.preventDefault());
  $("#lager-filter").addEventListener("submit", (event) => event.preventDefault());
  $("#inhalt").addEventListener("click", beiTabellenKlick);
  $("#detail-schliessen").addEventListener("click", () => $("#detail").close());
  $("#bearbeiten-abbrechen").addEventListener("click", () => $("#bearbeiten").close());
  $("#zuruecksetzen").addEventListener("click", setzeZurueck);
  $("#erneut-laden").addEventListener("click", starte);
}

/** Lädt die Testdaten neu und verwirft alle Änderungen (A14). */
async function setzeZurueck() {
  loescheGespeichert();
  await starte();
  ansicht.zeigeRueckmeldung("Testdaten wurden neu geladen.", "info");
}

/** Startet die Anwendung: gespeicherte Daten oder Testdaten per fetch laden. */
async function starte() {
  ansicht.zeigeLadezustand("laden");
  try {
    sitzung.daten = ladeGespeichert() ?? (await ladeTestdaten());
    speichere(sitzung.daten);
    if (sitzung.mitarbeiterId === "" && sitzung.rolle === ROLLE.AUSSENDIENST) {
      sitzung.mitarbeiterId = sitzung.daten.mitarbeiter[0].id;
    }
    fuelleRollenwahl();
    ansicht.zeigeLadezustand("fertig");
    zeichne();
  } catch (fehler) {
    console.error(fehler);
    ansicht.zeigeLadezustand("fehler", `Die Daten konnten nicht geladen werden. ${fehler.message} Bitte die Anwendung über einen lokalen Webserver starten (siehe README).`);
  }
}

verbindeEreignisse();
starte();
