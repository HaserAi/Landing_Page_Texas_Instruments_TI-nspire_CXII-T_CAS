# Plan: Name, Logo und Einstellungen der App

Stand 11.12.2026 · betrifft die App (Repo `HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS`, aktuell 1.7.0) und diese Landing Page.
Konzeptskizzen: [`konzepte.html`](konzepte.html).

**Entschieden (11.12.2026):** Name **Cal-Nspire**, Logo-Richtung **A** (Blueprint-Rechner). Umgesetzt im App-Repo auf dem Branch `cal-nspire` (Version 1.8.0, noch nicht veröffentlicht).

---

## 1. Name

**Empfehlung: Cal-Nspire**

- Passt zur Domain `cal-nspire.swiss-ki.com`: Name und Adresse sind gleich, das merkt man sich.
- Kurz, sagt „Rechner“ (Cal) und für welches Gerät (Nspire).
- Schreibweise überall gleich: **Cal-Nspire** im Text, `CAL-NSPIRE` in der Mono-Schrift (Buttons, Eyebrows), `cal-nspire` in Adressen.
- Der Hinweis „TI-Nspire ist eine Marke von Texas Instruments … nicht verbunden“ bleibt im Footer, im „Über“-Dialog und in der README. Kein TI-Logo, keine TI-Schrift.
- Risiko: „Nspire“ ist ein Markenname von TI. Für ein kostenloses Open-Source-Projekt üblich, bei einer späteren kommerziellen Version sollte der Name neu geprüft werden.

Alternativen, falls ihr den Markennamen nicht im App-Namen wollt (vorher auf Verfügbarkeit prüfen):

| Name | Idee |
|---|---|
| **CalcBridge** | Brücke zwischen Rechner und Computer |
| **Cal-Link** | kurz, gleiches Muster wie Cal-Nspire, ohne Marke |

### Was die Umbenennung technisch auslöst (App 1.8.0)

| Stelle | Heute | Neu | Achtung |
|---|---|---|---|
| `productName`, DMG-Titel, Startmenü-Verknüpfung | Nspire Datei-Manager | Cal-Nspire | |
| Dateinamen der Downloads (`artifactName`) | `Nspire-Datei-Manager-1.7.0-mac-arm64.dmg` | `Cal-Nspire-1.8.0-mac-arm64.dmg` | **Updater sucht exakt den alten Namen** (`electron/updates.js` Z. 44) |
| `appId` | `io.github.haserai.nspire-datei-manager` | **bleibt** | sonst sieht Windows eine neue App und installiert doppelt |
| Einstellungsordner (`userData`) | `…/Nspire Datei-Manager/einstellungen.json` | `…/Cal-Nspire/` | ohne Übernahme gehen Arbeitsordner, geteilte Ordner (Codes!) und Lösch-Schlüssel verloren |
| macOS-Programm | `Nspire Datei-Manager.app` | `Cal-Nspire.app` | der Updater tauscht die App am alten Pfad aus |
| Menüs, Fenstertitel, „Über“-Dialog, README | „Nspire Datei-Manager“ | „Cal-Nspire“ | |
| GitHub-Repo-Name | bleibt | bleibt | Umbenennen ist nicht nötig |

Lösungen:

1. **Update-Brücke:** Release 1.8.0 lädt jede Datei zweimal hoch, unter dem alten und dem neuen Namen. Dann finden alte 1.7.0-Apps das Update, neue Apps suchen den neuen Namen und den alten als Ersatz. Die doppelten Dateien fallen nach 2–3 Versionen weg.
2. **Einstellungen übernehmen:** Beim ersten Start von 1.8.0 den alten Ordner `Nspire Datei-Manager` in den neuen kopieren, falls dort noch keine `einstellungen.json` liegt.
3. **macOS:** Beim Austausch die App gleich als `Cal-Nspire.app` ablegen und die alte entfernen. Ein Dock-Eintrag muss danach einmal neu gesetzt werden, das steht in den Release-Notes.
4. **Windows:** Gleiche `appId` = Update über die bestehende Installation. Verknüpfungen bekommen den neuen Namen. Das muss getestet werden (Update von 1.7.0 auf 1.8.0).

---

## 2. Logo / App-Icon

### Stil (von den Artcraft-App-Icons abgeleitet)

- Abgerundetes Quadrat in **einer** kräftigen Farbe, bei CadCraft mit technischem Raster dahinter.
- **Ein** Gegenstand, gross und leicht gedreht, mit **dicker schwarzer Kontur** (ca. 2.5 % der Icon-Grösse) und **cremefarbener Füllung** (#EFE7D6).
- **Ein** kleiner Farbakzent, z. B. ein Punkt.
- Keine Schrift im Icon.

### Motiv

Der Rechner selbst, auf dem Bildschirm ein Graph mit markiertem Schnittpunkt. Das zeigt „Rechner“ und „digital/technisch“ zugleich und passt zum 3D-Rechner der Landing Page. Drei Richtungen sind in `konzepte.html` skizziert:

| | Richtung | Stärke | Schwäche |
|---|---|---|---|
| **A** | **Blueprint-Rechner**: Rechner auf blauem Raster (wie CadCraft) | am nächsten an Artcraft, sofort als Rechner erkennbar | Tasten werden klein unlesbar, braucht eine vereinfachte Kleinversion |
| **B** | **Rechner + Computer**: Rechner vor einem Programmfenster, verbunden mit Kabel | erzählt die Funktion (Rechner ⇄ Computer) | am detailreichsten, klein am schwächsten |
| **C** | **Graph-Signet**: nur der Bildschirm mit Graph auf Dunkel | am besten in 16 px, wirkt als Marke auch auf der Website | weniger „Rechner“, eher „Mathe-App“ |

**Empfehlung: A** als App-Icon. Für die Website-Navigation und das Favicon kommt das Signet aus C dazu, das im selben Strich gezeichnet ist.

### Damit es die Apps wirklich unterstützt

| Ziel | Format | Grössen |
|---|---|---|
| macOS (Dock, Finder, DMG) | `build/icon.icns` aus PNGs (iconutil) | 16, 32, 64, 128, 256, 512, 1024, Apple-Raster: Fläche 824 px auf 1024 mit Rand |
| Windows (Taskleiste, Startmenü, Installer, .exe) | `build/icon.ico` | 16, 24, 32, 48, 64, 128, 256 |
| Kleine Grössen ≤ 32 px | eigene vereinfachte Zeichnung | nur Körper + Bildschirm + Punkt, keine Tasten, dickere Linien |
| Website | `favicon.svg`, `apple-touch-icon.png` (180), OG-Bild | |
| In der App | „Über“-Dialog, Titelleiste Windows | |

- **Master:** `assets/icon/icon.svg` (gross) + `icon-small.svg` (≤ 32 px) im App-Repo.
- **Werkzeug:** `tools/make_icon.js` ersetzt `make_icon.swift`. Es rendert die SVGs mit Chrome (wie die Screenshots der Landing Page) in alle Grössen und baut `.icns` (iconutil) und `.ico`.
- **Test:** Icon im Dock hell/dunkel, in der Windows-Taskleiste bei 100 % / 150 % und im Finder in Listenansicht (16 px) ansehen.

---

## 3. Einstellungen (Zahnrad)

Heute speichert die App Einstellungen schon in `einstellungen.json` (Arbeitsordner, Erscheinungsbild, Effekte, automatische Updates, geteilte Ordner, Fenstergrössen). Ein Fenster dafür fehlt aber: Automatische Updates lassen sich nur im Update-Dialog per Häkchen umstellen.

### Zugang

- **Zahnrad-Knopf** rechts in der Werkzeugleiste, gleicher Strichstil wie die anderen Symbole (24er-Raster, runde Enden). Tooltip „Einstellungen“.
- Kurzbefehl **⌘ ,** (macOS) / **Strg + ,** (Windows).
- Menü: macOS im App-Menü „Cal-Nspire → Einstellungen …“ (Apple-Standardplatz), Windows unter „Datei → Einstellungen …“.

### Fenster: Seitenleiste mit fünf Bereichen

| Bereich | Inhalt | Gibt es schon? |
|---|---|---|
| **Allgemein** | Arbeitsordner (Pfad, „Ändern …“), Ordner für Aufnahmen | Arbeitsordner ja, Aufnahme-Ordner neu |
| **Darstellung** | Automatisch / Hell / Dunkel, durchsichtige Effekte | ja (heute nur im Menü) |
| **Rechner** | Verbindungsstatus, „Erneut verbinden“, Rechner-Infos | ja (heute nur im Menü) |
| **Geteilt** | Liste der geteilten Ordner mit Code, „Verlassen“, Hinweis auf den Server und die 30 Tage | Daten ja, Ansicht neu |
| **Updates** | installierte Version, letzte Suche, **„Jetzt nach Updates suchen“**, Schalter **„Updates automatisch laden und installieren“**, Fortschritt beim Laden, „Jetzt neu starten“ wenn bereit, Link „Was ist neu?“ | Logik ja, Ansicht neu |

Technik: zwei neue Aufrufe zwischen Oberfläche und Hauptprozess, `settings` (lesen) und `setSettings` (schreiben, nur erlaubte Schlüssel). Neu gespeichert wird nur `lastUpdateCheck` (wann zuletzt gesucht). Der Update-Bereich nutzt die vorhandenen Funktionen `lookForUpdate` und `updateStatus`.

---

## 4. Reihenfolge

| # | Schritt | Wer | Ergebnis |
|---|---|---|---|
| 0 | DNS-Eintrag bei Cloudflare | **du** | Landing Page unter cal-nspire.swiss-ki.com |
| 1 | Name festlegen, Logo-Richtung wählen | **du** | Entscheidung |
| 2 | Logo ausarbeiten: Master-SVG, Kleinversion, Icon-Werkzeug, `.icns`/`.ico` | ich | Icon-Dateien im App-Repo |
| 3 | Einstellungsfenster + Zahnrad | ich | App-Branch |
| 4 | Umbenennung + Update-Brücke + Übernahme der Einstellungen | ich | gleicher Branch |
| 5 | Test: Build mac arm64/x64 + Windows, Update 1.7.0 → 1.8.0, Einstellungen bleiben erhalten | ich (+ du auf Windows) | |
| 6 | Release 1.8.0 „Cal-Nspire“ | du gibst frei | |
| 7 | Landing Page: Name, Logo, Favicon, neue Dateinamen, OG-Bild | ich | |
