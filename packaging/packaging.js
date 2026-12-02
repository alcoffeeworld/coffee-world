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

/* ---------- static texts, brand, language switch ---------- */
if (!AR) {
  $$('[data-t]').forEach(el => { const v = SD.EN[el.dataset.t]; if (v) el.textContent = v; });
  const m = $('meta[name=description]'); if (m) m.content = 'End-to-end packaging for brands and businesses in the Gulf: cups, boxes, bags, bottles and mailers in custom materials and finishes, with sample, production and shipping coordination from China.';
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
    ['tube', 'sageL', 11, 3.4, -6, .2], ['jar', 'whiteG', 16.5, 4.8, 0, .3], ['cup', 'paperG', 23, 5, 0, .45], ['foodbox', 'kraft', 30.5, 7.2, 0, .6], ['bag', 'kraftG', 39.5, 8.4, -2, .8],
    ['box', 'greenG', 50, 13.5, 0, 1],
    ['mailer', 'kraft', 61.5, 9.6, 2, .8], ['pouch', 'greenG', 71, 6, 3, .6], ['perfume', 'clearG', 78, 5.2, 0, .45], ['pump', 'stoneG', 84, 4.2, 0, .3], ['dropper', 'amber', 89, 3.3, 0, .2]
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
      <g id="jbDrop">${nest('perfume', 'clearG', 262, 150, 76)}</g>
      ${nest('mailer', 'kraft', 180, 150, 240, 'jbMailer')}
      <path id="jbTape" d="M245 247L363 280" stroke="#f1e6cf" stroke-width="15" stroke-linecap="round"/>
    </g>
    <g id="jb2" style="opacity:0">
      ${star(150, 170, 12)}${star(470, 150, 9)}${star(430, 280, 7)}${star(118, 300, 7)}${star(300, 120, 8)}
      <g id="jbBag">${nest('bag', 'kraftG', 70, 230, 140)}</g>
      <g id="jbBox">${nest('box', brand, 195, 178, 210)}</g>
      <g id="jbPerf">${nest('perfume', 'clearG', 420, 290, 96)}</g>
    </g>
    <g id="jb3" style="opacity:0">
      <g id="jbCup">${nest('cup', 'paperG', 92, 250, 112)}<g class="jb__steam" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"><path d="M132 240q-10 -16 0 -32t0 -32"/><path d="M152 236q-10 -16 0 -32t0 -32"/><path d="M172 240q-10 -16 0 -32t0 -32"/></g></g>
      <g id="jbPouch">${nest('pouch', 'greenG', 222, 170, 170)}<g class="jb__puffs" fill="#ffffff">${[0, 1, 2].map(i => `<circle cx="307" cy="230" r="${5 - i}" style="animation-delay:${i * .5}s"/>`).join('')}</g></g>
      <g id="jbPump">${nest('pump', 'stoneG', 420, 255, 104)}<circle class="jb__drip" cx="491" cy="280" r="4.5" fill="#ff5722"/></g>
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

/* ---------- packaging categories ---------- */
$('#hxTrack').innerHTML = SD.PACK.map((c, i) => `<article class="pc" id="pc-${c.id}" aria-labelledby="pct-${c.id}">
  <div class="pc__in" style="--bg:${c.bg}">
    <div class="pc__vis" aria-hidden="true">${lineup(c.vis)}</div>
    <div class="pc__copy"><span class="pc__n" dir="ltr">${pad(i + 1)} / ${pad(SD.PACK.length)}</span><h3 id="pct-${c.id}">${esc(t(c.t))}</h3><p>${esc(t(c.d))}</p>
      <ul>${c.items.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>
      <a class="btn" href="#quote" data-cat="${c.id}">${esc(t(SD.UI.inquire))} <span class="arrow">→</span></a></div>
  </div></article>`).join('');

$('#hxTrack').addEventListener('pointerover', e => { const h = e.target.closest('.lp__h'); if (h && e.pointerType === 'mouse') h.closest('.lp').classList.add('up') });
$('#hxTrack').addEventListener('pointerout', e => { const h = e.target.closest('.lp__h'); if (h && e.pointerType === 'mouse' && !h.contains(e.relatedTarget)) h.closest('.lp').classList.remove('up') });

/* each panel assembles itself once: stand, packs from the centre out, then title, text, chips and button */
function panelIn(pc) {
  const G = window.gsap, tl = G.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  const packs = $$('.lp', pc).sort((a, b) => a.dataset.o - b.dataset.o);
  tl.from($('.lp__stand', pc), { scaleX: 0, opacity: 0, duration: .8, ease: 'expo.out' })
    .from(packs.map(el => $('.lp__d', el)), { y: -70, opacity: 0, scale: .85, duration: .9, stagger: .09, ease: 'back.out(1.25)' }, .15)
    .from($('.pc__n', pc), { y: 14, opacity: 0, duration: .6 }, .2)
    .from($('h3', pc), { y: 24, opacity: 0, duration: .8 }, .28)
    .from($('.pc__copy > p', pc), { y: 18, opacity: 0, duration: .7 }, .4)
    .from($$('.pc__copy li', pc), { y: 12, opacity: 0, scale: .92, duration: .5, stagger: .05 }, .5)
    .from($('.pc__copy .btn', pc), { y: 14, opacity: 0, duration: .6 }, .75);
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
        <button class="mat__arr mat__arr--p" data-d="-1" aria-label="${AR ? 'السابق' : 'Previous'}">‹</button><button class="mat__arr mat__arr--n" data-d="1" aria-label="${AR ? 'التالي' : 'Next'}">›</button>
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
$('#cusSteps').innerHTML = SD.CUS.map((s, i) => `<li data-i="${i}"><b>${pad(i + 1)}</b><span>${esc(t(s[0]))}</span></li>`).join('');
$('#cusStage').innerHTML = `<svg viewBox="0 0 600 600" id="cusSvg">
  <defs>
    <filter id="kn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .24  0 0 0 0 .12  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <clipPath id="cClip"><path id="cClipP"/></clipPath>
    <linearGradient id="foil" x1="0" x2="1"><stop offset="0" stop-color="#a7834a"/><stop offset=".5" stop-color="#f1dcaa"/><stop offset="1" stop-color="#a7834a"/></linearGradient>
  </defs>
  <ellipse id="cShadow" cx="270" cy="482" rx="210" ry="40" fill="url(#gSh)"/>
  <path id="cInside" fill="#22282f"/>
  <path id="cL"/><path id="cR"/><path id="cLk" filter="url(#kn)" fill="#000"/><path id="cRk" filter="url(#kn)" fill="#000"/>
  <g id="cLogo"><g id="cLogoE" opacity="0"><g transform="translate(1.4 1.4)" fill="#000" opacity=".28"><use href="#cMark"/></g><g transform="translate(-1 -1)" fill="#fff" opacity=".5"><use href="#cMark"/></g></g><g id="cMarkC" fill="#efe8dd"><g id="cMark"><rect x="-34" y="-22" width="22" height="22" rx="5"/><rect x="-28" y="-16" width="10" height="7" rx="1" fill="none" stroke="#303841" stroke-width="1.6"/><text x="-4" y="-5" direction="ltr" font-family="Inter,IBM Plex Sans Arabic,sans-serif" font-size="15" font-weight="700" letter-spacing="1">${esc(t(SD.UI.logo))}</text></g></g></g>
  <g id="cLid"><path id="cLidL"/><path id="cLidR"/><path id="cLidT"/><path id="cLidTk" filter="url(#kn)" fill="#000"/><path id="cLidLk" filter="url(#kn)" fill="#000"/><path id="cLidRk" filter="url(#kn)" fill="#000"/><path id="cFoil" fill="none" stroke="url(#foil)" stroke-width="4" stroke-linejoin="round"/></g>
  <g clip-path="url(#cClip)"><g id="cProd"><svg x="230" y="200" width="140" height="168" viewBox="0 0 100 120" style="--a:#e3ebe6;--b:#d6eaeb;--c:#ff5722;--l:#303841"><use href="#p-perfume"/></svg></g></g>
  <g id="cDims" opacity="0" stroke="#303841" stroke-width="1.2" fill="#303841" font-family="Inter,sans-serif" font-size="13"><path id="cDimW" fill="none"/><path id="cDimH" fill="none"/><text id="cDimTW" stroke="none" text-anchor="middle"></text><text id="cDimTH" stroke="none" text-anchor="middle"></text></g>
  <g id="cTag" opacity="0"><path d="M0 0 18 -10" stroke="#7d8791" stroke-width="1.2"/><g transform="translate(18 -22) rotate(-8)"><rect width="78" height="28" rx="5" fill="#fff" stroke="#76abae"/><circle cx="10" cy="14" r="3" fill="#76abae"/><text x="46" y="19" text-anchor="middle" font-family="Inter,IBM Plex Sans Arabic,sans-serif" font-size="12" font-weight="600" fill="#303841">${esc(t(SD.UI.sample))} 01</text></g></g>
</svg><p class="cus__cap" id="cusCap"></p>`;
const BX = { a: 120, b: 120, h: 120, kraft: 0, color: 0, logo: 0, emboss: 0, foil: 0, dims: 0, tag: 0, lid: 0, prod: 0 };
const BO = [270, 432];
const iso = (x, y, z, ox = BO[0], oy = BO[1]) => [ox + (x - y) * 0.866, oy + (x + y) * 0.5 - z];
const poly = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
const mix = (c1, c2, k) => { const a = parseInt(hex6(c1).slice(1), 16), b = parseInt(hex6(c2).slice(1), 16); const ch = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') };
const FACE = { w: ['#f6f4ef', '#e4e0d7', '#fdfcf9'], k: ['#e2d7c6', '#cdbfaa', '#efe8dd'], g: ['#3a4450', '#2a3139', '#4a5763'] };
const byId = id => document.getElementById(id);
function boxRender() {
  const s = BX, a = s.a, b = s.b, h = s.h, lh = Math.max(26, h * 0.3), lift = s.lid * 95;
  const col = i => mix(mix(FACE.w[i], FACE.k[i], s.kraft), FACE.g[i], s.color);
  const set = (id, d, f) => { const el = byId(id); el.setAttribute('d', d); if (f) el.setAttribute('fill', f) };
  set('cL', poly([iso(-a, b, 0), iso(a, b, 0), iso(a, b, h), iso(-a, b, h)]), col(0));
  set('cR', poly([iso(a, -b, 0), iso(a, b, 0), iso(a, b, h), iso(a, -b, h)]), col(1));
  const kOp = s.kraft * (1 - s.color * 0.85);
  set('cLk', byId('cL').getAttribute('d')); set('cRk', byId('cR').getAttribute('d'));
  ['cLk', 'cRk', 'cLidTk', 'cLidLk', 'cLidRk'].forEach(id => byId(id).setAttribute('opacity', kOp.toFixed(2)));
  set('cInside', poly([iso(-a + 4, -b + 4, h), iso(a - 4, -b + 4, h), iso(a - 4, b - 4, h), iso(-a + 4, b - 4, h)]));
  byId('cInside').setAttribute('opacity', Math.min(1, s.lid * 3).toFixed(2));
  /* lid: slightly larger than the base, lifted and moved aside when opening */
  const A = a + 3, B = b + 3, z0 = h - lh + lift, z1 = h + lift, nx = s.lid * 175;
  const I = (x, y, z) => { const p = iso(x, y, z); return [p[0] + nx, p[1] - nx * 0.3] };
  set('cLidL', poly([I(-A, B, z0), I(A, B, z0), I(A, B, z1), I(-A, B, z1)]), col(0));
  set('cLidR', poly([I(A, -B, z0), I(A, B, z0), I(A, B, z1), I(A, -B, z1)]), col(1));
  set('cLidT', poly([I(-A, -B, z1), I(A, -B, z1), I(A, B, z1), I(-A, B, z1)]), col(2));
  set('cLidTk', byId('cLidT').getAttribute('d')); set('cLidLk', byId('cLidL').getAttribute('d')); set('cLidRk', byId('cLidR').getAttribute('d'));
  const fz = z0 + 7, foil = byId('cFoil');
  foil.setAttribute('d', 'M' + [I(-A, B, fz), I(A, B, fz), I(A, -B, fz)].map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'));
  foil.setAttribute('opacity', s.foil.toFixed(2));
  /* logo lives on the base's front-left face */
  const zc = (h - lh) / 2 + 4, lg = byId('cLogo');
  lg.setAttribute('transform', `matrix(.866 .5 0 1 ${(BO[0] - 0.866 * b).toFixed(1)} ${(BO[1] + 0.5 * b - zc).toFixed(1)}) scale(1.7)`);
  lg.setAttribute('opacity', s.logo.toFixed(2));
  byId('cMarkC').setAttribute('fill', mix('#efe8dd', '#d9bd84', s.foil));
  byId('cLogoE').setAttribute('opacity', s.emboss.toFixed(2));
  /* the product rises out of the opened box, clipped at the near rim */
  const rl = iso(-a, b, h), rf = iso(a, b, h), rr2 = iso(a, -b, h);
  byId('cClipP').setAttribute('d', `M-200 -800H800V${rr2[1].toFixed(1)}L${rr2.join(' ')}L${rf.join(' ')}L${rl.join(' ')}L-200 ${rl[1].toFixed(1)}Z`);
  const pr = byId('cProd'), top = iso(0, 0, h);
  pr.setAttribute('transform', `translate(${(top[0] - 300).toFixed(1)} ${(top[1] - 328 - s.prod * 175).toFixed(1)})`);
  pr.setAttribute('opacity', s.prod > 0.02 ? 1 : 0);
  /* dimension lines */
  byId('cDims').setAttribute('opacity', s.dims.toFixed(2));
  const w1 = iso(-a, b + 26, 0), w2 = iso(a, b + 26, 0), h1 = iso(a + 26, -b, 0), h2 = iso(a + 26, -b, h);
  byId('cDimW').setAttribute('d', `M${w1}L${w2}`); byId('cDimH').setAttribute('d', `M${h1}L${h2}`);
  const tw = byId('cDimTW'), th = byId('cDimTH');
  tw.setAttribute('x', ((w1[0] + w2[0]) / 2 - 10).toFixed(1)); tw.setAttribute('y', ((w1[1] + w2[1]) / 2 + 22).toFixed(1)); tw.textContent = Math.round(a * 2 / 8) + ' cm';
  th.setAttribute('x', (h1[0] + 34).toFixed(1)); th.setAttribute('y', ((h1[1] + h2[1]) / 2).toFixed(1)); th.textContent = Math.round(h / 8) + ' cm';
  const tg = byId('cTag'), tp = iso(a, b * 0.2, h * 0.55);
  tg.setAttribute('transform', `translate(${tp[0].toFixed(1)} ${tp[1].toFixed(1)})`); tg.setAttribute('opacity', s.tag.toFixed(2));
  byId('cShadow').setAttribute('rx', (a + b) * 0.95);
}
boxRender();
const CUS_STATES = [
  { a: 120, b: 120, h: 120, kraft: 0, color: 0, logo: 0, emboss: 0, foil: 0, dims: 0, tag: 0, lid: 0, prod: 0 },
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

/* ---------- printing & finishing: one box lid, restyled per finish ---------- */
$('#finPlate').innerHTML = `<svg viewBox="0 0 600 440" class="fp" id="fp" data-f="emboss">
  <defs>
    <linearGradient id="fGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#9c7a42"/><stop offset=".45" stop-color="#f3dfae"/><stop offset=".55" stop-color="#e2c27f"/><stop offset="1" stop-color="#8f6d38"/></linearGradient>
    <linearGradient id="fGloss" x1="0" x2="1" y1="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset=".52" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="fSpot" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b9a98f"/><stop offset=".42" stop-color="#cdbfaa"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".58" stop-color="#cdbfaa"/><stop offset="1" stop-color="#b9a98f"/></linearGradient>
    <linearGradient id="fFilm" x1="0" x2="1" y1="0" y2="1"><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="fNoise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .08 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <clipPath id="fWin"><rect x="226" y="236" width="148" height="78" rx="12"/></clipPath>
    <g id="fMark"><rect x="-92" y="-38" width="56" height="56" rx="12"/><text x="-20" y="2" direction="ltr" font-family="Inter,IBM Plex Sans Arabic,sans-serif" font-size="34" font-weight="700" letter-spacing="1">${esc(t(SD.UI.logo))}</text></g>
  </defs>
  <ellipse cx="300" cy="402" rx="250" ry="24" fill="url(#gSh)"/>
  <g class="fp__base"><rect x="62" y="74" width="476" height="300" rx="14" fill="#a99a80"/><circle cx="150" cy="80" r="7" fill="#9aa7a2"/><circle cx="450" cy="80" r="7" fill="#9aa7a2"/></g>
  <g class="fp__lid">
    <rect x="50" y="56" width="500" height="320" rx="16" fill="#cdbfaa"/>
    <rect x="50" y="350" width="500" height="26" rx="10" fill="#b9a98f"/>
    <rect x="50" y="56" width="500" height="300" rx="16" fill="#e2d7c6"/>
    <rect class="fp__matte" x="50" y="56" width="500" height="300" rx="16" fill="#fff" filter="url(#fNoise)"/>
    <g class="fp__win"><rect x="226" y="236" width="148" height="78" rx="12" fill="#efe6d4"/><g clip-path="url(#fWin)"><circle cx="258" cy="276" r="20" fill="#6b4a2f"/><circle cx="300" cy="270" r="20" fill="#7a5636"/><circle cx="342" cy="278" r="20" fill="#5f412a"/><rect x="226" y="236" width="148" height="78" fill="url(#fFilm)"/></g><rect x="226" y="236" width="148" height="78" rx="12" fill="none" stroke="#b9a98f" stroke-width="3"/></g>
    <g transform="translate(300 176)">
      <g class="fp__l fp__l--plain" fill="#303841"><use href="#fMark"/></g>
      <g class="fp__l fp__l--emb"><g transform="translate(-2 -2)" fill="#fff" opacity=".35"><use href="#fMark"/></g><g transform="translate(2.5 2.5)" fill="#000" opacity=".45"><use href="#fMark"/></g><g fill="#e2d7c6"><use href="#fMark"/></g></g>
      <g class="fp__l fp__l--deb"><g transform="translate(2 2)" fill="#fff" opacity=".22"><use href="#fMark"/></g><g transform="translate(-2 -2)" fill="#000" opacity=".5"><use href="#fMark"/></g><g fill="#e2d7c6"><use href="#fMark"/></g></g>
      <g class="fp__l fp__l--foil" fill="url(#fGold)"><use href="#fMark"/></g>
      <g class="fp__l fp__l--spot" fill="url(#fSpot)"><use href="#fMark"/></g>
    </g>
    <rect class="fp__gloss" x="50" y="56" width="500" height="300" rx="16" fill="url(#fGloss)"/>
  </g>
</svg>`;
$('#finList').innerHTML = SD.FIN.map((f, i) => `<button class="fin__b" role="tab" id="fb-${f.id}" aria-controls="finInfo" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${esc(t(f.t))}</button>`).join('');
function showFin(i) {
  const f = SD.FIN[i];
  $$('.fin__b').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 });
  $('#fp').dataset.f = f.id;
  $('#finInfo').setAttribute('aria-labelledby', 'fb-' + f.id);
  $('#finInfo').innerHTML = `<h3 class="mat__anim">${esc(t(f.t))}</h3><p class="mat__anim">${esc(t(f.d))}</p><p class="eyebrow">${esc(t(SD.UI.finUse))}</p><ul class="chips">${f.u.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>`;
}
showFin(0);
$('#finList').addEventListener('click', e => { const b = e.target.closest('.fin__b'); if (b) showFin(+b.dataset.i) });
tabKeys($('#finList'), '.fin__b', SD.FIN.length, showFin);

/* ---------- sectors ---------- */
$('#secList').innerHTML = SD.SECT.map((s, i) => `<button class="sec__b" role="tab" aria-selected="${i === 0}" aria-controls="secView" id="sb-${i}" data-i="${i}" tabindex="${i === 0 ? 0 : -1}">${esc(t(s.t))}</button>`).join('');
function showSec(i) {
  const s = SD.SECT[i];
  $$('.sec__b').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 });
  $('#secView').setAttribute('aria-labelledby', 'sb-' + i);
  $('#secView').innerHTML = `<div class="sec__art mat__anim">${s.v.map(([n, p]) => P(n, p)).join('')}</div><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p>
    <ul class="chips">${s.pk.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>
    <a class="tlink" href="#quote" data-cat="${s.cat}" data-biz="${i}" data-prod="${esc(s.pk.map(x => t(x)).join(AR ? '، ' : ', '))}">${esc(t(SD.UI.askSector))} <span class="arrow">→</span></a>`;
}
showSec(0);
$('#secList').addEventListener('click', e => { const b = e.target.closest('.sec__b'); if (b) showSec(+b.dataset.i) });
tabKeys($('#secList'), '.sec__b', SD.SECT.length, showSec);

/* ---------- services ---------- */
const ART = {
  factory: '<path d="M60 230V150l50 30v-30l50 30v-30l50 30V90h24v140Z"/><path d="M234 90h24v140"/><path d="M40 230h280"/><path d="M90 205h24M140 205h24M190 205h24"/><path d="M246 80q8-16 0-30q-8-14 4-26"/>',
  sample: '<path d="M110 120l70-30 70 30-70 30Z"/><path d="M110 120v70l70 30v-70M250 120v70l-70 30"/><path d="M250 150l40 14"/><rect x="286" y="152" width="40" height="26" rx="4"/><path d="M80 240h240"/>',
  docs: '<rect x="96" y="60" width="110" height="150" rx="6"/><rect x="156" y="84" width="110" height="150" rx="6"/><path d="M176 120h70M176 140h70M176 160h46M116 90h50"/><path d="M182 196l14 12 26-28"/>',
  qc: '<path d="M90 150l60-26 60 26-60 26Z"/><path d="M90 150v56l60 26v-56M210 150v56l-60 26"/><circle cx="232" cy="110" r="38"/><path d="M259 137l34 34"/><path d="M216 110l11 11 21-22"/>',
  ship: '<path d="M40 190h280l-30 40H74Z"/><path d="M90 190v-30h50v30M140 190v-46h50v46M190 190v-30h50v30M240 190v-22h40v22"/><path d="M110 160v30M160 144v46M210 160v30"/><path d="M30 246q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0"/>',
  store: '<path d="M60 230V100l120-50 120 50v130"/><path d="M90 230v-90h180v90"/><path d="M90 170h180M90 200h180"/><rect x="104" y="148" width="30" height="22"/><rect x="144" y="148" width="30" height="22"/><rect x="200" y="178" width="30" height="22"/><rect x="236" y="178" width="30" height="22"/>',
  cycle: '<path d="M250 150a70 70 0 1 1-20-50"/><path d="M234 74l-4 28 28 2"/><path d="M150 150l30-14 30 14-30 14Z"/><path d="M150 150v26l30 14v-26M210 150v26l-30 14"/>'
};
$('#svcArt').innerHTML = Object.entries(ART).map(([k, d]) => `<svg viewBox="0 0 360 270" data-k="${k}" fill="none" stroke="#76abae" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`).join('') + `<figcaption id="svcCap"></figcaption>`;
$('#svcList').innerHTML = SD.SVC.map((s, i) => `<li data-k="${s[2]}"><b>${pad(i + 1)}</b><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></li>`).join('');
const svcOn = li => { $$('#svcList li').forEach(x => x.classList.toggle('on', x === li)); $$('#svcArt svg').forEach(s => s.classList.toggle('on', s.dataset.k === li.dataset.k)); $('#svcCap').textContent = t(SD.SVC_ART[li.dataset.k]) };
svcOn($('#svcList li'));
{ const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) svcOn(e.target) }), { rootMargin: '-48% 0px -48% 0px' }); $$('#svcList li').forEach(li => io.observe(li)) }

/* ---------- route map (land shapes reused from the coffee site's map.json) ---------- */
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
    <g transform="translate(793 222)"><circle class="rpulse" r="3"/><circle r="1.6" fill="#ff5722" stroke="#fff" stroke-width=".5"/></g>
    <g transform="translate(786 205)"><circle r="1.2" fill="#ff5722" stroke="#fff" stroke-width=".4"/></g>
    <text class="rlbl" x="770" y="196" text-anchor="middle">${esc(t(SD.UI.china))}</text>
    ${pins}
  </svg>`);
  const sea = $('#rSea'), air = $('#rAir'), len = sea.getTotalLength(), ship = $('#rShip');
  sea.style.strokeDasharray = len;
  const draw = k => { sea.style.strokeDashoffset = len * (1 - k); air.style.opacity = Math.min(1, k * 1.4); const p = sea.getPointAtLength(len * k), q = sea.getPointAtLength(Math.max(0, len * k - .5)); ship.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${(Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI + 180).toFixed(0)})`); ship.style.opacity = k > .02 && k < .99 ? 1 : 0 };
  if (reduce || !window.gsap || !window.ScrollTrigger) { draw(1); return }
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

/* ---------- how we work ---------- */
$('#howPath').insertAdjacentHTML('beforeend', SD.HOW.map((s, i) => `<li class="step"><span class="step__dot">${pad(i + 1)}</span><div class="step__c"><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></div></li>`).join(''));

/* ---------- reorders ---------- */
$('#cycModels').innerHTML = SD.CYC.map((s, i) => `<li><b>${pad(i + 1)}</b><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></li>`).join('');
{
  const orb = [['cup', 'paperG'], ['pouch', 'kraftG'], ['box', 'greenG'], ['bag', 'kraftG'], ['perfume', 'clearG'], ['mailer', 'kraft']];
  const R = 230, items = orb.map(([s, p], i) => { const a = i / orb.length * Math.PI * 2 - Math.PI / 2, x = 300 + Math.cos(a) * R, y = 300 + Math.sin(a) * R; const c = C[p]; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="cyc__counter"><circle r="44" fill="#efe8dd"/><svg x="-30" y="-38" width="60" height="72" viewBox="0 0 100 120" style="${Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';')}"><use href="#p-${s}"/></svg></g></g>` }).join('');
  const bars = [['#303841', 0], ['#ff5722', -3], ['#76abae', -6]].map(([c, d], i) => `<rect x="${236 + i * 46}" y="230" width="32" height="140" rx="8" fill="#e7e1d4"/><rect class="lvl" style="animation-delay:${d}s" x="${236 + i * 46}" y="230" width="32" height="140" rx="8" fill="${c}"/>`).join('');
  const lbl = (txt, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="500" fill="#55606b" font-family="IBM Plex Sans Arabic,Inter,sans-serif">${esc(t(txt))}</text>`;
  $('#cycArt').innerHTML = `<svg viewBox="0 0 600 600"><circle cx="300" cy="300" r="${R}" fill="none" stroke="#3038412b" stroke-dasharray="3 9"/><circle cx="300" cy="300" r="150" fill="#efe8dd" opacity=".7"/><g class="cyc__orbit"><path d="M300 70a230 230 0 0 1 72 11" fill="none" stroke="#303841" stroke-width="2.5" stroke-linecap="round"/><path d="M366 72l8 10-12 4" fill="none" stroke="#303841" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${items}</g>${bars}${lbl(SD.UI.cycSell, 300, 210)}${lbl(SD.UI.cycRe, 300, 400)}</svg>`;
}

/* ---------- why ---------- */
$('#whyList').innerHTML = SD.WHY.map((s, i) => `<li class="rv"><b>${pad(i + 1)}</b><h3>${esc(t(s[0]))}</h3><p>${esc(t(s[1]))}</p></li>`).join('');
$('#whyList').insertAdjacentHTML('afterend', `<p class="why__note">${esc(t(SD.UI.whyNote))}</p>`);

/* ---------- faq ---------- */
$('#faqList').innerHTML = SD.FAQ.map(q => `<details class="qa"><summary>${esc(t(q[0]))}</summary><p>${esc(t(q[1]))}</p></details>`).join('');

/* ---------- quote form ---------- */
const F = SD.FORM, fT = k => esc(t(F[k]));
$('#qf').innerHTML = `
  <div class="fld"><label for="f-name">${fT('name')} <em>*</em></label><input class="inp" id="f-name" name="name" autocomplete="name" data-req maxlength="120"></div>
  <div class="fld"><label for="f-company">${fT('company')}</label><input class="inp" id="f-company" name="company" autocomplete="organization" maxlength="160"></div>
  <div class="fld"><label for="f-country">${fT('country')} <em>*</em></label><select class="inp" id="f-country" name="country" data-req><option value="">${fT('choose')}</option>${SD.COUNTRIES.map(c => `<option>${esc(t(c))}</option>`).join('')}<option>${fT('other')}</option></select></div>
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
  const FL = [['#packaging', ['فئات التغليف', 'Packaging categories']], ['#materials', ['الخامات', 'Materials']], ['#making', ['رحلة التصنيع', 'Manufacturing']], ['#custom', ['التخصيص', 'Customisation']], ['#finishes', ['التشطيبات', 'Finishes']], ['#sectors', ['القطاعات', 'Sectors']], ['#services', ['خدماتنا', 'Services']], ['#how', ['آلية العمل', 'How we work']], ['#faq', ['الأسئلة الشائعة', 'FAQ']]];
  $('#fLinks').innerHTML = FL.map(([h, x]) => `<li><a href="${h}">${esc(t(x))}</a></li>`).join('');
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
    if (use3D) window.HERO3D.settle();
    document.documentElement.classList.add('no-motion');
    if (window.gsap) { const jt = JOBS.timeline(window.gsap); jt.progress(.62).pause(); JOBS.setActive(1) }
    JOBS.items.forEach((li, i) => li.onclick = () => JOBS.setActive(i));
    Object.assign(BX, CUS_STATES.reduce((a, s) => Object.assign(a, s), {})); BX.dims = 0; BX.tag = 0; boxRender(); cusStep(5);
    $('#howFill').style.transform = 'scaleY(1)'; $$('.step').forEach(s => s.classList.add('on'));
    return;
  }
  G.registerPlugin(ST);
  const mm = G.matchMedia();

  /* hero: the stand opens, packs drop onto it from the centre out, then spread apart on scroll */
  const hp = $$('.hp'), order = hp.map(el => Math.abs(+el.dataset.x - 50));
  if (use3D) window.HERO3D.motion(G, ST);
  if (!use3D) G.from('#heroPlinth', { scaleX: 0, opacity: 0, duration: 1.2, ease: 'expo.out', delay: .1 });
  if (!use3D) G.from(hp.map(el => $('.hp__d', el)), { y: () => -innerHeight * .55, opacity: 0, rotation: () => G.utils.random(-18, 18), duration: 1.15, ease: 'back.out(1.5)', delay: i => .45 + order[i] / 50 * .9 });
  G.from('.hero h1 .w', { y: 46, opacity: 0, duration: 1, ease: 'expo.out', stagger: .09, delay: .15 });
  G.from(['.hero__lead', '.hero__copy .row', '.hero__cue'], { y: 22, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, delay: .55 });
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
    $$('.pc').forEach((pc, i) => {
      const tl = panelIn(pc);
      if (i === 0) ST.create({ trigger: hx, start: 'top 70%', once: true, onEnter: () => tl.play() });
      else ST.create({ trigger: pc, containerAnimation: tw, start: AR ? 'right 92%' : 'left 92%', horizontal: true, once: true, onEnter: () => tl.play() });
    });

    /* manufacturing journey: pinned between the categories and the box story */
    const killMk = window.MAKING ? window.MAKING.pin(G, ST) : null;

    /* customisation: pinned, each scroll step adds a layer of identity */
    const ctl = G.timeline({ scrollTrigger: { trigger: '#cusPin', start: 'top top', end: '+=' + innerHeight * 3.2, pin: true, scrub: .7, anticipatePin: 1, onUpdate: s => cusStep(Math.min(5, Math.floor(s.progress * 6))) } });
    CUS_STATES.slice(1).forEach((st, i) => ctl.to(BX, { ...st, duration: 1, ease: 'power2.inOut', onUpdate: boxRender }, i + .25));
    ctl.to({}, { duration: .4 });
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
    /* phones: lighter motion, the box story plays once when it comes into view */
    const ctl = G.timeline({ paused: true });
    CUS_STATES.slice(1).forEach((st, i) => ctl.to(BX, { ...st, duration: .9, ease: 'power2.inOut', onUpdate: boxRender, onStart: () => cusStep(i + 1) }, i * 1.1));
    ST.create({ trigger: '#cusStage', start: 'top 70%', once: true, onEnter: () => ctl.play() });
    $$('.pc').forEach(pc => { const tl = panelIn(pc); ST.create({ trigger: pc, start: 'top 78%', once: true, onEnter: () => tl.play() }) });
  });

  G.from('.mat__ui', { y: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.mat__ui', start: 'top 92%', end: 'top 60%', scrub: .5 } });
  G.from('.fin__plate', { y: 60, rotation: START * 3, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.fin__ui', start: 'top 92%', end: 'top 55%', scrub: .5 } });
  G.from('.qp', { y: 80, opacity: 0, rotation: i => (i % 2 ? 10 : -10), stagger: .08, ease: 'none', scrollTrigger: { trigger: '#quoteArt', start: 'top 95%', end: 'top 60%', scrub: .5 } });

  /* how we work: the line draws itself and lights each stage */
  G.to('#howFill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#howPath', start: 'top 65%', end: 'bottom 65%', scrub: .4 } });
  $$('.step').forEach(s => ST.create({ trigger: s, start: 'top 66%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on') }));
  $$('.step__c').forEach((c, i) => G.from(c, { x: (i % 2 ? -1 : 1) * START * -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top 90%', end: 'top 65%', scrub: .4 } }));

  addEventListener('load', () => ST.refresh());
  setTimeout(() => ST.refresh(), 700);
}
/* rebuild the hero when crossing the phone breakpoint */
{ let mob = innerWidth < 760; addEventListener('resize', () => { const m = innerWidth < 760; if (m !== mob && !use3D) { mob = m; buildHero() } }) }
if (window.gsap) motion(); else addEventListener('load', motion);
})();
