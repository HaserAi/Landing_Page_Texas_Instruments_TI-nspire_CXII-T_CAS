# Landing Page: Nspire Datei-Manager – Plan

Stand: 11.12.2026 · Draft 1

## Ziel
Eine Seite, die den **kostenlosen** Nspire Datei-Manager bekannt macht und zum Download führt.
Drei Versprechen, in dieser Reihenfolge:

1. **Dateien verwalten und teilen**: per USB zwischen Computer und Rechner, per Code mit der Klasse.
2. **Den Rechner digital haben**: Live-Bildschirm, Tastenfeld, Formeln senden, Aufnahme.
3. **Offen und gratis**: Quellcode auf GitHub (GPL-3.0), keine Anmeldung, kein Abo.

Zielgruppe: Schülerinnen und Schüler (BMS/Gymnasium) mit TI-Nspire CX II(-T) (CAS), dazu Lehrpersonen.
Sprache: Deutsch (Schweiz/Deutschland). Englisch später als zweite Sprache.

## Referenz: getartcraft.com (was wir übernehmen)
| Artcraft | Bei uns |
|---|---|
| Dunkel `#121316`, Text `#f2f1ee`, Akzent Blau `#2d81ff` | gleich, dazu Rot `#e0242f` vom Rechnergehäuse als zweite Farbe |
| Schriften: Archivo (Titel), Inter (Text), Geist Mono (Labels, Buttons) | gleich (Google Fonts) |
| Keine Rundungen, feine Linien, Raster als Hintergrund | gleich |
| Nummerierte Abschnitte „01 / Crafting Apps“ | „01 / Funktionen“, „02 / Rechner steuern“ … |
| Rechte Leiste mit Abschnittsnamen (Scrollspy) | gleich (nur Desktop) |
| Ein Haupt-Download, erkennt das System („For macOS · Disk Image“) | gleich: erkennt Mac Apple-Chip / Mac Intel / Windows |
| „All downloads (other architectures)“ | Link zum Download-Bereich + GitHub Releases |
| Status-Pills auf Karten („In development“, „Installers ready“) | „Neu in 1.7“, „macOS“, „Windows“ |
| Zweifarbiger Produktname (Photo**Craft**) | Nspire **Datei-Manager** |

## Seitenaufbau
0. **Navigation** – Logo, Funktionen, Rechner, Download, Änderungen, FAQ · GitHub-Sterne · Button „Download“
1. **Hero** – Titel „Dein Rechner. Auf dem Computer.“, Download-Button mit erkannter Plattform, Version + Grösse,
   Zeile „Open Source auf GitHub · macOS · Windows · Kostenlos“. Rechts: 3D-Rechner aus Blender.
2. **01 / Funktionen** – „Drei Werkzeuge. Ein Kabel.“ Karten: Dateien · Rechner steuern · Geteilt (mit Code)
3. **02 / Rechner steuern** – Screenshot der App + nummerierte Liste (Bildschirm, Tasten, Formeln, Aufnahme, Maus)
4. **03 / Alles drin** – Raster mit 6 Karten (Dokumentansicht, Bearbeiten, Auto-Updates, Hell/Dunkel, kein Treiber, Tempo)
5. **04 / Prinzipien** – „Gebaut für die Schule.“ (gratis, lokal, offen, sicher, kein Konto, für CX II)
6. **05 / Download** – drei Karten (Mac Apple-Chip, Mac Intel, Windows) mit Dateiname, Grösse, Prüfhinweis;
   Installationsschritte (Gatekeeper / SmartScreen); Quellcode-Karte mit `git clone`; Linux: selbst bauen
7. **06 / Änderungen** – die letzten Versionen, live aus `CHANGELOG.md` auf GitHub
8. **07 / FAQ** – Kosten, Modelle, Datenschutz, TI-Software, Windows-Treiber, Löschen auf dem Rechner
9. **Abschluss** – „Mach deinen Rechner digital.“ + Footer mit Hinweis: kein offizielles TI-Produkt

## Downloads (technisch)
- Quelle: GitHub Releases von `HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS`
- `main.js` holt `releases/latest` über die GitHub-API und setzt Links, Version und Grössen.
  Ohne JavaScript oder bei API-Limit (60 Anfragen/Std. pro IP) bleiben die fest eingetragenen Links auf v1.7.0
  bzw. auf `releases/latest` gültig.
- Erkennung: `navigator.userAgentData.getHighEntropyValues(['architecture'])` (Chrome/Edge) unterscheidet
  Apple-Chip und Intel. Safari/Firefox geben das nicht preis → Standard Apple-Chip, darunter Link „Intel-Mac?“.
- Linux/iPad/Handy: Button führt zum Download-Bereich statt zu einer Datei.

## Technik
- Reines HTML/CSS/JS, kein Build-Schritt → läuft auf GitHub Pages, Netlify, Vercel oder Cloudflare Pages.
- `assets/img/`: App-Screenshots (Demo-Modus der App, `src/index.html` im Browser) und Blender-Renders.
- `3d/build_calculator.py`: baut das 3D-Modell und rendert die Bilder neu
  (`/Applications/Blender.app/Contents/MacOS/Blender -b -P 3d/build_calculator.py`).
- Barrierefreiheit: echte Überschriften, `prefers-reduced-motion`, Kontrast AA, Tastatur-Fokus sichtbar.

## Offene Punkte / nächste Drafts
- [x] Hosting: Vercel (wie swiss-ki.com) unter https://cal-nspire.swiss-ki.com (live seit 11.12.2026), DNS bei Cloudflare (CNAME `cal-nspire` → Vercel). GitHub Pages ist abgeschaltet, das Repo dient nur noch als Quellcode.
- [ ] Kurzes Video/GIF von „Rechner steuern“ (die App kann selbst MP4 aufnehmen)
- [ ] Echter Rechnerbildschirm statt Demo-Raster im Screenshot (Screenshot vom echten Gerät über „Bild speichern“)
- [ ] Englische Version (`/en/`)
- [ ] Geteilte Ordner: klar sagen, dass Dateien dafür über einen Server (Supabase) laufen – steht im FAQ
- [ ] Rechtliches: Impressum/Datenschutz, Markenhinweis Texas Instruments (Entwurf im Footer)
- [ ] Optional: zweites Produkt „BMS Exam Toolkit“ (.tns) als eigener Download-Bereich
- [ ] Bilder als WebP/AVIF ausliefern, OG-Bild für Social Media

## Name, Logo, Einstellungen der App

Geplant in [`branding/PLAN.md`](branding/PLAN.md), Skizzen in [`branding/konzepte.html`](branding/konzepte.html).
