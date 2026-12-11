// Nspire Datei-Manager – Landing Page
// Holt die neueste Version von GitHub, erkennt das System des Besuchers und steuert die kleinen Interaktionen.
// Ohne JavaScript bleiben die fest eingetragenen Links (v1.7.0) gültig.
'use strict';

const REPO = 'HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS';
const API = `https://api.github.com/repos/${REPO}`;
const RAW_CHANGELOG = `https://raw.githubusercontent.com/${REPO}/main/CHANGELOG.md`;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mb = bytes => `${Math.round(bytes / 1048576)} MB`;

const PLATFORMS = {
  'mac-arm64': { re: /mac-arm64\.dmg$/, label: 'Für macOS laden', meta: 'Für macOS · Apple-Chip · DMG' },
  'mac-x64':   { re: /mac-x64\.dmg$/,   label: 'Für macOS laden', meta: 'Für macOS · Intel · DMG' },
  'win-x64':   { re: /win-x64\.exe$/,   label: 'Für Windows laden', meta: 'Für Windows 10/11 · 64-Bit · Installer' },
};

// ---------- System erkennen ----------
async function detectPlatform() {
  const ua = navigator.userAgent;
  const uaPlatform = navigator.userAgentData?.platform || navigator.platform || '';
  if (/iPhone|iPad|Android/i.test(ua) || (/Mac/.test(uaPlatform) && navigator.maxTouchPoints > 1)) return null; // Mobilgerät
  if (/Win/i.test(uaPlatform) || /Windows/i.test(ua)) return 'win-x64';
  if (/Mac/i.test(uaPlatform) || /Macintosh/i.test(ua)) {
    // Chrome/Edge verraten die Architektur, Safari/Firefox nicht → Standard: Apple-Chip
    try {
      const hv = await navigator.userAgentData?.getHighEntropyValues?.(['architecture']);
      if (hv?.architecture === 'x86') return 'mac-x64';
    } catch { /* egal */ }
    return 'mac-arm64';
  }
  return null; // Linux u. a. → Download-Bereich
}

// ---------- Neueste Version von GitHub ----------
async function loadRelease() {
  try {
    const r = await fetch(`${API}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

function applyRelease(rel) {
  if (!rel) return {};
  const tag = rel.tag_name || '';
  $$('[data-version]').forEach(el => (el.textContent = tag));
  const d = rel.published_at && new Date(rel.published_at);
  if (d) $$('[data-release-date]').forEach(el => (el.textContent = d.toLocaleDateString('de-CH')));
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
    $('[data-href]', card).href = asset.browser_download_url;
  }
  return found;
}

function applyPlatform(key, assets) {
  if (!key) {
    $$('[data-dl-label]').forEach(el => (el.textContent = 'Downloads ansehen'));
    $('[data-dl-meta]').textContent = 'macOS · Windows · Quellcode für Linux';
    return;
  }
  const p = PLATFORMS[key];
  const card = $(`.dl-card[data-platform="${key}"]`);
  card?.classList.add('is-rec');
  const href = $('[data-href]', card)?.href;
  $$('[data-dl="auto"]').forEach(a => { if (href) a.href = href; });
  $$('[data-dl-label]').forEach(el => (el.textContent = p.label));
  const size = assets[key] ? ` · ${mb(assets[key].size)}` : ` · ${$('[data-size]', card).textContent}`;
  $('[data-dl-meta]').textContent = p.meta + size;
  if (key === 'mac-arm64') {
    const alt = $('.dl-alt');
    alt.innerHTML = `Mac mit Intel-Chip? <a href="${esc($('.dl-card[data-platform="mac-x64"] [data-href]').href)}">Hier laden</a> · <a href="#download">Alle Downloads</a>`;
  }
}

// ---------- GitHub-Sterne ----------
async function loadStars() {
  try {
    const r = await fetch(API);
    if (!r.ok) return;
    const j = await r.json();
    const el = $('[data-stars]');
    $('b', el).textContent = j.stargazers_count;
    el.hidden = false;
  } catch { /* still */ }
}

// ---------- Changelog aus CHANGELOG.md ----------
function inline(md) {
  return esc(md)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

function parseChangelog(md, max = 5) {
  const out = [];
  let cur = null, list = null, lastLi = null;
  for (const line of md.split('\n')) {
    let m;
    if ((m = line.match(/^##\s+([\d.]+)\s*(?:[–-]\s*(.+))?$/))) {
      if (out.length >= max) break;
      cur = { ver: m[1], date: m[2] || '', html: '' }; out.push(cur); list = null; continue;
    }
    if (!cur) continue;
    if ((m = line.match(/^###\s+(.+)/))) { cur.html += (list ? '</ul>' : '') + `<h4>${inline(m[1])}</h4>`; list = null; continue; }
    if ((m = line.match(/^- (.+)/))) {
      if (!list) { cur.html += '<ul>'; list = true; }
      cur.html += `<li>${inline(m[1])}</li>`; lastLi = true; continue;
    }
    if (/^\s{2,}\S/.test(line) && list) { cur.html = cur.html.replace(/<\/li>$/, ' ' + inline(line.trim()) + '</li>'); continue; }
    if (!line.trim() && list) { /* Leerzeile: Liste bleibt offen bis zum nächsten Titel */ }
  }
  for (const r of out) if ((r.html.match(/<ul>/g) || []).length > (r.html.match(/<\/ul>/g) || []).length) r.html += '</ul>';
  return out;
}

async function loadChangelog() {
  try {
    const r = await fetch(RAW_CHANGELOG);
    if (!r.ok) return;
    const rels = parseChangelog(await r.text(), 3);
    if (!rels.length) return;
    $('#timeline').innerHTML = rels.map(r => `
      <article class="rel"><div class="rel-head"><span class="mono ver">${esc(r.ver)}</span><span class="mono faint">${esc(r.date)}</span></div>
      <div class="rel-body">${r.html}</div></article>`).join('');
  } catch { /* Fallback bleibt stehen */ }
}

// ---------- UI ----------
function initTabs() {
  const tabs = $$('.tabs [role="tab"]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(o => { o.setAttribute('aria-selected', o === t); $('#' + o.getAttribute('aria-controls')).hidden = o !== t; });
  }));
}
function selectInstallTab(key) { if (key === 'win-x64') $('#tab-win').click(); }

function initCopy() {
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = 'Kopiert'; }
    catch { b.textContent = 'Fehler'; }
    setTimeout(() => (b.textContent = 'Kopieren'), 1600);
  }));
}

function initMenu() {
  const b = $('.nav-burger'), m = $('#mobile-menu');
  b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); m.hidden = !open; });
  $$('a', m).forEach(a => a.addEventListener('click', () => { b.setAttribute('aria-expanded', 'false'); m.hidden = true; }));
}

function initSpy() {
  const sections = $$('[data-section]');
  const spy = $$('.spy a'), nav = $$('.nav-links a');
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = innerHeight * 0.4;
    let id = sections[0].dataset.section;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.dataset.section;
    spy.forEach(a => a.classList.toggle('active', a.dataset.spy === id));
    nav.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

function initReveal() {
  const els = $$('.section-head, .card, .cell, .principles li, .dl-card, .rel, .numlist li, .split-visual, .faq details');
  els.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
}

// ---------- Start ----------
(async () => {
  initTabs(); initCopy(); initMenu(); initSpy(); initReveal();
  loadStars(); loadChangelog();
  const [rel, key] = await Promise.all([loadRelease(), detectPlatform()]);
  const assets = applyRelease(rel);
  applyPlatform(key, assets);
  selectInstallTab(key);
})();
