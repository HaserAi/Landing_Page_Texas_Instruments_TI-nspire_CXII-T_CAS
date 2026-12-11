// Rendert tools/og.html als Teilen-Bild (1200 × 630) nach assets/img/og.png.
// Electron aus dem App-Projekt: <App>/node_modules/.bin/electron tools/render-og.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 1200, height: 630, show: false, useContentSize: true, webPreferences: { offscreen: true } });
  await w.loadFile(path.join(__dirname, 'og.html'));
  await new Promise(r => setTimeout(r, 4200));   // Kurve auf dem Rechner ist dann gezeichnet
  const img = await w.webContents.capturePage();
  fs.writeFileSync(path.join(__dirname, '..', 'assets', 'img', 'og.png'), img.resize({ width: 1200, height: 630 }).toPNG());
  console.log('og.png', img.getSize());
  app.quit();
});
