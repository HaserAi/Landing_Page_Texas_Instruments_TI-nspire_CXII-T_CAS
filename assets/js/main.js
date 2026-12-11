// Cal-Nspire – Website
// Holt die neueste Version über /api/release (der Server fragt GitHub, nicht der Browser der Besucher),
// erkennt das System und steuert die kleinen Interaktionen und Animationen.
// Ohne JavaScript bleiben die fest eingetragenen Links gültig.
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mb = bytes => `${Math.round(bytes / 1048576)} MB`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.documentElement.classList.add('js');

const PLATFORMS = {
  'mac-arm64': { re: /mac-arm64\.dmg$/, label: 'Für macOS laden', meta: 'macOS · Apple-Chip · DMG' },
  'mac-x64':   { re: /mac-x64\.dmg$/,   label: 'Für macOS laden', meta: 'macOS · Intel · DMG' },
  'win-x64':   { re: /win-x64\.exe$/,   label: 'Für Windows laden', meta: 'Windows 10/11 · Installer' },
};

// ---------- System erkennen ----------
async function detectPlatform() {
  const ua = navigator.userAgent;
  const uaPlatform = navigator.userAgentData?.platform || navigator.platform || '';
  if (/iPhone|iPad|Android/i.test(ua) || (/Mac/.test(uaPlatform) && navigator.maxTouchPoints > 1)) return null;
  if (/Win/i.test(uaPlatform) || /Windows/i.test(ua)) return 'win-x64';
  if (/Mac/i.test(uaPlatform) || /Macintosh/i.test(ua)) {
    // Chrome/Edge verraten die Architektur, Safari/Firefox nicht → Standard: Apple-Chip
    try {
      const hv = await navigator.userAgentData?.getHighEntropyValues?.(['architecture']);
      if (hv?.architecture === 'x86') return 'mac-x64';
    } catch { /* egal */ }
    return 'mac-arm64';
  }
  return null;
}

// ---------- Neueste Version ----------
async function loadRelease() {
  try {
    const r = await fetch('/api/release');
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

function applyRelease(rel) {
  if (!rel) return {};
  $$('[data-version]').forEach(el => (el.textContent = rel.tag));
  const d = rel.published && new Date(rel.published);
  if (d) $$('[data-release-date]').forEach(el => (el.textContent = d.toLocaleDateString('de-CH')));
  if (rel.stars != null && $('[data-stars]')) { $('[data-stars] b').textContent = rel.stars; $('[data-stars]').hidden = false; }
  const found = {};
  for (const [key, p] of Object.entries(PLATFORMS)) {
    // Ab 1.8 liegen die Installer unter „Cal-Nspire-…“ und (für alte Apps) unter „Nspire-Datei-Manager-…“
    const list = (rel.assets || []).filter(a => p.re.test(a.name));
    const asset = list.find(a => a.name.startsWith('Cal-Nspire-')) || list[0];
    const card = $(`.dl-card[data-platform="${key}"]`);
    if (!asset || !card) continue;
    found[key] = asset;
    $('[data-file]', card).textContent = asset.name;
    $('[data-size]', card).textContent = mb(asset.size);
    $('[data-href]', card).href = asset.url;
  }
  return found;
}

function applyPlatform(key, assets) {
  const meta = $('[data-dl-meta]');
  if (!meta) return;
  if (!key) {
    $$('[data-dl-label]').forEach(el => (el.textContent = 'Downloads ansehen'));
    meta.textContent = 'macOS · Windows · Quellcode für Linux';
    return;
  }
  const p = PLATFORMS[key];
  const card = $(`.dl-card[data-platform="${key}"]`);
  card?.classList.add('is-rec');
  const href = $('[data-href]', card)?.href;
  $$('[data-dl="auto"]').forEach(a => { if (href) a.href = href; });
  $$('[data-dl-label]').forEach(el => (el.textContent = p.label));
  const size = assets[key] ? mb(assets[key].size) : $('[data-size]', card).textContent;
  meta.textContent = `${p.meta} · ${size}`;
  if (key === 'mac-arm64') {
    $('.dl-alt').innerHTML = `Mac mit Intel-Chip? <a href="${esc($('.dl-card[data-platform="mac-x64"] [data-href]').href)}">Hier laden</a> · <a href="#download">Alle Downloads</a>`;
  }
}

// ---------- Änderungen (nur auf /aenderungen) ----------
function inline(md) {
  return esc(md)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

function parseChangelog(md, max) {
  const out = [];
  let cur = null, list = false;
  for (const line of md.split('\n')) {
    let m;
    if ((m = line.match(/^##\s+([\d.]+)\s*(?:[–-]\s*(.+))?$/))) {
      if (cur && list) cur.html += '</ul>';
      if (out.length >= max) { cur = null; break; }
      cur = { ver: m[1], date: m[2] || '', html: '' }; out.push(cur); list = false; continue;
    }
    if (!cur) continue;
    if ((m = line.match(/^###\s+(.+)/))) { cur.html += (list ? '</ul>' : '') + `<h4>${inline(m[1])}</h4>`; list = false; continue; }
    if ((m = line.match(/^- (.+)/))) {
      if (!list) { cur.html += '<ul>'; list = true; }
      cur.html += `<li>${inline(m[1])}</li>`; continue;
    }
    if (/^\s{2,}\S/.test(line) && list) { cur.html = cur.html.replace(/<\/li>$/, ' ' + inline(line.trim()) + '</li>'); continue; }
    if (line.trim() && !list) cur.html += `<p>${inline(line.trim())}</p>`;
  }
  if (cur && list) cur.html += '</ul>';
  return out;
}

async function loadChangelog() {
  const box = $('#timeline');
  if (!box) return;
  try {
    const r = await fetch('/api/changelog');
    if (!r.ok) return;
    const rels = parseChangelog(await r.text(), 40);
    if (!rels.length) return;
    box.innerHTML = rels.map(r => `
      <article class="rel"><div class="rel-head"><span class="mono ver">${esc(r.ver)}</span><span class="mono faint">${esc(r.date)}</span></div>
      <div class="rel-body">${r.html}</div></article>`).join('');
    reveal($$('.rel', box));
  } catch { /* Fallback bleibt stehen */ }
}

// ---------- UI ----------
function initTabs() {
  const tabs = $$('.tabs [role="tab"]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(o => { o.setAttribute('aria-selected', o === t); $('#' + o.getAttribute('aria-controls')).hidden = o !== t; });
  }));
}

function initCopy() {
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = 'Kopiert'; }
    catch { b.textContent = 'Fehler'; }
    setTimeout(() => (b.textContent = 'Kopieren'), 1600);
  }));
}

function initMenu() {
  const b = $('.nav-burger'), m = $('#mobile-menu');
  if (!b || !m) return;
  b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); m.hidden = !open; });
  $$('a', m).forEach(a => a.addEventListener('click', () => { b.setAttribute('aria-expanded', 'false'); m.hidden = true; }));
}

function initScroll() {
  const nav = $('.nav');
  const sections = $$('[data-section]');
  const spy = $$('.spy a'), links = $$('.nav-links a');
  let ticking = false;
  const update = () => {
    ticking = false;
    nav?.classList.toggle('scrolled', scrollY > 8);
    if (!sections.length) return;
    const line = innerHeight * 0.4;
    let id = sections[0].dataset.section;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.dataset.section;
    spy.forEach(a => a.classList.toggle('active', a.dataset.spy === id));
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// Einblenden beim Scrollen, Geschwister nacheinander (Stagger)
let io;
function reveal(els) {
  if (calm || !('IntersectionObserver' in window)) return;
  io ||= new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal') || els.includes(c));
    el.style.setProperty('--d', `${Math.min(sib.indexOf(el), 5) * 0.08}s`);
    el.classList.add('reveal');
    io.observe(el);
  });
}

// Eingabe in der KI-Vorschau: tippt Beispiele nacheinander
function initTyping() {
  const el = $('[data-type]');
  if (!el || calm) return;
  const lines = [
    'Fasse Kapitel 3 als Notes zusammen.',
    'Schreib ein Python-Programm für die Mitternachtsformel.',
    'Mach 8 Übungsaufgaben zu Vektoren – mit Lösungen.',
    'Erstelle eine Formelsammlung zur Trigonometrie.',
    'Erklär mir dieses Arbeitsblatt Schritt für Schritt.',
  ];
  let i = 0, visible = false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async function loop() {
    for (;;) {
      await wait(2600);
      if (!visible || document.hidden) continue;
      const cur = el.textContent;
      for (let n = cur.length; n >= 0; n -= 2) { el.textContent = cur.slice(0, n); await wait(14); }
      i = (i + 1) % lines.length;
      const next = lines[i];
      for (let n = 1; n <= next.length; n++) { el.textContent = next.slice(0, n); await wait(28 + Math.random() * 40); }
    }
  })();
}

// ---------- Start ----------
(async () => {
  initTabs(); initCopy(); initMenu(); initScroll(); initTyping();
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
  reveal($$('.section-head, .feature, .ki-stage, .flow li, .ki-demo > *, .fact, .split-visual, .numlist li, .steps3 li, .dl-card, .install, .faq details, .final-inner > *'));
  loadChangelog();
  if (!$('.dl-card')) {
    const rel = await loadRelease();
    if (rel?.stars != null && $('[data-stars]')) { $('[data-stars] b').textContent = rel.stars; $('[data-stars]').hidden = false; }
    return;
  }
  const [rel, key] = await Promise.all([loadRelease(), detectPlatform()]);
  applyPlatform(key, applyRelease(rel));
  if (key === 'win-x64') $('#tab-win')?.click();
})();
