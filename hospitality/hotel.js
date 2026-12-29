/* The hotel: one building drawn as an architectural cutaway (a dollhouse seen from the front), six rooms in true
   one-point perspective, and the hero room the camera pulls back from.
   Every room is drawn in its own 1400 x 900 space (nested <svg>), so the hero and the building share the same drawing.
   Desktop: one pinned stage, scroll drives the camera: room -> building -> the facade opens -> six spaces.
   Phones: the hero stands alone, the building opens when it comes into view and moves from space to space by itself. */
window.HOTEL = (function () {
  'use strict';
  const D = window.HD, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FONT = "'Thmanyah Serif Text','IBM Plex Sans Arabic',Inter,sans-serif";
  const f1 = n => (+n).toFixed(1);
  const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
  const sh = (c, k) => { const n = parseInt(hex6(c).slice(1), 16), f = k < 0 ? 0 : 255, a = Math.abs(k); const ch = s => Math.round(((n >> s) & 255) * (1 - a) + f * a); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

  /* palette: company colours plus natural hotel materials */
  const C = {
    cream: '#F5F1E7', sky: '#D3E5E6', char: '#303941', or: '#F45124',
    plaster: '#efe6d8', trav: '#e7dccb', trav2: '#d6c8b1', oak: '#d1b089', wood: '#b98a5f', walnut: '#8c6546',
    linen: '#f4efe6', white: '#fbf9f5', marble: '#f2eee8', brass: '#c9a46e', glass: '#cfe2e3', blue: '#bcd4d5', sand: '#d9c8ad', leaf: '#7f9a84', leaf2: '#5f7c69'
  };
  const RW = 1400, RH = 900; /* every room's own drawing space */

  /* ---------- shared defs: one hidden svg, referenced by every drawing on the page ---------- */
  const DEFS = `<svg class="hdefs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7dfe1"/><stop offset=".62" stop-color="#e4eeec"/><stop offset="1" stop-color="#f5f1e7"/></linearGradient>
    <radialGradient id="hSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6e3"/><stop offset=".35" stop-color="#fbe9c8" stop-opacity=".7"/><stop offset="1" stop-color="#fbe9c8" stop-opacity="0"/></radialGradient>
    <linearGradient id="hGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f979c"/><stop offset=".55" stop-color="#9fb6b8"/><stop offset="1" stop-color="#c3d5d5"/></linearGradient>
    <linearGradient id="hGlassW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a8"/><stop offset="1" stop-color="#e9b979"/></linearGradient>
    <linearGradient id="hView" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfdadd"/><stop offset=".58" stop-color="#e8f0ec"/><stop offset=".6" stop-color="#9fc4c7"/><stop offset="1" stop-color="#cfe0dc"/></linearGradient>
    <linearGradient id="hBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".75"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></linearGradient>
    <radialGradient id="hGlow"><stop offset="0" stop-color="#ffe2ad" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd697" stop-opacity=".35"/><stop offset="1" stop-color="#ffd697" stop-opacity="0"/></radialGradient>
    <radialGradient id="hPlinth"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="hShadow"><stop offset="0" stop-color="#303941" stop-opacity=".28"/><stop offset="1" stop-color="#303941" stop-opacity="0"/></radialGradient>
    <linearGradient id="hWallShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#303941" stop-opacity=".07"/></linearGradient>
    <linearGradient id="hFloorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#303941" stop-opacity=".16"/><stop offset="1" stop-color="#303941" stop-opacity="0"/></linearGradient>
    <linearGradient id="hSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#303941" stop-opacity=".1"/><stop offset="1" stop-color="#303941" stop-opacity="0"/></linearGradient>
    <linearGradient id="hSideR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#303941" stop-opacity=".12"/><stop offset="1" stop-color="#303941" stop-opacity="0"/></linearGradient>
    <linearGradient id="hMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6eeee"/><stop offset=".5" stop-color="#cfdcdc"/><stop offset="1" stop-color="#eef3f2"/></linearGradient>
    <linearGradient id="hSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="hRound" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#303941" stop-opacity=".16"/></linearGradient>
    <pattern id="hTrav" width="240" height="96" patternUnits="userSpaceOnUse"><rect width="240" height="96" fill="#e9decc"/><path d="M0 48H240M0 95.5H240M120 0V48M0 48V96M240 48V96" stroke="#d9cbb3" stroke-width="2"/><g fill="#d8c9b0" opacity=".7"><ellipse cx="40" cy="20" rx="14" ry="2.5"/><ellipse cx="170" cy="30" rx="20" ry="2"/><ellipse cx="80" cy="72" rx="18" ry="2.4"/><ellipse cx="200" cy="80" rx="10" ry="2"/></g></pattern>
    <pattern id="hTravF" width="60" height="24" patternUnits="userSpaceOnUse"><rect width="60" height="24" fill="#e6dac7"/><path d="M0 12H60M0 23.6H60M30 0V12M0 12V24M60 12V24" stroke="#d7c8af" stroke-width=".8"/></pattern>
    <pattern id="hMarble" width="420" height="420" patternUnits="userSpaceOnUse"><rect width="420" height="420" fill="#f1ede6"/><g fill="none" stroke="#d9d1c5" stroke-width="2"><path d="M-20 80C60 60 120 140 200 110S330 40 440 90"/><path d="M-20 300C80 260 140 330 230 300S360 250 440 280" stroke-width="1.4"/><path d="M120 -10C140 80 90 160 130 230" stroke-width="1"/></g></pattern>
    <pattern id="hTile" width="120" height="56" patternUnits="userSpaceOnUse"><rect width="120" height="56" fill="#f3f0ea"/><path d="M0 0H120M0 28H120M60 0V28M0 28V56M120 28V56" stroke="#dcd6cc" stroke-width="3"/></pattern>
    <pattern id="hQuilt" width="60" height="40" patternUnits="userSpaceOnUse"><rect width="60" height="40" fill="#f7f4ee"/><path d="M0 0L60 40M60 0L0 40" stroke="#e1dace" stroke-width="2.4"/></pattern>
    <pattern id="hSlat" width="34" height="10" patternUnits="userSpaceOnUse"><rect width="34" height="10" fill="#b98a5f"/><rect x="28" width="6" height="10" fill="#9e7350"/></pattern>
    <filter id="hBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="10"/></filter>
  </defs></svg>`;

  /* ---------- one-point perspective room. X 0..1 across, Y 0..1 floor to ceiling, Dp 0 (opening) .. 1 (back wall) ---------- */
  function room(o = {}) {
    const k = o.k || .58, x = 0, y = 0, w = RW, h = RH;
    const vx = w * (.5 + (o.vx || 0)), vy = h * (o.ey || .46), z = 1 / k - 1;
    const s = Dp => 1 / (1 + Dp * z);
    const P = (X, Y, Dp) => { const bx = x + X * w, by = y + h - Y * h, f = s(Dp); return [vx + (bx - vx) * f, vy + (by - vy) * f] };
    const Ye = (h - vy) / h, Xe = vx / w;
    const q = (pts, fill, extra = '') => `<path d="${poly(pts)}" fill="${fill}" ${extra}/>`;
    /* axis-aligned face at one depth */
    const fr = (X0, X1, Y0, Y1, Dp) => { const a = P(X0, Y1, Dp), b = P(X1, Y0, Dp); return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] } };
    function box(X0, X1, Y0, Y1, D0, D1, c, o2 = {}) {
      let s2 = '';
      if (Y1 < Ye) s2 += q([P(X0, Y1, D0), P(X1, Y1, D0), P(X1, Y1, D1), P(X0, Y1, D1)], o2.top || sh(c, .1));
      if (Y0 > Ye) s2 += q([P(X0, Y0, D0), P(X1, Y0, D0), P(X1, Y0, D1), P(X0, Y0, D1)], sh(c, -.16));
      if (X0 > Xe) s2 += q([P(X0, Y0, D0), P(X0, Y1, D0), P(X0, Y1, D1), P(X0, Y0, D1)], o2.side || sh(c, -.13));
      if (X1 < Xe) s2 += q([P(X1, Y0, D0), P(X1, Y1, D0), P(X1, Y1, D1), P(X1, Y0, D1)], o2.side || sh(c, -.13));
      const f = fr(X0, X1, Y0, Y1, D0);
      s2 += `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" fill="${o2.front || c}" ${o2.rx ? `rx="${o2.rx}"` : ''}/>`;
      if (o2.shade !== false) s2 += `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" fill="url(#hWallShade)" ${o2.rx ? `rx="${o2.rx}"` : ''}/>`;
      return s2;
    }
    const back = (X0, X1, Y0, Y1, fill, extra = '') => { const f = fr(X0, X1, Y0, Y1, 1); return `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" fill="${fill}" ${extra}/>` };
    const floorQ = (X0, X1, D0, D1, fill, extra = '') => q([P(X0, 0, D0), P(X1, 0, D0), P(X1, 0, D1), P(X0, 0, D1)], fill, extra);
    const shadow = (X0, X1, D0, D1, op = .5) => { const a = P(X0, 0, D0), b = P(X1, 0, D0), c2 = P(X1, 0, D1); return `<ellipse cx="${f1((a[0] + b[0]) / 2)}" cy="${f1((a[1] + c2[1]) / 2)}" rx="${f1((b[0] - a[0]) * .62)}" ry="${f1(Math.max(8, (a[1] - c2[1]) * .7))}" fill="url(#hShadow)" opacity="${op}"/>` };
    /* the empty shell: ceiling, two walls, floor, back wall */
    function shell(o2) {
      const wall = o2.wall || C.plaster;
      let s2 = q([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], o2.ceil || sh(wall, .25));
      s2 += q([P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], o2.left || sh(wall, -.05)) + q([P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], 'url(#hSide)');
      s2 += q([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], o2.right || sh(wall, -.09)) + q([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], 'url(#hSideR)');
      s2 += q([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], o2.floor || C.oak);
      if (o2.planks) { let l = ''; for (let i = 1; i < o2.planks; i++) { const a = P(i / o2.planks, 0, 0), b = P(i / o2.planks, 0, 1); l += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}` } s2 += `<path d="${l}" stroke="${sh(o2.floor || C.oak, -.12)}" stroke-width="2.2" opacity=".55"/>` }
      if (o2.tiles) { let l = ''; for (let i = 1; i < o2.tiles; i++) { const a = P(i / o2.tiles, 0, 0), b = P(i / o2.tiles, 0, 1); l += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}` } [.12, .28, .5, .78].forEach(dp => { const a = P(0, 0, dp), b = P(1, 0, dp); l += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}` }); s2 += `<path d="${l}" stroke="#fff" stroke-width="3" opacity=".7"/>` }
      s2 += q([P(0, 0, .55), P(1, 0, .55), P(1, 0, 1), P(0, 0, 1)], 'url(#hFloorShade)');
      s2 += back(0, 1, 0, 1, wall) + (o2.wallFill ? back(0, 1, 0, 1, o2.wallFill) : '') + back(0, 1, 0, 1, 'url(#hWallShade)');
      /* skirting and a soft corner line */
      const bl = P(0, 0, 1), br = P(1, 0, 1), tl = P(0, 1, 1), tr = P(1, 1, 1);
      s2 += `<path d="M${f1(bl[0])} ${f1(bl[1] - 10)}H${f1(br[0])}" stroke="${sh(wall, -.12)}" stroke-width="10" opacity=".6"/>`;
      s2 += `<path d="M${f1(tl[0])} ${f1(tl[1])}V${f1(bl[1])}M${f1(tr[0])} ${f1(tr[1])}V${f1(br[1])}M${f1(tl[0])} ${f1(tl[1])}H${f1(tr[0])}" stroke="#303941" stroke-opacity=".08" stroke-width="3"/>`;
      return s2;
    }
    return { P, q, fr, box, back, floorQ, shadow, shell, Ye, Xe, s };
  }
  const R = room();

  /* ---------- small frontal drawings: products and props, base centre at (0,0), about 100 units tall ---------- */
  const rr = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const gloss = (x, y, w, h, r = 0) => rr(x, y, w, h, r, 'url(#hRound)');
  const bottle = (c, cap = C.char, lab = C.cream) => rr(-17, -78, 34, 78, 12, c) + gloss(-17, -78, 34, 78, 12) + rr(-12, -52, 24, 30, 3, lab) + rr(-6, -46, 12, 3, 1.5, cap, 'opacity=".55"') + rr(-7, -96, 14, 20, 3, cap) + rr(-9, -80, 18, 6, 2, sh(cap, .15));
  const ICON = {
    slippers: `<g transform="rotate(-6)">${rr(-50, -98, 42, 98, 21, C.white, 'stroke="#e3dbcd" stroke-width="2"')}<path d="M-50 -64Q-29 -82 -8 -64V-44Q-29 -58 -50 -44Z" fill="#ebe3d4"/><circle cx="-29" cy="-56" r="4" fill="${C.or}"/></g><g transform="rotate(6)">${rr(8, -98, 42, 98, 21, C.white, 'stroke="#e3dbcd" stroke-width="2"')}<path d="M8 -64Q29 -82 50 -64V-44Q29 -58 8 -44Z" fill="#ebe3d4"/><circle cx="29" cy="-56" r="4" fill="${C.or}"/></g>`,
    tissue: `<path d="M-48 -54L-30 -66H54L36 -54Z" fill="#efe7da"/><path d="M36 -54L54 -66V-12L36 0Z" fill="#d9cdb9"/>${rr(-48, -54, 84, 54, 3, C.cream)}${rr(-48, -30, 84, 8, 0, C.or, 'opacity=".85"')}<path d="M-14 -58C-20 -86 6 -96 10 -80C14 -94 30 -84 22 -60Z" fill="#fff" stroke="#e8e1d5" stroke-width="2"/>`,
    laundry: `<path d="M-38 -76H38L46 0H-46Z" fill="#f1ebe0"/>${gloss(-46, -76, 92, 76)}<path d="M-38 -76Q0 -62 38 -76" fill="none" stroke="#cfc2ad" stroke-width="3"/><path d="M-16 -74C-26 -96 -6 -102 0 -86M16 -74C26 -96 6 -102 0 -86" fill="none" stroke="${C.char}" stroke-width="3" stroke-linecap="round"/>${rr(10, -48, 22, 28, 3, '#fff', 'stroke="#e1d8c8"')}${rr(14, -40, 14, 3, 1.5, C.or)}`,
    sewing: `${rr(-44, -58, 88, 58, 12, C.char)}${gloss(-44, -58, 88, 58, 12)}${rr(-36, -50, 72, 42, 8, '#3f4b55')}${[[-20, '#F45124'], [0, '#d3e5e6'], [20, '#e7dccb']].map(([x2, c]) => `<rect x="${x2 - 7}" y="-44" width="14" height="30" rx="3" fill="${c}"/><rect x="${x2 - 9}" y="-46" width="18" height="5" rx="2" fill="${C.brass}"/><rect x="${x2 - 9}" y="-15" width="18" height="5" rx="2" fill="${C.brass}"/>`).join('')}`,
    shoeshine: `${rr(-40, -40, 80, 40, 14, '#5b4636')}${gloss(-40, -40, 80, 40, 14)}${rr(-40, -54, 80, 18, 8, '#2f2a26')}${rr(-26, -50, 52, 8, 4, C.brass, 'opacity=".8"')}`,
    penpad: `${rr(-40, -96, 64, 96, 4, '#fff', 'stroke="#e1d8c8" stroke-width="2"')}${rr(-40, -96, 64, 14, 3, C.char)}${[0, 1, 2, 3, 4].map(i => rr(-30, -70 + i * 13, 44, 3, 1.5, '#e4dccd')).join('')}<g transform="translate(30 -8) rotate(-22)">${rr(-5, -96, 10, 96, 5, C.char)}${rr(-6, -96, 12, 16, 4, C.brass)}<path d="M-5 0L0 12L5 0Z" fill="${C.brass}"/></g>`,
    shampoo: bottle(C.cream, C.char), conditioner: bottle('#e8ddcb', C.char), gel: bottle('#d3e5e6', '#4a5763'), lotion: bottle('#fbf8f2', C.brass),
    soap: `${rr(-40, -34, 80, 34, 16, '#f3ede2')}${gloss(-40, -34, 80, 34, 16)}${rr(-22, -24, 44, 14, 7, 'none', 'stroke="#d9cdb9" stroke-width="2"')}${rr(-44, -16, 88, 16, 4, C.or, 'opacity=".9"')}`,
    dental: `${rr(-14, -100, 28, 100, 6, '#fff', 'stroke="#e1d8c8" stroke-width="2"')}${rr(-14, -100, 28, 18, 4, C.char)}${rr(-5, -76, 10, 60, 5, '#d3e5e6')}${rr(-7, -80, 14, 14, 4, '#9cc2c4')}`,
    shaving: `${rr(-30, -90, 16, 90, 6, C.char)}${rr(-40, -100, 36, 14, 4, '#4a5763')}${rr(-38, -98, 32, 4, 2, '#cfd6d8')}${rr(4, -64, 30, 64, 8, '#f2ece2')}${gloss(4, -64, 30, 64, 8)}${rr(10, -76, 18, 14, 4, C.brass)}`,
    comb: `${rr(-46, -40, 92, 18, 6, C.char)}<path d="${Array.from({ length: 15 }, (_, i) => `M${-40 + i * 5.6} -24V${i % 2 ? -4 : -8}`).join('')}" stroke="${C.char}" stroke-width="3.2" stroke-linecap="round"/>`,
    coffee: `<path d="M-30 -96H30L36 0H-36Z" fill="${C.char}"/>${gloss(-36, -96, 72, 96)}<path d="M-30 -96H30V-88H-30Z" fill="#1f262c"/>${rr(-20, -60, 40, 30, 4, C.cream)}<circle cx="0" cy="-76" r="5" fill="${C.brass}"/>${rr(-12, -50, 24, 4, 2, C.or)}`,
    tea: `<path d="M-40 -66L-22 -78H48L30 -66Z" fill="#efe7da"/><path d="M30 -66L48 -78V-12L30 0Z" fill="#c9b79c"/>${rr(-40, -66, 70, 66, 3, '#e7dccb')}${rr(-30, -54, 50, 30, 3, '#fff')}<path d="M8 -66V-86" stroke="#bfae94" stroke-width="2"/>${rr(2, -98, 14, 14, 2, C.or)}`,
    capsules: [[-28, '#303941'], [0, '#F45124'], [28, '#c9a46e']].map(([x2, c]) => `<path d="M${x2 - 14} -14L${x2 - 9} -46H${x2 + 9}L${x2 + 14} -14Z" fill="${c}"/>${rr(x2 - 17, -16, 34, 8, 3, sh(c, .25))}<path d="M${x2 - 9} -46H${x2 + 9}" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`).join(''),
    sugar: `${rr(-32, -70, 64, 70, 10, '#e9f1f1', 'opacity=".85" stroke="#cfdede" stroke-width="2"')}${[-18, -8, 2, 12].map((x2, i) => `<rect x="${x2}" y="${-94 + (i % 2) * 6}" width="8" height="70" rx="2" fill="${i % 2 ? '#e7dccb' : '#fff'}" stroke="#e1d8c8"/>`).join('')}${rr(-32, -26, 64, 26, 10, '#dfe9e9', 'opacity=".9"')}`,
    cups: `<ellipse cx="0" cy="-4" rx="46" ry="9" fill="#fff" stroke="#e3dbcd" stroke-width="2"/><path d="M-30 -58H30L24 -10Q0 0 -24 -10Z" fill="#fff"/>${gloss(-30, -58, 60, 50)}<path d="M30 -48Q48 -46 44 -30Q40 -18 26 -22" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="0" cy="-58" rx="30" ry="6" fill="#6b4a33"/>`,
    kit: `${rr(-48, -60, 96, 60, 6, C.cream)}${gloss(-48, -60, 96, 60, 6)}${rr(-52, -72, 104, 16, 5, '#e7dccb')}${rr(-6, -72, 12, 72, 0, C.or)}<path d="M0 -72C-16 -96 -34 -84 -18 -74M0 -72C16 -96 34 -84 18 -74" fill="none" stroke="${C.or}" stroke-width="6" stroke-linecap="round"/>`,
    towels: `${[0, 1, 2].map(i => { const w = 92 - i * 14, y0 = -30 - i * 28; return rr(-w / 2, y0, w, 30, 12, i === 1 ? '#f1ebe0' : '#fff', 'stroke="#e3dbcd" stroke-width="2"') + rr(-w / 2, y0 + 20, w, 5, 2, i === 2 ? C.or : '#d9cdb9', 'opacity=".8"') }).join('')}`,
    robe: `<path d="M0 -104V-96" stroke="${C.brass}" stroke-width="4"/><path d="M-36 -94H36" stroke="${C.brass}" stroke-width="5" stroke-linecap="round"/><path d="M-36 -92L-46 -20L-30 0H30L46 -20L36 -92L14 -92L0 -50L-14 -92Z" fill="#fff" stroke="#e3dbcd" stroke-width="2"/><path d="M-14 -92L0 -50L14 -92" fill="none" stroke="#e3dbcd" stroke-width="5"/><path d="M-40 -44H40" stroke="#e8e0d2" stroke-width="7"/>`,
    sheets: `${[0, 1, 2].map(i => rr(-46, -22 - i * 22, 92, 22, 4, ['#fff', '#f2ede4', '#d3e5e6'][i], 'stroke="#e3dbcd" stroke-width="2"')).join('')}`,
    pillow: `<path d="M-50 -14Q-56 -46 -46 -72Q0 -82 46 -72Q56 -46 50 -14Q0 -4 -50 -14Z" fill="#fff" stroke="#e3dbcd" stroke-width="2"/><path d="M-40 -40Q0 -30 40 -40" fill="none" stroke="#ece6db" stroke-width="3"/>`,
    protector: `${rr(-48, -48, 96, 48, 8, 'url(#hQuilt)', 'stroke="#e3dbcd" stroke-width="2"')}${rr(-48, -48, 96, 10, 4, '#e9e3d8')}`,
    roll: `${rr(-46, -42, 92, 42, 20, '#e8e4dc')}${gloss(-46, -42, 92, 42, 20)}<ellipse cx="46" cy="-21" rx="10" ry="21" fill="#d9d3c8"/><ellipse cx="46" cy="-21" rx="4" ry="9" fill="#bfb6a8"/>${rr(-46, -32, 70, 6, 3, C.or, 'opacity=".75"')}`,
    dishsoap: `${bottle('#d3e5e6', C.or, '#fff')}<g transform="translate(34 0)">${rr(-18, -26, 36, 26, 5, '#f2d16b')}${rr(-18, -32, 36, 9, 3, '#5f7c69')}</g>`,
    detergent: `${rr(-38, -84, 76, 84, 12, '#fbf8f2', 'stroke="#e3dbcd" stroke-width="2"')}${gloss(-38, -84, 76, 84, 12)}<path d="M8 -84V-104H30Q40 -104 40 -92V-70" fill="none" stroke="#e3dbcd" stroke-width="9" stroke-linejoin="round"/>${rr(-16, -102, 22, 18, 4, C.or)}${rr(-26, -56, 52, 30, 4, '#d3e5e6')}`,
    daily: `${rr(-44, -16, 88, 16, 5, '#e7dccb')}<g stroke="${C.char}" stroke-width="5" stroke-linecap="round"><path d="M-24 -18V-86"/><path d="M0 -18V-90"/></g><ellipse cx="0" cy="-90" rx="9" ry="13" fill="${C.char}"/><path d="M-30 -86V-70M-24 -86V-70M-18 -86V-70" stroke="${C.char}" stroke-width="3"/>${rr(16, -64, 26, 48, 5, '#f2d16b')}${rr(16, -70, 26, 10, 4, '#5f7c69')}`,
    turnkit: `<path d="M-44 -70H44L38 0H-38Z" fill="#e7dccb"/>${gloss(-44, -70, 88, 70)}<path d="M-22 -70C-22 -100 22 -100 22 -70" fill="none" stroke="${C.char}" stroke-width="5"/>${rr(-34, -86, 16, 22, 3, '#fff')}${rr(-12, -92, 14, 26, 3, '#d3e5e6')}${rr(8, -84, 24, 18, 3, C.or)}${rr(-30, -40, 60, 14, 3, C.cream)}`,
    spray: `<path d="M-22 -58H22L26 0H-26Z" fill="#d3e5e6"/>${gloss(-26, -58, 52, 58)}${rr(-12, -74, 24, 18, 3, C.char)}<path d="M-12 -74H-30L-34 -66H-12" fill="${C.char}"/><path d="M12 -64L22 -40" stroke="${C.char}" stroke-width="5" stroke-linecap="round"/>${rr(-16, -38, 32, 22, 3, '#fff')}`,
    disinfect: `${rr(-24, -78, 48, 78, 10, '#fbf8f2', 'stroke="#e3dbcd" stroke-width="2"')}${gloss(-24, -78, 48, 78, 10)}${rr(-8, -96, 16, 20, 3, '#4a5763')}<path d="M-8 -96H-24" stroke="#4a5763" stroke-width="6" stroke-linecap="round"/><path d="M0 -54C-8 -44 -9 -38 -9 -34A9 9 0 0 0 9 -34C9 -38 8 -44 0 -54Z" fill="#76abae"/>`,
    gloves: `<path d="M-30 0V-46Q-30 -54 -24 -54V-80Q-24 -86 -18 -86T-12 -80V-58H-10V-90Q-10 -96 -4 -96T2 -90V-58H4V-86Q4 -92 10 -92T16 -86V-56H18V-76Q18 -82 24 -82T30 -76V-30Q30 0 10 0Z" fill="#f2c94c"/><path d="M-30 -14H30" stroke="#e0b53a" stroke-width="5"/>`,
    wastebag: `${rr(-40, -44, 80, 44, 20, C.char)}${gloss(-40, -44, 80, 44, 20)}<ellipse cx="40" cy="-22" rx="9" ry="20" fill="#47535d"/><path d="M-30 -2C-36 30 -10 34 0 18" fill="none" stroke="${C.char}" stroke-width="0"/><path d="M14 0C18 -6 34 -4 40 -2" fill="none" stroke="#7b8790" stroke-width="2"/>`,
    cloth: `${[0, 1, 2].map(i => `<path d="M${-40 + i * 6} ${-14 - i * 18}H${44 + i * 2}L${40 + i * 2} ${-i * 18}H${-44 + i * 6}Z" fill="${['#76abae', '#f2c94c', '#d3e5e6'][i]}"/>`).join('')}`,
    freshener: `${rr(-20, -84, 40, 84, 8, '#e7dccb')}${gloss(-20, -84, 40, 84, 8)}${rr(-20, -62, 40, 34, 2, '#5f7c69')}${rr(-12, -96, 24, 14, 5, C.cream)}<g fill="#bcd4d5">${[[30, -96, 4], [42, -104, 3], [38, -88, 3], [52, -96, 2.5]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}</g>`,
    lamp: `<path d="M-6 0H6L4 -40H-4Z" fill="${C.brass}"/><path d="M-34 -40H34L22 -86H-22Z" fill="#f6efe2"/><ellipse cx="0" cy="-40" rx="34" ry="6" fill="#efe3cd"/>`,
    plant: `${rr(-26, -40, 52, 40, 8, '#e1d6c4')}<g fill="${C.leaf}"><path d="M0 -40C-30 -70 -40 -110 -10 -130C-6 -96 -2 -70 0 -40Z"/><path d="M0 -40C26 -74 44 -100 30 -132C8 -100 2 -70 0 -40Z" fill="${C.leaf2}"/><path d="M0 -40C-8 -80 0 -120 12 -150C18 -110 10 -70 0 -40Z"/></g>`
  };
  const icon = (name, x, y, s = 1, extra = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" ${extra}>${ICON[name] || ''}</g>`;
  const glow = (x, y, r, op = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="url(#hGlow)" opacity="${op}"/>`;
  const label = (x, y, txt, fs = 26) => { const w = String(txt).length * fs * .5, by = y + fs * .98 + 4; return `<g class="fl"><text x="${f1(x)}" y="${f1(by)}" text-anchor="middle" font-family="${FONT}" font-size="${fs}" font-weight="600" fill="${C.char}">${esc(txt)}</text><rect x="${f1(x - Math.min(w, 60) / 2)}" y="${f1(by + fs * .38)}" width="${f1(Math.min(w, 60))}" height="${f1(fs * .13)}" rx="${f1(fs * .065)}" fill="${C.or}"/></g>` };

  /* ---------- the guest room: shared by the hero (in three depth layers) and the building's first space ---------- */
  function guestRoom(o = {}) {
    const P = R.P;
    /* back: shell, window and light, headboard wall, art */
    let back = R.shell({ wall: C.plaster, floor: C.oak, planks: 14 });
    const wn = R.fr(.6, .93, .12, .9, 1);
    back += `<rect x="${f1(wn.x)}" y="${f1(wn.y)}" width="${f1(wn.w)}" height="${f1(wn.h)}" fill="url(#hView)"/>`;
    back += `<g opacity=".55"><path d="M${f1(wn.x)} ${f1(wn.y + wn.h * .6)}q${f1(wn.w * .25)} -18 ${f1(wn.w * .5)} -6t${f1(wn.w * .5)} 4V${f1(wn.y + wn.h * .62)}H${f1(wn.x)}Z" fill="#a9c6c3"/></g>`;
    back += `<rect x="${f1(wn.x)}" y="${f1(wn.y)}" width="${f1(wn.w)}" height="${f1(wn.h)}" fill="none" stroke="${C.char}" stroke-width="7"/><path d="M${f1(wn.x + wn.w / 2)} ${f1(wn.y)}V${f1(wn.y + wn.h)}" stroke="${C.char}" stroke-width="5"/>`;
    back += `<path d="M${f1(wn.x + wn.w * .12)} ${f1(wn.y + wn.h)}L${f1(wn.x + wn.w * .36)} ${f1(wn.y)}H${f1(wn.x + wn.w * .44)}L${f1(wn.x + wn.w * .2)} ${f1(wn.y + wn.h)}Z" fill="#fff" opacity=".2"/>`;
    /* sheer curtains, slightly moving */
    const cur = (X0, X1) => { const f = R.fr(X0, X1, 0, .97, 1); let s = `<g class="cur"><rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" fill="#fbf7ef" opacity=".86"/>`; for (let i = 1; i < 5; i++) s += `<rect x="${f1(f.x + f.w * i / 5 - 3)}" y="${f1(f.y)}" width="6" height="${f1(f.h)}" fill="#e9e0d1" opacity=".7"/>`; return s + '</g>' };
    back += cur(.55, .63) + cur(.9, .985);
    const rod = R.fr(.54, .99, .975, .99, 1); back += `<rect x="${f1(rod.x)}" y="${f1(rod.y)}" width="${f1(rod.w)}" height="6" rx="3" fill="${C.brass}"/>`;
    /* headboard wall in wood slats, two wall lights, a quiet artwork */
    const hb = R.fr(.04, .54, 0, .66, 1);
    back += `<rect x="${f1(hb.x)}" y="${f1(hb.y)}" width="${f1(hb.w)}" height="${f1(hb.h)}" fill="url(#hSlat)"/><rect x="${f1(hb.x)}" y="${f1(hb.y)}" width="${f1(hb.w)}" height="${f1(hb.h)}" fill="url(#hWallShade)"/>`;
    [.1, .48].forEach(X => { const p = P(X, .5, 1); back += glow(p[0], p[1] + 10, 70, .9) + rr(p[0] - 7, p[1] - 4, 14, 22, 5, C.brass) + `<path d="M${f1(p[0] - 16)} ${f1(p[1] + 18)}H${f1(p[0] + 16)}L${f1(p[0] + 10)} ${f1(p[1] + 40)}H${f1(p[0] - 10)}Z" fill="#f6ead3"/>` });
    const art = R.fr(.14, .44, .73, .9, 1);
    back += `<rect x="${f1(art.x - 8)}" y="${f1(art.y - 8)}" width="${f1(art.w + 16)}" height="${f1(art.h + 16)}" fill="#fff" stroke="#d9cdb9" stroke-width="3"/><rect x="${f1(art.x)}" y="${f1(art.y)}" width="${f1(art.w)}" height="${f1(art.h)}" fill="#efe6d6"/><path d="M${f1(art.x + art.w * .16)} ${f1(art.y + art.h)}V${f1(art.y + art.h * .5)}a${f1(art.w * .12)} ${f1(art.w * .12)} 0 0 1 ${f1(art.w * .24)} 0V${f1(art.y + art.h)}Z" fill="#d9b48e"/><circle cx="${f1(art.x + art.w * .7)}" cy="${f1(art.y + art.h * .42)}" r="${f1(art.h * .22)}" fill="${C.or}" opacity=".7"/><path d="M${f1(art.x + art.w * .5)} ${f1(art.y + art.h)}h${f1(art.w * .4)}v${f1(-art.h * .26)}q${f1(-art.w * .2)} -${f1(art.h * .2)} ${f1(-art.w * .4)} 0Z" fill="#bcd4d5"/>`;
    /* morning light falling through the window onto the floor */
    back += `<path class="beam" d="${poly([P(.6, .12, 1), P(.93, .12, 1), P(.82, 0, .38), P(.34, 0, .5)])}" fill="url(#hBeam)" opacity=".55"/>`;
    back += R.floorQ(.05, .58, .28, .98, '#e9dfcf') + R.floorQ(.07, .56, .31, .95, 'none', 'stroke="#d8cab4" stroke-width="4"');
    back += `<path d="${poly([P(.6, .12, 1), P(.93, .12, 1), P(.82, 0, .38), P(.34, 0, .5)])}" fill="#fffaf0" opacity=".12"/>`;
    /* ceiling lights */
    [.3, .7].forEach(X => { const p = P(X, 1, .5); back += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] + 6)}" rx="22" ry="7" fill="#fff8e8"/>` });

    /* mid: bed, nightstands, bench, armchair */
    let mid = '';
    mid += R.shadow(.07, .51, .46, .99, .7);
    mid += R.box(.005, .085, 0, .17, .84, .99, C.wood) + R.box(.495, .575, 0, .17, .84, .99, C.wood);
    [[.045, .17], [.535, .17]].forEach(([X, Y]) => { const p = P(X, Y, .9); mid += glow(p[0], p[1] - 40, 90, .8) + icon('lamp', p[0], p[1], .9) });
    mid += R.box(.09, .49, 0, .07, .5, .99, C.walnut);
    mid += R.box(.095, .485, .07, .17, .51, .98, C.white, { shade: false });
    mid += R.box(.088, .492, .085, .205, .495, .84, '#f6f2ea', { rx: 10 });
    const pil = (X0, X1, Y0, Y1, Dp, c) => { const f = R.fr(X0, X1, Y0, Y1, Dp); return `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" rx="${f1(f.h * .4)}" fill="${c}"/><rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" rx="${f1(f.h * .4)}" fill="url(#hRound)" opacity=".7"/>` };
    mid += pil(.11, .285, .16, .29, .93, '#fff') + pil(.305, .47, .16, .29, .93, '#fff');
    mid += pil(.14, .26, .19, .27, .885, C.sand) + pil(.33, .45, .19, .27, .885, '#bcd4d5');
    mid += R.box(.088, .492, .205, .214, .6, .68, '#cdbb9f', { shade: false });
    const rb = R.fr(.088, .492, .12, .205, .6); mid += `<rect x="${f1(rb.x)}" y="${f1(rb.y)}" width="${f1(rb.w)}" height="${f1(rb.h)}" fill="#c4b092"/>`;
    /* towels folded on the bed: appear with the hero entrance */
    const tw = P(.27, .205, .56); mid += `<g class="hi" style="--hd:.9s">${icon('towels', tw[0], tw[1], .7)}</g>`;
    mid += R.shadow(.12, .46, .38, .48, .5) + R.box(.13, .45, .03, .095, .4, .47, '#cfbfa3') + [.14, .44].map(X => R.box(X - .004, X + .004, 0, .03, .41, .415, C.walnut)).join('');
    /* armchair by the window, with a small brass table */
    mid += R.shadow(.63, .82, .52, .72, .5);
    mid += R.box(.64, .8, .07, .14, .55, .7, C.blue) + R.box(.64, .8, .14, .32, .66, .7, sh(C.blue, -.04)) + R.box(.635, .66, .07, .2, .55, .7, sh(C.blue, -.06)) + R.box(.78, .805, .07, .2, .55, .7, sh(C.blue, -.06));
    mid += R.box(.665, .775, 0, .07, .56, .69, C.walnut);
    mid += R.box(.57, .615, 0, .14, .6, .65, C.brass);
    const cupP = P(.592, .14, .62); mid += icon('cups', cupP[0], cupP[1], .3);
    if (o.slippers !== false) { const sp = P(.53, 0, .43); mid += `<g class="hi" style="--hd:1.3s">${icon('slippers', sp[0], sp[1], .62)}</g>` }

    /* front: wardrobe at the edge of the frame and a side table with amenities close to the camera */
    let front = '';
    const wd = { X0: .83, X1: 1.0, Y1: .9, Dp: .05 };
    front += R.box(wd.X0, wd.X1, 0, wd.Y1, wd.Dp, .26, '#dcc8aa', { side: '#c9b292' });
    const wf = R.fr(wd.X0, wd.X1, 0, wd.Y1, wd.Dp);
    /* inside, shown when the doors open */
    front += `<rect x="${f1(wf.x + 10)}" y="${f1(wf.y + 10)}" width="${f1(wf.w - 20)}" height="${f1(wf.h - 14)}" fill="#8c6f53"/><rect x="${f1(wf.x + 10)}" y="${f1(wf.y + 10)}" width="${f1(wf.w - 20)}" height="${f1(wf.h - 14)}" fill="url(#hWallShade)"/>`;
    [.32, .56].forEach(k => front += `<rect x="${f1(wf.x + 10)}" y="${f1(wf.y + wf.h * k)}" width="${f1(wf.w - 20)}" height="10" fill="#dcc8aa"/>`);
    front += `<path d="M${f1(wf.x + 24)} ${f1(wf.y + wf.h * .1)}H${f1(wf.x + wf.w - 24)}" stroke="${C.brass}" stroke-width="6"/>`;
    front += icon('robe', wf.x + wf.w * .5, wf.y + wf.h * .3, .9);
    o.wardrobe = wf;
    const dw = wf.w / 2;
    front += `<g class="wd wd--a"><rect x="${f1(wf.x)}" y="${f1(wf.y)}" width="${f1(dw)}" height="${f1(wf.h)}" fill="#e2cfb2"/><rect x="${f1(wf.x)}" y="${f1(wf.y)}" width="${f1(dw)}" height="${f1(wf.h)}" fill="url(#hWallShade)"/><rect x="${f1(wf.x + dw - 18)}" y="${f1(wf.y + wf.h * .42)}" width="6" height="${f1(wf.h * .16)}" rx="3" fill="${C.brass}"/></g>`;
    front += `<g class="wd wd--b"><rect x="${f1(wf.x + dw)}" y="${f1(wf.y)}" width="${f1(dw)}" height="${f1(wf.h)}" fill="#dfcbad"/><rect x="${f1(wf.x + dw)}" y="${f1(wf.y)}" width="${f1(dw)}" height="${f1(wf.h)}" fill="url(#hWallShade)"/><rect x="${f1(wf.x + dw + 12)}" y="${f1(wf.y + wf.h * .42)}" width="6" height="${f1(wf.h * .16)}" rx="3" fill="${C.brass}"/></g>`;
    /* side table */
    const tp = P(.11, .24, .06), tb = P(.11, 0, .06);
    front += `<ellipse cx="${f1(tb[0])}" cy="${f1(tb[1] + 6)}" rx="120" ry="18" fill="url(#hShadow)"/><path d="M${f1(tp[0] - 10)} ${f1(tp[1])}V${f1(tb[1])}H${f1(tp[0] + 10)}V${f1(tp[1])}Z" fill="${C.brass}"/><ellipse cx="${f1(tb[0])}" cy="${f1(tb[1])}" rx="60" ry="10" fill="${C.brass}"/>`;
    front += `<ellipse cx="${f1(tp[0])}" cy="${f1(tp[1] + 10)}" rx="150" ry="30" fill="${sh(C.trav, -.12)}"/><ellipse cx="${f1(tp[0])}" cy="${f1(tp[1])}" rx="150" ry="30" fill="url(#hTrav)"/><ellipse cx="${f1(tp[0])}" cy="${f1(tp[1])}" rx="150" ry="30" fill="#fff" opacity=".18"/>`;
    front += `<ellipse cx="${f1(tp[0] + 10)}" cy="${f1(tp[1] - 2)}" rx="110" ry="18" fill="${C.walnut}"/><ellipse cx="${f1(tp[0] + 10)}" cy="${f1(tp[1] - 6)}" rx="104" ry="15" fill="#a47a58"/>`;
    front += `<g class="hi" style="--hd:1.7s">${icon('shampoo', tp[0] - 40, tp[1], .9)}${icon('lotion', tp[0] + 4, tp[1] + 2, .9)}${icon('gel', tp[0] + 46, tp[1], .9)}</g>`;
    return { back, mid, front, wardrobe: wf };
  }

  /* ---------- the other five spaces ---------- */
  function bathRoom() {
    const P = R.P;
    let s = R.shell({ wall: C.marble, wallFill: 'url(#hMarble)', floor: '#ddd4c7', tiles: 8, ceil: '#f7f4ef' });
    const mi = R.fr(.12, .62, .47, .9, 1);
    s += `<rect x="${f1(mi.x - 14)}" y="${f1(mi.y - 14)}" width="${f1(mi.w + 28)}" height="${f1(mi.h + 28)}" rx="16" fill="#fff6e4" filter="url(#hBlur)" opacity=".9"/><rect x="${f1(mi.x)}" y="${f1(mi.y)}" width="${f1(mi.w)}" height="${f1(mi.h)}" rx="12" fill="url(#hMirror)"/>`;
    s += `<g class="mir"><rect x="${f1(mi.x)}" y="${f1(mi.y)}" width="${f1(mi.w * .3)}" height="${f1(mi.h)}" fill="url(#hSheen)" opacity=".7"/></g>`;
    s += R.shadow(.06, .7, .74, .99, .6);
    s += R.box(.08, .66, 0, .34, .79, .99, C.wood) + R.box(.07, .67, .34, .395, .77, 1, C.marble, { front: '#f6f3ee' });
    const df = R.fr(.08, .66, 0, .34, .79); s += `<path d="M${f1(df.x + df.w / 2)} ${f1(df.y + 10)}V${f1(df.y + df.h - 8)}M${f1(df.x + 14)} ${f1(df.y + df.h * .5)}H${f1(df.x + df.w - 14)}" stroke="#946b49" stroke-width="4"/>`;
    const bs = P(.37, .395, .88); s += `<ellipse cx="${f1(bs[0])}" cy="${f1(bs[1])}" rx="92" ry="16" fill="#e6e0d6"/><ellipse cx="${f1(bs[0])}" cy="${f1(bs[1] + 2)}" rx="74" ry="10" fill="#d3ccc0"/>`;
    const fp = P(.37, .395, .96); s += `<path d="M${f1(fp[0])} ${f1(fp[1])}V${f1(fp[1] - 50)}Q${f1(fp[0])} ${f1(fp[1] - 66)} ${f1(fp[0] + 26)} ${f1(fp[1] - 60)}" fill="none" stroke="${C.brass}" stroke-width="8" stroke-linecap="round"/>`;
    const pl = P(.62, .395, .9); s += icon('plant', pl[0], pl[1], .7);
    /* walk-in shower in glass */
    s += R.box(.74, .99, 0, .03, .36, .99, '#e6e0d6');
    const sw = R.fr(.74, .99, 0, .95, .99); s += `<rect x="${f1(sw.x)}" y="${f1(sw.y)}" width="${f1(sw.w)}" height="${f1(sw.h)}" fill="url(#hTile)" opacity=".8"/>`;
    const rh = P(.86, .9, .9); s += `<path d="M${f1(rh[0])} ${f1(rh[1] - 40)}V${f1(rh[1])}" stroke="${C.brass}" stroke-width="5"/><ellipse cx="${f1(rh[0])}" cy="${f1(rh[1])}" rx="34" ry="6" fill="${C.brass}"/>`;
    s += `<path d="${poly([P(.74, 0, .36), P(.74, .95, .36), P(.74, .95, .99), P(.74, 0, .99)])}" fill="#d3e5e6" opacity=".35" stroke="${C.char}" stroke-opacity=".5" stroke-width="3"/>`;
    const gl = R.fr(.74, .99, 0, .95, .36); s += `<rect x="${f1(gl.x)}" y="${f1(gl.y)}" width="${f1(gl.w)}" height="${f1(gl.h)}" fill="#d3e5e6" opacity=".28" stroke="${C.char}" stroke-opacity=".5" stroke-width="4"/><path d="M${f1(gl.x + gl.w * .2)} ${f1(gl.y + gl.h)}L${f1(gl.x + gl.w * .55)} ${f1(gl.y)}" stroke="#fff" stroke-width="16" opacity=".35"/>`;
    /* towel ring on the left wall */
    const tr = P(0, .55, .55); s += `<circle cx="${f1(tr[0] + 30)}" cy="${f1(tr[1])}" r="26" fill="none" stroke="${C.brass}" stroke-width="5"/><path d="M${f1(tr[0] + 8)} ${f1(tr[1] + 10)}h44v90h-44Z" fill="#fff"/><path d="M${f1(tr[0] + 8)} ${f1(tr[1] + 80)}h44" stroke="#d9cdb9" stroke-width="6"/>`;
    return s;
  }
  function loungeRoom() {
    const P = R.P;
    let s = R.shell({ wall: '#ece3d4', floor: '#c9a67e', planks: 12 });
    const pn = R.fr(.06, .66, 0, 1, 1); s += `<rect x="${f1(pn.x)}" y="${f1(pn.y)}" width="${f1(pn.w)}" height="${f1(pn.h)}" fill="#cfa77d"/>`;
    for (let i = 1; i < 12; i++) s += `<rect x="${f1(pn.x + pn.w * i / 12 - 2)}" y="${f1(pn.y)}" width="4" height="${f1(pn.h)}" fill="#b88d63" opacity=".7"/>`;
    s += `<rect x="${f1(pn.x)}" y="${f1(pn.y)}" width="${f1(pn.w)}" height="${f1(pn.h)}" fill="url(#hWallShade)"/>`;
    const sl = R.fr(.12, .6, .62, .64, 1); s += `<rect x="${f1(sl.x)}" y="${f1(sl.y)}" width="${f1(sl.w)}" height="14" fill="${C.walnut}"/>`;
    [0, 1, 2, 3, 4].forEach(i => s += icon('cups', sl.x + 50 + i * (sl.w - 100) / 4, sl.y, .36));
    const pe = P(.36, 1, .78); s += `<path d="M${f1(pe[0])} ${f1(pe[1])}V${f1(pe[1] + 120)}" stroke="${C.char}" stroke-width="2"/>` + glow(pe[0], pe[1] + 150, 110, .8) + `<path d="M${f1(pe[0] - 34)} ${f1(pe[1] + 150)}Q${f1(pe[0])} ${f1(pe[1] + 104)} ${f1(pe[0] + 34)} ${f1(pe[1] + 150)}Z" fill="${C.brass}"/>`;
    s += R.shadow(.08, .66, .76, .99, .6);
    s += R.box(.1, .62, 0, .34, .8, .99, C.walnut);
    const cf = R.fr(.1, .62, 0, .34, .8); [.25, .5, .75].forEach(k => s += `<path d="M${f1(cf.x + cf.w * k)} ${f1(cf.y + 8)}V${f1(cf.y + cf.h - 8)}" stroke="#73513a" stroke-width="3"/>`); [.12, .37, .63, .88].forEach(k => s += rr(cf.x + cf.w * k - 3, cf.y + cf.h * .35, 6, 30, 3, C.brass));
    s += R.box(.09, .63, .34, .36, .79, 1, '#e9e1d4');
    /* capsule machine with its light, and a kettle */
    s += R.box(.14, .24, .36, .53, .85, .96, C.char);
    const mf = R.fr(.14, .24, .36, .53, .85); s += `<rect x="${f1(mf.x + mf.w * .25)}" y="${f1(mf.y + mf.h * .5)}" width="${f1(mf.w * .5)}" height="${f1(mf.h * .35)}" fill="#1f262c"/><circle class="led" cx="${f1(mf.x + mf.w * .5)}" cy="${f1(mf.y + 16)}" r="5" fill="${C.or}"/>`;
    const kp = P(.27, .36, .93); s += `<path d="M${f1(kp[0] - 22)} ${f1(kp[1])}L${f1(kp[0] - 18)} ${f1(kp[1] - 54)}H${f1(kp[0] + 18)}L${f1(kp[0] + 22)} ${f1(kp[1])}Z" fill="#dfe3e4"/><path d="M${f1(kp[0] + 18)} ${f1(kp[1] - 44)}q20 4 14 30" fill="none" stroke="#c5cbcd" stroke-width="5"/>`;
    /* the tray where the welcome set comes together */
    s += R.box(.3, .58, .36, .375, .82, .97, '#c79f74');
    const st = P(.36, .44, .86); s += `<g class="stm" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0"><path d="M${f1(st[0] - 10)} ${f1(st[1])}q-10 -18 0 -36t0 -36"/><path d="M${f1(st[0] + 10)} ${f1(st[1] - 6)}q-10 -18 0 -36t0 -36"/></g>`;
    /* seating */
    s += R.floorQ(.6, .98, .4, .9, '#e8decd');
    s += R.shadow(.66, .95, .5, .75, .5) + R.box(.67, .93, .07, .15, .52, .72, C.sand) + R.box(.67, .93, .15, .34, .68, .72, sh(C.sand, -.05)) + R.box(.66, .69, .07, .22, .52, .72, sh(C.sand, -.08)) + R.box(.91, .94, .07, .22, .52, .72, sh(C.sand, -.08));
    s += R.box(.7, .9, 0, .08, .4, .48, C.trav, { front: 'url(#hTrav)' });
    const vp = P(.8, .08, .44); s += icon('plant', vp[0], vp[1], .45);
    return s;
  }
  function suiteRoom(o) {
    const P = R.P;
    let s = R.shell({ wall: '#efe7da', floor: '#d9cbb6', ceil: '#f6f1e8' });
    const hb = R.fr(.18, .82, 0, .62, 1); s += `<rect x="${f1(hb.x)}" y="${f1(hb.y)}" width="${f1(hb.w)}" height="${f1(hb.h)}" rx="20" fill="#d9cdb9"/>`;
    for (let i = 1; i < 8; i++) s += `<path d="M${f1(hb.x + hb.w * i / 8)} ${f1(hb.y + 16)}V${f1(hb.y + hb.h - 16)}" stroke="#c9bba3" stroke-width="5"/>`;
    s += `<rect x="${f1(hb.x)}" y="${f1(hb.y)}" width="${f1(hb.w)}" height="${f1(hb.h)}" rx="20" fill="url(#hWallShade)"/>`;
    [.12, .88].forEach(X => { const p = P(X, .55, 1); s += glow(p[0], p[1], 80, .8) });
    s += R.box(.08, .17, 0, .16, .84, .99, C.walnut) + R.box(.83, .92, 0, .16, .84, .99, C.walnut);
    [.125, .875].forEach(X => { const p = P(X, .16, .9); s += icon('lamp', p[0], p[1], .8) });
    s += R.shadow(.18, .82, .44, .99, .7);
    /* the bed, layer by layer: each layer rises when the space is active */
    const L = o.layers, LX = AR ? .12 : .88;
    const layer = (ly, html, name, Y) => { let tag = ''; if (name) { const p = P(LX, Y, .47); tag = `<g class="bln">${label(p[0], p[1] - 22, name, 24)}</g>` } return `<g class="bl" style="--ly:${ly}px">${html}${tag}</g>` };
    s += layer(0, R.box(.2, .8, 0, .08, .46, .99, C.walnut));
    s += layer(-20, R.box(.205, .795, .08, .19, .47, .98, '#fbf9f4', { shade: false }));
    s += layer(-110, R.box(.205, .795, .19, .205, .47, .98, '#fff', { top: 'url(#hQuilt)' }), L[2], .2);
    s += layer(-190, R.box(.2, .8, .205, .225, .465, .985, '#f3efe8'));
    s += layer(-270, R.box(.195, .805, .225, .26, .46, .82, '#ebe4d8', { rx: 10 }) + R.box(.195, .805, .26, .265, .58, .66, C.sand, { shade: false }), L[0], .25);
    const pil = (X0, X1, c) => { const f = R.fr(X0, X1, .225, .36, .93); return `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" rx="${f1(f.h * .4)}" fill="${c}"/><rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" rx="${f1(f.h * .4)}" fill="url(#hRound)" opacity=".7"/>` };
    s += layer(-340, pil(.22, .4, '#fff') + pil(.41, .59, '#fff') + pil(.6, .78, '#fff'), L[1], .33);
    /* the valet stand with robe and towels */
    const vs = P(.9, 0, .5), vt = P(.9, .62, .5);
    s += `<ellipse cx="${f1(vs[0])}" cy="${f1(vs[1])}" rx="70" ry="12" fill="url(#hShadow)"/><path d="M${f1(vs[0])} ${f1(vs[1])}V${f1(vt[1])}M${f1(vs[0] - 40)} ${f1(vs[1])}H${f1(vs[0] + 40)}" stroke="${C.brass}" stroke-width="6"/>`;
    return s;
  }
  function kitchenRoom() {
    const P = R.P;
    let s = R.shell({ wall: '#f1ece3', floor: '#d6cdbf', tiles: 7 });
    const bs = R.fr(.04, .74, .38, .6, 1); s += `<rect x="${f1(bs.x)}" y="${f1(bs.y)}" width="${f1(bs.w)}" height="${f1(bs.h)}" fill="url(#hTile)"/>`;
    s += R.box(.05, .6, .6, .88, .9, 1, '#e3d4bc');
    const uc = R.fr(.05, .6, .6, .88, .9); [1, 2, 3].forEach(i => s += `<path d="M${f1(uc.x + uc.w * i / 4)} ${f1(uc.y + 6)}V${f1(uc.y + uc.h - 6)}" stroke="#cdbb9f" stroke-width="3"/>`); [0, 1, 2, 3].forEach(i => s += rr(uc.x + uc.w * (i + .5) / 4 - 16, uc.y + uc.h - 22, 32, 5, 2.5, C.brass));
    const hd = P(.4, .88, .9); s += `<path d="M${f1(hd[0] - 60)} ${f1(hd[1])}h120l-24 -40h-72Z" fill="#dcdfe0"/>`;
    s += R.shadow(.04, .76, .76, .99, .6);
    s += R.box(.05, .74, 0, .34, .8, .99, '#e8dcc8') + R.box(.04, .75, .34, .37, .79, 1, '#bfb3a2');
    const cf = R.fr(.05, .74, 0, .34, .8);
    o5.counter = cf;
    /* drawers (left), cupboards, washing machine (right) */
    const dW = cf.w * .3;
    s += `<rect x="${f1(cf.x + 6)}" y="${f1(cf.y + 6)}" width="${f1(dW - 6)}" height="${f1(cf.h - 12)}" fill="#7a6553"/>`;
    for (let i = 0; i < 3; i++) { const dy = cf.y + 6 + i * (cf.h - 12) / 3, dh = (cf.h - 12) / 3 - 6; s += `<g class="dr" style="--dd:${i * .12}s"><rect x="${f1(cf.x + 6)}" y="${f1(dy)}" width="${f1(dW - 6)}" height="${f1(dh)}" rx="4" fill="#efe4d2" stroke="#d6c7ae" stroke-width="2"/>${rr(cf.x + dW / 2 - 22, dy + dh / 2 - 3, 44, 6, 3, C.brass)}</g>` }
    [.42, .58].forEach(k => s += `<rect x="${f1(cf.x + cf.w * (k - .08))}" y="${f1(cf.y + 8)}" width="${f1(cf.w * .155)}" height="${f1(cf.h - 16)}" rx="4" fill="#efe4d2" stroke="#d6c7ae" stroke-width="2"/>`);
    const wm = { x: cf.x + cf.w * .72, y: cf.y + 10, w: cf.w * .25, h: cf.h - 20 };
    s += `<rect x="${f1(wm.x)}" y="${f1(wm.y)}" width="${f1(wm.w)}" height="${f1(wm.h)}" rx="8" fill="#f7f6f3" stroke="#dcd7cd" stroke-width="2"/><circle cx="${f1(wm.x + wm.w / 2)}" cy="${f1(wm.y + wm.h * .58)}" r="${f1(Math.min(wm.w, wm.h) * .3)}" fill="#cfdcdd" stroke="#b7c2c4" stroke-width="6"/>`;
    const sk = P(.5, .37, .9); s += `<ellipse cx="${f1(sk[0])}" cy="${f1(sk[1])}" rx="70" ry="10" fill="#9fa6a8"/><path d="M${f1(sk[0])} ${f1(sk[1] - 4)}v-50q0 -16 22 -14" fill="none" stroke="#a9b1b3" stroke-width="7"/>`;
    s += R.box(.78, .97, 0, .88, .78, 1, '#eceae6');
    const ff = R.fr(.78, .97, 0, .88, .78); s += `<path d="M${f1(ff.x + 4)} ${f1(ff.y + ff.h * .36)}H${f1(ff.x + ff.w - 4)}" stroke="#d4d1cb" stroke-width="3"/>` + rr(ff.x + 14, ff.y + 30, 6, 60, 3, '#b9b4ab') + rr(ff.x + 14, ff.y + ff.h * .36 + 20, 6, 80, 3, '#b9b4ab');
    return s;
  }
  const o5 = {};
  function serviceRoom() {
    const P = R.P;
    let s = R.shell({ wall: '#dfe7e4', floor: '#cfcac1', ceil: '#eef2f0' });
    const rk = R.fr(.04, .52, 0, .9, 1);
    s += `<rect x="${f1(rk.x)}" y="${f1(rk.y)}" width="${f1(rk.w)}" height="${f1(rk.h)}" fill="#d3dcd9"/>`;
    [0, .25, .5, .75].forEach((k, j) => { const y2 = rk.y + rk.h * k + rk.h * .2; s += `<rect x="${f1(rk.x)}" y="${f1(y2)}" width="${f1(rk.w)}" height="10" fill="${C.char}"/>`; for (let i = 0; i < 6; i++) { const x2 = rk.x + 24 + i * (rk.w - 48) / 6; s += j % 2 ? rr(x2, y2 - 54, 60, 54, 6, ['#fff', '#f2ede4'][i % 2], 'stroke="#e3dbcd" stroke-width="2"') : rr(x2 + 10, y2 - 66, 34, 66, 8, ['#d3e5e6', '#fbf8f2', '#f2c94c', '#76abae'][i % 4]) } });
    s += `<path d="M${f1(rk.x)} ${f1(rk.y)}V${f1(rk.y + rk.h)}M${f1(rk.x + rk.w)} ${f1(rk.y)}V${f1(rk.y + rk.h)}" stroke="${C.char}" stroke-width="10"/>`;
    s += R.shadow(.6, .95, .7, .99, .5) + R.box(.62, .78, 0, .3, .8, .98, '#9fb8b9') + R.box(.8, .96, 0, .3, .8, .98, '#c9b79c');
    /* the housekeeping trolley, parked to the side until the space is active */
    const cb = P(.5, 0, .28), sc = R.s(.28);
    const W = 520 * sc, Hh = 380 * sc, x0 = cb[0] - W / 2, y0 = cb[1] - Hh;
    let cart = `<ellipse cx="${f1(cb[0])}" cy="${f1(cb[1] + 6)}" rx="${f1(W * .62)}" ry="${f1(24 * sc)}" fill="url(#hShadow)"/>`;
    cart += rr(x0, y0, W * .7, Hh * .92, 10, '#3b4650') + rr(x0 + 10, y0 + 10, W * .7 - 20, Hh * .92 - 20, 6, '#4a5763');
    [.3, .62].forEach(k => cart += `<rect x="${f1(x0 + 8)}" y="${f1(y0 + Hh * k)}" width="${f1(W * .7 - 16)}" height="10" fill="#303941"/>`);
    for (let i = 0; i < 4; i++) cart += rr(x0 + 22 + i * W * .16, y0 + Hh * .3 - 70 * sc, 70 * sc, 70 * sc, 6, i % 2 ? '#fff' : '#f2ede4');
    for (let i = 0; i < 5; i++) cart += rr(x0 + 24 + i * W * .125, y0 + Hh * .62 - 80 * sc, 46 * sc, 80 * sc, 8, ['#d3e5e6', '#fbf8f2', '#f2c94c', '#76abae', '#e7dccb'][i]);
    cart += `<path d="M${f1(x0 + W * .7)} ${f1(y0 + 20)}h${f1(W * .3)}v${f1(Hh * .75)}h${f1(-W * .3)}" fill="#e7dccb" stroke="#d6c8b1" stroke-width="3"/>`;
    cart += `<path d="M${f1(x0 - 30)} ${f1(y0 - 10)}V${f1(y0 + Hh * .5)}" stroke="${C.char}" stroke-width="10" stroke-linecap="round"/><path d="M${f1(x0 - 30)} ${f1(y0 - 10)}h40" stroke="${C.char}" stroke-width="10" stroke-linecap="round"/>`;
    [x0 + 30, x0 + W * .7 - 30, x0 + W - 30].forEach(cx => cart += `<circle cx="${f1(cx)}" cy="${f1(cb[1] - 4)}" r="${f1(18 * sc + 4)}" fill="${C.char}"/>`);
    s += `<g class="cart">${cart}</g>`;
    o6.cart = { x: cb[0], y: y0 };
    return s;
  }
  const o6 = {};
  function lobby() {
    /* 2840 x 920: the ground floor, same scale as the rooms */
    let s = `<rect width="2840" height="920" fill="#efe6d8"/><rect width="2840" height="920" fill="url(#hWallShade)"/>`;
    s += `<rect y="700" width="2840" height="220" fill="#d9cbb5"/><path d="M0 700H2840" stroke="#c9b89c" stroke-width="4"/>`;
    for (let i = 0; i < 22; i++) s += `<rect x="${200 + i * 110}" y="120" width="70" height="580" fill="#cda67b" opacity=".9"/>`;
    s += `<rect x="160" y="110" width="2500" height="20" fill="#b98a5f"/>`;
    [700, 1420, 2140].forEach(x => s += `<path d="M${x} 0V180" stroke="${C.char}" stroke-width="3"/>` + glow(x, 230, 160, .9) + `<ellipse cx="${x}" cy="210" rx="70" ry="22" fill="${C.brass}"/>`);
    s += `<ellipse cx="1420" cy="760" rx="520" ry="40" fill="url(#hShadow)"/><rect x="1000" y="500" width="840" height="250" rx="10" fill="url(#hTrav)"/><rect x="1000" y="500" width="840" height="250" fill="url(#hWallShade)"/><rect x="980" y="480" width="880" height="28" rx="6" fill="${C.walnut}"/>`;
    s += `<rect x="1360" y="560" width="120" height="120" rx="60" fill="${C.or}" opacity=".9"/><path d="M1390 640q30 -60 60 0" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`;
    s += icon('plant', 520, 760, 2.4) + icon('plant', 2320, 760, 2.4);
    s += `<rect x="1980" y="600" width="260" height="110" rx="24" fill="${C.blue}"/><rect x="1980" y="560" width="260" height="60" rx="24" fill="${sh(C.blue, -.06)}"/><rect x="620" y="600" width="260" height="110" rx="24" fill="${C.sand}"/><rect x="620" y="560" width="260" height="60" rx="24" fill="${sh(C.sand, -.06)}"/>`;
    return s;
  }

  /* ---------- building ---------- */
  const B = { x: 760, w: 880, t: 14, mid: 12, cw: 420, ch: 270, slab: 16 };
  const COLX = [B.x + B.t, B.x + B.t + B.cw + B.mid];
  const ROWY = [196, 196 + 270 + 16, 196 + 2 * (270 + 16)];
  const LOBBY = { x: B.x + B.t, y: ROWY[2] + 270 + 16, w: B.cw * 2 + B.mid, h: 276 };
  const GY = LOBBY.y + LOBBY.h;
  /* stations snake down from the top, starting on the reading side */
  const CELLS = [[1, 0], [0, 0], [0, 1], [1, 1], [1, 2], [0, 2]].map(([c, r]) => { const col = AR ? c : 1 - c; return { x: COLX[col], y: ROWY[r], w: B.cw, h: B.ch } });

  /* products of each space: icon names in the same order as HD.SPACES[i].p (entries without a short label stay off-scene) */
  const IC = [['slippers', 'tissue', 'laundry', 'sewing', 'shoeshine', 'penpad'], ['shampoo', 'conditioner', 'gel', 'lotion', 'soap', 'dental', 'shaving', 'comb'], ['coffee', 'tea', 'capsules', 'sugar', 'cups', 'kit'], ['towels', 'robe'], ['roll', 'dishsoap', 'detergent', 'daily', 'turnkit'], ['spray', 'disinfect', 'gloves', 'wastebag', 'cloth', 'freshener']];
  /* where each product lives in its room: [X, Y, Dp, scale, hiddenUntilActive] */
  function homes(i) {
    const P = R.P;
    if (i === 0) { const w = guest.wf; return [[P(.53, 0, .43), .62], [P(.045, .17, .92), .36], [[w.x + w.w * .3, w.y + w.h * .56], .5, 1], [[w.x + w.w * .7, w.y + w.h * .56], .45, 1], [[w.x + w.w * .5, w.y + w.h * .32], .45, 1], [P(.535, .17, .92), .34]] }
    if (i === 1) return [.14, .2, .26, .32, .45, .52, .56, .61].map((X, k) => [P(X, .395, .86 - (k % 2) * .03), .42]);
    if (i === 2) return [[P(.34, .375, .9), .4], [P(.4, .375, .9), .36], [P(.46, .375, .9), .4], [P(.52, .375, .9), .36], [P(.56, .375, .88), .36], [P(.45, 0, .2), .5, 1]];
    if (i === 3) return [[P(.9, .5, .5), .7], [P(.9, .62, .5), .9]];
    if (i === 4) { const cf = o5.counter; return [[[cf.x + cf.w * .15, cf.y + cf.h * .3], .4, 1], [P(.56, .37, .9), .4], [[cf.x + cf.w * .85, cf.y + cf.h * .2], .45], [[cf.x + cf.w * .15, cf.y + cf.h * .64], .4, 1], [[cf.x + cf.w * .15, cf.y + cf.h * .96], .4, 1]] }
    return [0, 1, 2, 3, 4, 5].map(k => [[o6.cart.x - 160 + k * 60, o6.cart.y + 70 + (k % 2) * 30], .34, 0]);
  }
  /* float targets: a row at the front of the room, or an arc above the trolley */
  function targets(i, n) {
    if (i === 5) return Array.from({ length: n }, (_, k) => { const a = Math.PI * (1.05 + k / (n - 1) * .9); return [700 + Math.cos(a) * 470, 470 + Math.sin(a) * 250] });
    if (i === 3) return [[400, 700], [560, 700]].map(([x, y]) => [AR ? x : RW - x, y]);
    const gap = Math.min(170, 1080 / Math.max(1, n - 1));
    return Array.from({ length: n }, (_, k) => [700 + (k - (n - 1) / 2) * gap, 735]);
  }
  const guest = {};
  function floats(i) {
    const sp = D.SPACES[i], list = sp.p.map((p, k) => ({ short: AR ? p[2] : p[3], icon: IC[i][k] })).filter(x => x.short && x.icon);
    const H = homes(i), T = targets(i, list.length);
    let s = `<ellipse class="fplinth" cx="${f1(i === 5 ? 700 : 700)}" cy="${i === 5 ? 520 : 760}" rx="${i === 5 ? 520 : 620}" ry="${i === 5 ? 120 : 60}" fill="url(#hPlinth)"/>`;
    const alt = list.length > 6;
    list.forEach((it, k) => {
      const [hp, hk, hid] = H[k] || [[700, 700], .4], [fx, fy] = T[k];
      const sc = i === 5 ? .9 : (list.length > 6 ? .82 : 1);
      const dx = hp[0] - fx, dy = hp[1] - fy, kk = hk / sc;
      const ly = fy + 22 + (alt && k % 2 ? 50 : 0);
      s += `<g class="fp${hid ? ' hid' : ''}" style="--i:${k};--dx:${f1(dx)}px;--dy:${f1(dy)}px;--k:${f1(kk)};transform-origin:${f1(fx)}px ${f1(fy)}px">${icon(it.icon, fx, fy, sc)}${label(fx, ly, it.short, i === 5 ? 24 : list.length > 5 ? 22 : 26)}</g>`;
    });
    return s;
  }

  const nest = (c, inner, cls = '', vw = RW, vh = RH) => `<svg class="cellsvg ${cls}" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" viewBox="0 0 ${vw} ${vh}" overflow="hidden">${inner}</svg>`;

  function palm(x, y, s = 1, flip = 1) {
    let p = `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><path d="M0 0C6 -60 -4 -130 14 -200" fill="none" stroke="#a88d6c" stroke-width="10" stroke-linecap="round"/>`;
    [[-70, -10], [-40, -50], [10, -60], [60, -30], [80, 10], [-80, 20]].forEach(([a, b], k) => p += `<path d="M14 -200Q${14 + a * .5} ${-200 + b - 30} ${14 + a} ${-200 + b + 10}Q${14 + a * .5} ${-200 + b - 12} 14 -200Z" fill="${k % 2 ? C.leaf2 : C.leaf}"/>`);
    return p + '</g>';
  }
  function facadePanel(c, k, lit) {
    const x = c.x - 6, w = c.w + 12, y = c.y, h = c.h;
    const wx = x + w * .13, ww = w * .74, wy = y + h * .1, wh = h * .78;
    let s = `<g class="fc" data-c="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#hTravF)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#hWallShade)"/>`;
    s += `<rect x="${x}" y="${y}" width="${w * .06}" height="${h}" fill="#d9ccb6"/><rect x="${x + w * .94}" y="${y}" width="${w * .06}" height="${h}" fill="#cfc1a9"/>`;
    s += `<rect x="${f1(wx - 6)}" y="${f1(wy - 6)}" width="${f1(ww + 12)}" height="${f1(wh + 12)}" fill="${C.char}"/><rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="${lit ? 'url(#hGlassW)' : 'url(#hGlass)'}"/>`;
    s += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww * .12)}" height="${f1(wh)}" fill="#f6efe2" opacity="${lit ? .8 : .45}"/><rect x="${f1(wx + ww * .88)}" y="${f1(wy)}" width="${f1(ww * .12)}" height="${f1(wh)}" fill="#f6efe2" opacity="${lit ? .8 : .45}"/>`;
    s += `<path d="M${f1(wx + ww / 2)} ${f1(wy)}V${f1(wy + wh)}" stroke="${C.char}" stroke-width="3"/><path d="M${f1(wx + ww * .2)} ${f1(wy + wh)}L${f1(wx + ww * .5)} ${f1(wy)}H${f1(wx + ww * .62)}L${f1(wx + ww * .32)} ${f1(wy + wh)}Z" fill="#fff" opacity=".16"/>`;
    s += `<rect x="${f1(x + w * .08)}" y="${f1(y + h * .62)}" width="${f1(w * .84)}" height="${f1(h * .28)}" fill="#d3e5e6" opacity=".42" stroke="#fff" stroke-opacity=".6"/><rect x="${f1(x + w * .04)}" y="${f1(y + h * .9)}" width="${f1(w * .92)}" height="${f1(h * .1)}" fill="#cbbda5"/>`;
    s += `<rect x="${f1(x + w * (k % 2 ? .1 : .7))}" y="${f1(y + h * .8)}" width="${f1(w * .2)}" height="${f1(h * .1)}" fill="#bfae94"/><g fill="${C.leaf}"><circle cx="${f1(x + w * (k % 2 ? .15 : .75))}" cy="${f1(y + h * .79)}" r="10"/><circle cx="${f1(x + w * (k % 2 ? .2 : .8))}" cy="${f1(y + h * .76)}" r="13" fill="${C.leaf2}"/><circle cx="${f1(x + w * (k % 2 ? .25 : .85))}" cy="${f1(y + h * .79)}" r="9"/></g>`;
    return s + '</g>';
  }

  function scene() {
    const W0 = -2600, W1 = 5000;
    let s = `<rect x="${W0}" y="-1400" width="${W1 - W0}" height="${GY + 1400}" fill="url(#hSky)"/><circle cx="1960" cy="260" r="420" fill="url(#hSun)"/>`;
    s += `<g fill="#fff" opacity=".55"><ellipse cx="420" cy="320" rx="160" ry="26"/><ellipse cx="520" cy="300" rx="90" ry="22"/><ellipse cx="2160" cy="520" rx="200" ry="24"/><ellipse cx="-300" cy="560" rx="220" ry="26"/><ellipse cx="3000" cy="300" rx="180" ry="22"/></g>`;
    /* distant city and hills */
    s += `<path d="M${W0} ${GY - 160}Q-400 ${GY - 300} 300 ${GY - 200}T1500 ${GY - 230}T2900 ${GY - 180}T${W1} ${GY - 220}V${GY}H${W0}Z" fill="#c9dcdc" opacity=".7"/>`;
    [[-900, 300, 260], [-560, 220, 380], [-260, 160, 240], [240, 260, 300], [2000, 200, 330], [2280, 280, 220], [2640, 180, 420], [3000, 260, 280]].forEach(([x, w, h]) => s += `<rect x="${x}" y="${GY - h}" width="${w}" height="${h}" fill="#bcd2d3" opacity=".75"/><rect x="${x}" y="${GY - h}" width="${w}" height="${h}" fill="url(#hWallShade)" opacity=".5"/>`);
    s += `<rect x="${W0}" y="${GY}" width="${W1 - W0}" height="900" fill="#e8dfd0"/><path d="M${W0} ${GY + 70}H${W1}" stroke="#d9cbb5" stroke-width="4"/><rect x="${W0}" y="${GY + 140}" width="${W1 - W0}" height="80" fill="#d6dcd8"/>`;
    for (let i = -40; i < 70; i++) s += `<path d="M${i * 70} ${GY}l-30 70" stroke="#ddd1bf" stroke-width="2"/>`;
    /* building shell */
    s += `<ellipse cx="${B.x + B.w / 2}" cy="${GY + 20}" rx="${B.w * .7}" ry="40" fill="url(#hShadow)"/>`;
    s += `<rect x="${B.x}" y="150" width="${B.w}" height="${GY - 150}" fill="#3b4650"/>`;
    CELLS.forEach((c, i) => s += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" fill="#efe6d8"/>`);
    /* rooms */
    const g = guestRoom({ slippers: false }); guest.wf = g.wardrobe;
    const ROOMS = [g.back + g.mid + g.front, bathRoom(), loungeRoom(), suiteRoom({ layers: D.SPACES[3].p.slice(2, 5).map(p => AR ? p[2] : p[3]) }), kitchenRoom(), serviceRoom()];
    s += CELLS.map((c, i) => `<g class="hz" data-z="${i}">${nest(c, ROOMS[i] + floats(i))}</g>`).join('');
    s += nest(LOBBY, lobby(), 'lobby', 2840, 920);
    /* slabs and walls drawn over the cells, like a section drawing */
    [ROWY[0] - 16, ROWY[1] - 16, ROWY[2] - 16, LOBBY.y - 16].forEach(y => s += `<rect x="${B.x}" y="${y}" width="${B.w}" height="16" fill="#3b4650"/><rect x="${B.x}" y="${y}" width="${B.w}" height="3" fill="#56636e"/>`);
    s += `<rect x="${B.x}" y="150" width="${B.t}" height="${GY - 150}" fill="#3b4650"/><rect x="${B.x + B.w - B.t}" y="150" width="${B.t}" height="${GY - 150}" fill="#3b4650"/><rect x="${B.x + B.t + B.cw}" y="${ROWY[0]}" width="${B.mid}" height="${LOBBY.y - ROWY[0] - 16}" fill="#3b4650"/>`;
    /* roof: parapet, pergola, planting */
    s += `<rect x="${B.x - 10}" y="140" width="${B.w + 20}" height="24" fill="#cfc1a9"/><rect x="${B.x - 10}" y="140" width="${B.w + 20}" height="4" fill="#e6dac7"/>`;
    for (let i = 0; i < 12; i++) s += `<rect x="${B.x + 180 + i * 22}" y="70" width="8" height="70" fill="#b98a5f"/>`;
    s += `<rect x="${B.x + 170}" y="64" width="270" height="10" fill="#9e7350"/><rect x="${B.x + 620}" y="96" width="120" height="44" fill="#d9ccb6"/>` + [B.x + 80, B.x + 520, B.x + 800].map(x => `<g fill="${C.leaf}"><circle cx="${x}" cy="128" r="18"/><circle cx="${x + 22}" cy="122" r="22" fill="${C.leaf2}"/><circle cx="${x + 44}" cy="130" r="16"/></g>`).join('');
    /* ground-floor glazing and canopy */
    s += `<g class="lobbyglass"><rect x="${LOBBY.x}" y="${LOBBY.y}" width="${LOBBY.w}" height="${LOBBY.h}" fill="#bcd4d5" opacity=".28"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${LOBBY.x + i * LOBBY.w / 6 - 3}" y="${LOBBY.y}" width="6" height="${LOBBY.h}" fill="#303941"/>`).join('')}</g>`;
    s += `<rect x="${B.x + B.w / 2 - 170}" y="${LOBBY.y + 28}" width="340" height="16" fill="${C.char}"/><rect x="${B.x + B.w / 2 - 34}" y="${LOBBY.y + 4}" width="68" height="24" rx="4" fill="${C.or}"/>`;
    /* facade, panel by panel; the first room stays open: the camera has just left it */
    s += `<g id="hbFacade">${CELLS.map((c, k) => k === 0 ? '' : facadePanel(c, k, k % 3 === 1)).join('')}</g>`;
    s += palm(B.x - 120, GY + 40, 1.3) + palm(B.x - 260, GY + 60, 1.05, -1) + palm(B.x + B.w + 120, GY + 40, 1.3, -1) + palm(B.x + B.w + 270, GY + 70, 1, 1);
    s += `<g fill="${C.leaf2}">${[B.x - 360, B.x - 60, B.x + B.w + 30, B.x + B.w + 330].map(x => `<rect x="${x}" y="${GY + 10}" width="160" height="30" rx="15"/>`).join('')}</g>`;
    /* cell tags: visible on the whole building, clickable */
    s += CELLS.map((c, i) => { const tx = AR ? c.x + c.w - 16 : c.x + 16, nm = t(D.SPACES[i].t), w = nm.length * 6.2 + 26, x0 = AR ? tx - w : tx, y = c.y + 30, an = AR ? 'end' : 'start', d = AR ? -1 : 1;
      return `<g class="ctag" data-go="${i}" style="cursor:pointer"><rect x="${f1(x0 - 8)}" y="${c.y + 10}" width="${f1(w + 16)}" height="34" fill="#fff" fill-opacity="0"/>`
        + `<text x="${tx}" y="${y}" text-anchor="${an}" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="${C.or}">${pad(i + 1)}</text>`
        + `<text x="${tx + d * 22}" y="${y}" text-anchor="${an}" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.char}">${esc(nm)}</text>`
        + `<rect class="ctag__u" x="${f1(x0)}" y="${y + 6}" width="${f1(w)}" height="2" rx="1" fill="${C.or}"/></g>` }).join('');
    return s;
  }

  /* ---------- the hero room, in three depth layers ---------- */
  function heroArt(cls) {
    const g = guestRoom({});
    const L = (k, inner) => `<div class="hl hl${k}"><svg viewBox="0 0 ${RW} ${RH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg></div>`;
    return `<div class="hr ${cls}">${L(0, g.back)}${L(1, g.mid)}${L(2, g.front)}<div class="hr__sun"></div></div>`;
  }

  /* ---------- controller ---------- */
  let stage, svg, frame, cur = -1, arrived = -1, A = 1.6, desktop = false, keys = null, camNow = null;
  const P1 = .085, P2 = .14, P3 = .23;
  const cellC = c => [c.x + c.w / 2, c.y + c.h / 2];
  function computeKeys() {
    const r = svg.getBoundingClientRect(); A = r.width / Math.max(1, r.height) || 1.6;
    const c0 = CELLS[0], side = AR ? 1 : -1;
    const ext = desktop ? Math.max(1260, 1420 * A) : Math.max(1100, 1400 * A);
    keys = {
      hero: [c0.x + c0.w / 2, c0.y + c0.h / 2, Math.min(c0.w, c0.h * A)],
      ext: [B.x + B.w / 2 + (desktop ? side * ext * .16 : 0), 700 + (desktop ? 40 : 0), ext],
      open: [B.x + B.w / 2 + (desktop ? side * ext * .13 : 0), 720, ext * .9],
      st: CELLS.map(c => { const [cx, cy] = cellC(c); if (!desktop) return [cx, cy, Math.max(c.w * 1.04, c.h * 1.06 * A)]; const w = Math.max(c.w / .6, c.h * 1.2 * A); return [cx + side * w * .18, cy + w / A * .04, w] })
    };
  }
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * k)];
  function setCam(k) {
    camNow = k; const w = k[2], h = w / A;
    svg.setAttribute('viewBox', `${f1(k[0] - w / 2)} ${f1(k[1] - h / 2)} ${f1(w)} ${f1(h)}`);
    svg.classList.toggle('zoomed', w < 900);
  }
  function setFacade(fo) {
    $$('.fc', svg).forEach((el, j) => { const k = clamp((fo - j * .09) / .55), e = ease(k); el.style.opacity = f1(1 - e); el.style.transform = e ? `translateY(${f1(-e * 40)}px) scale(${f1(1 + e * .06)})` : ''; el.style.visibility = e >= 1 ? 'hidden' : '' });
    const lg = $('.lobbyglass', svg); if (lg) lg.style.opacity = f1(1 - fo * .5);
  }
  /* the card keeps its place and resizes smoothly; the old text leaves first, then the new lines come in one after another */
  let swapT = 0, swapN = 0;
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  function swapCard(card, html) {
    const n = ++swapN, was = card.classList.contains('show');
    clearTimeout(swapT); card.getAnimations().forEach(a => a.cancel());
    const put = () => {
      if (n !== swapN) return;
      const h0 = card.offsetHeight;
      card.innerHTML = html; card.classList.add('show');
      if (reduce) return;
      const h1 = card.offsetHeight;
      if (was && Math.abs(h1 - h0) > 2) card.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 520, easing: EASE });
      else if (!was) card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
      [...card.children].flatMap(el => el.matches('ul') ? [...el.children] : [el]).forEach((el, k) =>
        el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 90 + k * 45, easing: EASE, fill: 'backwards' }));
    };
    if (!was || reduce) return put();
    [...card.children].forEach(el => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }));
    swapT = setTimeout(put, 200);
  }
  function setStation(i, on) {
    if (i !== cur) {
      cur = i;
      $$('#spRail li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', i >= 0 && k < i); li.firstElementChild && li.firstElementChild.setAttribute('aria-current', k === i ? 'step' : 'false') });
      const card = $('#spCard');
      if (i < 0) { card.classList.remove('show'); }
      else {
        const s = D.SPACES[i];
        const html = `<span class="sc__k" dir="ltr">${AR ? pad(i + 1) : esc(s.k)}</span><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p><ul class="sc__list">${s.p.map((p, k) => `<li>${window.HUI.ic(window.HUI.ITEM[i][k] || 'check')}<span>${esc(t([p[0], p[1]]))}</span></li>`).join('')}</ul><a class="tlink" href="#quote" data-cat="${i}">${window.HUI.ic('plus')}${esc(t(D.SPACE_UI.ask))}</a>`;
        swapCard(card, html);
      }
    }
    const a = on ? i : -1;
    if (a !== arrived) { arrived = a; $$('.hz', svg).forEach((z, k) => z.classList.toggle('on', k === a)) }
  }
  /* desktop story: p 0..1 over the pinned stage */
  function story(p) {
    let k;
    if (p < P1) k = mix(keys.hero, keys.ext, ease(p / P1));
    else if (p < P2) k = keys.ext;
    else if (p < P3) k = mix(keys.ext, keys.open, ease((p - P2) / (P3 - P2)));
    else { const f = (p - P3) / (1 - P3) * 6, i = Math.min(5, Math.floor(f)), kk = f - i; k = mix(i ? keys.st[i - 1] : keys.open, keys.st[i], ease(clamp(kk / .38))) }
    setCam(k);
    setFacade(clamp((p - P2) / (P3 - P2)));
    /* the hero room follows the first cell on screen, then dissolves into it */
    const r = svg.getBoundingClientRect(), S = r.width / k[2], vx = k[0] - k[2] / 2, vy = k[1] - k[2] / A / 2, c0 = CELLS[0];
    const sx = (c0.x - vx) * S, sy = (c0.y - vy) * S, sw = c0.w * S;
    frame.style.transform = `translate(${f1(sx)}px,${f1(sy)}px) scale(${(sw / frame.offsetWidth).toFixed(4)})`;
    const amt = 1 - clamp(p / (P1 * .9));
    frame.style.setProperty('--amt', amt.toFixed(3));
    frame.style.opacity = f1(1 - clamp((p - P1 * .72) / (P1 * .3)));
    frame.style.visibility = p > P1 * 1.05 ? 'hidden' : '';
    const hc = $('.hero__copy'), scrim = $('.hero__scrim'), cue = $('.hero__cue');
    const ho = 1 - clamp(p / (P1 * .45));
    hc.style.opacity = f1(ho); hc.style.transform = `translateY(${f1(-(1 - ho) * 60)}px)`; scrim.style.opacity = f1(ho); if (cue) cue.style.opacity = f1(ho);
    $('#top').classList.toggle('gone', ho <= 0);
    const head = $('.spaces__head'), ho2 = clamp((p - P1 * .9) / .03) * (1 - clamp((p - P3 - .01) / .04));
    head.style.opacity = f1(ho2); head.style.transform = `translateY(${f1((1 - ho2) * 24)}px)`; head.style.visibility = ho2 <= 0 ? 'hidden' : '';
    $('#spRail').classList.toggle('show', p > P3 - .02);
    if (p < P3) setStation(-1, false);
    else { const f = (p - P3) / (1 - P3) * 6, i = Math.min(5, Math.floor(f)); setStation(i, f - i > .36) }
  }

  function build() {
    document.body.insertAdjacentHTML('afterbegin', DEFS);
    stage = $('#world'); if (!stage) return;
    stage.innerHTML = `<svg id="hbSvg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(t(['مبنى فندقي بمساحاته الست', 'A hotel building and its six spaces']))}">${scene()}</svg>`;
    svg = $('#hbSvg');
    $('#heroFrame').innerHTML = heroArt('hr--d');
    $('#heroArtM').innerHTML = heroArt('hr--m');
    frame = $('#heroFrame');
    $('#spRail').innerHTML = D.SPACES.map((s, i) => `<li><button type="button" data-go="${i}"><b dir="ltr">${pad(i + 1)}</b><span>${esc(t(s.t))}</span></button></li>`).join('');
  }

  /* the hero's slow camera: push in, pan, and pull focus between the bed and the amenities close to the lens */
  function heroLoop(G) {
    $$('.hr').forEach(el => {
      G.set(el, { '--z': 1.06, '--px': 0, '--py': 0, '--b0': 0, '--b1': 0, '--b2': 7 });
      if (reduce) { G.set(el, { '--b2': 0, '--z': 1 }); return }
      G.timeline({ repeat: -1, yoyo: true, delay: 1.6 })
        .to(el, { '--z': 1.12, '--px': -18, '--py': -6, duration: 7, ease: 'sine.inOut' })
        .to(el, { '--b2': 0, '--b1': 2.2, '--b0': 3.2, duration: 2.2, ease: 'power2.inOut' }, 2.4)
        .to(el, { '--px': 22, '--py': 10, duration: 6, ease: 'sine.inOut' }, 4.8);
    });
  }

  function motion(G, ST) {
    if (!svg) return;
    if (G) heroLoop(G);
    /* pause loops of whatever is off screen */
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting)));
    io.observe(svg); $$('.hr').forEach(el => io.observe(el));
    svg.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(+g.dataset.go) });
    $('#spRail').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go) });
    if (reduce || !G) { desktop = false; computeKeys(); setFacade(1); setCam(keys.st[0]); setStation(0, true); addEventListener('resize', () => { computeKeys(); setCam(keys.st[Math.max(0, cur)]) }); return }
    const mm = G.matchMedia();
    mm.add('(min-width: 901px)', () => {
      desktop = true; computeKeys();
      const o = { p: 0 };
      const st = ST.create({ trigger: '#story', start: 'top top', end: () => '+=' + innerHeight * 9.5, pin: '#stage', anticipatePin: 1, scrub: true,
        onRefresh: () => { computeKeys(); story(o.p) },
        onUpdate: s => G.to(o, { p: s.progress, duration: .6, ease: 'power2.out', overwrite: true, onUpdate: () => story(o.p) }) });
      story(0);
      const pAt = i => P3 + (i + .62) / 6 * (1 - P3);
      go = i => scrollTo({ top: st.start + (st.end - st.start) * pAt(i), behavior: 'smooth' });
      goSpaces = () => scrollTo({ top: st.start + (st.end - st.start) * (P2 + .01), behavior: 'smooth' });
      const ro = () => { computeKeys(); story(o.p) }; addEventListener('resize', ro);
      return () => { st.kill(); removeEventListener('resize', ro); desktop = false; svg.removeAttribute('style'); frame.removeAttribute('style'); ['.hero__copy', '.hero__scrim', '.hero__cue', '.spaces__head'].forEach(q => $(q) && $(q).removeAttribute('style')); setFacade(0) };
    });
    mm.add('(max-width: 900px)', () => {
      desktop = false; computeKeys(); setCam(keys.ext); setFacade(0); setStation(-1, false);
      const o = { fo: 0 }, cam = { k: keys.ext.slice() }; let on = false, opened = false, i = -1, timer = 0, hold = 0;
      const moveTo = k => G.to(cam.k, { 0: k[0], 1: k[1], 2: k[2], duration: 1.5, ease: 'power2.inOut', overwrite: true, onUpdate: () => setCam(cam.k) });
      const show = k => { i = k; setStation(k, false); moveTo(keys.st[k]); clearTimeout(hold); hold = setTimeout(() => setStation(k, true), 1300) };
      const open = () => { opened = true; G.to(o, { fo: 1, duration: 2.2, ease: 'power2.inOut', onUpdate: () => setFacade(o.fo), onComplete: () => { $('#spRail').classList.add('show'); show(0) } }) };
      timer = setInterval(() => { if (on && opened && i >= 0 && !document.hidden) show((i + 1) % 6) }, 6500);
      const s2 = ST.create({ trigger: stage, start: 'top 70%', end: 'bottom 15%', onToggle: s => { on = s.isActive; if (on && !opened) open() } });
      go = k => { if (!opened) { opened = true; setFacade(1); $('#spRail').classList.add('show') } show(k); clearInterval(timer); timer = setInterval(() => { if (on && !document.hidden) show((i + 1) % 6) }, 9000) };
      goSpaces = () => $('#spaces').scrollIntoView({ behavior: 'smooth' });
      const ro = () => { computeKeys(); setCam(i >= 0 ? keys.st[i] : keys.ext) }; addEventListener('resize', ro);
      return () => { clearInterval(timer); clearTimeout(hold); s2.kill(); removeEventListener('resize', ro) };
    });
  }
  let go = i => { setStation(i, true); setCam(keys.st[i]) }, goSpaces = () => $('#spaces').scrollIntoView({ behavior: 'smooth' });
  return { build, motion, go: i => go(i), goSpaces: () => goSpaces(), icon, ICON, C, DEFS };
})();
