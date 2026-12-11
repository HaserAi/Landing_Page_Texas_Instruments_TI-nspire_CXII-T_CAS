# Landing Page – Nspire Datei-Manager

Landing Page für den kostenlosen [Nspire Datei-Manager](https://github.com/HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS):
Dateien des TI-Nspire CX II per USB verwalten und teilen, den Rechner live am Computer bedienen.
Design angelehnt an getartcraft.com. Plan und offene Punkte: [PLAN.md](PLAN.md).

## Ansehen
Reines HTML/CSS/JS ohne Build-Schritt:

```bash
python3 -m http.server 8080
```
Dann http://localhost:8080 öffnen.

## Aufbau
| Pfad | Inhalt |
|---|---|
| `index.html` | Die ganze Seite |
| `assets/css/style.css` | Design (Farben, Schriften, Raster, Responsive) |
| `assets/js/main.js` | Neueste Version + Downloads von GitHub, System-Erkennung, Changelog, Menü |
| `assets/img/` | App-Screenshots (Demo-Modus) und 3D-Renders |
| `3d/build_calculator.py` | Blender-Skript: baut das 3D-Modell und rendert `calc-hero.png` / `calc-front.png` |
| `3d/calculator.blend` | Das Modell zum Weiterbearbeiten in Blender |

3D-Bilder neu rendern:
```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P 3d/build_calculator.py
```

## Downloads
Die Links zeigen auf die GitHub Releases des App-Repos. `main.js` ersetzt sie beim Laden durch die Dateien
des neuesten Releases (`releases/latest`), erkennt Mac (Apple-Chip/Intel) oder Windows und hebt den passenden
Download hervor.

TI-Nspire ist eine Marke von Texas Instruments. Dieses Projekt ist unabhängig.
