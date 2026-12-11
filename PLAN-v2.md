# Plan: Website v2 – Impressum, Datenschutz, neuer Aufbau, saubere Bilder, KI

Stand 11.12.2026 · App aktuell **Cal-Nspire 1.10.0** (mit KI-Leiste) · Website https://cal-nspire.swiss-ki.com

**Umgesetzt und live am 11.12.2026.** Entscheidungen: Impressum mit Name, Ort und E-Mail; Supabase-Region Frankfurt (EU);
Hero komplett als Vektor-Illustration; dezente Animationen (aus bei „Bewegung reduzieren“). Illustrationen sind im Code
gezeichnet (`tools/illustrations.js`) und lassen sich in Affinity/Illustrator öffnen.

---

## 1. Ausgangslage

| Thema | Heute | Problem |
|---|---|---|
| Aufbau | 7 nummerierte Abschnitte + Changelog, viel Text | Der Nutzen geht unter, die Seite wirkt lang und technisch |
| Bilder | 3D-Render + App-Screenshots aus dem Demo-Modus | Screenshots wirken „hineinkopiert“, unscharf beim Zoomen, passen nicht zum neuen Icon-Stil |
| KI | kommt auf der Seite nicht vor | Seit 1.9 der stärkste neue Grund, die App zu laden |
| Rechtliches | kein Impressum, keine Datenschutzerklärung | Pflicht (CH: DSG, UWG; für Besucher aus DE/AT zusätzlich DSGVO/Impressumspflicht) |
| Fremde Dienste | Google Fonts, GitHub-API direkt aus dem Browser | Jede Besucher-IP geht an Google und GitHub, das muss erklärt oder vermieden werden |

---

## 2. Neuer Aufbau (Nutzen zuerst)

Von 7 Abschnitten auf 7 klare Blöcke, jeder beantwortet **eine** Frage. Changelog wandert auf eine eigene Seite.

| # | Block | Frage, die er beantwortet | Inhalt |
|---|---|---|---|
| 1 | **Hero** | Was ist das? | „Dein TI-Nspire. Auf dem Computer.“ · ein Satz Nutzen · Download (System erkannt) · Hinweis-Pille „Neu in 1.9: Deine KI erstellt Dokumente für den Rechner →“ · Illustration Rechner ⇄ Computer |
| 2 | **Vier Dinge, die du damit machst** | Was bringt es mir? | 4 Kacheln mit je einer Illustration: Dateien übertragen · Rechner live am Bildschirm · Mit der Klasse teilen · **Mit deiner KI Dokumente erstellen** |
| 3 | **Deine KI. Dein Rechner.** | Was ist das Besondere? | Ablauf als Grafik: PDF/Foto/Word → Claude, ChatGPT oder Gemini → fertige Notes-, Python- oder TI-Basic-Datei → direkt auf den Rechner. Schnellaktionen als Chips. Ehrlich dazu: eigener API-Schlüssel nötig, Kosten meist im Cent-Bereich, Gemini mit Gratis-Kontingent, Schlüssel verschlüsselt, Gespräche bleiben lokal |
| 4 | **Rechner live steuern** | Wie fühlt sich das an? | Grosse Illustration: Rechner schwebend am Bildschirm, Maus, Formel senden, Video aufnehmen |
| 5 | **In 3 Schritten startklar** | Ist das kompliziert? | Laden → Einstecken → Loslegen; kein Treiber, kein Konto, kein Abo |
| 6 | **Download** | Wo bekomme ich es? | Die 3 Karten wie heute, aufgeräumt; Installationshinweise ausklappbar |
| 7 | **FAQ** | Was ist mit …? | Gekürzt auf 8 Fragen, neu: „Was kostet die KI?“, „Welche Daten gehen wohin?“ |
| – | **Footer** | | Impressum · Datenschutz · Änderungen · GitHub · Lizenz · TI-Marken-Hinweis · „Keine Cookies, kein Tracking“ |

Wegfallen bzw. eingedampft: „Alles drin“ (6 Zellen) und „Prinzipien“ (6 Punkte) werden zu einer **Vertrauensleiste** unter dem Hero: Open Source · Kostenlos · macOS & Windows · Keine Cookies · Dateien bleiben bei dir.

Navigation: **Funktionen · KI · Download · FAQ** + Knopf „Herunterladen“.

---

## 3. Bilder: saubere Vektoren statt Screenshots

### Stil (gleich wie das App-Icon)

Tusche-Kontur #141414 · Creme #EFE7D6 · Blau #2D81FF · ein oranger Akzent #FF6A3D · Blueprint-Raster · leicht gedrehte Gegenstände. Auf dem dunklen Hintergrund der Seite stehen die Motive auf blauen oder cremefarbenen Flächen, wie Karten.

### Bildliste

| # | Motiv | Wo |
|---|---|---|
| B1 | Computer-Fenster + Rechner, verbunden mit Kabel, kleine schwebende Karten (USB, Teilen, KI) | Hero |
| B2 | Ordner ⇄ Rechner mit fliegenden .tns-Dokumenten | Kachel „Dateien“ |
| B3 | Rechner-Bildschirm gross im Fenster, Mauszeiger, Formel-Leiste | Kachel + Block „Live steuern“ |
| B4 | Ordner mit Code-Schild „K7F · 29Q“, drei Rechner drumherum | Kachel „Teilen“ |
| B5 | Sprechblase + PDF → Dokument → Rechner, kleines Funkeln | Kachel + Block „KI“ |
| B6 | 3 kleine Schritt-Symbole (Download, USB-Stecker, Haken) | Block „3 Schritte“ |
| B7 | Vereinfachte, gezeichnete App-Ansicht (kein Screenshot): Seitenleiste, Dateiliste, KI-Leiste | Block „KI“, Hintergrund |
| B8 | Teilen-Bild 1200 × 630 mit Icon und Titel | Vorschau in WhatsApp, Teams usw. |

### Werkzeuge

- **Zeichnen als SVG im Code** (wie das App-Icon): exakte Linienstärken, gleiches Raster in allen Bildern, verlustfrei skalierbar, wenige KB gross.
- **Affinity 3.3** (installiert) für den Feinschliff und den Export: Jedes Motiv wird in Affinity geöffnet, Kurven und Abstände werden geprüft, dann folgt der Export als optimiertes SVG und PNG @2x für das Teilen-Bild. Affinity hat keine Schnittstelle für Skripte. Ich bediene es über die Bildschirmsteuerung, oder du übernimmst den Feinschliff selbst.
- Alternative: **Illustrator 2026** (installiert) lässt sich per Skript steuern, z. B. für den Export aller Motive in einem Durchgang.
- Der 3D-Rechner aus Blender fällt weg oder bleibt nur als Variante (siehe Frage 3).

---

## 4. Impressum und Datenschutz

Zwei eigene Seiten: `/impressum` und `/datenschutz`, im selben Design, im Footer verlinkt.

### Impressum (Inhalt)

Verantwortlich (Name bzw. Firma), Adresse, E-Mail, ggf. UID-Nummer · Hinweis „unabhängiges Projekt, nicht mit Texas Instruments verbunden“ · Haftung für Inhalte und Links · Urheberrecht (App: GPL-3.0, Website-Grafiken: Rechte bei dir).

### Datenschutzerklärung (Website **und** App in einem Dokument)

| Bereich | Was passiert | Empfänger / Ort |
|---|---|---|
| Website-Hosting | Server-Protokolle (IP, Zeit, Seite) | Vercel Inc., USA |
| DNS | nur Namensauflösung, kein Proxy | Cloudflare |
| Versionsdaten auf der Seite | heute: Browser fragt GitHub direkt → **neu: über Vercel abgerufen, Besucher-IP geht nicht mehr an GitHub** | GitHub (Microsoft), USA |
| Schriften | heute Google Fonts → **neu: selbst gehostet, kein Google mehr** | – |
| Downloads | Installer kommen von GitHub Releases | GitHub, USA |
| App: Updates | App fragt GitHub nach neuer Version | GitHub, USA |
| App: Geteilte Ordner | Dateien, Ordnername, Code; nach 30 Tagen gelöscht | Supabase (Region offen, siehe Frage 2) |
| App: KI-Leiste | nur wenn genutzt: Nachrichten + Anhänge direkt an den gewählten Anbieter mit **deinem** Schlüssel; Schlüssel verschlüsselt lokal, Verlauf lokal | Anthropic, OpenAI oder Google, USA |
| Cookies / Tracking | keine | – |
| Rechte | Auskunft, Berichtigung, Löschung, Beschwerde (EDÖB, bzw. Aufsichtsbehörde in der EU) | – |

Beides schreibe ich nach Schweizer DSG und so, dass es für Besucher aus der EU (DSGVO) passt. **Hinweis:** Das ist eine sorgfältige Vorlage, keine Rechtsberatung. Für ein Schulprojekt üblich und ausreichend; bei kommerzieller Nutzung kurz prüfen lassen.

---

## 5. Technik nebenbei

- **Schriften selbst hosten** (Archivo, Inter, Geist Mono als woff2) → kein Google, schneller.
- **`/api/release`** als kleine Vercel-Funktion mit 10 Minuten Zwischenspeicher → Datenschutz + kein GitHub-Limit (60 Abfragen pro Stunde und IP).
- **Changelog** als eigene Seite `/aenderungen`, aus `CHANGELOG.md` erzeugt.
- **Saubere Adressen** (`/impressum` statt `/impressum.html`) über `vercel.json`.
- Ziel: Lighthouse ≥ 95 in allen Kategorien, Seite < 500 KB ohne Downloads.

---

## 6. Reihenfolge

| # | Schritt | Wer |
|---|---|---|
| 1 | Angaben fürs Impressum, Supabase-Region, Entscheidungen unten | **du** |
| 2 | Impressum + Datenschutz, Schriften lokal, `/api/release` (rechtlich sauber, sofort live) | ich |
| 3 | Illustrationen B1–B8 als SVG, Übersichtsblatt zum Abnehmen | ich |
| 4 | Feinschliff und Export in Affinity | ich (Bildschirmsteuerung) oder du |
| 5 | Neuer Aufbau der Seite mit KI-Block, Texte | ich |
| 6 | Prüfen: Handy/Desktop, Hell/Dunkel des Systems, Lighthouse, alle Links | ich |
