(() => {
'use strict';
const SD = window.SD, L = window.LANG === 'en' ? 'en' : 'ar', AR = L === 'ar';
const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG = window.SUPPLY_CONFIG || {}, SITE = window.SITE_CONFIG || {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = AR ? 1 : -1; /* x direction of the inline-start side */
const pad = n => String(n).padStart(2, '0');

/* ---------- product sprite: every pack is a symbol coloured by --a --b --c (and --l for a logo) ---------- */
const gv = d => `<path d="${d}" fill="url(#gV)"/>`;
const rr = (x, y, w, h, r, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const rrv = (x, y, w, h, r, f) => rr(x, y, w, h, r, f) + rr(x, y, w, h, r, 'url(#gV)');
const sh = (rx = 34, cy = 113) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${(rx / 8).toFixed(1)}" fill="url(#gSh)"/>`;
const LG = s => `<g fill="var(--l,transparent)">${s}</g>`;
const SYM = {
  burger: sh(40) + `<path d="M12 78L88 78L82 108L18 108Z" fill="var(--a)"/>${gv('M12 78L88 78L82 108L18 108Z')}<path d="M12 78Q12 42 50 40Q88 42 88 78Z" fill="var(--b)"/><path d="M20 70Q22 52 48 48" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>` + rr(9, 74, 82, 7, 3.5, 'var(--c)') + LG(`<circle cx="50" cy="60" r="7"/>`),
  pizza: sh(44, 112) + `<path d="M8 92L28 72H94L90 92Z" fill="var(--b)"/><path d="M8 92H90V108H8Z" fill="var(--a)"/>${gv('M8 92H90V108H8Z')}<path d="M90 92L94 72V88L90 108Z" fill="var(--c)"/><path d="M30 76H86" stroke="#000" stroke-opacity=".06"/>` + LG(`<path d="M48 76H70L67 86H44Z"/>`),
  fries: sh(26) + `<path d="M24 52Q50 42 76 52Z" fill="var(--c)"/>` + [[30, 28, -8], [38, 22, -3], [46, 18, 2], [54, 20, 5], [62, 26, 9], [42, 30, 0], [58, 32, 4]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="7" height="34" rx="2" fill="#f2c94c" transform="rotate(${r} ${x + 3} ${y + 30})"/><rect x="${x + 4.5}" y="${y}" width="2.5" height="34" rx="1" fill="#d9a93a" transform="rotate(${r} ${x + 3} ${y + 30})"/>`).join('') + `<path d="M22 52Q50 62 78 52L68 110H32Z" fill="var(--b)"/>${gv('M22 52Q50 62 78 52L68 110H32Z')}` + LG(`<circle cx="50" cy="84" r="7"/>`),
  sauce: sh(30) + `<path d="M24 80H76L69 110H31Z" fill="var(--a)"/>${gv('M24 80H76L69 110H31Z')}` + LG(rr(40, 90, 20, 8, 2, 'inherit')) + `<ellipse cx="50" cy="80" rx="28" ry="7" fill="var(--c)"/><ellipse cx="50" cy="78" rx="24" ry="5" fill="#fff" opacity=".35"/>`,
  drink: sh(24) + `<rect x="56" y="4" width="5" height="40" rx="2.5" fill="var(--l,#ff5722)" transform="rotate(14 58 40)"/><path d="M27 46Q50 18 73 46Z" fill="#fff" opacity=".75"/><path d="M30 48H70L64 110H36Z" fill="var(--a)"/>${gv('M30 48H70L64 110H36Z')}<path d="M31.6 66H68.4L66.4 90H33.6Z" fill="var(--b)"/>` + LG(`<circle cx="50" cy="78" r="6"/>`) + rr(25, 43, 50, 7, 3, 'var(--c)'),
  box: sh(42) + `<path d="M10 52 58 66 58 110 10 96Z" fill="var(--a)"/><path d="M58 66 92 50 92 94 58 110Z" fill="var(--c)"/><path d="M10 52 44 36 92 50 58 66Z" fill="var(--b)"/><path d="M10 64 58 78 92 62" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".8"/><path d="M10 52 58 66 92 50" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>` + LG(`<path d="M24 80 44 85.8 44 89.6 24 83.8Z"/><path d="M27 88 41 92 41 93.2 27 89.2Z" opacity=".7"/>`),
  mailer: sh(42) + `<path d="M10 52 58 66 58 110 10 96Z" fill="var(--a)"/><path d="M58 66 92 50 92 94 58 110Z" fill="var(--c)"/><path d="M10 52 44 36 92 50 58 66Z" fill="var(--b)"/><path d="M27 44 75 58" stroke="#efe3cb" stroke-width="7" opacity=".9"/><path d="M75 58V102" stroke="#e5d6b8" stroke-width="7" opacity=".75"/><path d="M18 78 36 83.3 36 94 18 88.7Z" fill="#fff" opacity=".85"/><path d="M21 82 33 85.5M21 85 30 87.6" stroke="#222" stroke-width=".8" opacity=".5"/>`,
  cup: sh(24) + `<path d="M27 38H73L67 110H33Z" fill="var(--a)"/>${gv('M27 38H73L67 110H33Z')}<path d="M29.4 60H70.6L68.3 88H31.7Z" fill="var(--b)"/>` + LG(`<circle cx="50" cy="74" r="6.5"/>`) + rr(23, 31, 54, 8, 2, 'var(--c)') + `<path d="M30 24H70L75 31H25Z" fill="var(--c)"/><path d="M30 24H70L75 31H25Z" fill="#fff" opacity=".2"/>`,
  perfume: sh(32) + rr(20, 50, 60, 60, 9, 'var(--a)') + rr(25, 63, 50, 42, 6, 'var(--b)', 'opacity=".8"') + rr(20, 50, 60, 60, 9, 'url(#gV)') + rr(26, 55, 5, 48, 2.5, '#fff', 'opacity=".4"') + LG(rr(37, 76, 26, 13, 1.5, 'inherit')) + rr(43, 41, 14, 10, 1, '#cfc8b8') + rrv(33, 15, 34, 28, 4, 'var(--c)'),
  jar: sh(36) + rrv(18, 62, 64, 48, 10, 'var(--a)') + rr(24, 74, 52, 22, 3, 'var(--b)') + LG(`<circle cx="50" cy="85" r="6"/>`) + rrv(16, 48, 68, 17, 5, 'var(--c)'),
  bag: sh(40) + `<path d="M16 46H68V110H16Z" fill="var(--a)"/>${gv('M16 46H68V110H16Z')}<path d="M68 46 84 40V102L68 110Z" fill="var(--c)"/><path d="M16 46H68V52H16Z" fill="#000" opacity=".08"/><path d="M30 46V34Q42 18 54 34V46" fill="none" stroke="var(--b)" stroke-width="2.6"/>` + LG(rr(32, 70, 20, 20, 2, 'inherit')),
  pump: sh(26) + rrv(28, 50, 44, 60, 12, 'var(--a)') + rr(33, 70, 34, 26, 3, 'var(--b)') + LG(rr(41, 79, 18, 7, 1.5, 'inherit')) + rr(40, 40, 20, 12, 2, 'var(--c)') + rr(46, 24, 8, 17, 1, 'var(--c)') + `<path d="M44 19H67V26H44Z" fill="var(--c)"/>`,
  pouch: sh(34) + `<path d="M24 26H76L80 108Q50 114 20 108Z" fill="var(--a)"/>${gv('M24 26H76L80 108Q50 114 20 108Z')}<path d="M24 26H76L76.6 34H23.4Z" fill="#000" opacity=".14"/><circle cx="50" cy="48" r="5" fill="var(--c)"/><circle cx="50" cy="48" r="2" fill="#000" opacity=".25"/>` + rr(31, 64, 38, 28, 2, 'var(--b)') + LG(rr(39, 73, 22, 9, 1.5, 'inherit')),
  tube: sh(22) + `<path d="M28 18H72L66 92H34Z" fill="var(--a)"/>${gv('M28 18H72L66 92H34Z')}<path d="M28 18H72V23H28Z" fill="#000" opacity=".1"/>` + rr(34, 40, 32, 30, 1, 'var(--b)', 'opacity=".9"') + LG(rr(42, 50, 16, 8, 1.5, 'inherit')) + rrv(36, 92, 28, 18, 3, 'var(--c)'),
  dropper: sh(26) + rrv(30, 58, 40, 52, 7, 'var(--a)') + rr(35, 72, 30, 24, 2, 'var(--b)') + LG(rr(42, 80, 16, 7, 1.5, 'inherit')) + rr(38, 44, 24, 16, 2, 'var(--c)') + `<path d="M42 44V30Q50 14 58 30V44Z" fill="var(--c)" opacity=".85"/>`,
  foodbox: sh(42) + `<path d="M14 62H86L80 108H20Z" fill="var(--a)"/>${gv('M14 62H86L80 108H20Z')}<path d="M10 50H90L86 62H14Z" fill="var(--b)"/><path d="M22 50 30 40H70L78 50Z" fill="var(--c)"/>` + LG(rr(40, 78, 20, 12, 2, 'inherit')),
  tape: sh(34) + `<ellipse cx="50" cy="80" rx="34" ry="30" fill="var(--a)"/><ellipse cx="50" cy="80" rx="34" ry="30" fill="url(#gV)"/><ellipse cx="50" cy="80" rx="16" ry="14" fill="var(--c)"/><ellipse cx="50" cy="80" rx="12" ry="10.5" fill="#efe8dd"/>`,
  roll: sh(38) + `<ellipse cx="50" cy="104" rx="34" ry="8" fill="var(--a)"/><rect x="16" y="44" width="68" height="60" fill="var(--a)"/><rect x="16" y="44" width="68" height="60" fill="url(#gV)"/><ellipse cx="50" cy="44" rx="34" ry="8" fill="var(--b)"/><ellipse cx="50" cy="44" rx="8" ry="2.4" fill="var(--c)"/><path d="M22 60V98M78 56V100" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>`,
  tray: sh(44, 108) + rr(22, 70, 14, 24, 2, 'var(--b)') + rr(42, 64, 14, 30, 2, 'var(--b)') + rr(62, 72, 14, 22, 2, 'var(--b)') + `<path d="M6 94H94L86 106H14Z" fill="var(--a)"/><path d="M6 94H94L86 106H14Z" fill="url(#gV)"/>` + rr(6, 92, 88, 3, 1, 'var(--c)')
};
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="gV" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
<radialGradient id="gSh"><stop offset="0" stop-color="#303841" stop-opacity=".28"/><stop offset="1" stop-color="#303841" stop-opacity="0"/></radialGradient>
${Object.entries(SYM).map(([k, v]) => `<symbol id="p-${k}" viewBox="0 0 100 120">${v}</symbol>`).join('')}
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin', SPRITE);

/* colour presets */
const C = {
  white: { a: '#f6f1e8', b: '#ffffff', c: '#d9ccb8' }, whitePlain: { a: '#f6f1e8', b: '#f6f1e8', c: '#e2d7c6' },
  whiteG: { a: '#f6f1e8', b: '#e2d7c6', c: '#cdbfaa', l: '#ff5722' }, whiteS: { a: '#f6f1e8', b: '#f6f1e8', c: '#d9ccb8' },
  paper: { a: '#f6f1e8', b: '#303841', c: '#e2d7c6' }, paperK: { a: '#f6f1e8', b: '#cdbfaa', c: '#e2d7c6' }, paperG: { a: '#f6f1e8', b: '#303841', c: '#303841', l: '#efe8dd' },
  kraft: { a: '#e2d7c6', b: '#efe8dd', c: '#cdbfaa' }, kraftG: { a: '#e2d7c6', b: '#303841', c: '#cdbfaa', l: '#ff5722' },
  green: { a: '#d9ccb8', b: '#efe8dd', c: '#b9a98f' }, greenG: { a: '#d9ccb8', b: '#efe8dd', c: '#b9a98f', l: '#ff5722' },
  beige: { a: '#efe8dd', b: '#f7f3ec', c: '#d9ccb8' }, beigeG: { a: '#efe8dd', b: '#f7f3ec', c: '#d9ccb8', l: '#303841' },
  char: { a: '#303841', b: '#efe8dd', c: '#22282f' }, charG: { a: '#303841', b: '#4a5763', c: '#22282f', l: '#ff5722' },
  amber: { a: '#e8dccb', b: '#d9ccb8', c: '#303841', l: '#303841' },
  clearG: { a: '#f4efe6', b: '#e8dccb', c: '#303841', l: '#ff5722' }, clearPlain: { a: '#f1ece3', b: '#f4efe6', c: '#e2d7c6' },
  steelCap: { a: '#f4efe6', b: '#e8dccb', c: '#cdbfaa' },
  sage: { a: '#e8dccb', b: '#f7f3ec', c: '#b9a98f' }, sageL: { a: '#e8dccb', b: '#f7f3ec', c: '#b9a98f', l: '#303841' },
  stone: { a: '#efe8dd', b: '#faf7f2', c: '#cdbfaa' }, stoneG: { a: '#efe8dd', b: '#faf7f2', c: '#cdbfaa', l: '#303841' },
  steel: { a: '#d9d3c9', b: '#ebe6de', c: '#a69c8c' }, film: { a: '#ece6dc', b: '#f6f2eb', c: '#b9b0a2' },
  pulp: { a: '#e2d7c6', b: '#ece3d5', c: '#cdbfaa' },
  pouchPlain: { a: '#f6f1e8', b: '#f6f1e8', c: '#e2d7c6' }
};
const P = (name, preset = 'white', cls = '') => {
  const c = typeof preset === 'string' ? (C[preset] || C.white) : preset;
  const st = Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';');
  return `<svg class="pr ${cls}" viewBox="0 0 100 120" style="${st}" aria-hidden="true" focusable="false"><use href="#p-${name}"/></svg>`;
};
/* absolutely placed composition: [symbol, preset, inline-start %, top %, width %, rotation] */
const comp = (list, cls) => list.map(([s, p, x, y, w, r = 0], i) => `<div class="${cls}" style="inset-inline-start:${x}%;top:${y}%;width:${w}%;--r:${r}deg;transform:rotate(${r}deg);--i:${i}">${P(s, p)}</div>`).join('');

/* ---------- chips: a small pack icon beside each item name ---------- */
/* thin line icons, one per kind of pack */
const LI = {
  cup: '<path d="M6 4.5h12V7H6Z"/><path d="M7 7h10l-1.2 13H8.2Z"/><path d="M7.6 11.5h8.8"/>',
  drink: '<path d="M14.5 2 13 7"/><path d="M6 6.5h12V8H6Z"/><path d="M7 8h10l-1.2 12H8.2Z"/>',
  foodbox: '<path d="M4 10h16l-1.6 9H5.6Z"/><path d="M6 10l2-4h8l2 4"/>',
  bag: '<path d="M5 8h14l-1 12H6Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  burger: '<path d="M4 14h16l-1.5 5h-13Z"/><path d="M4 14a8 8 0 0 1 16 0"/><path d="M3.5 14h17"/>',
  fries: '<path d="M7 10l1.5 10h7L17 10Z"/><path d="M9.5 10V4.5M12 10V3M14.5 10V5"/>',
  sauce: '<path d="M5.5 11h13l-1.5 7.5h-10Z"/><path d="M4 9h16v2H4Z"/>',
  pizza: '<path d="M3 11h18v7H3Z"/><path d="M3 11l3-4h12l3 4"/>',
  pouch: '<path d="M7 4h10l1 16H6Z"/><circle cx="12" cy="8" r="1.2"/><path d="M9.5 13h5"/>',
  mailer: '<path d="M3 8l9-4 9 4-9 4Z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>',
  box: '<path d="M4 9h16v11H4Z"/><path d="M3 6h18v3H3Z"/><path d="M12 6v14"/><path d="M12 6c-2-3-5-2-4 0M12 6c2-3 5-2 4 0"/>',
  tape: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  roll: '<ellipse cx="12" cy="6.5" rx="7" ry="2.5"/><path d="M5 6.5v11c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-11"/>',
  tray: '<path d="M3 16h18l-2 3H5Z"/><path d="M6 16v-5h3v5M10.5 16V10h3v6M15 16v-4h3v4"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8" r="1.4"/>',
  spark: '<path d="M12 4c.5 3.8 2.8 6.6 7 7-4.2.5-6.5 3.2-7 7-.5-3.8-2.8-6.5-7-7 4.2-.4 6.5-3.2 7-7Z"/>'
};
const CHIP_ICONS = [
  [/برجر|burger/i, 'burger'], [/بطاطا|fr(y|ies)/i, 'fries'], [/بيتزا|pizza/i, 'pizza'], [/صلص|sauce/i, 'sauce'],
  [/بارد|cold/i, 'drink'], [/حوامل|carrier/i, 'tray'], [/كوب|أكواب|cup/i, 'cup'], [/البن|القهوة|صمام|valve|coffee|محكم|seal|واقفة|pouch/i, 'pouch'],
  [/شحن|بريد|mailer|shipping|كرتون|carton/i, 'mailer'], [/أشرط|شريط|tape/i, 'tape'], [/لفائف|roll|wrap/i, 'roll'],
  [/أكياس|كيس|bag|sack/i, 'bag'], [/صناديق|صندوق|هدايا|هدية|box|gift|مجوهرات|jewel/i, 'box'],
  [/علب|عبوات|وجبات|طعام|meal|food|container|pastry|حلويات|مخبوزات|تمور|شوكولاتة/i, 'foodbox'],
  [/ملصق|label|بطاق|card|حشو|insert|ورق|paper|tissue|أغطية|lid/i, 'tag']
];
function chipIcon(text) {
  const hit = CHIP_ICONS.find(([re]) => re.test(text));
  return `<svg viewBox="0 0 24 24" class="ci__line" aria-hidden="true">${LI[hit ? hit[1] : 'spark']}</svg>`;
}
function decorateChips(rootEl) {
  $$('.chips li:not([data-ck]), .pc ul li:not([data-ck])', rootEl).forEach(li => {
    const txt = li.textContent.trim();
    li.dataset.ck = '1';
    li.style.setProperty('--i', [...li.parentNode.children].indexOf(li));
    li.innerHTML = `<span class="ci" aria-hidden="true">${chipIcon(txt)}</span><span class="ct">${esc(txt)}</span>`;
  });
}
new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length)) decorateChips(document) }).observe(document.body, { childList: true, subtree: true });
addEventListener('DOMContentLoaded', () => decorateChips(document));

/* ---------- static texts, brand, language switch ---------- */
if (!AR) {
  $$('[data-t]').forEach(el => { const v = SD.EN[el.dataset.t]; if (v) el.textContent = v; });
  const m = $('meta[name=description]'); if (m) m.content = 'End-to-end packaging for brands and businesses in the Gulf: cups, boxes, bags, bottles and mailers in custom materials and finishes, with sample, production and shipping coordination from China';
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
  a.addEventListener('click', () => { try { localStorage.setItem('pack-lang', other) } catch (e) {} });
}
$('#yr').textContent = new Date().getFullYear();

/* header: transparent at the top, white once scrolled; mobile menu; current section */
{
  const h = $('#hdr'), on = () => h.classList.toggle('on', scrollY > 24);
  addEventListener('scroll', on, { passive: true }); on();
  const b = $('#menu'), n = $('#nav');
  b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); n.classList.toggle('open', o) });
  n.addEventListener('click', e => { if (e.target.closest('a')) { b.setAttribute('aria-expanded', 'false'); n.classList.remove('open') } });
  const links = $$('a', n), map = { top: 0, roles: 0, packaging: 1, materials: 2, making: 3, custom: 4, finishes: 4, sectors: 5, services: 5, route: 5, how: 6, continuous: 6 };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const k = map[e.target.id]; links.forEach((l, i) => i === k ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')) } }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main>section').forEach(s => io.observe(s));
}

/* ---------- hero: a lineup of packs on a display stand, largest in the middle ---------- */
const HERO = {
  d: [ /* symbol, preset, centre x %, width vw, rotation, depth (1 = front and centre) */
    ['sauce', 'whiteG', 11, 3.6, 0, .2], ['pizza', 'whiteG', 16.5, 5.6, 0, .3], ['cup', 'paperG', 23, 5, 0, .45], ['foodbox', 'kraft', 30.5, 7.2, 0, .6], ['bag', 'kraftG', 39.5, 8.4, -2, .8],
    ['box', 'greenG', 50, 13.5, 0, 1],
    ['mailer', 'kraft', 61.5, 9.6, 2, .8], ['pouch', 'greenG', 71, 6, 3, .6], ['burger', 'whiteG', 78.5, 6, 0, .45], ['drink', 'paperG', 85, 4.4, 0, .3], ['fries', 'kraftG', 90, 3.6, 0, .2]
  ],
  m: [
    ['cup', 'paperG', 9, 11, 0, .4], ['bag', 'kraftG', 27, 19, -2, .7], ['box', 'greenG', 52, 31, 0, 1], ['mailer', 'kraft', 77, 20, 2, .7], ['pouch', 'greenG', 93, 11, 3, .4]
  ]
};
function buildHero() {
  const st = $('#heroStage'), list = innerWidth < 760 ? HERO.m : HERO.d;
  st.innerHTML = list.map(([s, p, x, w, r, d], i) => `<div class="hp" data-x="${x}" data-d="${d}" style="left:${x}%;width:${w}vw;margin-left:${-w / 2}vw;z-index:${Math.round(d * 10)}"><div class="hp__d"><div class="hp__p"><div class="hp__f" style="animation-delay:${-i * 0.7}s"><div class="hp__h"><div style="transform:rotate(${r}deg)">${P(s, p)}</div></div></div></div></div></div>`).join('');
}
const use3D = false;
buildHero();
/* hover (or tap): the pack rises gently and grows a little */
{
  const st = $('#heroStage');
  const up = (h, on) => h.closest('.hp').classList.toggle('up', on);
  st.addEventListener('pointerover', e => { const h = e.target.closest('.hp__h'); if (h && e.pointerType === 'mouse') up(h, true) });
  st.addEventListener('pointerout', e => { const h = e.target.closest('.hp__h'); if (h && e.pointerType === 'mouse' && !h.contains(e.relatedTarget)) up(h, false) });
  st.addEventListener('click', e => { const h = e.target.closest('.hp__h'); if (!h) return; up(h, true); setTimeout(() => up(h, false), 1400) });
}
/* headline words animate one by one */
{
  const h = $('#hero-t');
  h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
}

/* ---------- three jobs of packaging ---------- */
/* one stage, three scenes: protect, present, serve the use */
const JOBS = (() => {
  const nest = (sym, pre, x, y, w, id = '') => { const c = typeof pre === 'string' ? C[pre] : pre; return `<svg ${id ? `id="${id}"` : ''} x="${x}" y="${y}" width="${w}" height="${w * 1.2}" viewBox="0 0 100 120" style="${Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';')};overflow:visible"><use href="#p-${sym}"/></svg>` };
  const star = (x, y, r) => `<path class="jb__spark" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#ff5722"/>`;
  const brand = { a: '#3a4450', b: '#4a5763', c: '#2a3139', l: '#ff5722' };
  $('#jobsList').innerHTML = SD.ROLES.map((w, i) => `<li data-i="${i}" tabindex="0" role="button"><span class="jobs__n" dir="ltr">${pad(i + 1)}</span><div><h3>${esc(t(w.t))}</h3><p>${esc(t(w.d))}</p></div></li>`).join('');
  $('#jobsStage').innerHTML = `<svg viewBox="0 0 600 470" id="jobsSvg">
    <defs><radialGradient id="jbStand" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fbf8f2"/><stop offset=".55" stop-color="#efe8dd"/><stop offset="1" stop-color="#d9cdb9"/></radialGradient></defs>
    <ellipse id="jbStand" cx="300" cy="412" rx="250" ry="30" fill="url(#jbStand)"/>
    <g id="jb1">
      <g id="jbRings" fill="none" stroke="#ff5722" stroke-width="2"><circle cx="300" cy="320" r="150" stroke-dasharray="6 8"/><circle cx="300" cy="320" r="196" stroke-opacity=".5" stroke-dasharray="3 10"/></g>
      <g id="jbDrop">${nest('burger', 'whiteG', 255, 160, 90)}</g>
      ${nest('mailer', 'kraft', 180, 150, 240, 'jbMailer')}
      <path id="jbTape" d="M245 247L363 280" stroke="#f1e6cf" stroke-width="15" stroke-linecap="round"/>
    </g>
    <g id="jb2" style="opacity:0">
      ${star(150, 170, 12)}${star(470, 150, 9)}${star(430, 280, 7)}${star(118, 300, 7)}${star(300, 120, 8)}
      <g id="jbBag">${nest('bag', 'kraftG', 70, 230, 140)}</g>
      <g id="jbBox">${nest('box', brand, 195, 178, 210)}</g>
      <g id="jbPerf">${nest('fries', 'kraftG', 425, 268, 100)}</g>
    </g>
    <g id="jb3" style="opacity:0">
      <g id="jbCup">${nest('cup', 'paperG', 92, 250, 112)}<g class="jb__steam" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"><path d="M132 240q-10 -16 0 -32t0 -32"/><path d="M152 236q-10 -16 0 -32t0 -32"/><path d="M172 240q-10 -16 0 -32t0 -32"/></g></g>
      <g id="jbPouch">${nest('pouch', 'greenG', 222, 170, 170)}<g class="jb__puffs" fill="#ffffff">${[0, 1, 2].map(i => `<circle cx="307" cy="230" r="${5 - i}" style="animation-delay:${i * .5}s"/>`).join('')}</g></g>
      <g id="jbPump">${nest('drink', 'paperG', 420, 250, 106)}</g>
    </g>
  </svg>`;
  const items = $$('#jobsList li');
  const setActive = i => { items.forEach((li, k) => li.classList.toggle('on', k === i)); $('#jobsStage').dataset.job = i };
  setActive(0);
  /* master timeline: three units, one per job */
  function timeline(G) {
    const tl = G.timeline({ defaults: { ease: 'power2.out' } });
    G.set(['#jb2', '#jb3'], { opacity: 0 });
    /* protect */
    tl.fromTo('#jbStand', { scaleX: .2, opacity: 0, transformOrigin: '50% 50%' }, { scaleX: 1, opacity: 1, duration: .25 }, 0)
      .fromTo('#jbMailer', { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: .25, ease: 'back.out(1.4)' }, .02)
      .fromTo('#jbDrop', { y: -220, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'power2.in' }, .15)
      .to('#jbDrop', { y: 40, opacity: 0, duration: .12, ease: 'power1.in' }, .45)
      .fromTo('#jbTape', { strokeDasharray: 130, strokeDashoffset: 130 }, { strokeDashoffset: 0, duration: .2 }, .55)
      .fromTo('#jbRings circle', { scale: .5, opacity: 0, transformOrigin: '300px 320px' }, { scale: 1, opacity: 1, duration: .25, stagger: .06 }, .7)
    /* present */
      .to('#jb1', { y: -30, opacity: 0, duration: .18, ease: 'power2.in' }, 1)
      .to('#jb2', { opacity: 1, duration: .05 }, 1.12)
      .fromTo('#jbBox', { y: -120, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'back.out(1.3)' }, 1.12)
      .fromTo('#jbBag', { x: -140, opacity: 0, rotation: -8, transformOrigin: '50% 100%' }, { x: 0, opacity: 1, rotation: 0, duration: .3 }, 1.25)
      .fromTo('#jbPerf', { x: 140, opacity: 0 }, { x: 0, opacity: 1, duration: .3 }, 1.32)
      .fromTo('.jb__spark', { scale: 0, opacity: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' }, { scale: 1, opacity: 1, duration: .2, stagger: .04, ease: 'back.out(2)' }, 1.55)
    /* serve the use */
      .to('#jb2', { y: -30, opacity: 0, duration: .18, ease: 'power2.in' }, 2)
      .to('#jb3', { opacity: 1, duration: .05 }, 2.12)
      .fromTo('#jbPouch', { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'back.out(1.3)' }, 2.12)
      .fromTo('#jbCup', { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: .28 }, 2.24)
      .fromTo('#jbPump', { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: .28 }, 2.3)
      .fromTo(['.jb__steam', '.jb__puffs', '.jb__drip'], { opacity: 0 }, { opacity: 1, duration: .15 }, 2.55)
      .to({}, { duration: .4 }, 2.6);
    return tl;
  }
  return { timeline, setActive, items };
})();

/* ordered lineup on a small stand: largest in the middle, smaller toward the sides */
function lineup(list) {
  const items = list.map(([sym, pre, , , w]) => ({ sym, pre, w })).sort((a, b) => b.w - a.w);
  const row = []; items.forEach((it, i) => i % 2 ? row.unshift(it) : row.push(it));
  const gap = 1.5, sum = row.reduce((t, it) => t + it.w, 0), k = Math.min(1.4, 90 / (sum + gap * (row.length - 1)));
  let x = 50 - (sum * k + gap * (row.length - 1)) / 2;
  const mid = (row.length - 1) / 2;
  return `<div class="lp__stand" style="width:${Math.min(98, sum * k + gap * (row.length - 1) + 8)}%"></div>` + row.map((it, i) => {
    const w = it.w * k, cx = x + w / 2; x += w + gap;
    return `<div class="lp" data-o="${Math.abs(i - mid)}" style="left:${cx}%;width:${w}%;margin-left:${-w / 2}%;z-index:${10 - Math.round(Math.abs(i - mid))}"><div class="lp__d"><div class="lp__f" style="animation-delay:${-i * .8}s"><div class="lp__h">${P(it.sym, it.pre)}</div></div></div></div>`;
  }).join('');
}


/* calm ambient scene behind each category lineup: a soft arch, floating line motifs, rising light */
const AMI = {
  steam: '<path d="M8 22c-4-4 4-6 0-11s3-7 0-9M16 22c-4-4 4-6 0-11s3-7 0-9"/>',
  leaf: '<path d="M4 20C4 9 11 4 21 4c0 10-6 17-17 16Z"/><path d="M4 20 14 10"/>',
  wheat: '<path d="M12 22V6"/><path d="M12 9c-3 0-5-2-5-5 3 0 5 2 5 5Zm0 0c3 0 5-2 5-5-3 0-5 2-5 5Zm0 5c-3 0-5-2-5-5 3 0 5 2 5 5Zm0 0c3 0 5-2 5-5-3 0-5 2-5 5Z"/>',
  lemon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><path d="M12 6.5v11M6.5 12h11M8.1 8.1l7.8 7.8M15.9 8.1l-7.8 7.8"/>',
  bean: '<ellipse cx="12" cy="12" rx="7" ry="9.5" transform="rotate(30 12 12)"/><path d="M15.5 4.5c-5 3-2 11-7 15"/>',
  spark: '<path d="M12 2c.8 5 2 7.2 7 8-5 .8-6.2 3-7 8-.8-5-2-7.2-7-8 5-.8 6.2-3 7-8Z"/>',
  bow: '<path d="M12 11C9 6 3 5 3 9s6 4 9 2Zm0 0c3-5 9-6 9-2s-6 4-9 2Z"/><path d="m12 11-3 9m3-9 3 9"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z"/>',
  parcel: '<path d="M12 2.5 21 7v10l-9 4.5L3 17V7Z"/><path d="m3 7 9 4.5L21 7M12 11.5v10M7.5 4.7l9 4.6"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.7L16 9.5"/>',
  drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  fork: '<path d="M7 3v6a2 2 0 0 0 4 0V3M9 11v10M9 3v5M17 3c-2.5 2-2.5 7 0 8.5V21"/>',
  cup: '<path d="M5 9h11v4.5a5.5 5.5 0 0 1-11 0Z"/><path d="M16 10.5h1.5a2.2 2.2 0 0 1 0 4.4H15.6M8.5 3c-1 1.4 1 2.3 0 4M12.5 3c-1 1.4 1 2.3 0 4"/>',
  star: '<path d="m12 3.5 2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8L8 13.5l-4.3-4 5.8-.7Z"/>',
  balloon: '<path d="M12 15c-4 0-6-3.6-6-6.6a6 6 0 0 1 12 0C18 11.4 16 15 12 15Z"/><path d="m12 15-1 1.6h2L12 15m0 1.6c0 2.2-2 2.6-1 5.4"/>',
  confetti: '<path d="M4 6h3M5.5 4.5v3M17.5 3.8l2 2M19.5 3.8l-2 2M16 18h4M18 16v4"/><circle cx="9" cy="16.5" r="1.3"/><circle cx="14.5" cy="9.5" r="1.3"/>',
  truck: '<path d="M2.5 7h10.5v9H2.5ZM13 10h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  cart: '<path d="M3 4h2.4l2.2 10.5h10.2L20 8H6.4"/><circle cx="9" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
  pin: '<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11Z"/><circle cx="12" cy="10" r="2.2"/>'
};
/* every motif appears once per panel, spread around the top and the sides */
const AMP = [[12, 10, 1], [48, 5, 1.05], [84, 12, .95], [30, 22, .72], [68, 24, .72], [9, 40, .7], [89, 42, .7]];
const AMB = {
  food: ['steam', 'wheat', 'leaf', 'fork', 'drop', 'lemon', 'spark'],
  coffee: ['bean', 'cup', 'leaf', 'drop', 'spark', 'steam', 'heart'],
  gift: ['star', 'bow', 'spark', 'heart', 'confetti', 'balloon', 'tag'],
  ecom: ['parcel', 'check', 'truck', 'tag', 'pin', 'cart', 'spark']
};
function ambient(id) {
  const ic = (AMB[id] || []).map((n, i) => [n, ...AMP[i]]).map(([n, x, y, s], i) => `<i class="am${y >= 26 ? ' am--lo' : ''}" style="left:${x}%;top:${y}%;--s:${s};--d:${8 + (i % 3) * 1.6}s;--w:${-i * 1.7}s"><svg viewBox="0 0 24 24">${AMI[n]}</svg></i>`).join('');
  const dots = Array.from({ length: 9 }, (_, i) => `<b style="left:${8 + ((i * 37) % 86)}%;--z:${3 + (i % 3) * 2}px;--d:${13 + (i % 4) * 2.5}s;--w:${-i * 2.1}s"></b>`).join('');
  return `<div class="pc__amb"><span class="pc__glow"></span>${ic}<span class="pc__dots">${dots}</span></div>`;
}

/* ---------- packaging categories ---------- */
$('#hxTrack').innerHTML = SD.PACK.map((c, i) => `<article class="pc" id="pc-${c.id}" aria-labelledby="pct-${c.id}">
  <div class="pc__in" style="--bg:${c.bg}">
    <div class="pc__vis" aria-hidden="true">${ambient(c.id)}${lineup(c.vis)}</div>
    <div class="pc__copy"><span class="pc__n" dir="ltr">${pad(i + 1)} / ${pad(SD.PACK.length)}</span><h3 id="pct-${c.id}">${esc(t(c.t))}</h3><p>${esc(t(c.d))}</p>
      <ul>${c.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>
      <a class="btn" href="#quote" data-cat="${c.id}">${esc(t(SD.UI.inquire))} <span class="arrow">→</span></a></div>
  </div></article>`).join('');

$('#hxTrack').addEventListener('pointerover', e => { const h = e.target.closest('.lp__h'); if (h && e.pointerType === 'mouse') h.closest('.lp').classList.add('up') });
$('#hxTrack').addEventListener('pointerout', e => { const h = e.target.closest('.lp__h'); if (h && e.pointerType === 'mouse' && !h.contains(e.relatedTarget)) h.closest('.lp').classList.remove('up') });

/* each panel assembles itself once: stand, packs from the centre out, then title, text, chips and button */
/* a card plays its entrance as soon as a fifth of it is on screen, whichever way it arrives
   (vertical scroll, the pinned horizontal track, a jump from the menu) */
function watchPanels() {
  const tls = new Map($$('.pc').map(pc => [pc, panelIn(pc)]));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { tls.get(e.target).play(); io.unobserve(e.target) }
  }), { threshold: .2 });
  tls.forEach((_, pc) => io.observe(pc));
}
function panelIn(pc) {
  const G = window.gsap, tl = G.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  const packs = $$('.lp', pc).sort((a, b) => a.dataset.o - b.dataset.o);
  /* the words arrive first, the scene settles around them */
  tl.from($('.pc__n', pc), { y: 12, opacity: 0, duration: .45 }, 0)
    .from($('h3', pc), { y: 18, opacity: 0, duration: .55 }, .04)
    .from($('.pc__copy > p', pc), { y: 14, opacity: 0, duration: .5 }, .12)
    .from($$('.pc__copy li', pc), { y: 10, opacity: 0, duration: .4, stagger: .03 }, .18)
    .from($('.pc__copy .btn', pc), { y: 10, opacity: 0, duration: .45 }, .3)
    .from($('.pc__glow', pc), { opacity: 0, duration: 1, ease: 'sine.out' }, 0)
    .from($('.lp__stand', pc), { scaleX: 0, opacity: 0, duration: .6, ease: 'expo.out' }, .05)
    .from(packs.map(el => $('.lp__d', el)), { y: -50, opacity: 0, scale: .88, duration: .65, stagger: .05, ease: 'back.out(1.25)' }, .12)
    .from($$('.am', pc), { opacity: 0, y: 14, scale: .7, duration: .8, stagger: .06, ease: 'power2.out' }, .3);
  return tl;
}

/* ---------- materials ---------- */
const noise = (f, a, oct = 3) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='${oct}' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${a} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const TEX = {
  paper: `${noise('.85', '.09')},radial-gradient(120% 90% at 30% 20%,#fffdf8,#f1ece1)`,
  board: `${noise('.6', '.12')},repeating-linear-gradient(90deg,#c39d6c 0 7px,#b2895a 7px 8.5px,#d0ad7f 8.5px 14px)`,
  kraft: `${noise('.02 .9', '.22', 2)},${noise('.7', '.14')},linear-gradient(135deg,#c49d6b,#b48a58)`,
  glass: `radial-gradient(40% 30% at 28% 26%,#ffffffd0,transparent 70%),linear-gradient(118deg,transparent 40%,#ffffff99 48%,transparent 56%),linear-gradient(135deg,#e4eeea,#c7dad3 45%,#eef5f2 60%,#b3cbc2)`,
  plastic: `radial-gradient(50% 40% at 30% 25%,#fff,transparent 70%),radial-gradient(120% 120% at 70% 80%,#d0d4d0,#eef0ee 60%,#f9faf9)`,
  alu: `linear-gradient(115deg,transparent 30%,#ffffff8c 45%,transparent 60%),repeating-linear-gradient(0deg,#d6d9d9 0 1px,#c4c9c9 1px 2px,#dfe2e2 2px 3.5px),linear-gradient(#cfd3d3,#bfc4c4)`,
  fibre: `${noise('.18', '.2', 4)},${noise('.9', '.1')},linear-gradient(135deg,#e6dac4,#d8c8ac)`,
  composite: `linear-gradient(180deg,#8fb8ba 0 34%,#e9e6df 34% 37%,#b7bcbd 37% 47%,#f1efe9 47% 50%,#d9dedb 50% 62%,#3a4450 62% 100%)`,
  fabric: `${noise('.55', '.12', 2)},repeating-linear-gradient(0deg,#00000010 0 1.5px,transparent 1.5px 4px),repeating-linear-gradient(90deg,#00000009 0 1.5px,transparent 1.5px 4px),linear-gradient(#f6f3ec,#ece7dd)`
};
$('#matList').innerHTML = SD.MAT.map((m, i) => `<button class="mat__tab" role="tab" id="mt-${m.id}" aria-controls="matView" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><span class="mat__sw" style="background:${esc(TEX[m.id])}"></span>${esc(t(m.t))}</button>`).join('');
/* variants per material: [ar, en, background] — the gallery shows the base texture first */
const stripes = (a, b, w1, w2, ang = 90) => `repeating-linear-gradient(${ang}deg,${a} 0 ${w1}px,${b} ${w1}px ${w2}px)`;
const VAR = {
  paper: [
    ['ورق مطلي لامع', 'Coated gloss', `linear-gradient(120deg,transparent 35%,#ffffffcc 48%,transparent 60%),linear-gradient(135deg,#fbfaf7,#eceae4)`],
    ['ورق مطلي مطفأ', 'Coated matte', `${noise('.9', '.05')},linear-gradient(135deg,#f4f2ed,#e6e2da)`],
    ['ورق غير مطلي', 'Uncoated', `${noise('.7', '.14')},linear-gradient(135deg,#f3eee3,#e4dccd)`],
    ['ورق بملمس', 'Textured paper', `${stripes('#00000008', 'transparent', 1, 3, 0)},${stripes('#00000008', 'transparent', 1, 3, 90)},${noise('.6', '.08')},linear-gradient(#f2ede4,#e3dccf)`]
  ],
  board: [
    ['مموج مفرد', 'Single-wall corrugated', `${noise('.6', '.1')},${stripes('#c39d6c', '#b08656', 9, 11)}`],
    ['مموج مزدوج', 'Double-wall corrugated', `linear-gradient(#0000 47%,#9a7448 47% 53%,#0000 53%),${stripes('#c7a273', '#ad8455', 6, 8)}`],
    ['كرتون أبيض', 'White boxboard', `${noise('.8', '.06')},linear-gradient(135deg,#fbfaf6,#e9e6df)`],
    ['كرتون رمادي صلب', 'Grey rigid board', `${noise('.5', '.18', 4)},linear-gradient(135deg,#a9a59e,#8c8880)`]
  ],
  kraft: [
    ['كرافت بني طبيعي', 'Natural brown kraft', `${noise('.02 .9', '.2', 2)},${noise('.7', '.12')},linear-gradient(135deg,#c49d6b,#b08756)`],
    ['كرافت أبيض', 'White kraft', `${noise('.02 .9', '.1', 2)},${noise('.7', '.08')},linear-gradient(135deg,#f3eee4,#e3dacb)`],
    ['كرافت مضلّع', 'Ribbed kraft', `${stripes('#ffffff1f', '#0000001a', 2, 5, 90)},${noise('.7', '.1')},linear-gradient(135deg,#c09868,#a98055)`],
    ['كرافت مطبوع', 'Printed kraft', `radial-gradient(circle at 25% 30%,#303841 0 9%,transparent 9.5%),radial-gradient(circle at 70% 65%,#ff5722 0 7%,transparent 7.5%),${noise('.7', '.12')},linear-gradient(135deg,#c49d6b,#b08756)`]
  ],
  plastic: [
    ['شفاف', 'Clear', `linear-gradient(115deg,transparent 30%,#ffffffd9 42%,transparent 52%),linear-gradient(135deg,#e8f1f1,#cfe0e0 60%,#eef5f5)`],
    ['أبيض معتم', 'Opaque white', `radial-gradient(60% 50% at 30% 25%,#fff,transparent 70%),linear-gradient(135deg,#f6f6f4,#dcdcd8)`],
    ['مصنفر', 'Frosted', `${noise('.95', '.07')},radial-gradient(70% 70% at 40% 30%,#f5f8f8,#d6dedf)`],
    ['ملوّن', 'Coloured', `radial-gradient(60% 50% at 30% 25%,#ffffff66,transparent 70%),linear-gradient(135deg,#76abae,#4f8487)`]
  ],
  fibre: [
    ['مقولب ناعم', 'Smooth moulded', `${noise('.5', '.1', 3)},linear-gradient(135deg,#e7dcc8,#d6c8ae)`],
    ['مقولب خشن', 'Rough moulded', `${noise('.12', '.24', 4)},${noise('.9', '.12')},linear-gradient(135deg,#ddd0b7,#c8b897)`],
    ['لون طبيعي', 'Natural tone', `${noise('.2', '.18', 4)},linear-gradient(135deg,#d2c09c,#bca883)`],
    ['مبيّض', 'Bleached', `${noise('.25', '.12', 4)},linear-gradient(135deg,#f6f3ec,#e6e0d4)`]
  ],
  composite: [
    ['فيلم مطفأ متعدد الطبقات', 'Matte multi-layer film', `${noise('.9', '.06')},linear-gradient(135deg,#3a4450,#2a3139)`],
    ['فيلم لامع متعدد الطبقات', 'Gloss multi-layer film', `linear-gradient(120deg,transparent 35%,#ffffff40 47%,transparent 58%),linear-gradient(135deg,#3a4450,#2a3139)`],
    ['كرافت مع بطانة داخلية', 'Kraft with inner lining', `linear-gradient(90deg,#0000 62%,#d6dadb 62%),${noise('.7', '.12')},linear-gradient(135deg,#c49d6b,#b08756)`],
    ['فيلم معدني', 'Metallised film', `linear-gradient(110deg,#b9bec1,#eef0f1 30%,#a7adb1 50%,#e4e7e9 70%,#b3b8bb)`]
  ]
};
let matTimer = 0, matHold = false;
function showMat(i) {
  const m = SD.MAT[i], list = [[t(m.t), t(m.t), TEX[m.id]], ...(VAR[m.id] || [])].map(v => ({ n: AR ? v[0] : v[1], bg: v[2] }));
  $$('.mat__tab').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 });
  $('#matView').setAttribute('aria-labelledby', 'mt-' + m.id);
  $('#matView').innerHTML = `<div class="mat__gal mat__anim">
      <div class="mat__tex" id="matMain">${list.map((v, k) => `<i class="${k ? '' : 'on'}" style="background:${esc(v.bg)}"></i>`).join('')}
        <span class="tag" id="matTag">${esc(list[0].n)}</span>
        <span class="mat__cnt" dir="ltr" id="matCnt">1 / ${list.length}</span>
        <span class="mat__bar"><i id="matBar"></i></span></div>
      <div class="mat__thumbs" role="tablist">${list.map((v, k) => `<button class="mat__th" role="tab" aria-selected="${!k}" data-k="${k}" title="${esc(v.n)}"><i style="background:${esc(v.bg)}"></i><span>${esc(v.n)}</span></button>`).join('')}</div>
    </div>
    <div class="mat__info mat__anim" style="animation-delay:.08s"><h3>${esc(t(m.t))}</h3><p>${esc(t(m.d))}</p><ul class="mat__props">${m.p.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>
    <p class="eyebrow" style="margin-top:26px">${esc(t(SD.UI.madeFrom))}</p><div class="mat__uses">${m.u.map(([s, p, l]) => `<div class="mat__use">${P(s, p)}<span>${esc(t(l))}</span></div>`).join('')}</div></div>`;
  let cur = 0;
  const go = k => {
    cur = (k + list.length) % list.length;
    $$('#matMain > i').forEach((el, j) => el.classList.toggle('on', j === cur));
    $$('.mat__th').forEach((b, j) => b.setAttribute('aria-selected', j === cur));
    $('#matTag').textContent = list[cur].n; $('#matCnt').textContent = `${cur + 1} / ${list.length}`;
    const bar = $('#matBar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
  };
  const stop = () => { matHold = true; $('#matMain').classList.add('held') };
  $('.mat__thumbs').addEventListener('click', e => { const b = e.target.closest('.mat__th'); if (b) { stop(); go(+b.dataset.k) } });
  $('#matMain').addEventListener('click', e => { const b = e.target.closest('.mat__arr'); if (b) { stop(); go(cur + +b.dataset.d) } });
  $('.mat__gal').addEventListener('mouseenter', () => $('#matMain').classList.add('held'));
  $('.mat__gal').addEventListener('mouseleave', () => { if (!matHold) $('#matMain').classList.remove('held') });
  clearInterval(matTimer); matHold = false;
  if (!reduce) matTimer = setInterval(() => { const g = $('.mat__gal'); if (!g || matHold || $('#matMain').classList.contains('held') || document.hidden) return; const r = g.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) go(cur + 1) }, 3200);
}
showMat(0);
/* arrow-key tabs, shared by materials, finishes and sectors */
function tabKeys(list, sel, n, show) {
  list.addEventListener('keydown', e => {
    const cur = $$(sel, list).findIndex(b => b.getAttribute('aria-selected') === 'true'), k = e.key;
    let j = null;
    if (k === 'ArrowDown' || k === (AR ? 'ArrowLeft' : 'ArrowRight')) j = (cur + 1) % n;
    else if (k === 'ArrowUp' || k === (AR ? 'ArrowRight' : 'ArrowLeft')) j = (cur - 1 + n) % n;
    else if (k === 'Home') j = 0; else if (k === 'End') j = n - 1;
    if (j != null) { e.preventDefault(); show(j); $$(sel, list)[j].focus() }
  });
}
$('#matList').addEventListener('click', e => { const b = e.target.closest('.mat__tab'); if (b) showMat(+b.dataset.i) });
tabKeys($('#matList'), '.mat__tab', SD.MAT.length, showMat);

if (window.MAKING) window.MAKING.build();

/* ---------- customisation: an isometric box that gains identity step by step ---------- */
if (window.SECTORS) window.SECTORS.build();
if (window.ENGINEERING) window.ENGINEERING.build();
decorateChips(document);

if (window.JOURNEY) window.JOURNEY.build();
if (window.DEAL) window.DEAL.build();

/* ---------- quote form ---------- */
const F = SD.FORM, fT = k => esc(t(F[k]));
$('#qf').innerHTML = `
  <div class="fld"><label for="f-name">${fT('name')} <em>*</em></label><input class="inp" id="f-name" name="name" autocomplete="name" data-req maxlength="120"></div>
  <div class="fld"><label for="f-company">${fT('company')}</label><input class="inp" id="f-company" name="company" autocomplete="organization" maxlength="160"></div>
  <div class="fld"><label for="f-country">${fT('country')} <em>*</em></label><input class="inp" id="f-country" name="country" autocomplete="country-name" maxlength="80" placeholder="${esc(t(['اكتب اسم الدولة', 'Type your country']))}" data-req></div>
  <div class="fld"><label for="f-business">${fT('business')}</label><select class="inp" id="f-business" name="business"><option value="">${fT('choose')}</option>${SD.SECT.map(s => `<option>${esc(t(s.t))}</option>`).join('')}<option>${fT('other')}</option></select></div>
  <div class="fld"><label for="f-email">${fT('email')} <em>*</em></label><input class="inp" id="f-email" name="email" type="email" autocomplete="email" inputmode="email" dir="ltr" maxlength="160"></div>
  <div class="fld"><label for="f-phone">${fT('phone')}</label><input class="inp" id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="+966" maxlength="24"><small>${fT('phoneHint')}</small></div>
  <div class="fld fld--w"><label for="f-cat">${fT('category')}</label><select class="inp" id="f-cat" name="category"><option value="">${fT('choose')}</option>${SD.PACK.map(c => `<option value="${c.id}">${esc(t(c.t))}</option>`).join('')}<option value="several">${fT('several')}</option><option value="other">${fT('other')}</option></select></div>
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
  const a = e.target.closest('[data-cat]'); if (!a) return;
  if (a.dataset.cat) $('#f-cat').value = a.dataset.cat;
  if (a.dataset.biz != null) $('#f-business').selectedIndex = +a.dataset.biz + 1;
  if (a.dataset.prod) { const p = $('#f-products'); if (!p.value) p.value = a.dataset.prod }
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
    const brL = { yes: t(F.yes), no: t(F.no), unsure: t(F.unsure) }, catSel = $('#f-cat');
    const data = { name: v('f-name'), company: v('f-company'), country: v('f-country'), email: v('f-email'), phone: v('f-phone'), business: v('f-business'), category: catSel.value ? catSel.options[catSel.selectedIndex].text : '', products: v('f-products'), qty: v('f-qty'), branding: brL[rv('brand')], desc: v('f-desc'), files: [...$('#f-files').files].map(x => x.name).join(', ') };
    const hasDb = !!(SITE.supabaseUrl && SITE.supabaseAnonKey), hasMail = !!SITE.web3formsKey;
    if (!hasDb && !hasMail) { st.innerHTML = `<p class="warn">${esc(t(F.off))}</p>`; st.focus(); return }
    const btn = f.querySelector('[type=submit]'), old = btn.innerHTML; btn.disabled = true; btn.textContent = t(F.sending);
    const jobs = [];
    if (hasDb) {
      /* same inbox as the coffee site's contact form (admin > messages) */
      const row = { purpose: 'supply', name: data.name, contact: data.email, via: 'email', notes: data.desc,
        details: { kind: 'packaging', source: 'packaging-landing', lang: L, item: [data.category, data.products].filter(Boolean).join(' — '), qty: data.qty, dest: data.country, company: data.company, phone: data.phone, business: data.business, branding: data.branding, files: data.files } };
      jobs.push(fetch(SITE.supabaseUrl.replace(/\/$/, '') + '/rest/v1/messages', { method: 'POST', headers: { apikey: SITE.supabaseAnonKey, Authorization: 'Bearer ' + SITE.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(r => { if (!r.ok) throw new Error('db ' + r.status) }));
    }
    if (hasMail) {
      const lines = [['👤 الاسم', data.name], ['🏢 الشركة', data.company], ['🌍 الدولة', data.country], ['✉️ البريد', data.email], ['📞 الهاتف', data.phone], ['🏷️ نوع النشاط', data.business], ['📦 فئة التغليف', data.category], ['🧾 العبوات المطلوبة', data.products], ['⚖️ الكميات التقريبية', data.qty], ['🎨 طباعة الهوية', data.branding], ['📝 الوصف', data.desc], ['📎 ملفات ذكرها العميل', data.files], ['🌐 لغة الصفحة', L]];
      const body = { access_key: SITE.web3formsKey, subject: `📦 طلب تغليف جديد من ${data.name}${data.company ? ' — ' + data.company : ''}`, from_name: BRAND || 'Packaging', replyto: data.email };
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
/* direct contact and footer: only real, configured details */
{
  const wa = String(CFG.whatsapp || '').replace(/\D/g, ''), em = String(CFG.email || '').trim(), d = $('#direct');
  const btns = [];
  if (wa) btns.push(`<a class="btn btn--ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(t(SD.UI.whatsapp))}</a>`);
  if (em) btns.push(`<a class="btn btn--ghost" href="mailto:${esc(em)}">${esc(t(SD.UI.email))}</a>`);
  if (btns.length) { d.innerHTML = btns.join(''); d.hidden = false }
  $('#quoteArt').innerHTML = comp([['box', 'greenG', 0, 30, 34, -3], ['bag', 'kraftG', 30, 6, 26, 2], ['pouch', 'kraftG', 58, 30, 24, -3], ['cup', 'paperG', 86, 40, 14, 4]], 'qp');
  const FL = [['#packaging', ['فئات التغليف', 'Packaging categories']], ['#materials', ['الخامات', 'Materials']], ['#making', ['رحلة التصنيع', 'Manufacturing']], ['#custom', ['من نخدم', 'Who we serve']], ['#deal', ['آلية العمل', 'How we work']]];
  $('#fLinks').innerHTML = FL.map(([h, x]) => `<li><a href="${h}">${esc(t(x))}</a></li>`).join('');
  $('#fMarkets').textContent = AR ? 'الشرق الأوسط' : 'The Middle East';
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
    if (use3D) window.HERO3D.settle();
    document.documentElement.classList.remove('pre');
    document.documentElement.classList.add('no-motion');
    if (window.gsap) { const jt = JOBS.timeline(window.gsap); jt.progress(.62).pause(); JOBS.setActive(1) }
    JOBS.items.forEach((li, i) => li.onclick = () => JOBS.setActive(i));
    return;
  }
  G.registerPlugin(ST);
  if (window.ENGINEERING) window.ENGINEERING.motion(G, ST);
  if (window.JOURNEY) window.JOURNEY.motion(G, ST);
  if (window.DEAL) window.DEAL.motion(G, ST);
  const mm = G.matchMedia();

  /* hero: the stand opens, packs drop onto it from the centre out, then spread apart on scroll */
  document.documentElement.classList.remove('pre');
  const hp = $$('.hp'), order = hp.map(el => Math.abs(+el.dataset.x - 50));
  if (use3D) window.HERO3D.motion(G, ST);
  if (!use3D) G.from('#heroPlinth', { scaleX: 0, opacity: 0, duration: 1.2, ease: 'expo.out', delay: .1 });
  if (!use3D) G.from(hp.map(el => $('.hp__d', el)), { y: () => -innerHeight * .55, opacity: 0, rotation: () => G.utils.random(-7, 7), duration: 1.3, ease: 'back.out(1.15)', delay: i => .45 + order[i] / 50 * .9 });
  G.from('.hero h1 .w', { y: 46, opacity: 0, duration: 1, ease: 'expo.out', stagger: .09, delay: .15 });
  G.from(['.hero__lead', '.hero__copy .row', '.hero__cue'], { y: 22, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, delay: .55 });
  G.from('.ha__item', { y: 34, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .16, delay: .7 });
  G.from('.ha__route', { opacity: 0, duration: 1.2, delay: 1.4 });
  G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } })
    .to(use3D ? [] : hp, { x: i => (+hp[i].dataset.x - 50) / 50 * innerWidth * .22, y: i => -innerHeight * (.08 + (+hp[i].dataset.d) * .14), rotation: i => (+hp[i].dataset.x - 50) * .35, ease: 'none' }, 0)
    .to(use3D ? [] : '#heroPlinth', { scaleX: 1.2, opacity: 0, ease: 'none' }, 0)
    .to('.hero__copy', { y: -90, opacity: 0, ease: 'none' }, 0)
    .to('.hero__cue', { opacity: 0, ease: 'none', duration: .2 }, 0);
  /* depth: packs follow the pointer, front ones more */
  if (!use3D && matchMedia('(hover: hover)').matches) {
    const qs = hp.map(el => { const p = $('.hp__p', el), d = +el.dataset.d; return { d, x: G.quickTo(p, 'x', { duration: .9, ease: 'power3' }), y: G.quickTo(p, 'y', { duration: .9, ease: 'power3' }), r: G.quickTo(p, 'rotation', { duration: 1.2, ease: 'power3' }) } });
    $('.hero').addEventListener('pointermove', e => { const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5; qs.forEach(q => { q.x(-dx * 46 * q.d); q.y(-dy * 18 * q.d); q.r(dx * 5 * q.d) }) });
    $('.hero').addEventListener('pointerleave', () => qs.forEach(q => { q.x(0); q.y(0); q.r(0) }));
  }
  mm.add('(min-width: 901px)', () => {
    /* three jobs: pinned, scroll plays the scenes forwards and back */
    const jtl = JOBS.timeline(G);
    const jst = ST.create({ trigger: '#jobsPin', start: 'top top', end: () => '+=' + innerHeight * 2.4, pin: true, anticipatePin: 1 });
    /* the scene starts while the section is still coming up, so the stage is never empty */
    const jsc = ST.create({ trigger: '#jobsPin', start: 'top 70%', end: () => jst.end, scrub: .6, animation: jtl });
    /* the list follows the scene itself */
    jtl.eventCallback('onUpdate', () => { const tm = jtl.time(); JOBS.setActive(tm < 1.08 ? 0 : tm < 2.08 ? 1 : 2) });
    JOBS.items.forEach((li, i) => li.onclick = () => scrollTo({ top: jsc.start + (jsc.end - jsc.start) * Math.min(1, (i + .75) / jtl.duration()), behavior: 'smooth' }));
    /* categories: horizontal journey pinned to vertical scroll */
    const hx = $('#hx'), tr = $('#hxTrack'), n = SD.PACK.length;
    tr.style.width = 'max-content';
    tr.style.paddingInline = 'calc(max(5vw,16px) - max(2.5vw,8px))';
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    hx.classList.add('hx--pinned');
    const tw = G.to(tr, { x: () => START * dist(), ease: 'none', scrollTrigger: { trigger: hx, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: s => { const k = Math.min(n, Math.floor(s.progress * n) + 1); $('#hxCount').textContent = `${pad(k)} / ${pad(n)}`; $('#hxProg').style.transform = `scaleX(${(.14 + s.progress * .86).toFixed(3)})` } } });
    watchPanels();

    /* manufacturing journey: pinned between the categories and the box story */
    const killMk = window.MAKING ? window.MAKING.pin(G, ST) : null;

    return () => { tr.style.width = ''; tr.style.paddingInline = ''; hx.classList.remove('hx--pinned'); G.set(tr, { x: 0 }); if (killMk) killMk() };
  });
  mm.add('(max-width: 900px)', () => {
    /* phones: the scenes play in a loop while the section is on screen */
    const jtl = JOBS.timeline(G).pause();
    const total = jtl.duration(), loop = G.timeline({ repeat: -1, paused: true });
    [0, 1, 2].forEach(i => loop.add(() => JOBS.setActive(i), i * 4).to(jtl, { time: Math.min(total, i + .98), duration: 2.2, ease: 'none' }, i * 4));
    loop.add(() => { jtl.time(0) }, 12);
    ST.create({ trigger: '#jobsStage', start: 'top 85%', end: 'bottom 10%', onToggle: s => s.isActive ? loop.play() : loop.pause() });
    JOBS.items.forEach((li, i) => li.onclick = () => loop.seek(i * 4 + .01));
    watchPanels();
  });

  G.from('.mat__ui', { y: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.mat__ui', start: 'top 92%', end: 'top 60%', scrub: .5 } });
  G.from('.qp', { y: 80, opacity: 0, rotation: i => (i % 2 ? 10 : -10), stagger: .08, ease: 'none', scrollTrigger: { trigger: '#quoteArt', start: 'top 95%', end: 'top 60%', scrub: .5 } });


  addEventListener('load', () => ST.refresh());
  setTimeout(() => ST.refresh(), 700);
}
/* rebuild the hero when crossing the phone breakpoint */
{ let mob = innerWidth < 760; addEventListener('resize', () => { const m = innerWidth < 760; if (m !== mob && !use3D) { mob = m; buildHero() } }) }
if (window.gsap) motion(); else addEventListener('load', motion);
})();
