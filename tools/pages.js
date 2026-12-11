// Baut die Unterseiten (Impressum, Datenschutz, Änderungen, 404) aus tools/seiten/*.html
// mit Kopf und Fuss der Startseite, damit Navigation und Footer überall gleich sind.
// node tools/pages.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`nicht gefunden: ${a}`); return s.slice(i, j + b.length); };
// Anker der Startseite (#ki) zeigen auf Unterseiten zur Startseite (/#ki)
const header = cut(index, '<header class="nav"', '</header>').replace(/href="#/g, 'href="/#');
const footer = cut(index, '<!-- FOOTER -->', '<!-- /FOOTER -->');
const headCommon = cut(index, '<link rel="icon"', '<link rel="stylesheet" href="/assets/css/style.css">');

// E-Mail als HTML-Zeichen, damit einfache Adress-Sammler sie nicht lesen
const MAIL = 'fahaad824@gmail.com';
const ent = s => [...s].map(c => `&#${c.charCodeAt(0)};`).join('');
const EMAIL = `<a href="${ent('mailto:' + MAIL)}">${ent(MAIL)}</a>`;

for (const f of fs.readdirSync(path.join(__dirname, 'seiten')).filter(f => f.endsWith('.html'))) {
  const src = fs.readFileSync(path.join(__dirname, 'seiten', f), 'utf8');
  const meta = k => (src.match(new RegExp(`<!-- ${k}: (.+?) -->`)) || [])[1] || '';
  const body = src.replace(/<!-- (title|description|path): .+? -->\n/g, '').replace(/\{\{EMAIL\}\}/g, EMAIL).replace(/ style-free/g, '');
  const p = meta('path');
  const html = `<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta('title')}</title>
<meta name="description" content="${meta('description')}">
<meta name="theme-color" content="#121316">
${p === '/404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="https://cal-nspire.swiss-ki.com${p}">`}
${headCommon}
</head>
<body class="sub">
<a class="skip" href="#main">Zum Inhalt</a>

<!-- Navigation (aus index.html, tools/pages.js) -->
${header}

<main id="main">
${body.trim()}
</main>

${footer}

<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, f), html);
  console.log(f, (html.length / 1024).toFixed(1) + ' KB');
}
