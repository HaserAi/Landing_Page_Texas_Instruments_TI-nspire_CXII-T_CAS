# Website – Cal-Nspire

Website der kostenlosen App [Cal-Nspire](https://github.com/HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS)
(bis 1.7: Nspire Datei-Manager), live unter **https://cal-nspire.swiss-ki.com** (Vercel).
Design angelehnt an getartcraft.com. Plan: [PLAN-v2.md](PLAN-v2.md), frühere Planung: [PLAN.md](PLAN.md).

## Ansehen
HTML/CSS/JS ohne Build-Schritt. Der lokale Server macht dasselbe wie Vercel (saubere Adressen, `/api/*`):

```bash
node tools/dev-server.js 8080
```
Dann http://localhost:8080 öffnen.

## Aufbau
| Pfad | Inhalt |
|---|---|
| `index.html` | Startseite |
| `impressum.html`, `datenschutz.html`, `aenderungen.html`, `404.html` | Unterseiten, **erzeugt** aus `tools/seiten/*.html` |
| `assets/css/style.css`, `fonts.css` | Design; Schriften liegen in `assets/fonts/` (keine Verbindung zu Google) |
| `assets/js/main.js` | Version und Downloads über `/api/release`, System-Erkennung, Änderungen, Animationen |
| `assets/img/illu/*.svg` | Illustrationen, **erzeugt** von `tools/illustrations.js` |
| `assets/img/og.png` | Teilen-Bild 1200 × 630, **erzeugt** von `tools/render-og.js` |
| `api/release.js`, `api/changelog.js` | Vercel-Funktionen: fragen GitHub vom Server aus (Besucher-IP geht nicht an GitHub), 10 Min. Zwischenspeicher |
| `vercel.json` | Saubere Adressen (`/impressum`), Sicherheits-Header (CSP ohne fremde Quellen) |
| `3d/` | Alter 3D-Rechner aus Blender (nicht mehr auf der Seite) |

## Ändern
```bash
node tools/illustrations.js        # Illustrationen neu zeichnen
node tools/pages.js                # Unterseiten neu bauen (nach Änderungen an Kopf/Fuss in index.html oder tools/seiten/)
<App>/node_modules/.bin/electron tools/render-og.js   # Teilen-Bild neu rendern (Electron aus dem App-Projekt)
```

Die Illustrationen haben benannte Ebenen (`id`) und lassen sich in Affinity oder Illustrator öffnen und weiterbearbeiten.
Wer sie dort verändert, sollte danach nicht mehr `tools/illustrations.js` laufen lassen, sonst werden sie überschrieben.

## Downloads
Die Links im HTML zeigen fest auf eine Version. `main.js` ersetzt sie beim Laden durch die Dateien des neuesten
Releases, erkennt Mac (Apple-Chip/Intel) oder Windows und hebt den passenden Download hervor.

TI-Nspire ist eine Marke von Texas Instruments. Dieses Projekt ist unabhängig.
