(() => {
'use strict';
const SD = window.SD, L = window.LANG === 'en' ? 'en' : 'ar', AR = L === 'ar';
const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG = window.SUPPLY_CONFIG || {}, SITE = window.SITE_CONFIG || {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => innerWidth > 900;
const START = AR ? 1 : -1; /* x direction of the inline-start side */
const pad = n => String(n).padStart(2, '0');

/* ---------- product sprite: every product is a symbol coloured by --a --b --c (and --l for a logo) ---------- */
const gv = d => `<path d="${d}" fill="url(#gV)"/>`;
const rr = (x, y, w, h, r, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const rrv = (x, y, w, h, r, f) => rr(x, y, w, h, r, f) + rr(x, y, w, h, r, 'url(#gV)');
const sh = (rx = 34, cy = 113) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${(rx / 8).toFixed(1)}" fill="url(#gSh)"/>`;
const LG = s => `<g fill="var(--l,transparent)">${s}</g>`;
const SYM = {
  box: sh(42) + `<path d="M10 52 58 66 58 110 10 96Z" fill="var(--a)"/><path d="M58 66 92 50 92 94 58 110Z" fill="var(--c)"/><path d="M10 52 44 36 92 50 58 66Z" fill="var(--b)"/><path d="M10 64 58 78 92 62" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".8"/><path d="M10 52 58 66 92 50" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>` + LG(`<path d="M24 80 44 85.8 44 89.6 24 83.8Z"/><path d="M27 88 41 92 41 93.2 27 89.2Z" opacity=".7"/>`),
  mailer: sh(42) + `<path d="M10 52 58 66 58 110 10 96Z" fill="var(--a)"/><path d="M58 66 92 50 92 94 58 110Z" fill="var(--c)"/><path d="M10 52 44 36 92 50 58 66Z" fill="var(--b)"/><path d="M27 44 75 58" stroke="#efe3cb" stroke-width="7" opacity=".9"/><path d="M75 58V102" stroke="#e5d6b8" stroke-width="7" opacity=".75"/><path d="M18 78 36 83.3 36 94 18 88.7Z" fill="#fff" opacity=".85"/><path d="M21 82 33 85.5M21 85 30 87.6" stroke="#222" stroke-width=".8" opacity=".5"/>`,
  cup: sh(24) + `<path d="M27 38H73L67 110H33Z" fill="var(--a)"/>${gv('M27 38H73L67 110H33Z')}<path d="M29.4 60H70.6L68.3 88H31.7Z" fill="var(--b)"/>` + LG(`<circle cx="50" cy="74" r="6.5"/>`) + rr(23, 31, 54, 8, 2, 'var(--c)') + `<path d="M30 24H70L75 31H25Z" fill="var(--c)"/><path d="M30 24H70L75 31H25Z" fill="#fff" opacity=".2"/>`,
  perfume: sh(32) + rr(20, 50, 60, 60, 9, 'var(--a)') + rr(25, 63, 50, 42, 6, 'var(--b)', 'opacity=".8"') + rr(20, 50, 60, 60, 9, 'url(#gV)') + rr(26, 55, 5, 48, 2.5, '#fff', 'opacity=".4"') + LG(rr(37, 76, 26, 13, 1.5, 'inherit')) + rr(43, 41, 14, 10, 1, '#cfc8b8') + rrv(33, 15, 34, 28, 4, 'var(--c)'),
  jar: sh(36) + rrv(18, 62, 64, 48, 10, 'var(--a)') + rr(24, 74, 52, 22, 3, 'var(--b)') + LG(`<circle cx="50" cy="85" r="6"/>`) + rrv(16, 48, 68, 17, 5, 'var(--c)'),
  towel: sh(42) + rrv(12, 84, 76, 26, 7, 'var(--a)') + rr(12, 99, 76, 4, 0, 'var(--b)') + rrv(16, 62, 68, 24, 7, 'var(--a)') + rr(16, 76, 68, 3.5, 0, 'var(--b)') + rrv(20, 42, 60, 22, 7, 'var(--a)') + rr(20, 55, 60, 3, 0, 'var(--b)') + LG(rr(43, 46, 14, 5, 1.2, 'inherit')),
  slipper: sh(38) + `<ellipse cx="34" cy="74" rx="14" ry="34" fill="var(--a)"/><ellipse cx="34" cy="74" rx="14" ry="34" fill="url(#gV)"/><ellipse cx="66" cy="74" rx="14" ry="34" fill="var(--a)"/><ellipse cx="66" cy="74" rx="14" ry="34" fill="url(#gV)"/><path d="M20 58Q34 44 48 58V72Q34 63 20 72Z" fill="var(--b)"/><path d="M52 58Q66 44 80 58V72Q66 63 52 72Z" fill="var(--b)"/>` + LG(rr(29, 60, 10, 4, 1, 'inherit') + rr(61, 60, 10, 4, 1, 'inherit')),
  bag: sh(40) + `<path d="M16 46H68V110H16Z" fill="var(--a)"/>${gv('M16 46H68V110H16Z')}<path d="M68 46 84 40V102L68 110Z" fill="var(--c)"/><path d="M16 46H68V52H16Z" fill="#000" opacity=".08"/><path d="M30 46V34Q42 18 54 34V46" fill="none" stroke="var(--b)" stroke-width="2.6"/>` + LG(rr(32, 70, 20, 20, 2, 'inherit')),
  pump: sh(26) + rrv(28, 50, 44, 60, 12, 'var(--a)') + rr(33, 70, 34, 26, 3, 'var(--b)') + LG(rr(41, 79, 18, 7, 1.5, 'inherit')) + rr(40, 40, 20, 12, 2, 'var(--c)') + rr(46, 24, 8, 17, 1, 'var(--c)') + `<path d="M44 19H67V26H44Z" fill="var(--c)"/>`,
  pouch: sh(34) + `<path d="M24 26H76L80 108Q50 114 20 108Z" fill="var(--a)"/>${gv('M24 26H76L80 108Q50 114 20 108Z')}<path d="M24 26H76L76.6 34H23.4Z" fill="#000" opacity=".14"/><circle cx="50" cy="48" r="5" fill="var(--c)"/><circle cx="50" cy="48" r="2" fill="#000" opacity=".25"/>` + rr(31, 64, 38, 28, 2, 'var(--b)') + LG(rr(39, 73, 22, 9, 1.5, 'inherit')),
  tube: sh(22) + `<path d="M28 18H72L66 92H34Z" fill="var(--a)"/>${gv('M28 18H72L66 92H34Z')}<path d="M28 18H72V23H28Z" fill="#000" opacity=".1"/>` + rr(34, 40, 32, 30, 1, 'var(--b)', 'opacity=".9"') + LG(rr(42, 50, 16, 8, 1.5, 'inherit')) + rrv(36, 92, 28, 18, 3, 'var(--c)'),
  dropper: sh(26) + rrv(30, 58, 40, 52, 7, 'var(--a)') + rr(35, 72, 30, 24, 2, 'var(--b)') + LG(rr(42, 80, 16, 7, 1.5, 'inherit')) + rr(38, 44, 24, 16, 2, 'var(--c)') + `<path d="M42 44V30Q50 14 58 30V44Z" fill="var(--c)" opacity=".85"/>`,
  foodbox: sh(42) + `<path d="M14 62H86L80 108H20Z" fill="var(--a)"/>${gv('M14 62H86L80 108H20Z')}<path d="M10 50H90L86 62H14Z" fill="var(--b)"/><path d="M22 50 30 40H70L78 50Z" fill="var(--c)"/>` + LG(rr(40, 78, 20, 12, 2, 'inherit')),
  tape: sh(34) + `<ellipse cx="50" cy="80" rx="34" ry="30" fill="var(--a)"/><ellipse cx="50" cy="80" rx="34" ry="30" fill="url(#gV)"/><ellipse cx="50" cy="80" rx="16" ry="14" fill="var(--c)"/><ellipse cx="50" cy="80" rx="12" ry="10.5" fill="#f5f3ed"/>`,
  roll: sh(38) + `<ellipse cx="50" cy="104" rx="34" ry="8" fill="var(--a)"/><rect x="16" y="44" width="68" height="60" fill="var(--a)"/><rect x="16" y="44" width="68" height="60" fill="url(#gV)"/><ellipse cx="50" cy="44" rx="34" ry="8" fill="var(--b)"/><ellipse cx="50" cy="44" rx="8" ry="2.4" fill="var(--c)"/><path d="M22 60V98M78 56V100" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>`,
  kettle: sh(32) + `<path d="M26 108 30 56Q50 48 70 56L74 108Z" fill="var(--a)"/>${gv('M26 108 30 56Q50 48 70 56L74 108Z')}<path d="M70 62Q88 64 82 88L74 92" fill="none" stroke="var(--c)" stroke-width="5"/><path d="M29 70 12 57 14 53 30 61Z" fill="var(--a)"/>` + rr(40, 44, 20, 8, 3, 'var(--c)') + rr(24, 104, 52, 6, 2, 'var(--c)'),
  plate: sh(40, 106) + `<ellipse cx="44" cy="92" rx="36" ry="14" fill="var(--a)"/><ellipse cx="44" cy="92" rx="36" ry="14" fill="url(#gV)"/><ellipse cx="44" cy="91" rx="24" ry="9" fill="var(--b)"/>` + rr(85, 66, 3, 42, 1.5, 'var(--c)') + rr(91, 66, 3.4, 42, 1.5, 'var(--c)'),
  glass: sh(22) + `<path d="M30 40H70L66 110H34Z" fill="var(--a)" opacity=".7"/><path d="M31.6 64H68.4L66 110H34Z" fill="var(--b)" opacity=".5"/><path d="M30 40H70L66 110H34Z" fill="none" stroke="#fff" stroke-width="1.4"/>` + rr(35, 44, 4, 60, 2, '#fff', 'opacity=".55"'),
  mug: sh(30) + `<path d="M70 62Q88 62 86 78Q84 92 70 92" fill="none" stroke="var(--a)" stroke-width="6"/>` + rrv(22, 50, 48, 60, 7, 'var(--a)') + LG(`<circle cx="46" cy="78" r="7"/>`),
  soap: sh(40) + rrv(14, 80, 72, 30, 13, 'var(--a)') + rr(14, 80, 72, 12, 6, '#fff', 'opacity=".25"') + rr(40, 80, 20, 30, 0, 'var(--b)') + LG(rr(44, 90, 12, 8, 1.5, 'inherit')),
  hanger: sh(36, 80) + `<path d="M50 40V34Q50 26 56 26Q62 26 62 31Q62 35 57 37M50 40 10 70H90Z" fill="none" stroke="var(--a)" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`,
  spray: sh(26) + `<path d="M30 58H66L70 110H26Z" fill="var(--a)"/>${gv('M30 58H66L70 110H26Z')}` + rr(38, 46, 20, 13, 1, 'var(--c)') + `<path d="M36 28H70L72 36H58V46H38Z" fill="var(--c)"/><path d="M58 40 52 54" stroke="var(--c)" stroke-width="3"/>` + rr(34, 72, 30, 22, 2, 'var(--b)'),
  pillow: sh(44, 100) + `<path d="M10 70Q12 50 30 52Q50 46 70 52Q88 50 90 70Q92 90 72 92Q50 98 28 92Q8 90 10 70Z" fill="var(--a)"/>${gv('M10 70Q12 50 30 52Q50 46 70 52Q88 50 90 70Q92 90 72 92Q50 98 28 92Q8 90 10 70Z')}<path d="M16 73Q50 64 84 73" stroke="#000" stroke-opacity=".07" fill="none" stroke-width="1.5"/>`,
  note: sh(40) + `<g transform="rotate(-8 50 85)">${rr(18, 62, 60, 44, 3, 'var(--a)')}${rr(18, 62, 60, 44, 3, 'url(#gV)')}${rr(18, 62, 8, 44, 1, 'var(--c,#0f2b25)')}${rr(80, 56, 3.4, 54, 1.7, '#b89a62')}</g>`,
  tissue: sh(40) + `<path d="M14 66H86V110H14Z" fill="var(--a)"/>${gv('M14 66H86V110H14Z')}<path d="M14 60H86V66H14Z" fill="var(--c,#e3ded2)"/><path d="M36 61Q42 36 52 48Q58 34 66 61Z" fill="#fff"/><path d="M36 61Q42 36 52 48Q58 34 66 61Z" fill="none" stroke="#000" stroke-opacity=".06"/>`,
  bucket: sh(34) + `<path d="M22 56H78L72 110H28Z" fill="var(--a)"/>${gv('M22 56H78L72 110H28Z')}<path d="M22 56Q50 18 78 56" fill="none" stroke="var(--c)" stroke-width="2.5"/>` + rr(20, 53, 60, 5, 2, 'var(--c)') + `<path d="M64 58 84 12" stroke="#b89a62" stroke-width="2.6" stroke-linecap="round"/>`,
  tray: sh(44, 108) + rr(22, 70, 14, 24, 2, 'var(--b)') + rr(42, 64, 14, 30, 2, 'var(--b)') + rr(62, 72, 14, 22, 2, 'var(--b)') + `<path d="M6 94H94L86 106H14Z" fill="var(--a)"/><path d="M6 94H94L86 106H14Z" fill="url(#gV)"/>` + rr(6, 92, 88, 3, 1, 'var(--c)')
};
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="gV" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
<radialGradient id="gSh"><stop offset="0" stop-color="#173d35" stop-opacity=".28"/><stop offset="1" stop-color="#173d35" stop-opacity="0"/></radialGradient>
${Object.entries(SYM).map(([k, v]) => `<symbol id="p-${k}" viewBox="0 0 100 120">${v}</symbol>`).join('')}
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin', SPRITE);

/* colour presets */
const C = {
  white: { a: '#fbfaf6', b: '#ffffff', c: '#e3ded2' }, whitePlain: { a: '#fbfaf6', b: '#fbfaf6', c: '#ebe7de' },
  whiteG: { a: '#fbfaf6', b: '#efe9dc', c: '#d4c2a8', l: '#173d35' }, whiteS: { a: '#fbfaf6', b: '#fbfaf6', c: '#d9d3c6' },
  paper: { a: '#f8f6f0', b: '#173d35', c: '#e8e3d7' }, paperK: { a: '#f8f6f0', b: '#c8a678', c: '#e8e3d7' }, paperG: { a: '#f8f6f0', b: '#173d35', c: '#173d35', l: '#d4c2a8' },
  kraft: { a: '#c8a678', b: '#dcc4a0', c: '#a98a62' }, kraftG: { a: '#c8a678', b: '#8d6f4a', c: '#a98a62', l: '#173d35' },
  green: { a: '#1d4a40', b: '#2b5d51', c: '#123029' }, greenG: { a: '#1d4a40', b: '#2b5d51', c: '#123029', l: '#c9a96e' },
  beige: { a: '#d9c8ae', b: '#efe6d6', c: '#bba889' }, beigeG: { a: '#d9c8ae', b: '#ebe0cf', c: '#bba889', l: '#173d35' },
  char: { a: '#2f3533', b: '#f5f3ed', c: '#1d2120' }, charG: { a: '#2f3533', b: '#454c49', c: '#1d2120', l: '#c9a96e' },
  amber: { a: '#cf9f5f', b: '#a8742f', c: '#222725', l: '#f5f3ed' },
  clearG: { a: '#e3ebe6', b: '#e9d9b9', c: '#b89a62', l: '#173d35' }, clearPlain: { a: '#e8eeea', b: '#eef2ef', c: '#d6dcd8' },
  steelCap: { a: '#e3ebe6', b: '#d8e2dc', c: '#aeb4b2' },
  sage: { a: '#cfdcd5', b: '#f4f6f3', c: '#7f998c' }, sageL: { a: '#dfe8e2', b: '#f7f8f5', c: '#9fb6aa', l: '#173d35' }, sageG: { a: '#cfdcd5', b: '#e9f0eb', c: '#9fb6aa', l: '#173d35' },
  stone: { a: '#e7e3db', b: '#f7f5ef', c: '#b7b0a2' }, stoneG: { a: '#e7e3db', b: '#f7f5ef', c: '#b7b0a2', l: '#173d35' },
  steel: { a: '#c9cdcc', b: '#e4e6e5', c: '#8f9593' }, film: { a: '#e0e9e6', b: '#f0f5f3', c: '#9aa7a2' },
  pulp: { a: '#e2d5bd', b: '#ece2d0', c: '#cbbb9f' },
  towel: { a: '#fbfaf6', b: '#e4ddd0' }, towelPlain: { a: '#fbfaf6', b: '#fbfaf6' }, towelG: { a: '#fbfaf6', b: '#173d35', l: '#173d35' }
};
const P = (name, preset = 'white', cls = '') => {
  const c = typeof preset === 'string' ? (C[preset] || C.white) : preset;
  const st = Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';');
  return `<svg class="pr ${cls}" viewBox="0 0 100 120" style="${st}" aria-hidden="true" focusable="false"><use href="#p-${name}"/></svg>`;
};
/* absolutely placed composition: [symbol, preset, inline-start %, top %, width %, rotation] */
const comp = (list, cls) => list.map(([s, p, x, y, w, r = 0], i) => `<div class="${cls}" style="inset-inline-start:${x}%;top:${y}%;width:${w}%;--r:${r}deg;transform:rotate(${r}deg);--i:${i}">${P(s, p)}</div>`).join('');

/* ---------- static texts, brand, language switch ---------- */
if (!AR) {
  $$('[data-t]').forEach(el => { const v = SD.EN[el.dataset.t]; if (v) el.textContent = v; });
  const m = $('meta[name=description]'); if (m) m.content = 'End-to-end packaging and hospitality supply for businesses in the Gulf: product selection, branding, sample, manufacturing and shipping coordination from China.';
  $('#nav').setAttribute('aria-label', 'Page sections');
  $('.brand').setAttribute('aria-label', 'Home');
  $('#privClose').setAttribute('aria-label', 'Close');
}
const BRAND = AR ? (CFG.brandAr || CFG.brandEn || '') : (CFG.brandEn || CFG.brandAr || '');
$$('[data-brand]').forEach(el => el.textContent = BRAND);
{
  const a = $('#lang'), other = AR ? 'en' : 'ar';
  a.textContent = AR ? 'English' : 'العربية'; a.lang = other; a.hreflang = other;
  const u = new URL(location.href); u.searchParams.set('lang', other); u.hash = ''; a.href = u.pathname + u.search;
  a.addEventListener('click', () => { try { localStorage.setItem('supply-lang', other) } catch (e) {} });
}
$('#yr').textContent = new Date().getFullYear();

/* header: transparent at the top, white once scrolled; mobile menu */
{
  const h = $('#hdr'), on = () => h.classList.toggle('on', scrollY > 24);
  addEventListener('scroll', on, { passive: true }); on();
  const b = $('#menu'), n = $('#nav');
  b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); n.classList.toggle('open', o) });
  n.addEventListener('click', e => { if (e.target.closest('a')) { b.setAttribute('aria-expanded', 'false'); n.classList.remove('open') } });
  /* current section in the nav */
  const links = $$('a', n), map = { top: 0, worlds: 0, packaging: 1, materials: 1, custom: 1, hospitality: 2, facility: 2, sectors: 3, services: 3, route: 3, how: 4, continuous: 4 };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const k = map[e.target.id]; links.forEach((l, i) => i === k ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')) } }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main>section').forEach(s => io.observe(s));
}

/* ---------- 01 hero ---------- */
const HERO = {
  d: [ /* group, symbol, preset, start %, top %, width vw, rotation (start: p = inline-start side, h = inline-end side) */
    ['p', 'bag', 'kraftG', 2, 15, 9.5, -4], ['p', 'perfume', 'clearG', 13.5, 21, 7, 5], ['p', 'jar', 'whiteG', 21, 41, 6, -3],
    ['p', 'box', 'greenG', 3, 52, 15, -2], ['p', 'cup', 'paperG', 19.5, 64, 6.6, 3], ['p', 'pouch', 'beigeG', 12, 77, 6.5, -6],
    ['h', 'pump', 'stoneG', 15, 16, 6, 4], ['h', 'tube', 'sageL', 4, 20, 5.5, -8], ['h', 'soap', 'whiteG', 20, 40, 7.5, 0],
    ['h', 'towel', 'towelG', 3, 54, 14, 0], ['h', 'slipper', 'white', 19, 68, 9, -10], ['h', 'dropper', 'amber', 11, 80, 5, 6]
  ],
  m: [
    ['p', 'bag', 'kraftG', 3, 11, 19, -4], ['p', 'perfume', 'clearG', 24, 13, 12, 5], ['p', 'box', 'greenG', 3, 76, 27, -2], ['p', 'cup', 'paperG', 30, 82, 12, 3],
    ['h', 'pump', 'stoneG', 22, 12, 11, 4], ['h', 'tube', 'sageL', 5, 14, 11, -8], ['h', 'towel', 'towelG', 3, 78, 25, 0], ['h', 'slipper', 'white', 29, 83, 14, -10]
  ]
};
function buildHero() {
  const st = $('#heroStage'), mob = innerWidth < 760, L2 = mob ? HERO.m : HERO.d;
  st.innerHTML = L2.map(([g, s, p, x, y, w, r], i) => `<div class="hp hp--${g}" data-g="${g}" style="inset-inline-${g === 'p' ? 'start' : 'end'}:${x}%;top:${y}%;width:${w}vw;transform:rotate(${r}deg)" data-r="${r}"><div class="hp__f" style="animation-delay:${-i * 0.9}s">${P(s, p)}</div></div>`).join('');
}
buildHero();

/* ---------- 02 two worlds ---------- */
$('#worldsGrid').innerHTML = [
  { cls: 'p', href: '#packaging', t: ['التعبئة والتغليف', 'Packaging'], d: ['حلول تغليف تحمي منتجاتك وتعكس هوية علامتك التجارية.', 'Packaging that protects your products and reflects your brand identity.'], go: SD.UI.goPack,
    more: SD.PACK.map(c => c.t), vis: [['box', 'greenG', 8, 30, 34, -3, '-14px,-10px,-4deg'], ['bag', 'kraftG', 40, 10, 26, 2, '6px,-16px,3deg'], ['perfume', 'amber', 64, 28, 16, 5, '14px,-8px,8deg'], ['cup', 'paperG', 46, 46, 14, -2, '-4px,-12px,-5deg'], ['pouch', 'charG', 74, 54, 14, 6, '12px,-6px,10deg']] },
  { cls: 'h', href: '#hospitality', t: ['التوريد والضيافة', 'Hospitality supply'], d: ['احتياجات منشأتك اليومية والتشغيلية، من غرفة الضيف إلى مساحة العمل.', "Your facility's daily and operational needs, from the guest room to the workspace."], go: SD.UI.goHosp,
    more: SD.HOSP.map(c => c.t), vis: [['towel', 'towelG', 6, 34, 34, 0, '-12px,-12px,-2deg'], ['pump', 'stoneG', 42, 10, 14, 3, '0,-18px,4deg'], ['kettle', 'stone', 60, 18, 20, -2, '10px,-10px,-3deg'], ['slipper', 'white', 40, 48, 22, -10, '-6px,-8px,-16deg'], ['mug', 'greenG', 72, 54, 14, 0, '14px,-6px,6deg']] }
].map(w => `<a class="world world--${w.cls}" href="${w.href}">
  <div class="world__set" aria-hidden="true">${w.vis.map(([s, p, x, y, wd, r, mv]) => { const [dx, dy, dr] = mv.split(','); return `<div class="wp" style="inset-inline-start:${x}%;top:${y}%;width:${wd}%;transform:rotate(${r}deg);--dx:${dx};--dy:${dy};--dr:${dr}">${P(s, p, 'pr--fl')}</div>` }).join('')}</div>
  <h3>${esc(t(w.t))}</h3><p>${esc(t(w.d))}</p>
  <div class="world__more"><div><ul>${w.more.map(m => `<li>${esc(t(m))}</li>`).join('')}</ul></div></div>
  <span class="world__go">${esc(t(w.go))} <span class="arrow">→</span></span></a>`).join('');
document.head.insertAdjacentHTML('beforeend', `<style>.world:hover .wp,.world:focus-visible .wp{transform:translate(var(--dx),var(--dy)) rotate(var(--dr))!important}.hp__f{animation:bob 7s ease-in-out infinite alternate}@keyframes bob{from{transform:translateY(-5px)}to{transform:translateY(6px)}}html[dir=ltr] .world__set{direction:ltr}</style>`);

/* ---------- 03 packaging categories ---------- */
$('#hxTrack').innerHTML = SD.PACK.map((c, i) => `<article class="pc" id="pc-${c.id}" aria-labelledby="pct-${c.id}">
  <div class="pc__in" style="--bg:${c.bg}">
    <div class="pc__vis" aria-hidden="true">${comp(c.vis, 'pp')}</div>
    <div class="pc__copy"><span class="pc__n" dir="ltr">${pad(i + 1)} / ${pad(SD.PACK.length)}</span><h3 id="pct-${c.id}">${esc(t(c.t))}</h3><p>${esc(t(c.d))}</p>
      <ul>${c.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>
      <a class="btn" href="#quote" data-ask="pack" data-prod="${esc(t(c.t))}">${esc(t(SD.UI.inquire))} <span class="arrow">→</span></a></div>
  </div></article>`).join('');

/* ---------- 04 materials ---------- */
const noise = (f, a, oct = 3, col = '0 0 0') => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='${oct}' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 ${col.split(' ')[0]} 0 0 0 0 ${col.split(' ')[1]} 0 0 0 0 ${col.split(' ')[2]} 0 0 0 ${a} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const TEX = {
  paper: `${noise('.85', '.09')},radial-gradient(120% 90% at 30% 20%,#fffdf8,#f1ece1)`,
  board: `${noise('.6', '.12')},repeating-linear-gradient(90deg,#c39d6c 0 7px,#b2895a 7px 8.5px,#d0ad7f 8.5px 14px)`,
  kraft: `${noise('.02 .9', '.22', 2)},${noise('.7', '.14')},linear-gradient(135deg,#c49d6b,#b48a58)`,
  glass: `radial-gradient(40% 30% at 28% 26%,#ffffffd0,transparent 70%),linear-gradient(118deg,transparent 40%,#ffffff99 48%,transparent 56%),linear-gradient(135deg,#e4eeea,#c7dad3 45%,#eef5f2 60%,#b3cbc2)`,
  plastic: `radial-gradient(50% 40% at 30% 25%,#fff,transparent 70%),radial-gradient(120% 120% at 70% 80%,#d0d4d0,#eef0ee 60%,#f9faf9)`,
  alu: `linear-gradient(115deg,transparent 30%,#ffffff8c 45%,transparent 60%),repeating-linear-gradient(0deg,#d6d9d9 0 1px,#c4c9c9 1px 2px,#dfe2e2 2px 3.5px),linear-gradient(#cfd3d3,#bfc4c4)`,
  fibre: `${noise('.18', '.2', 4)},${noise('.9', '.1')},linear-gradient(135deg,#e6dac4,#d8c8ac)`,
  composite: `linear-gradient(180deg,#c8a678 0 34%,#e9e6df 34% 37%,#b7bcbd 37% 47%,#f1efe9 47% 50%,#d9dedb 50% 62%,#1d4a40 62% 100%)`,
  fabric: `${noise('.55', '.12', 2)},repeating-linear-gradient(0deg,#00000010 0 1.5px,transparent 1.5px 4px),repeating-linear-gradient(90deg,#00000009 0 1.5px,transparent 1.5px 4px),linear-gradient(#f6f3ec,#ece7dd)`
};
$('#matList').innerHTML = SD.MAT.map((m, i) => `<button class="mat__tab" role="tab" id="mt-${m.id}" aria-controls="matView" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><span class="mat__sw" style="background:${esc(TEX[m.id])}"></span>${esc(t(m.t))}</button>`).join('');
function showMat(i) {
  const m = SD.MAT[i];
  $$('.mat__tab').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 });
  $('#matView').setAttribute('aria-labelledby', 'mt-' + m.id);
  $('#matView').innerHTML = `<div class="mat__tex mat__anim"><i style="background:${esc(TEX[m.id])}"></i><span class="tag">${esc(t(m.t))}</span></div>
    <div class="mat__info mat__anim" style="animation-delay:.08s"><h3>${esc(t(m.t))}</h3><p>${esc(t(m.d))}</p><ul class="mat__props">${m.p.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>
    <p class="eyebrow" style="margin-top:26px">${esc(t(SD.UI.madeFrom))}</p><div class="mat__uses">${m.u.map(([s, p, l]) => `<div class="mat__use">${P(s, p)}<span>${esc(t(l))}</span></div>`).join('')}</div></div>`;
}
showMat(0);
$('#matList').addEventListener('click', e => { const b = e.target.closest('.mat__tab'); if (b) showMat(+b.dataset.i) });
$('#matList').addEventListener('keydown', e => {
  const k = e.key, n = SD.MAT.length, cur = $$('.mat__tab').findIndex(b => b.getAttribute('aria-selected') === 'true');
  const fwd = ['ArrowDown', AR ? 'ArrowLeft' : 'ArrowRight'], back = ['ArrowUp', AR ? 'ArrowRight' : 'ArrowLeft'];
  let j = null; if (fwd.includes(k)) j = (cur + 1) % n; else if (back.includes(k)) j = (cur - 1 + n) % n; else if (k === 'Home') j = 0; else if (k === 'End') j = n - 1;
  if (j != null) { e.preventDefault(); showMat(j); $$('.mat__tab')[j].focus() }
});

/* ---------- 05 customisation: an isometric box that gains identity step by step ---------- */
$('#cusSteps').innerHTML = SD.CUS.map((s, i) => `<li data-i="${i}"><b>${pad(i + 1)}</b><span>${esc(t(s[0]))}</span></li>`).join('');
$('#cusStage').innerHTML = `<svg viewBox="0 0 600 600" id="cusSvg">
  <defs>
    <filter id="kn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .24  0 0 0 0 .12  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <clipPath id="cClip"><path id="cClipP"/></clipPath>
    <linearGradient id="foil" x1="0" x2="1"><stop offset="0" stop-color="#a7834a"/><stop offset=".5" stop-color="#f1dcaa"/><stop offset="1" stop-color="#a7834a"/></linearGradient>
  </defs>
  <ellipse id="cShadow" cx="270" cy="482" rx="210" ry="40" fill="url(#gSh)"/>
  <g id="cGhosts" opacity="0"></g>
  <path id="cInside" fill="#0f2b25"/>
  <path id="cL"/><path id="cR"/><path id="cLk" filter="url(#kn)" fill="#000"/><path id="cRk" filter="url(#kn)" fill="#000"/>
  <g id="cLogo"><g id="cLogoE" opacity="0"><g transform="translate(1.4 1.4)" fill="#000" opacity=".28"><use href="#cMark"/></g><g transform="translate(-1 -1)" fill="#fff" opacity=".5"><use href="#cMark"/></g></g><g id="cMarkC" fill="#f5f3ed"><g id="cMark"><rect x="-34" y="-22" width="22" height="22" rx="5"/><rect x="-28" y="-16" width="10" height="7" rx="1" fill="none" stroke="#173d35" stroke-width="1.6"/><text x="-4" y="-5" direction="ltr" font-family="Inter,IBM Plex Sans Arabic,sans-serif" font-size="15" font-weight="700" letter-spacing="1">${esc(t(SD.UI.logo))}</text></g></g></g>
  <g id="cLid"><path id="cLidL"/><path id="cLidR"/><path id="cLidT"/><path id="cLidTk" filter="url(#kn)" fill="#000"/><path id="cLidLk" filter="url(#kn)" fill="#000"/><path id="cLidRk" filter="url(#kn)" fill="#000"/><path id="cFoil" fill="none" stroke="url(#foil)" stroke-width="4" stroke-linejoin="round"/></g>
  <g clip-path="url(#cClip)"><g id="cProd"><svg x="230" y="200" width="140" height="168" viewBox="0 0 100 120" style="--a:#e3ebe6;--b:#e9d9b9;--c:#b89a62;--l:#173d35"><use href="#p-perfume"/></svg></g></g>
  <g id="cDims" opacity="0" stroke="#173d35" stroke-width="1.2" fill="#173d35" font-family="Inter,sans-serif" font-size="13"><path id="cDimW" fill="none"/><path id="cDimD" fill="none"/><path id="cDimH" fill="none"/><text id="cDimTW" stroke="none" text-anchor="middle"></text><text id="cDimTH" stroke="none" text-anchor="middle"></text></g>
  <g id="cTag" opacity="0"><path d="M0 0 18 -10" stroke="#8a8f8b" stroke-width="1.2"/><g transform="translate(18 -22) rotate(-8)"><rect width="78" height="28" rx="5" fill="#fff" stroke="#d4c2a8"/><circle cx="10" cy="14" r="3" fill="#d4c2a8"/><text x="46" y="19" text-anchor="middle" font-family="Inter,IBM Plex Sans Arabic,sans-serif" font-size="12" font-weight="600" fill="#173d35">${esc(t(SD.UI.sample))} 01</text></g></g>
</svg><p class="cus__cap" id="cusCap"></p>`;
const BX = { a: 120, b: 120, h: 120, kraft: 0, color: 0, logo: 0, emboss: 0, foil: 0, dims: 0, tag: 0, lid: 0, prod: 0, ghosts: 0 };
const BO = [270, 432];
const iso = (x, y, z, ox = BO[0], oy = BO[1]) => [ox + (x - y) * 0.866, oy + (x + y) * 0.5 - z];
const poly = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
const mix = (c1, c2, k) => { const a = parseInt(hex6(c1).slice(1), 16), b = parseInt(hex6(c2).slice(1), 16); const ch = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') };
const FACE = { w: ['#f6f4ef', '#e4e0d7', '#fdfcf9'], k: ['#c9a678', '#b08c5f', '#d8bb92'], g: ['#1f4c42', '#163a32', '#2b5d51'] };
function boxRender() {
  const s = BX, a = s.a, b = s.b, h = s.h, lh = Math.max(26, h * 0.3), lift = s.lid * 95;
  const col = i => mix(mix(FACE.w[i], FACE.k[i], s.kraft), FACE.g[i], s.color);
  const set = (id, d, f) => { const el = document.getElementById(id); el.setAttribute('d', d); if (f) el.setAttribute('fill', f) };
  set('cL', poly([iso(-a, b, 0), iso(a, b, 0), iso(a, b, h), iso(-a, b, h)]), col(0));
  set('cR', poly([iso(a, -b, 0), iso(a, b, 0), iso(a, b, h), iso(a, -b, h)]), col(1));
  const kOp = s.kraft * (1 - s.color * 0.85);
  set('cLk', document.getElementById('cL').getAttribute('d')); set('cRk', document.getElementById('cR').getAttribute('d'));
  ['cLk', 'cRk', 'cLidTk', 'cLidLk', 'cLidRk'].forEach(id => document.getElementById(id).setAttribute('opacity', kOp.toFixed(2)));
  set('cInside', poly([iso(-a + 4, -b + 4, h), iso(a - 4, -b + 4, h), iso(a - 4, b - 4, h), iso(-a + 4, b - 4, h)]));
  document.getElementById('cInside').setAttribute('opacity', Math.min(1, s.lid * 3).toFixed(2));
  /* lid: slightly larger than the base, lifted and nudged back when opening */
  const A = a + 3, B = b + 3, z0 = h - lh + lift, z1 = h + lift, nx = s.lid * 175;
  const I = (x, y, z) => { const p = iso(x, y, z); return [p[0] + nx, p[1] - nx * 0.3] };
  set('cLidL', poly([I(-A, B, z0), I(A, B, z0), I(A, B, z1), I(-A, B, z1)]), col(0));
  set('cLidR', poly([I(A, -B, z0), I(A, B, z0), I(A, B, z1), I(A, -B, z1)]), col(1));
  set('cLidT', poly([I(-A, -B, z1), I(A, -B, z1), I(A, B, z1), I(-A, B, z1)]), col(2));
  set('cLidTk', document.getElementById('cLidT').getAttribute('d')); set('cLidLk', document.getElementById('cLidL').getAttribute('d')); set('cLidRk', document.getElementById('cLidR').getAttribute('d'));
  const fz = z0 + 7, foil = document.getElementById('cFoil');
  foil.setAttribute('d', 'M' + [I(-A, B, fz), I(A, B, fz), I(A, -B, fz)].map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'));
  foil.setAttribute('opacity', s.foil.toFixed(2));
  /* logo lives on the base's front-left face */
  const zc = (h - lh) / 2 + 4, lg = document.getElementById('cLogo');
  lg.setAttribute('transform', `matrix(.866 .5 0 1 ${(BO[0] - 0.866 * b).toFixed(1)} ${(BO[1] + 0.5 * b - zc).toFixed(1)}) scale(1.7)`);
  lg.setAttribute('opacity', s.logo.toFixed(2));
  document.getElementById('cMarkC').setAttribute('fill', mix('#f5f3ed', '#d9bd84', s.foil));
  document.getElementById('cLogoE').setAttribute('opacity', s.emboss.toFixed(2));
  /* product rises out of the opened box */
  const rl = iso(-a, b, h), rf = iso(a, b, h), rr2 = iso(a, -b, h);
  document.getElementById('cClipP').setAttribute('d', `M-200 -800H800V${rr2[1].toFixed(1)}L${rr2.join(' ')}L${rf.join(' ')}L${rl.join(' ')}L-200 ${rl[1].toFixed(1)}Z`);
  const pr = document.getElementById('cProd'), top = iso(0, 0, h);
  pr.setAttribute('transform', `translate(${(top[0] - 300).toFixed(1)} ${(top[1] - 368 + 40 - s.prod * 175).toFixed(1)})`);
  pr.setAttribute('opacity', s.prod > 0.02 ? 1 : 0);
  /* dimension lines */
  const dm = document.getElementById('cDims'); dm.setAttribute('opacity', s.dims.toFixed(2));
  const w1 = iso(-a, b + 26, 0), w2 = iso(a, b + 26, 0), h1 = iso(a + 26, -b, 0), h2 = iso(a + 26, -b, h);
  document.getElementById('cDimW').setAttribute('d', `M${w1}L${w2}`); document.getElementById('cDimH').setAttribute('d', `M${h1}L${h2}`);
  const tw = document.getElementById('cDimTW'), th = document.getElementById('cDimTH');
  tw.setAttribute('x', ((w1[0] + w2[0]) / 2 - 10).toFixed(1)); tw.setAttribute('y', ((w1[1] + w2[1]) / 2 + 22).toFixed(1)); tw.textContent = Math.round(a * 2 / 8) + ' cm';
  th.setAttribute('x', (h1[0] + 34).toFixed(1)); th.setAttribute('y', ((h1[1] + h2[1]) / 2).toFixed(1)); th.textContent = Math.round(h / 8) + ' cm';
  const tg = document.getElementById('cTag'), tp = iso(a, b * 0.2, h * 0.55);
  tg.setAttribute('transform', `translate(${tp[0].toFixed(1)} ${tp[1].toFixed(1)})`); tg.setAttribute('opacity', s.tag.toFixed(2));
  const gh = document.getElementById('cGhosts'); gh.setAttribute('opacity', (s.ghosts * 0.5).toFixed(2));
  document.getElementById('cShadow').setAttribute('rx', (a + b) * 0.95);
}
{ /* production ghosts: two finished boxes behind */
  const g = [];
  [[-175, -95], [175, -95]].forEach(([dx, dy]) => {
    const o = (x, y, z) => { const p = iso(x, y, z); return [p[0] + dx, p[1] + dy] }, a = 90, b = 60, h = 55;
    g.push(`<path d="${poly([o(-a, b, 0), o(a, b, 0), o(a, b, h), o(-a, b, h)])}" fill="#1f4c42"/><path d="${poly([o(a, -b, 0), o(a, b, 0), o(a, b, h), o(a, -b, h)])}" fill="#163a32"/><path d="${poly([o(-a, -b, h), o(a, -b, h), o(a, b, h), o(-a, b, h)])}" fill="#2b5d51"/>`);
  });
  $('#cGhosts').innerHTML = g.join('');
}
boxRender();
const CUS_STATES = [
  { a: 120, b: 120, h: 120, kraft: 0, color: 0, logo: 0, emboss: 0, foil: 0, dims: 0, tag: 0, lid: 0, prod: 0, ghosts: 0 },
  { a: 150, b: 100, h: 90, kraft: 1, dims: 1 },
  { dims: 0, color: 1, logo: 1 },
  { emboss: 1, foil: 1 },
  { tag: 1 },
  { tag: 0, lid: 1, prod: 1 }
];
function cusStep(i) {
  $$('#cusSteps li').forEach((li, k) => li.classList.toggle('on', k <= i));
  $('#cusCap').textContent = t(SD.CUS[i][1]);
}
cusStep(0);
$('#cusTrio').innerHTML = SD.TRIO.map(x => `<div class="duo rv"><div class="duo__vis" aria-hidden="true">${P(x.s, x.a)}<span class="duo__arrow">→</span>${P(x.s, x.b)}</div><h3>${esc(t(x.t))}</h3><p>${esc(t(x.d))}</p><span class="vh">${esc(t(SD.UI.before))} / ${esc(t(SD.UI.after))}</span></div>`).join('');

/* ---------- 06 hospitality categories ---------- */
$('#hospUi').innerHTML = `<div class="hcat">${SD.HOSP.map((c, i) => `<div class="hcat__i"><button class="hcat__b" aria-expanded="${i === 0}" aria-controls="hm-${c.id}" data-i="${i}"><b>${pad(i + 1)}</b>${esc(t(c.t))}<span class="pl" aria-hidden="true">+</span></button>
  <div class="hcat__m" id="hm-${c.id}"><div><div class="hcat__mv" aria-hidden="true">${comp(c.vis.map(v => [v[0], v[1], v[2], v[3] * .7, v[4] * .8, v[5]]), 'hpi')}</div><ul class="chips">${c.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul><a class="tlink" href="#quote" data-ask="hosp" data-prod="${esc(t(c.t))}">${esc(t(SD.UI.inquire))} <span class="arrow">→</span></a></div></div></div>`).join('')}</div>
  <div class="hstage" id="hstage"><div class="hstage__vis" id="hsVis" aria-hidden="true"></div><div class="hstage__copy" id="hsCopy"></div></div>`;
function showHosp(i, user) {
  const c = SD.HOSP[i];
  $$('.hcat__b').forEach((b, k) => { const o = k === i; b.setAttribute('aria-expanded', o); const m = $('#' + b.getAttribute('aria-controls')); if (!wide()) m.style.height = o ? m.firstElementChild.offsetHeight + 'px' : '0px' });
  const vis = $('#hsVis');
  vis.innerHTML = comp(c.vis, 'hpi');
  if (!reduce) $$('.hpi', vis).forEach((el, k) => { el.animate([{ opacity: 0, transform: `translateY(30px) rotate(var(--r))` }, { opacity: 1, transform: `translateY(0) rotate(var(--r))` }], { duration: 700, delay: k * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }) });
  $('#hsCopy').innerHTML = `<span class="eyebrow"><span dir="ltr">${pad(i + 1)} / ${pad(SD.HOSP.length)}</span></span><h3>${esc(t(c.t))}</h3><ul class="chips">${c.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul><a class="tlink" href="#quote" data-ask="hosp" data-prod="${esc(t(c.t))}">${esc(t(SD.UI.inquire))} <span class="arrow">→</span></a>`;
}
$('#hospUi').addEventListener('click', e => { const b = e.target.closest('.hcat__b'); if (b) showHosp(+b.dataset.i, true) });
$('#hospUi').addEventListener('mouseover', e => { const b = e.target.closest('.hcat__b'); if (b && wide() && b.getAttribute('aria-expanded') !== 'true') showHosp(+b.dataset.i) });
showHosp(0);

/* ---------- 07 facility: exploded isometric cutaway, generated from boxes ---------- */
const FS = 9, FLOOR_GAP = 17, WALL = 6.2;
const IP = (x, y, z) => [(x - y) * 0.866 * FS, (x + y) * 0.5 * FS - z * FS];
const pp = pts => pts.map(p => IP(...p).map(n => n.toFixed(1)).join(',')).join(' ');
const shade = (hex, k) => mix(hex, k < 0 ? '#000000' : '#ffffff', Math.abs(k));
function ibox(x, y, z, w, d, h, c, extra = '') {
  return `<g ${extra}><polygon points="${pp([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])}" fill="${shade(c, -.16)}"/><polygon points="${pp([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])}" fill="${shade(c, -.07)}"/><polygon points="${pp([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])}" fill="${c}"/></g>`;
}
const flat = (x, y, z, w, d, c, o = 1) => `<polygon points="${pp([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]])}" fill="${c}" opacity="${o}"/>`;
/* rooms: floor index, x offset, contents as boxes in room-local coordinates (drawn back to front) */
const ROOMS = {
  reception: { f: 0, x: 0, floor: '#e9e2d4', items: [[3, -.1, 2.4, 5, .25, 2.6, '#173d35'], [1.6, 2, 0, 7, 1.6, 2.2, '#d4c2a8'], [1.6, 3.6, 0, 1.6, 3.4, 2.2, '#d4c2a8'], [10, 1, 0, 1.1, 1.1, 1, '#b9a587'], [10.1, 1.1, 1, .9, .9, 1.6, '#6f8f7d'], [4.6, 8.6, 0, 2.6, 1.4, .35, '#8a8f8b'], [4.9, 8.8, .35, 1, .9, 1.4, '#173d35'], [6, 8.8, .35, .9, .9, 1, '#d4c2a8'], [8, 9, 0, 3.2, 1.8, 1, '#24564b'], [8, 10.3, 0, 3.2, .5, 2, '#24564b']], hot: [5, 2.6, 2.4] },
  dining: { f: 0, x: 12, floor: '#efe9dc', items: [[1, .7, 0, 9, 1.6, 1.9, '#d4c2a8'], [1.6, 1, 1.9, 1.2, .9, .3, '#fff'], [3.6, 1, 1.9, 1.2, .9, .3, '#fff'], [5.6, 1, 1.9, 1.2, .9, .3, '#fff'], [7.6, 1, 1.9, 1.2, .9, .3, '#fff'], [2, 5, 0, .8, .8, 1, '#b9a587'], [2, 7.6, 0, .8, .8, 1, '#b9a587'], [2.8, 5.8, 0, 2.6, 1.8, 1.6, '#fbfaf6'], [6.4, 5, 0, .8, .8, 1, '#b9a587'], [7.2, 5.8, 0, 2.6, 1.8, 1.6, '#fbfaf6'], [6.4, 7.6, 0, .8, .8, 1, '#b9a587'], [3.4, 6.3, 1.6, .6, .6, .5, '#cfe0d9'], [7.8, 6.3, 1.6, .6, .6, .5, '#cfe0d9']], hot: [5, 6.5, 2] },
  ops: { f: 0, x: 24, floor: '#e4e6e3', items: [[1, .5, 0, 7, 1.4, 4.6, '#bfc4c0'], [1.3, .7, 1.2, 1.4, 1, .9, '#c8a678'], [3.2, .7, 1.2, 1.4, 1, .9, '#c8a678'], [1.3, .7, 2.6, 1.4, 1, .9, '#fbfaf6'], [5, .7, 2.6, 1.4, 1, .9, '#fbfaf6'], [3.2, .7, 3.7, 1.4, 1, .7, '#173d35'], [9.2, .8, 0, 2.2, 2.2, 2.6, '#fbfaf6'], [9.2, 3.2, 0, 2.2, 2.2, 2.6, '#fbfaf6'], [3, 6, 0, 2.8, 1.5, 2, '#173d35'], [3.2, 6.2, 2, .8, .8, .7, '#cfe0d9'], [6.6, 7.6, 0, 1.2, 1.2, 1.4, '#d4c2a8']], hot: [4.4, 6.6, 2.4] },
  room: { f: 1, x: 0, floor: '#ece4d6', items: [[1.4, .9, 0, 5.2, .7, 3.2, '#d4c2a8'], [9.4, .6, 0, 2.2, 3.6, 5.2, '#cdbb9f'], [7, 1.8, 0, 1.4, 1.4, 1.2, '#b9a587'], [1.4, 1.6, 0, 5.2, 6.2, 1.2, '#fbfaf6'], [1.9, 2, 1.2, 1.9, 1.2, .55, '#fff'], [4.2, 2, 1.2, 1.9, 1.2, .55, '#fff'], [1.4, 6, 1.21, 5.2, 1.8, .08, '#173d35'], [4.6, 6.2, 1.3, 1.3, .9, .45, '#fbfaf6'], [4.6, 6.2, 1.75, 1.3, .9, .3, '#e4ddd0'], [7.4, 8.4, 0, .7, 1.2, .2, '#fff'], [8.3, 8.4, 0, .7, 1.2, .2, '#fff']], hot: [3.6, 5, 1.6] },
  bath: { f: 1, x: 12, floor: '#e7ece9', items: [[.8, .6, 3, 2.8, .15, 2.4, '#cfe0d9'], [.6, .8, 0, 3.2, 1.6, 2, '#d4c2a8'], [1, 1, 2, .4, .4, .7, '#e7e3db'], [1.6, 1, 2, .4, .4, .8, '#cfdcd5'], [2.2, 1, 2, .4, .4, .7, '#2f3533'], [5.4, .8, 0, 6, 3.2, 1.4, '#fbfaf6'], [5.8, 1.2, 1.4, 5.2, 2.4, .02, '#cfe0d9'], [9.2, 7, 0, 1.6, 1.9, 1.2, '#fbfaf6'], [1, 8.6, 0, .3, 2, 3, '#b9a587'], [1.3, 8.8, 1.4, .25, 1.6, 1.2, '#fbfaf6']], hot: [2, 2, 2.6] },
  office: { f: 1, x: 24, floor: '#ebe7de', items: [[.8, .6, 0, 3.4, 1.2, 2.3, '#d4c2a8'], [1.2, .8, 2.3, .6, .6, .6, '#173d35'], [2.2, .8, 2.3, .5, .5, .5, '#fff'], [9.6, .8, 0, 1.6, 3, 3.6, '#cdbb9f'], [2, 4.4, 0, 4, 2, 1.6, '#e9e4da'], [3, 4.6, 1.6, 1.6, .2, 1, '#2f3533'], [3, 6.8, 0, 1, 1, 1.2, '#24564b'], [6.8, 4.4, 0, 4, 2, 1.6, '#e9e4da'], [7.8, 4.6, 1.6, 1.6, .2, 1, '#2f3533'], [7.8, 6.8, 0, 1, 1, 1.2, '#24564b'], [5, 5, 1.6, .8, .6, .4, '#fbfaf6']], hot: [1.6, 1.2, 2.6] }
};
function facilitySVG() {
  let s = '';
  [0, 1].forEach(f => {
    const z = f * FLOOR_GAP;
    s += ibox(-.5, -.5, z - .7, 36.5, 12.5, .7, '#d9d2c4');           /* slab */
    s += ibox(-.5, -.5, z, 36.5, .5, WALL, '#f3efe7');                  /* back wall */
    s += ibox(-.5, 0, z, .5, 12, WALL, '#ebe6dc');                      /* side wall */
    Object.entries(ROOMS).filter(([, r]) => r.f === f).sort((a, b) => a[1].x - b[1].x).forEach(([id, r]) => {
      let g = flat(r.x, 0, z + .01, 12, 12, r.floor);
      if (r.x > 0) g += ibox(r.x - .2, 0, z, .4, 12, 2.2, '#f3efe7');    /* low partition */
      g += r.items.map(([x, y, zz, w, d, h, c]) => ibox(r.x + x, y, z + zz, w, d, h, c)).join('');
      const [hx, hy, hz] = r.hot, hp = IP(r.x + hx, hy, z + hz);
      g += `<polygon class="zone__hl" points="${pp([[r.x + .3, .3, z + .02], [r.x + 11.7, .3, z + .02], [r.x + 11.7, 11.7, z + .02], [r.x + .3, 11.7, z + .02]])}" fill="none" stroke="#b89a62" stroke-width="2" stroke-dasharray="6 5"/>`;
      g += `<g class="zone__hl" transform="translate(${hp[0].toFixed(1)} ${hp[1].toFixed(1)})"><circle r="9" fill="#b89a62" opacity=".25"><animate attributeName="r" values="5;14;5" dur="2.4s" repeatCount="indefinite"/></circle><circle r="4.5" fill="#b89a62" stroke="#fff" stroke-width="1.5"/></g>`;
      s += `<g class="zone" data-z="${id}">${g}</g>`;
    });
  });
  return s;
}
const roomBox = id => { const r = ROOMS[id], z = r.f * FLOOR_GAP, pts = [[r.x, 0, z], [r.x + 12, 0, z], [r.x + 12, 12, z], [r.x, 12, z], [r.x, 0, z + WALL], [r.x + 12, 0, z + WALL]].map(p => IP(...p)); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const m = 18; return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m] };
const fitVB = (b, ratio) => { let [x, y, w, h] = b; if (w / h > ratio) { const nh = w / ratio; y -= (nh - h) / 2; h = nh } else { const nw = h * ratio; x -= (nw - w) / 2; w = nw } return [x, y, w, h].map(n => n.toFixed(1)).join(' ') };
const FULL = (() => { const xs = [IP(0, 12, 0)[0], IP(36, 0, 0)[0]], ys = [IP(0, 0, FLOOR_GAP + WALL)[1], IP(36, 12, -.7)[1]]; return [xs[0] - 20, ys[0] - 20, xs[1] - xs[0] + 40, ys[1] - ys[0] + 40] })();
const FAC_SVG = facilitySVG();
const facRatio = 16 / 10.5;
$('#facScene').innerHTML = `<svg id="facSvg" viewBox="${fitVB(FULL, facRatio)}" preserveAspectRatio="xMidYMid meet">${FAC_SVG}</svg>`;
$('#facDots').innerHTML = [SD.UI.overview, ...SD.FAC.map(z => z.t)].map((x, i) => `<li data-i="${i}">${esc(t(x))}</li>`).join('');
function facPanel(i) {
  const fac = $('#facility');
  $$('#facDots li').forEach((li, k) => li.classList.toggle('on', k === i));
  $$('#facSvg .zone').forEach(z => z.classList.toggle('on', i > 0 && z.dataset.z === SD.FAC[i - 1].id));
  fac.classList.toggle('focus', i > 0);
  if (i === 0) { $('#facPanel').innerHTML = `<span class="n">${esc(t(SD.UI.overview))}</span><h3>${esc(t(SD.UI.facOverview))}</h3>`; return }
  const z = SD.FAC[i - 1];
  $('#facPanel').innerHTML = `<span class="n" dir="ltr">${pad(i)} / ${pad(SD.FAC.length)}</span><h3>${esc(t(z.t))}</h3><p>${esc(t(z.d))}</p><div class="fac__prods mat__anim">${z.prods.map(([s, p]) => P(s, p)).join('')}</div><ul class="chips">${z.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>`;
}
facPanel(0);
$('#facMobile').innerHTML = SD.FAC.map((z, i) => `<article class="fm rv"><div class="fm__vis" aria-hidden="true"><svg viewBox="${fitVB(roomBox(z.id), 4 / 3)}"><g class="fm__g" data-on="${z.id}">${FAC_SVG}</g></svg></div><span class="eyebrow">${pad(i + 1)}</span><h3>${esc(t(z.t))}</h3><p>${esc(t(z.d))}</p><ul class="chips">${z.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul></article>`).join('');
$$('.fm__g').forEach(g => $$('.zone', g).forEach(z => { if (z.dataset.z === g.dataset.on) z.classList.add('on') }));

/* ---------- 08 sectors ---------- */
$('#secList').innerHTML = SD.SECT.map((s, i) => `<button class="sec__b" role="tab" aria-selected="${i === 0}" aria-controls="secView" id="sb-${i}" data-i="${i}" tabindex="${i === 0 ? 0 : -1}">${esc(t(s.t))}</button>`).join('');
function showSec(i) {
  const s = SD.SECT[i];
  $$('.sec__b').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 });
  $('#secView').setAttribute('aria-labelledby', 'sb-' + i);
  const sector = s.pk.length && s.hs.length ? 'both' : s.pk.length ? 'pack' : 'hosp';
  $('#secView').innerHTML = `<div class="sec__art mat__anim">${s.v.map(([n, p]) => P(n, p)).join('')}</div><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p>
    ${s.pk.length ? `<h4>${esc(t(SD.UI.packSol))}</h4><ul class="chips">${s.pk.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>` : ''}
    ${s.hs.length ? `<h4>${esc(t(SD.UI.hospSol))}</h4><ul class="chips">${s.hs.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>` : ''}
    <a class="tlink" href="#quote" data-ask="${sector}" data-fac="${i}">${esc(t(SD.UI.askSector))} <span class="arrow">→</span></a>`;
}
showSec(0);
$('#secList').addEventListener('click', e => { const b = e.target.closest('.sec__b'); if (b) showSec(+b.dataset.i) });
$('#secList').addEventListener('keydown', e => {
  const n = SD.SECT.length, cur = $$('.sec__b').findIndex(b => b.getAttribute('aria-selected') === 'true');
  const k = e.key; let j = null;
  if (k === (AR ? 'ArrowLeft' : 'ArrowRight') || k === 'ArrowDown') j = (cur + 1) % n; else if (k === (AR ? 'ArrowRight' : 'ArrowLeft') || k === 'ArrowUp') j = (cur - 1 + n) % n;
  if (j != null) { e.preventDefault(); showSec(j); $$('.sec__b')[j].focus() }
});

/* ---------- 09 services ---------- */
const ART = {
  factory: '<path d="M60 230V150l50 30v-30l50 30v-30l50 30V90h24v140Z"/><path d="M234 90h24v140"/><path d="M40 230h280"/><path d="M90 205h24M140 205h24M190 205h24"/><path d="M246 80q8-16 0-30q-8-14 4-26"/>',
  sample: '<path d="M110 120l70-30 70 30-70 30Z"/><path d="M110 120v70l70 30v-70M250 120v70l-70 30"/><path d="M250 150l40 14"/><rect x="286" y="152" width="40" height="26" rx="4"/><path d="M80 240h240"/>',
  docs: '<rect x="96" y="60" width="110" height="150" rx="6"/><rect x="156" y="84" width="110" height="150" rx="6"/><path d="M176 120h70M176 140h70M176 160h46M116 90h50"/><path d="M182 196l14 12 26-28"/>',
  qc: '<path d="M90 150l60-26 60 26-60 26Z"/><path d="M90 150v56l60 26v-56M210 150v56l-60 26"/><circle cx="232" cy="110" r="38"/><path d="M259 137l34 34"/><path d="M216 110l11 11 21-22"/>',
  ship: '<path d="M40 190h280l-30 40H74Z"/><path d="M90 190v-30h50v30M140 190v-46h50v46M190 190v-30h50v30M240 190v-22h40v22"/><path d="M110 160v30M160 144v46M210 160v30"/><path d="M30 246q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0"/>',
  store: '<path d="M60 230V100l120-50 120 50v130"/><path d="M90 230v-90h180v90"/><path d="M90 170h180M90 200h180"/><rect x="104" y="148" width="30" height="22"/><rect x="144" y="148" width="30" height="22"/><rect x="200" y="178" width="30" height="22"/><rect x="236" y="178" width="30" height="22"/>',
  cycle: '<path d="M250 150a70 70 0 1 1-20-50"/><path d="M234 74l-4 28 28 2"/><path d="M150 150l30-14 30 14-30 14Z"/><path d="M150 150v26l30 14v-26M210 150v26l-30 14"/>'
};
$('#svcArt').innerHTML = Object.entries(ART).map(([k, d]) => `<svg viewBox="0 0 360 270" data-k="${k}" fill="none" stroke="#d4c2a8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`).join('') + `<figcaption id="svcCap"></figcaption>`;
$('#svcList').innerHTML = SD.SVC.map((s, i) => `<li data-k="${s[2]}"><b>${pad(i + 1)}</b><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></li>`).join('');
const svcOn = li => { $$('#svcList li').forEach(x => x.classList.toggle('on', x === li)); $$('#svcArt svg').forEach(s => s.classList.toggle('on', s.dataset.k === li.dataset.k)); $('#svcCap').textContent = t(SD.SVC_ART[li.dataset.k]) };
svcOn($('#svcList li'));
{ const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) svcOn(e.target) }), { rootMargin: '-48% 0px -48% 0px' }); $$('#svcList li').forEach(li => io.observe(li)) }

/* ---------- 10 route map (land shapes reused from the coffee site's map.json) ---------- */
$('#routeMarkets').innerHTML = SD.GCC.map(c => `<li>${esc(t(c.t))}</li>`).join('');
$('#routeMap').insertAdjacentHTML('afterbegin', `<div class="route__legend"><span><i></i>${esc(t(SD.UI.sea))}</span><span><i class="air"></i>${esc(t(SD.UI.air))}</span></div>`);
const SEA = 'M793 222C806 232 804 262 791 290C784 286 776 272 764 266C752 266 738 278 726 279C712 272 692 252 676 234C668 226 662 219 655 215';
const AIR = 'M786 205Q720 150 648 211';
function buildRoute(m) {
  const land = m.land + Object.entries(m.c).filter(([k]) => k !== '156' && k !== '682').map(([, c]) => c.d).join('');
  const vb = innerWidth < 700 ? '606 168 200 160' : '600 166 240 130';
  const pins = SD.GCC.map(c => `<g transform="translate(${c.x} ${c.y})"><circle class="rpulse" r="2.2"/><circle class="rdot" r="1.15" stroke="#fff" stroke-width=".4"/><text class="rlbl rlbl--s" x="${c.lx}" y="${c.ly}" text-anchor="${(c.a === 'end') === !AR ? 'end' : 'start'}" ${AR ? 'direction="rtl"' : ''}>${esc(t(c.t))}</text></g>`).join('');
  $('#routeMap').insertAdjacentHTML('afterbegin', `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(t(SD.UI.china))} → ${esc(t(SD.UI.gcc))}">
    <path class="land" d="${land}"/><path class="land cn" d="${m.c['156'].d}"/><path class="land gcc" d="${m.c['682'].d}"/>
    <path class="rline rline--air" id="rAir" d="${AIR}"/><path class="rline" id="rSea" d="${SEA}"/>
    <g id="rShip"><path class="rship" d="M-2.6 -.8h5.2l-1 1.8h-3.2Z"/><rect class="rship" x="-1.6" y="-2" width="2.2" height="1.1" opacity=".75"/></g>
    <g transform="translate(793 222)"><circle class="rpulse" r="3"/><circle r="1.6" fill="#b89a62" stroke="#fff" stroke-width=".5"/></g>
    <g transform="translate(786 205)"><circle r="1.2" fill="#b89a62" stroke="#fff" stroke-width=".4"/></g>
    <text class="rlbl" x="770" y="196" text-anchor="middle">${esc(t(SD.UI.china))}</text>
    ${pins}
  </svg>`);
  const sea = $('#rSea'), air = $('#rAir'), L1 = sea.getTotalLength(), L2 = air.getTotalLength(), ship = $('#rShip');
  sea.style.strokeDasharray = L1; air.style.strokeDashoffset = 0;
  const draw = k => { sea.style.strokeDashoffset = L1 * (1 - k); air.style.opacity = Math.min(1, k * 1.4); const p = sea.getPointAtLength(L1 * k), q = sea.getPointAtLength(Math.max(0, L1 * k - .5)); ship.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${(Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI + 180).toFixed(0)})`); ship.style.opacity = k > .02 && k < .99 ? 1 : 0 };
  if (reduce || !window.gsap) { draw(1); return }
  draw(0);
  const o = { k: 0 };
  gsap.to(o, { k: 1, ease: 'none', onUpdate: () => draw(o.k), scrollTrigger: { trigger: '#routeMap', start: 'top 75%', end: 'bottom 45%', scrub: .6 } });
  ScrollTrigger.refresh();
}
{
  let done = false;
  const io = new IntersectionObserver(es => { if (done || !es.some(e => e.isIntersecting)) return; done = true; io.disconnect(); fetch('../map.json').then(r => { if (!r.ok) throw 0; return r.json() }).then(buildRoute).catch(() => { }) }, { rootMargin: '600px 0px' });
  io.observe($('#routeMap'));
}

/* ---------- 11 how we work ---------- */
$('#howPath').insertAdjacentHTML('beforeend', SD.HOW.map((s, i) => `<li class="step"><span class="step__dot">${pad(i + 1)}</span><div class="step__c"><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></div></li>`).join(''));

/* ---------- 12 continuous supply ---------- */
$('#cycModels').innerHTML = SD.CYC.map((s, i) => `<li><b>${pad(i + 1)}</b><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></li>`).join('');
{
  const orb = [['towel', 'towelG'], ['pump', 'stoneG'], ['cup', 'paperG'], ['box', 'greenG'], ['slipper', 'white'], ['pouch', 'kraftG']];
  const R = 230, items = orb.map(([s, p], i) => { const a = i / orb.length * Math.PI * 2 - Math.PI / 2, x = 300 + Math.cos(a) * R, y = 300 + Math.sin(a) * R; const c = C[p]; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="cyc__counter"><circle r="44" fill="#fff"/><svg x="-30" y="-38" width="60" height="72" viewBox="0 0 100 120" style="${Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';')}"><use href="#p-${s}"/></svg></g></g>` }).join('');
  const bars = [['#173d35', 0], ['#b89a62', -3], ['#9fb6aa', -6]].map(([c, d], i) => `<rect x="${236 + i * 46}" y="230" width="32" height="140" rx="8" fill="#e7e1d4"/><rect class="lvl" style="animation-delay:${d}s" x="${236 + i * 46}" y="230" width="32" height="140" rx="8" fill="${c}"/>`).join('');
  const lbl = (txt, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="500" fill="#5d6461" font-family="IBM Plex Sans Arabic,Inter,sans-serif">${esc(t(txt))}</text>`;
  $('#cycArt').innerHTML = `<svg viewBox="0 0 600 600"><circle cx="300" cy="300" r="${R}" fill="none" stroke="#2227252b" stroke-dasharray="3 9"/><circle cx="300" cy="300" r="150" fill="#fff" opacity=".55"/><g class="cyc__orbit"><path d="M300 70a230 230 0 0 1 72 11" fill="none" stroke="#173d35" stroke-width="2.5" stroke-linecap="round"/><path d="M366 72l8 10-12 4" fill="none" stroke="#173d35" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${items}</g>${bars}${lbl(SD.UI.cycUse, 300, 210)}${lbl(SD.UI.cycRe, 300, 400)}</svg>`;
}

/* ---------- 13 why ---------- */
$('#whyList').innerHTML = SD.WHY.map((s, i) => `<li class="rv"><b>${pad(i + 1)}</b><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></li>`).join('');
$('#whyList').insertAdjacentHTML('afterend', `<p class="why__note">${esc(t(SD.UI.whyNote))}</p>`);

/* ---------- 14 faq ---------- */
$('#faqList').innerHTML = SD.FAQ.map(q => `<details class="qa"><summary>${esc(t(q[0]))}</summary><p>${esc(t(q[1]))}</p></details>`).join('');

/* ---------- 15 quote form ---------- */
const F = SD.FORM, fT = k => esc(t(F[k]));
const FAC_TYPES = SD.SECT.map(s => t(s.t)).concat(t(F.other));
$('#qf').innerHTML = `
  <div class="fld"><label for="f-name">${fT('name')} <em>*</em></label><input class="inp" id="f-name" name="name" autocomplete="name" data-req maxlength="120"></div>
  <div class="fld"><label for="f-company">${fT('company')}</label><input class="inp" id="f-company" name="company" autocomplete="organization" maxlength="160"></div>
  <div class="fld"><label for="f-country">${fT('country')} <em>*</em></label><select class="inp" id="f-country" name="country" data-req><option value="">${fT('choose')}</option>${SD.COUNTRIES.map(c => `<option>${esc(t(c))}</option>`).join('')}<option>${fT('other')}</option></select></div>
  <div class="fld"><label for="f-facility">${fT('facility')}</label><select class="inp" id="f-facility" name="facility"><option value="">${fT('choose')}</option>${FAC_TYPES.map(x => `<option>${esc(x)}</option>`).join('')}</select></div>
  <div class="fld"><label for="f-email">${fT('email')} <em>*</em></label><input class="inp" id="f-email" name="email" type="email" autocomplete="email" inputmode="email" dir="ltr" maxlength="160"></div>
  <div class="fld"><label for="f-phone">${fT('phone')}</label><input class="inp" id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="+966" maxlength="24"><small>${fT('phoneHint')}</small></div>
  <fieldset class="fld fld--w"><legend>${fT('sector')} <em>*</em></legend><div class="seg">
    <label><input type="radio" name="sector" value="pack" id="s-pack"><span>${fT('sPack')}</span></label>
    <label><input type="radio" name="sector" value="hosp" id="s-hosp"><span>${fT('sHosp')}</span></label>
    <label><input type="radio" name="sector" value="both" id="s-both" checked><span>${fT('sBoth')}</span></label></div></fieldset>
  <div class="fld"><label for="f-products">${fT('products')}</label><input class="inp" id="f-products" name="products" placeholder="${fT('productsPh')}" maxlength="400"></div>
  <div class="fld"><label for="f-qty">${fT('qty')}</label><input class="inp" id="f-qty" name="qty" placeholder="${fT('qtyPh')}" maxlength="200"></div>
  <fieldset class="fld fld--w"><legend>${fT('brand')}</legend><div class="seg">
    <label><input type="radio" name="brand" value="yes"><span>${fT('yes')}</span></label>
    <label><input type="radio" name="brand" value="no"><span>${fT('no')}</span></label>
    <label><input type="radio" name="brand" value="unsure" checked><span>${fT('unsure')}</span></label></div></fieldset>
  <div class="fld fld--w"><label for="f-desc">${fT('desc')} <em>*</em></label><textarea class="inp" id="f-desc" name="desc" data-req placeholder="${fT('descPh')}" maxlength="3500"></textarea></div>
  <div class="fld fld--w"><span id="f-files-l" style="font-size:.88rem;font-weight:500">${fT('files')}</span><label class="drop" for="f-files"><input type="file" id="f-files" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ai,.psd,.zip" aria-labelledby="f-files-l"><strong>${fT('filesBtn')}</strong><small>${fT('filesNote')}</small></label><ul class="files" id="fileList"></ul></div>
  <label class="check fld--w"><input type="checkbox" id="f-ok"><span>${fT('consent')}</span></label>
  <div class="status" id="status" tabindex="-1" aria-live="polite"></div>
  <div class="form__foot"><button class="btn" type="submit">${fT('submit')} <span class="arrow">→</span></button></div>`;
{
  const files = $('#f-files');
  files.addEventListener('change', () => { $('#fileList').innerHTML = [...files.files].map(f => `<li>${esc(f.name)}</li>`).join('') });
}
/* any "ask" link prefills the form */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ask]'); if (!a) return;
  const r = $('#s-' + a.dataset.ask); if (r) r.checked = true;
  if (a.dataset.prod) { const p = $('#f-products'), v = a.dataset.prod; if (!p.value.includes(v)) p.value = p.value ? p.value + '، ' + v : v }
  if (a.dataset.fac != null) $('#f-facility').selectedIndex = +a.dataset.fac + 1;
});
{
  const f = $('#qf'), st = $('#status');
  const err = (el, msg) => { const w = el.closest('.fld') || el.closest('.check'); w.classList.add('err'); const s = document.createElement('span'); s.className = 'e'; s.textContent = msg; w.appendChild(s); el.setAttribute('aria-invalid', 'true') };
  f.addEventListener('submit', e => {
    e.preventDefault();
    $$('.err', f).forEach(w => { w.classList.remove('err'); w.querySelector('.e')?.remove() }); $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
    let bad = null; const mark = (el, m) => { err(el, m); bad = bad || el };
    $$('[data-req]', f).forEach(el => { if (!el.value.trim()) mark(el, t(F.req)) });
    const em = $('#f-email'); if (!em.value.trim()) mark(em, t(F.req)); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) mark(em, t(F.badEmail));
    const ph = $('#f-phone'); if (ph.value.trim() && !/^\+?\d[\d\s-]{6,}$/.test(ph.value.trim())) mark(ph, t(F.badPhone));
    if (!$('#f-ok').checked) mark($('#f-ok'), t(F.needConsent));
    if (bad) { bad.focus(); st.innerHTML = ''; return }
    const v = id => $('#' + id).value.trim(), rv = n => f.querySelector(`[name=${n}]:checked`)?.value || '';
    const secL = { pack: t(F.sPack), hosp: t(F.sHosp), both: t(F.sBoth) }, brL = { yes: t(F.yes), no: t(F.no), unsure: t(F.unsure) };
    const fileNames = [...$('#f-files').files].map(x => x.name).join(', ');
    const data = { name: v('f-name'), company: v('f-company'), country: v('f-country'), email: v('f-email'), phone: v('f-phone'), facility: v('f-facility'), sector: secL[rv('sector')], products: v('f-products'), qty: v('f-qty'), branding: brL[rv('brand')], desc: v('f-desc'), files: fileNames };
    const hasDb = !!(SITE.supabaseUrl && SITE.supabaseAnonKey), hasMail = !!SITE.web3formsKey;
    if (!hasDb && !hasMail) { st.innerHTML = `<p class="warn">${esc(t(F.off))}</p>`; st.focus(); return }
    const btn = f.querySelector('[type=submit]'), old = btn.innerHTML; btn.disabled = true; btn.textContent = t(F.sending);
    const jobs = [];
    if (hasDb) {
      /* same inbox as the coffee site's contact form (admin > messages) */
      const row = { purpose: 'supply', name: data.name, contact: data.email, via: 'email', notes: data.desc,
        details: { kind: 'packaging-hospitality', source: 'supply-landing', lang: L, item: data.products, qty: data.qty, dest: data.country, company: data.company, phone: data.phone, facility: data.facility, sector: data.sector, branding: data.branding, files: data.files } };
      jobs.push(fetch(SITE.supabaseUrl.replace(/\/$/, '') + '/rest/v1/messages', { method: 'POST', headers: { apikey: SITE.supabaseAnonKey, Authorization: 'Bearer ' + SITE.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(r => { if (!r.ok) throw new Error('db ' + r.status) }));
    }
    if (hasMail) {
      const lines = [['👤 الاسم', data.name], ['🏢 الشركة', data.company], ['🌍 الدولة', data.country], ['✉️ البريد', data.email], ['📞 الهاتف', data.phone], ['🏨 نوع المنشأة', data.facility], ['📦 القطاع', data.sector], ['🧾 المنتجات', data.products], ['⚖️ الكميات التقريبية', data.qty], ['🎨 التخصيص', data.branding], ['📝 الوصف', data.desc], ['📎 ملفات ذكرها العميل', data.files], ['🌐 لغة الصفحة', L]];
      const body = { access_key: SITE.web3formsKey, subject: `📦 طلب توريد جديد من ${data.name}${data.company ? ' — ' + data.company : ''}`, from_name: BRAND || 'Supply', replyto: data.email };
      lines.forEach(([k, x]) => { if (x) body[k] = x });
      jobs.push(fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).then(j => { if (!j.success) throw new Error(j.message || 'web3forms') }));
    }
    Promise.allSettled(jobs).then(rs => {
      btn.disabled = false; btn.innerHTML = old;
      if (rs.some(r => r.status === 'fulfilled')) { st.innerHTML = `<p class="ok">${esc(t(F.ok))}</p>`; f.reset(); $('#fileList').innerHTML = '' }
      else st.innerHTML = `<p class="bad">${esc(t(F.bad))}</p>`;
      st.focus();
    });
  });
}
/* direct contact only when real details are configured */
{
  const wa = String(CFG.whatsapp || '').replace(/\D/g, ''), em = String(CFG.email || '').trim(), d = $('#direct');
  const btns = [];
  if (wa) btns.push(`<a class="btn btn--ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(t(SD.UI.whatsapp))}</a>`);
  if (em) btns.push(`<a class="btn btn--ghost" href="mailto:${esc(em)}">${esc(t(SD.UI.email))}</a>`);
  if (btns.length) { d.innerHTML = btns.join(''); d.hidden = false }
  $('#quoteArt').innerHTML = comp([['box', 'greenG', 0, 30, 34, -3], ['bag', 'kraftG', 30, 6, 26, 2], ['towel', 'towelG', 56, 34, 30, 0], ['cup', 'paperG', 86, 40, 14, 4]], 'qp');
  /* footer */
  $('#fLinks').innerHTML = [['#packaging', 'nav.pack', 'التعبئة والتغليف'], ['#materials', null, ['الخامات', 'Materials']], ['#custom', null, ['التخصيص', 'Customisation']], ['#hospitality', 'nav.hosp', 'التوريد والضيافة'], ['#sectors', 'nav.sectors', 'القطاعات'], ['#services', null, ['خدماتنا', 'Services']], ['#how', 'nav.how', 'آلية العمل'], ['#faq', null, ['الأسئلة الشائعة', 'FAQ']]].map(([h, k, ar]) => `<li><a href="${h}">${esc(AR ? (Array.isArray(ar) ? ar[0] : ar) : (k ? SD.EN[k] : ar[1]))}</a></li>`).join('');
  $('#fMarkets').textContent = SD.GCC.map(c => t(c.t)).join(AR ? '، ' : ', ');
  const cl = [];
  if (em) cl.push(`<li><a href="mailto:${esc(em)}" dir="ltr">${esc(em)}</a></li>`);
  if (wa) cl.push(`<li><a href="https://wa.me/${wa}" target="_blank" rel="noopener" dir="ltr">+${wa}</a></li>`);
  const soc = CFG.social || {}, SN = { instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X', tiktok: 'TikTok' };
  Object.entries(soc).forEach(([k, u]) => { if (u && /^https:\/\//.test(u)) cl.push(`<li><a href="${esc(u)}" target="_blank" rel="noopener">${SN[k] || esc(k)}</a></li>`) });
  cl.push(`<li><a href="#quote">${esc(t(SD.UI.quoteForm))}</a></li>`);
  $('#fContactList').innerHTML = cl.join('');
}
/* privacy dialog */
{
  const dlg = $('#priv');
  $('#privBody').innerHTML = SD.PRIVACY.map(p => `<h3>${esc(t(p[0]))}</h3><p>${esc(t(p[1]))}</p>`).join('');
  $('#privOpen').addEventListener('click', () => dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''));
  $('#privClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
}

/* ---------- reveal on view ---------- */
{
  const els = $$('.rv'), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' });
  els.forEach(el => reduce ? el.classList.add('in') : io.observe(el));
}

/* ---------- motion (GSAP + ScrollTrigger) ---------- */
function motion() {
  const G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST || reduce) { /* static fallbacks */
    document.documentElement.classList.add('no-motion');
    Object.assign(BX, CUS_STATES.reduce((a, s) => Object.assign(a, s), {})); BX.dims = 0; BX.tag = 0; boxRender(); cusStep(5);
    $$('#facDots li').forEach((li, i) => li.addEventListener('click', () => { facPanel(i); $('#facSvg').setAttribute('viewBox', i === 0 ? fitVB(FULL, facRatio) : fitVB(roomBox(SD.FAC[i - 1].id), facRatio)) }));
    $('#howFill').style.transform = 'scaleY(1)'; $$('.step').forEach(s => s.classList.add('on'));
    return;
  }
  G.registerPlugin(ST);
  const mm = G.matchMedia();

  /* hero: products glide in from the edges, then part into the two worlds as you scroll */
  const hp = $$('.hp');
  G.from(hp, { x: i => (hp[i].dataset.g === 'p' ? START : -START) * innerWidth * .35, y: () => G.utils.random(-60, 60), opacity: 0, rotation: () => G.utils.random(-25, 25), duration: 1.6, ease: 'expo.out', stagger: .06, delay: .15 });
  G.from('.hero__copy > *', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1, delay: .35 });
  const htl = G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });
  htl.to('.hp--p', { x: () => START * innerWidth * .12, y: () => innerHeight * .32, scale: .86, ease: 'none' }, 0)
    .to('.hp--h', { x: () => -START * innerWidth * .12, y: () => innerHeight * .32, scale: .86, ease: 'none' }, 0)
    .to('.hero__copy', { y: -80, opacity: 0, ease: 'none' }, 0)
    .to('.hero__cue', { opacity: 0, ease: 'none', duration: .2 }, 0);
  /* the two worlds rise to meet them */
  G.from('.world', { y: 80, opacity: 0, stagger: .12, ease: 'none', scrollTrigger: { trigger: '#worldsGrid', start: 'top 95%', end: 'top 55%', scrub: .5 } });
  G.from('.world .wp', { y: -60, opacity: 0, stagger: .04, ease: 'none', scrollTrigger: { trigger: '#worldsGrid', start: 'top 85%', end: 'top 35%', scrub: .5 } });

  mm.add('(min-width: 901px)', () => {
    /* packaging: horizontal journey pinned to vertical scroll */
    const hx = $('#hx'), tr = $('#hxTrack'), n = SD.PACK.length;
    tr.style.width = 'max-content';
    tr.style.paddingInline = 'calc(max(5vw,16px) - max(2.5vw,8px))';
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    hx.classList.add('hx--pinned');
    const tw = G.to(tr, { x: () => START * dist(), ease: 'none', scrollTrigger: { trigger: hx, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: s => { const k = Math.min(n, Math.floor(s.progress * n) + 1); $('#hxCount').textContent = `${pad(k)} / ${pad(n)}`; $('#hxProg').style.transform = `scaleX(${(.14 + s.progress * .86).toFixed(3)})` } } });
    $$('.pc').forEach(pc => {
      G.from($$('.pp', pc), { y: 120, rotation: (i) => (i % 2 ? 12 : -12), opacity: 0, stagger: .05, ease: 'none', scrollTrigger: { trigger: pc, containerAnimation: tw, start: AR ? 'right 100%' : 'left 100%', end: AR ? 'right 60%' : 'left 60%', scrub: .4, horizontal: true } });
    });

    /* customisation: pinned, each scroll step adds a layer of identity */
    const ctl = G.timeline({ scrollTrigger: { trigger: '#cusPin', start: 'top top', end: '+=' + innerHeight * 3.2, pin: true, scrub: .7, anticipatePin: 1, onUpdate: s => cusStep(Math.min(5, Math.floor(s.progress * 6))) } });
    CUS_STATES.slice(1).forEach((st, i) => ctl.to(BX, { ...st, duration: 1, ease: 'power2.inOut', onUpdate: boxRender }, i + .25));
    ctl.to({}, { duration: .4 });

    /* facility: pinned camera that travels room by room */
    const svg = $('#facSvg'), zones = [null, ...SD.FAC.map(z => z.id)], N = zones.length;
    let cur = -1;
    const go = i => { if (i === cur) return; cur = i; facPanel(i); G.to(svg, { attr: { viewBox: i === 0 ? fitVB(FULL, facRatio) : fitVB(roomBox(zones[i]), facRatio) }, duration: 1.1, ease: 'power3.inOut', overwrite: true }) };
    const fst = ST.create({ trigger: '#facPin', start: 'top top', end: '+=' + innerHeight * 4.2, pin: true, anticipatePin: 1, onUpdate: s => go(Math.min(N - 1, Math.floor(s.progress * N))) });
    $$('#facDots li').forEach((li, i) => li.addEventListener('click', () => scrollTo({ top: fst.start + (fst.end - fst.start) * (i + .5) / N, behavior: 'smooth' })));
    return () => { tr.style.width = ''; tr.style.paddingInline = ''; hx.classList.remove('hx--pinned'); G.set(tr, { x: 0 }); go(0) };
  });
  mm.add('(max-width: 900px)', () => {
    /* phones: lighter motion, the box story plays once when it comes into view */
    const ctl = G.timeline({ paused: true });
    CUS_STATES.slice(1).forEach((st, i) => ctl.to(BX, { ...st, duration: .9, ease: 'power2.inOut', onUpdate: boxRender, onStart: () => cusStep(i + 1) }, i * 1.1));
    ST.create({ trigger: '#cusStage', start: 'top 70%', once: true, onEnter: () => ctl.play() });
    $$('.pc').forEach(pc => G.from($$('.pp', pc), { y: 50, opacity: 0, stagger: .06, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: pc, start: 'top 80%' } }));
  });

  /* materials, sectors, quote art: gentle entrances */
  G.from('.mat__ui', { y: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.mat__ui', start: 'top 92%', end: 'top 60%', scrub: .5 } });
  G.from('.qp', { y: 80, opacity: 0, rotation: i => (i % 2 ? 10 : -10), stagger: .08, ease: 'none', scrollTrigger: { trigger: '#quoteArt', start: 'top 95%', end: 'top 60%', scrub: .5 } });

  /* how we work: the line draws itself and lights each stage */
  G.to('#howFill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#howPath', start: 'top 65%', end: 'bottom 65%', scrub: .4 } });
  $$('.step').forEach(s => ST.create({ trigger: s, start: 'top 66%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on') }));
  $$('.step__c').forEach((c, i) => G.from(c, { x: (i % 2 ? -1 : 1) * START * -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top 90%', end: 'top 65%', scrub: .4 } }));

  addEventListener('load', () => ST.refresh());
  setTimeout(() => ST.refresh(), 700);
}
/* rebuild the hero when crossing the phone breakpoint */
{ let mob = innerWidth < 760; addEventListener('resize', () => { const m = innerWidth < 760; if (m !== mob) { mob = m; buildHero() } }) }
if (window.gsap) motion(); else addEventListener('load', motion);
})();
