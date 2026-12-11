// Illustrationen der Website als SVG, im Stil des App-Symbols:
// dicke Tusche-Kontur, Creme-Füllung, Blau, ein oranger Akzent, Blueprint-Raster.
// node tools/illustrations.js   →  assets/img/illu/*.svg
// Jede Datei hat benannte Ebenen (id) und lässt sich in Affinity oder Illustrator weiterbearbeiten.
'use strict';
const fs = require('fs');
const path = require('path');

const C = {
  ink: '#141414', cream: '#efe7d6', paper: '#fbf8f1', blue: '#2d81ff', shade: '#1c62d6', deep: '#174fb0',
  orange: '#ff6a3d', white: '#ffffff', sky: '#dce9ff', green: '#2fbf71',
};
const SW = 6;                       // Hauptkontur in Bildpunkten, gleich in allen Bildern
const MONO = "ui-monospace,'SF Mono',SFMono-Regular,Menlo,Consolas,monospace";
const r1 = n => Math.round(n * 10) / 10;

/* ---------- Grundbausteine ---------- */

function plate(W, H, { fill = C.blue, gridColor = C.white, gridOpacity = 0.2, step = 40, r = 36 } = {}){
  let d = '';
  for (let x = step; x < W; x += step) d += `M${x} 0V${H}`;
  for (let y = step; y < H; y += step) d += `M0 ${y}H${W}`;
  return `<g id="flaeche">
    <clipPath id="clip-flaeche"><rect width="${W}" height="${H}" rx="${r}"/></clipPath>
    <rect width="${W}" height="${H}" rx="${r}" fill="${fill}"/>
    <path d="${d}" stroke="${gridColor}" stroke-opacity="${gridOpacity}" stroke-width="2" fill="none" clip-path="url(#clip-flaeche)"/>
  </g>`;
}

const STYLE = `<style>
  .f1{animation:fl 6s ease-in-out infinite}
  .f2{animation:fl 7s ease-in-out -2.3s infinite}
  .f3{animation:fl 6.6s ease-in-out -4.1s infinite}
  @keyframes fl{50%{transform:translateY(-9px)}}
  .draw{stroke-dasharray:100;stroke-dashoffset:100;animation:dr 7s ease-in-out infinite}
  @keyframes dr{0%{stroke-dashoffset:100}30%,88%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
  .blink{animation:bl 1.2s steps(2,start) infinite}
  @keyframes bl{50%{opacity:0}}
  .tw{transform-box:fill-box;transform-origin:center;animation:tw 3.2s ease-in-out infinite}
  .tw2{transform-box:fill-box;transform-origin:center;animation:tw 3.8s ease-in-out -1.5s infinite}
  @keyframes tw{50%{transform:scale(.72) rotate(18deg)}}
  .ping{transform-box:fill-box;transform-origin:center;animation:pg 2.4s ease-out infinite}
  @keyframes pg{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.6);opacity:0}}
  .glow{animation:gw 2.8s ease-in-out infinite}
  @keyframes gw{50%{opacity:.55}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}.draw{stroke-dashoffset:0}.mv{display:none}}
</style>`;

function svg(W, H, id, title, body){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="${id}-t">
<title id="${id}-t">${title}</title>
${STYLE}
${body}
</svg>
`;
}

// Rechner, Mitte (x, y), s = Massstab (1 = 700 px hoch), rot = Drehung in Grad
function calc({ x, y, s = 0.5, rot = -10, shade = C.shade, screen = 'graph', id = 'rechner', anim = true, keys = true }){
  const k = 1 / s;
  const w = n => r1(n * k);
  let scr = '';
  if (screen === 'graph') {
    scr = `
      <path d="M-124 -150H124M-90 -286V-104" stroke-width="${w(2.5)}" stroke-opacity=".3" fill="none"/>
      <path class="${anim ? 'draw' : ''}" pathLength="100" d="M-118 -118C-72 -118 -52 -252 0 -232S72 -126 118 -268" fill="none" stroke-width="${w(4.5)}"/>
      <circle cx="0" cy="-232" r="13" fill="${C.orange}" stroke-width="${w(3)}"/>`;
  } else if (screen === 'notes') {
    scr = `
      <rect x="-140" y="-300" width="280" height="40" rx="0" fill="${C.sky}" stroke="none" clip-path="url(#${id}-scr)"/>
      <path d="M-140 -260H140" stroke-width="${w(3)}"/>
      <path d="M-116 -280H-20" stroke-width="${w(5)}" stroke="${C.blue}"/>
      <path d="M-116 -228H96M-116 -196H70M-116 -164H110M-116 -132H40" stroke-width="${w(4)}" stroke-opacity=".55"/>`;
  } else if (screen === 'check') {
    scr = `<path d="M-50 -196L-14 -160L56 -238" fill="none" stroke="${C.green}" stroke-width="${w(9)}"/>`;
  }
  let keyEls = '';
  if (keys) {
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const last = row === 2 && col === 2;
      keyEls += `<rect x="${-128 + col * 95}" y="${103 + row * 75}" width="66" height="42" rx="12" fill="${last ? C.orange : 'none'}"/>`;
    }
  }
  return `<g id="${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <clipPath id="${id}-scr"><rect x="-140" y="-300" width="280" height="210" rx="20"/></clipPath>
    <rect x="-166" y="-330" width="364" height="700" rx="64" fill="${shade}"/>
    <g stroke="${C.ink}" stroke-linecap="round" stroke-linejoin="round">
      <rect x="-182" y="-350" width="364" height="700" rx="64" fill="${C.cream}" stroke-width="${w(SW)}"/>
      <rect x="-140" y="-300" width="280" height="210" rx="20" fill="${C.white}" stroke-width="${w(5)}"/>
      ${scr}
      <circle cx="0" cy="7" r="60" fill="${C.cream}" stroke-width="${w(5)}"/>
      <circle cx="0" cy="7" r="17" fill="${C.ink}" stroke="none"/>
      <g stroke-width="${w(4)}">${keyEls}</g>
    </g>
  </g>`;
}

// Dokument mit Eselsohr; Etikett unten
function doc({ x, y, w = 92, h = 118, label = '.tns', tag = C.blue, fill = C.white, id = '', sw = 5, shade = C.shade }){
  const f = Math.round(w * 0.3);
  const body = `M${x} ${y + 10}Q${x} ${y} ${x + 10} ${y}H${x + w - f}L${x + w} ${y + f}V${y + h - 10}Q${x + w} ${y + h} ${x + w - 10} ${y + h}H${x + 10}Q${x} ${y + h} ${x} ${y + h - 10}Z`;
  const lw = w - 32;
  const lines = [0, 1, 2].map(i => `M${x + 16} ${y + f + 12 + i * 15}H${x + 16 + (i === 1 ? lw * 0.7 : i === 2 ? lw * 0.85 : lw * 0.55)}`).join('');
  const tw = Math.max(46, label.length * 11 + 16);
  return `<g${id ? ` id="${id}"` : ''} stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
    ${shade ? `<path d="${body}" transform="translate(8 9)" fill="${shade}" stroke="none"/>` : ''}
    <path d="${body}" fill="${fill}" stroke-width="${sw}"/>
    <path d="M${x + w - f} ${y}V${y + f - 6}Q${x + w - f} ${y + f} ${x + w - f + 6} ${y + f}H${x + w}" fill="${C.cream}" stroke-width="${sw}"/>
    <path d="${lines}" stroke-width="${sw - 1.5}" stroke-opacity=".5" fill="none"/>
    ${label ? `<rect x="${x + 12}" y="${y + h - 36}" width="${tw}" height="24" rx="7" fill="${tag}" stroke-width="${sw - 2}"/>
    <text x="${x + 12 + tw / 2}" y="${y + h - 18.5}" text-anchor="middle" font-family="${MONO}" font-size="14" font-weight="700" fill="${C.white}" stroke="none">${label}</text>` : ''}
  </g>`;
}

function folder({ x, y, w = 250, h = 190, fill = C.cream, front = C.paper, id = 'ordner', shade = C.shade }){
  const back = `M${x} ${y + 18}Q${x} ${y} ${x + 18} ${y}H${x + w * 0.36}Q${x + w * 0.4} ${y} ${x + w * 0.43} ${y + 6}L${x + w * 0.47} ${y + 16}Q${x + w * 0.49} ${y + 22} ${x + w * 0.54} ${y + 22}H${x + w - 18}Q${x + w} ${y + 22} ${x + w} ${y + 40}V${y + h - 18}Q${x + w} ${y + h} ${x + w - 18} ${y + h}H${x + 18}Q${x} ${y + h} ${x} ${y + h - 18}Z`;
  return `<g id="${id}" stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
    ${shade ? `<path d="${back}" transform="translate(10 12)" fill="${shade}" stroke="none"/>` : ''}
    <path d="${back}" fill="${fill}" stroke-width="${SW}"/>
    <rect x="${x}" y="${y + 50}" width="${w}" height="${h - 50}" rx="18" fill="${front}" stroke-width="${SW}"/>
  </g>`;
}

function cursor(x, y, s = 1, id = 'zeiger'){
  return `<g id="${id}" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V38L10 29L17 44L25 40.5L18 26H31Z" fill="${C.white}" stroke="${C.ink}" stroke-width="4.5" stroke-linejoin="round"/></g>`;
}

function sparkle(x, y, r, fill = C.orange, cls = 'tw', sw = 4){
  const q = r * 0.16;
  return `<g class="${cls}"><path d="M${x} ${y - r}C${x + q} ${y - q} ${x + q} ${y - q} ${x + r} ${y}C${x + q} ${y + q} ${x + q} ${y + q} ${x} ${y + r}C${x - q} ${y + q} ${x - q} ${y + q} ${x - r} ${y}C${x - q} ${y - q} ${x - q} ${y - q} ${x} ${y - r}Z" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/></g>`;
}

// Kleine Karte mit Schlüsselwort (blau) und Text, z. B. „USB  verbunden“
function chip({ x, y, k, label, id, dot = null, fs = 17 }){
  const cw = fs * 0.62;
  const w = Math.round((k.length + label.length + 1) * cw + 36 + (dot ? 18 : 0));
  const h = fs * 2.6;
  const tx = x + 18 + (dot ? 18 : 0);
  return `<g id="${id}" stroke="${C.ink}" stroke-linejoin="round">
    <rect x="${x + 6}" y="${y + 7}" width="${w}" height="${h}" rx="12" fill="${C.ink}" fill-opacity=".22" stroke="none"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.paper}" stroke-width="4.5"/>
    ${dot ? `<circle class="${dot === 'blink' ? 'blink' : ''}" cx="${x + 22}" cy="${y + h / 2}" r="6" fill="${dot === 'blink' ? C.orange : C.green}" stroke-width="3"/>` : ''}
    <text x="${tx}" y="${y + h / 2 + fs * 0.36}" font-family="${MONO}" font-size="${fs}" font-weight="700" stroke="none" fill="${C.ink}"><tspan fill="${C.blue}">${k}</tspan> ${label}</text>
  </g>`;
}

// Bildschirm eines Laptops; gibt Innenfläche zurück
function laptop({ x, y, w, h, id = 'laptop', shade = C.shade }){
  const ix = x + 16, iy = y + 16, iw = w - 32, ih = h - 32;
  const base = `M${x - 34} ${y + h + 2}H${x + w + 34}L${x + w + 54} ${y + h + 30}Q${x + w + 58} ${y + h + 40} ${x + w + 46} ${y + h + 40}H${x - 46}Q${x - 58} ${y + h + 40} ${x - 54} ${y + h + 30}Z`;
  return {
    inner: { x: ix, y: iy, w: iw, h: ih },
    svg: content => `<g id="${id}" stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
      <rect x="${x + 12}" y="${y + 14}" width="${w}" height="${h}" rx="22" fill="${shade}" stroke="none"/>
      <path d="${base}" transform="translate(12 10)" fill="${shade}" stroke="none"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${C.cream}" stroke-width="${SW}"/>
      <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="10" fill="${C.white}" stroke-width="4.5"/>
      <clipPath id="${id}-in"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="10"/></clipPath>
      <g clip-path="url(#${id}-in)">${content}</g>
      <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="10" fill="none" stroke-width="4.5"/>
      <path d="${base}" fill="${C.cream}" stroke-width="${SW}"/>
      <path d="M${x + w / 2 - 50} ${y + h + 2}V${y + h + 10}Q${x + w / 2 - 50} ${y + h + 16} ${x + w / 2 - 44} ${y + h + 16}H${x + w / 2 + 44}Q${x + w / 2 + 50} ${y + h + 16} ${x + w / 2 + 50} ${y + h + 10}V${y + h + 2}" fill="none" stroke-width="4"/>
    </g>`
  };
}

// Fenster (App) mit Titelleiste
function windowFrame({ x, y, w, h, id = 'fenster', title = '', shade = C.shade }){
  const tb = 44;
  return {
    inner: { x, y: y + tb, w, h: h - tb },
    svg: content => `<g id="${id}" stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
      <rect x="${x + 14}" y="${y + 16}" width="${w}" height="${h}" rx="20" fill="${shade}" stroke="none"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${C.white}" stroke-width="${SW}"/>
      <clipPath id="${id}-in"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20"/></clipPath>
      <g clip-path="url(#${id}-in)">
        <rect x="${x}" y="${y}" width="${w}" height="${tb}" fill="${C.cream}" stroke="none"/>
        ${content}
      </g>
      <path d="M${x} ${y + tb}H${x + w}" stroke-width="4.5"/>
      <g stroke-width="3.5"><circle cx="${x + 26}" cy="${y + 22}" r="7" fill="${C.orange}"/><circle cx="${x + 50}" cy="${y + 22}" r="7" fill="${C.paper}"/><circle cx="${x + 74}" cy="${y + 22}" r="7" fill="${C.paper}"/></g>
      ${title ? `<text x="${x + w / 2}" y="${y + 28}" text-anchor="middle" font-family="${MONO}" font-size="15" font-weight="700" fill="${C.ink}" stroke="none">${title}</text>` : ''}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="none" stroke-width="${SW}"/>
    </g>`
  };
}

// Kleines Datei-Symbol für Listen
const miniDoc = (x, y, fill = C.white, sw = 3.5) =>
  `<path d="M${x} ${y + 3}Q${x} ${y} ${x + 3} ${y}H${x + 13}L${x + 20} ${y + 7}V${y + 23}Q${x + 20} ${y + 26} ${x + 17} ${y + 26}H${x + 3}Q${x} ${y + 26} ${x} ${y + 23}Z" fill="${fill}" stroke-width="${sw}"/>`;

// Die App im Kleinen: Seitenleiste, Dateiliste (ohne Screenshot, gezeichnet)
function appMini(r, { highlight = 2, rows = 6, kiPanel = false } = {}){
  const sb = Math.round(r.w * 0.27);
  let s = `<rect x="${r.x}" y="${r.y}" width="${sb}" height="${r.h}" fill="${C.sky}" stroke="none"/>
    <path d="M${r.x + sb} ${r.y}V${r.y + r.h}" stroke-width="3.5"/>`;
  const items = [0.7, 0.55, 0.8, 0.5, 0.65];
  items.forEach((f, i) => {
    const yy = r.y + 26 + i * 30;
    s += `<rect x="${r.x + 14}" y="${yy - 5}" width="12" height="12" rx="3" fill="${i === 3 ? C.orange : C.blue}" stroke="none"/>
      <path d="M${r.x + 36} ${yy + 1}H${r.x + 36 + (sb - 52) * f}" stroke-width="5" stroke-opacity=".45"/>`;
  });
  const lx = r.x + sb + 16, lw = (kiPanel ? r.w * 0.42 : r.w - sb) - 32;
  for (let i = 0; i < rows; i++) {
    const yy = r.y + 18 + i * 36;
    if (i === highlight) s += `<rect x="${lx - 8}" y="${yy - 6}" width="${lw + 16}" height="34" rx="8" fill="${C.blue}" fill-opacity=".16" stroke="none"/>`;
    s += miniDoc(lx, yy, i === highlight ? C.orange : C.white, 3) +
      `<path d="M${lx + 32} ${yy + 13}H${lx + 32 + (lw - 90) * [0.8, 0.6, 0.9, 0.5, 0.7, 0.65][i % 6]}" stroke-width="5" stroke-opacity="${i === highlight ? 0.75 : 0.35}"/>
       <path d="M${lx + lw - 30} ${yy + 13}H${lx + lw}" stroke-width="5" stroke-opacity=".2"/>`;
  }
  return s;
}

/* ---------- Szenen ---------- */

const scenes = {};

// B1 – Hero: Laptop + Rechner per Kabel, schwebende Karten
scenes.hero = () => {
  const W = 1000, H = 820;
  const lap = laptop({ x: 70, y: 210, w: 560, h: 360 });
  const cable = 'M690 597C712 597 712 560 712 490C712 330 748 214 826 222C872 226 878 270 874 296';
  return svg(W, H, 'hero', 'Illustration: Laptop mit der App Cal-Nspire, per USB-Kabel mit einem TI-Nspire-Rechner verbunden', `
  ${plate(W, H)}
  <g id="kabel" stroke-linecap="round" fill="none">
    <path d="${cable}" stroke="${C.ink}" stroke-width="16"/>
    <path d="${cable}" stroke="${C.cream}" stroke-width="7"/>
    <rect x="676" y="588" width="22" height="18" rx="4" fill="${C.ink}"/><rect x="862" y="290" width="26" height="28" rx="5" fill="${C.ink}" transform="rotate(8 875 304)"/>
  </g>
  <g id="daten" class="mv">
    <circle r="8" fill="${C.orange}" stroke="${C.ink}" stroke-width="3.5"><animateMotion dur="3.2s" repeatCount="indefinite" path="${cable}"/></circle>
    <circle r="8" fill="${C.white}" stroke="${C.ink}" stroke-width="3.5"><animateMotion dur="3.2s" begin="-1.6s" repeatCount="indefinite" path="${cable}" keyPoints="1;0" keyTimes="0;1" calcMode="linear"/></circle>
  </g>
  ${lap.svg(appMini(lap.inner, { highlight: 2, rows: 7 }))}
  <g class="f1">${calc({ x: 846, y: 518, s: 0.56, rot: 8 })}</g>
  <g class="f2">${chip({ x: 92, y: 120, k: 'USB', label: 'verbunden', id: 'karte-usb', dot: 'on' })}</g>
  <g class="f3">${chip({ x: 560, y: 70, k: 'KI', label: 'Notes erstellt', id: 'karte-ki' })}</g>
  <g class="f2">${chip({ x: 150, y: 700, k: 'CODE', label: 'K7F · 29Q', id: 'karte-code' })}</g>
  ${sparkle(900, 96, 26)}
  ${sparkle(52, 640, 18, C.cream, 'tw2')}
  `);
};

// B2 – Dateien übertragen: Ordner ⇄ Rechner, Dokumente fliegen
scenes.dateien = () => {
  const W = 800, H = 600;
  const arc = 'M300 250C380 120 470 120 540 210';
  const back = 'M560 420C470 520 360 520 300 430';
  return svg(W, H, 'dateien', 'Illustration: Dokumente fliegen zwischen einem Ordner auf dem Computer und dem Rechner hin und her', `
  ${plate(W, H)}
  <g id="wege" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 16" opacity=".9">
    <path d="${arc}"/><path d="${back}"/>
  </g>
  <g id="pfeile" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M520 186L542 212L512 222"/><path d="M322 418L298 430L314 452"/>
  </g>
  ${folder({ x: 70, y: 220, w: 250, h: 200 })}
  <g transform="translate(112 300)">${miniDoc(0, 0, C.white, 4)}${miniDoc(36, 0, C.orange, 4)}${miniDoc(72, 0, C.white, 4)}</g>
  <path d="M112 360H270" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-opacity=".35"/>
  <g class="f1">${calc({ x: 640, y: 320, s: 0.5, rot: 8, screen: 'notes', id: 'rechner' })}</g>
  <g class="mv">
    <g>${doc({ x: -46, y: -59, label: '.tns', id: 'flug-1' })}
      <animateMotion dur="4.2s" repeatCount="indefinite" path="${arc}" keyTimes="0;1" keyPoints="0;1" calcMode="spline" keySplines=".45 0 .35 1"/>
      <animate attributeName="opacity" dur="4.2s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.12;.82;1"/>
    </g>
  </g>
  <g class="f3">${doc({ x: 330, y: 300, w: 104, h: 132, label: '.tns', tag: C.orange, id: 'dokument' })}</g>
  `);
};

// B3 – Rechner live am Bildschirm: Monitor mit grossem Rechnerbild, Maus, Aufnahme
scenes.live = () => {
  const W = 800, H = 600;
  const win = windowFrame({ x: 70, y: 70, w: 560, h: 420, title: 'Rechner' });
  const r = win.inner;
  const sx = r.x + 30, sy = r.y + 26, sw = r.w - 60, sh = r.h - 112;
  const content = `
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="12" fill="${C.paper}" stroke-width="4.5"/>
    <path d="M${sx + 20} ${sy + sh * 0.62}H${sx + sw - 20}M${sx + sw * 0.22} ${sy + 18}V${sy + sh - 18}" stroke-width="3" stroke-opacity=".3" fill="none"/>
    <path class="draw" pathLength="100" d="M${sx + 30} ${sy + sh - 34}C${sx + 120} ${sy + sh - 34} ${sx + 170} ${sy + 40} ${sx + 250} ${sy + 60}S${sx + 380} ${sy + sh - 30} ${sx + sw - 30} ${sy + 34}" fill="none" stroke="${C.blue}" stroke-width="7"/>
    <circle cx="${sx + 250}" cy="${sy + 60}" r="11" fill="${C.orange}" stroke-width="4"/>
    <rect x="${sx}" y="${sy + sh + 18}" width="${sw - 100}" height="50" rx="12" fill="${C.white}" stroke-width="4.5"/>
    <text x="${sx + 18}" y="${sy + sh + 50}" font-family="${MONO}" font-size="19" font-weight="700" fill="${C.ink}" stroke="none">x=(−b+√(b²−4ac))/(2a)<tspan class="blink" fill="${C.blue}">|</tspan></text>
    <rect x="${sx + sw - 86}" y="${sy + sh + 18}" width="86" height="50" rx="12" fill="${C.orange}" stroke-width="4.5"/>
    <text x="${sx + sw - 43}" y="${sy + sh + 50}" text-anchor="middle" font-family="${MONO}" font-size="19" font-weight="700" fill="${C.ink}" stroke="none">⌘↩</text>`;
  return svg(W, H, 'live', 'Illustration: Der Bildschirm des Rechners gross am Computer, mit Formel-Eingabe und Mauszeiger', `
  ${plate(W, H)}
  ${win.svg(content)}
  <g id="klick"><circle class="ping" cx="${sx + 250}" cy="${sy + 60}" r="30" fill="none" stroke="${C.ink}" stroke-width="4"/></g>
  ${cursor(sx + 256, sy + 66, 1.25)}
  <g class="f2">${chip({ x: 520, y: 40, k: 'REC', label: '00:12', id: 'karte-video', dot: 'blink' })}</g>
  <g class="f1">${calc({ x: 680, y: 430, s: 0.3, rot: 12, id: 'rechner-klein', anim: false })}</g>
  `);
};

// B4 – Teilen: Ordner mit Code, drei Rechner der Klasse
scenes.teilen = () => {
  const W = 800, H = 600;
  const cx = 400, cy = 270;
  const spots = [[140, 420, -12], [660, 420, 12], [400, 500, 0]];
  const paths = [`M${cx - 80} ${cy + 70}C${cx - 150} ${cy + 110} 190 330 160 360`, `M${cx + 80} ${cy + 70}C${cx + 150} ${cy + 110} 610 330 640 360`, `M${cx} ${cy + 90}V${cy + 140}`];
  return svg(W, H, 'teilen', 'Illustration: Ein geteilter Ordner mit Code in der Mitte, drei Rechner aus der Klasse holen sich die Dateien', `
  ${plate(W, H)}
  <g id="wege" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 16">${paths.map(p => `<path d="${p}"/>`).join('')}</g>
  <g class="mv">${paths.map((p, i) => `<circle r="8" fill="${C.orange}" stroke="${C.ink}" stroke-width="3.5"><animateMotion dur="2.6s" begin="${-i * 0.9}s" repeatCount="indefinite" path="${p}"/></circle>`).join('')}</g>
  ${folder({ x: cx - 130, y: cy - 120, w: 260, h: 200 })}
  <g id="code">
    <rect x="${cx - 104}" y="${cy - 30}" width="208" height="58" rx="12" fill="${C.white}" stroke="${C.ink}" stroke-width="4.5" stroke-dasharray="10 7"/>
    <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-family="${MONO}" font-size="28" font-weight="800" letter-spacing="3" fill="${C.blue}">K7F·29Q</text>
  </g>
  ${spots.map(([x, y, rot], i) => `<g class="f${i + 1}">${calc({ x, y, s: i === 2 ? 0.2 : 0.24, rot, id: `rechner-${i + 1}`, anim: false, screen: i === 2 ? 'check' : 'notes' })}</g>`).join('')}
  ${sparkle(cx + 150, cy - 130, 22)}
  `);
};

// B5 – KI (Kachel): Sprechblase mit Auftrag → Dokument → Rechner
scenes.ki = () => {
  const W = 800, H = 600;
  const fly = 'M300 400C380 330 440 300 520 300';
  return svg(W, H, 'ki', 'Illustration: Eine Sprechblase mit Auftrag an die KI, daraus entsteht ein Dokument, das auf dem Rechner landet', `
  ${plate(W, H)}
  <g id="sprechblase" stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
    <path d="M70 110Q70 86 94 86H326Q350 86 350 110V246Q350 270 326 270H170L120 312V270H94Q70 270 70 246Z" transform="translate(10 12)" fill="${C.shade}" stroke="none"/>
    <path d="M70 110Q70 86 94 86H326Q350 86 350 110V246Q350 270 326 270H170L120 312V270H94Q70 270 70 246Z" fill="${C.paper}" stroke-width="${SW}"/>
    <path d="M100 132H300M100 168H260M100 204H220" stroke-width="7" stroke-opacity=".45"/>
    <rect x="96" y="226" width="90" height="26" rx="7" fill="${C.sky}" stroke-width="3.5"/>
    <text x="141" y="244" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="700" fill="${C.blue}" stroke="none">PDF</text>
  </g>
  ${sparkle(340, 92, 30)}
  ${sparkle(388, 150, 15, C.cream, 'tw2')}
  <g id="weg" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 16"><path d="${fly}"/><path d="M200 300C200 330 210 345 230 356"/></g>
  <g class="f1">${calc({ x: 610, y: 340, s: 0.48, rot: 9, screen: 'notes', id: 'rechner' })}</g>
  <g class="f3">${doc({ x: 200, y: 350, w: 120, h: 152, label: 'Notes', tag: C.orange, id: 'ergebnis' })}</g>
  <g class="mv"><g>${doc({ x: -40, y: -52, w: 80, h: 104, label: '', id: 'flug' })}
    <animateMotion dur="3.6s" repeatCount="indefinite" path="${fly}" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".45 0 .35 1"/>
    <animate attributeName="opacity" dur="3.6s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.15;.8;1"/></g></g>
  `);
};

// B7 – KI-Leiste in der App (gezeichnet), mit Ergebnis-Karte und Rechner
scenes.kiApp = () => {
  const W = 1100, H = 760;
  const win = windowFrame({ x: 40, y: 50, w: 900, h: 600, title: 'Cal-Nspire' });
  const r = win.inner;
  const px = r.x + 470, pw = r.w - 470;     // KI-Leiste
  let c = appMini({ x: r.x, y: r.y, w: r.w, h: r.h }, { highlight: 1, rows: 8, kiPanel: true });
  c += `<rect x="${px}" y="${r.y}" width="${pw}" height="${r.h}" fill="${C.paper}" stroke="none"/>
    <path d="M${px} ${r.y}V${r.y + r.h}" stroke-width="4.5"/>`;
  // Anbieter-Wahl
  const seg = ['Claude', 'ChatGPT', 'Gemini'], segW = (pw - 48) / 3;
  c += `<rect x="${px + 24}" y="${r.y + 20}" width="${pw - 48}" height="40" rx="10" fill="${C.white}" stroke-width="3.5"/>`;
  seg.forEach((s, i) => {
    if (i === 0) c += `<rect x="${px + 28}" y="${r.y + 24}" width="${segW - 8}" height="32" rx="8" fill="${C.blue}" stroke="none"/>`;
    c += `<text x="${px + 24 + segW * i + segW / 2}" y="${r.y + 46}" text-anchor="middle" font-family="${MONO}" font-size="14" font-weight="700" fill="${i === 0 ? C.white : C.ink}" stroke="none">${s}</text>`;
  });
  // Nachricht der Person
  const my = r.y + 84;
  c += `<rect x="${px + 110}" y="${my}" width="${pw - 134}" height="92" rx="16" fill="${C.blue}" stroke-width="4"/>
    <text font-family="${MONO}" font-size="15" font-weight="700" fill="${C.white}" stroke="none"><tspan x="${px + 128}" y="${my + 32}">Fasse Kapitel 3 als</tspan><tspan x="${px + 128}" y="${my + 54}">Notes zusammen.</tspan></text>
    <rect x="${px + 126}" y="${my + 64}" width="138" height="20" rx="6" fill="${C.white}" fill-opacity=".9" stroke="none"/>
    <text x="${px + 136}" y="${my + 79}" font-family="${MONO}" font-size="12" font-weight="700" fill="${C.blue}" stroke="none">📎 Kapitel3.pdf</text>`;
  // Antwort mit Dokument
  const ay = my + 116;
  c += `<rect x="${px + 24}" y="${ay}" width="${pw - 60}" height="196" rx="16" fill="${C.white}" stroke-width="4"/>
    <path d="M${px + 46} ${ay + 30}H${px + pw - 90}M${px + 46} ${ay + 54}H${px + pw - 150}" stroke-width="6" stroke-opacity=".35"/>
    <rect x="${px + 40}" y="${ay + 78}" width="${pw - 92}" height="102" rx="12" fill="${C.cream}" stroke-width="4"/>
    ${miniDoc(px + 58, ay + 94, C.orange, 3.5)}
    <text x="${px + 92}" y="${ay + 106}" font-family="${MONO}" font-size="15" font-weight="800" fill="${C.ink}" stroke="none">Vektoren.tns</text>
    <text x="${px + 92}" y="${ay + 125}" font-family="${MONO}" font-size="12" font-weight="700" fill="${C.ink}" fill-opacity=".6" stroke="none">4 Notes-Seiten</text>
    <rect x="${px + 56}" y="${ay + 138}" width="104" height="30" rx="8" fill="${C.white}" stroke-width="3.5"/>
    <text x="${px + 108}" y="${ay + 158}" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="700" fill="${C.ink}" stroke="none">Speichern</text>
    <g class="glow"><rect x="${px + 170}" y="${ay + 138}" width="${pw - 238}" height="30" rx="8" fill="${C.orange}" stroke-width="3.5"/></g>
    <text x="${px + 170 + (pw - 238) / 2}" y="${ay + 158}" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="800" fill="${C.ink}" stroke="none">Auf den Rechner</text>`;
  // Eingabe
  const iy = r.y + r.h - 64;
  c += `<rect x="${px + 24}" y="${iy}" width="${pw - 48}" height="44" rx="12" fill="${C.white}" stroke-width="4"/>
    <text x="${px + 42}" y="${iy + 28}" font-family="${MONO}" font-size="14" font-weight="700" fill="${C.ink}" fill-opacity=".45" stroke="none">Python-Programm für …<tspan class="blink" fill="${C.blue}" fill-opacity="1">|</tspan></text>
    <circle cx="${px + pw - 46}" cy="${iy + 22}" r="14" fill="${C.blue}" stroke-width="3.5"/>
    <path d="M${px + pw - 46} ${iy + 29}V${iy + 15}M${px + pw - 52} ${iy + 21}L${px + pw - 46} ${iy + 15}L${px + pw - 40} ${iy + 21}" stroke="${C.white}" stroke-width="3" fill="none"/>`;
  const fly = `M${px + pw - 60} ${ay + 150}C${W - 120} ${ay + 150} ${W - 110} ${ay + 230} ${W - 120} ${ay + 300}`;
  return svg(W, H, 'ki-app', 'Illustration: Die KI-Leiste von Cal-Nspire. Ein Auftrag mit PDF, die Antwort enthält ein fertiges Dokument zum Speichern oder für den Rechner', `
  ${plate(W, H)}
  ${win.svg(c)}
  ${sparkle(px + 100, r.y + 108, 20)}
  <g class="mv"><g>${doc({ x: -36, y: -46, w: 72, h: 92, label: '', id: 'flug' })}
    <animateMotion dur="3.8s" repeatCount="indefinite" path="${fly}" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".45 0 .35 1"/>
    <animate attributeName="opacity" dur="3.8s" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;.1;.25;.8;1"/></g></g>
  <g class="f1">${calc({ x: W - 120, y: H - 190, s: 0.4, rot: 10, screen: 'notes', id: 'rechner' })}</g>
  `);
};

// B9 – Rechner steuern (gross): Rechner-Fenster mit Tastenfeld, Formel-Karte, Aufnahme
scenes.steuern = () => {
  const W = 1000, H = 760;
  const win = windowFrame({ x: 60, y: 60, w: 520, h: 640, title: 'Rechner steuern' });
  const r = win.inner;
  const content = `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${C.paper}" stroke="none"/>`;
  return svg(W, H, 'steuern', 'Illustration: Der Rechner als schwebendes Fenster am Computer, daneben eine Karte zum Formel-Senden und eine laufende Videoaufnahme', `
  ${plate(W, H)}
  ${win.svg(content)}
  ${calc({ x: 320, y: 400, s: 0.7, rot: 0, id: 'rechner', shade: C.sky })}
  <g id="klick"><circle class="ping" cx="383" cy="590" r="30" fill="none" stroke="${C.ink}" stroke-width="4"/></g>
  ${cursor(390, 598, 1.3)}
  <g class="f2" id="formel">
    <rect x="606" y="226" width="330" height="168" rx="18" fill="${C.shade}"/>
    <rect x="594" y="212" width="330" height="168" rx="18" fill="${C.paper}" stroke="${C.ink}" stroke-width="${SW}"/>
    <text x="618" y="252" font-family="${MONO}" font-size="14" font-weight="700" fill="${C.blue}">FORMEL SCHREIBEN</text>
    <rect x="614" y="270" width="290" height="46" rx="10" fill="${C.white}" stroke="${C.ink}" stroke-width="4"/>
    <text x="628" y="300" font-family="${MONO}" font-size="16" font-weight="700" fill="${C.ink}">x=(−b+√(b²−4ac))/(2a)</text>
    <rect x="614" y="330" width="140" height="34" rx="9" fill="${C.orange}" stroke="${C.ink}" stroke-width="4"/>
    <text x="684" y="353" text-anchor="middle" font-family="${MONO}" font-size="14" font-weight="800" fill="${C.ink}">Senden ⌘↩</text>
    <text x="770" y="353" font-family="${MONO}" font-size="13" font-weight="700" fill="${C.ink}" fill-opacity=".5">★ merken</text>
  </g>
  <g class="f3">${chip({ x: 640, y: 440, k: 'REC', label: '00:12', id: 'karte-video', dot: 'blink' })}</g>
  <g class="f1">${chip({ x: 640, y: 540, k: '⎘', label: 'Foto kopieren', id: 'karte-foto' })}</g>
  <g class="f2">${chip({ x: 640, y: 120, k: 'LIVE', label: '1280 × 960', id: 'karte-live' })}</g>
  ${sparkle(940, 470, 20, C.cream, 'tw2')}
  `);
};

// B6 – drei Schritte (quadratisch, cremefarbene Fläche)
const stepPlate = W => plate(W, W, { fill: C.cream, gridColor: C.ink, gridOpacity: 0.07, step: 30, r: 28 });
scenes.schritt1 = () => svg(300, 300, 'schritt1', 'Symbol: Herunterladen', `
  ${stepPlate(300)}
  <g stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
    <path d="M70 170V214Q70 230 86 230H214Q230 230 230 214V170" fill="none" stroke-width="${SW + 2}"/>
    <g class="f1"><path d="M150 62V176M104 132L150 178L196 132" fill="none" stroke="${C.blue}" stroke-width="${SW + 10}"/></g>
  </g>
  ${sparkle(232, 74, 18)}`);
scenes.schritt2 = () => svg(300, 300, 'schritt2', 'Symbol: USB-Kabel einstecken', `
  ${stepPlate(300)}
  <g stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <path d="M40 262C80 262 92 214 128 186" stroke-width="18"/><path d="M40 262C80 262 92 214 128 186" stroke="${C.paper}" stroke-width="7"/>
  </g>
  <g class="f1"><g transform="rotate(45 160 150)" stroke="${C.ink}" stroke-linejoin="round" stroke-width="${SW}">
    <rect x="128" y="132" width="64" height="86" rx="14" fill="${C.blue}"/>
    <rect x="140" y="84" width="40" height="50" rx="8" fill="${C.paper}"/>
    <path d="M152 102H168" stroke-width="5" stroke-linecap="round"/>
    <path d="M146 160H174M146 178H174" stroke="${C.white}" stroke-width="5" stroke-linecap="round" stroke-opacity=".8"/>
  </g></g>
  <g stroke="${C.ink}" stroke-linecap="round" stroke-width="6" fill="none"><path d="M226 54L240 40M246 86L266 84M196 40L198 22"/></g>
  ${sparkle(236, 238, 16, C.orange, 'tw2')}`);
scenes.schritt3 = () => svg(300, 300, 'schritt3', 'Symbol: Loslegen', `
  ${stepPlate(300)}
  <g stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="150" cy="150" r="86" fill="${C.blue}" stroke-width="${SW + 1}"/>
    <path class="draw" pathLength="100" d="M108 152L138 182L196 120" fill="none" stroke="${C.white}" stroke-width="16"/>
  </g>
  ${sparkle(232, 70, 20)}${sparkle(66, 232, 12, C.paper, 'tw2')}`);

/* ---------- Ausgabe ---------- */
const OUT = path.join(__dirname, '..', 'assets', 'img', 'illu');
fs.mkdirSync(OUT, { recursive: true });
const names = { hero: 'hero', dateien: 'dateien', live: 'live', teilen: 'teilen', ki: 'ki', kiApp: 'ki-app', steuern: 'steuern', schritt1: 'schritt-1', schritt2: 'schritt-2', schritt3: 'schritt-3' };
for (const [k, f] of Object.entries(names)) {
  const s = scenes[k]().replace(/\n\s*\n/g, '\n');
  fs.writeFileSync(path.join(OUT, f + '.svg'), s);
  console.log(`${f}.svg  ${(s.length / 1024).toFixed(1)} KB`);
}
module.exports = { scenes, calc, C };
