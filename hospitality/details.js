/* Section 03: the product set of each of the six spaces, built in CSS 3D. Hovering spreads the set and its list opens beside it;
   pointing at a product (or its name) lifts it and takes it apart, and pressing and dragging turns the set to any angle. Options change the model in place.
   Simplified illustrations: options describe choices only, with no claim of performance, ingredient or certification. */
window.DETAILS = (function () {
  'use strict';
  const D = window.HD, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = n => (+n).toFixed(1);
  const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
  const shade = (c, k) => { const n = parseInt(hex6(c).slice(1), 16), to = k < 0 ? 0 : 255, a = Math.abs(k); const ch = s => Math.round(((n >> s) & 255) * (1 - a) + to * a); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') };

  /* ---------- surface textures as CSS background layers (drawn over the face colour) ---------- */
  const TX = {
    terry: 'radial-gradient(circle at 50% 50%,#0000001c 1.4px,transparent 1.9px) 0 0/6px 6px,radial-gradient(circle at 50% 50%,#ffffff55 .8px,transparent 1.2px) 3px 3px/6px 6px',
    waffle: 'linear-gradient(#0000 0 72%,#00000017 72%) 0 0/9px 9px,linear-gradient(90deg,#0000 0 72%,#00000017 72%) 0 0/9px 9px',
    velour: 'linear-gradient(135deg,#ffffff4d,#fff0 45%,#0000001c)',
    linen: 'repeating-linear-gradient(0deg,#00000012 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,#0000000d 0 1px,transparent 1px 5px)',
    jacq: 'repeating-linear-gradient(45deg,#00000014 0 2px,transparent 2px 13px),repeating-linear-gradient(-45deg,#00000014 0 2px,transparent 2px 13px)',
    dots: 'radial-gradient(circle,#00000045 2px,transparent 2.6px) 0 0/9px 9px',
    wave: 'repeating-linear-gradient(60deg,#0000 0 4px,#00000038 4px 6px,#0000 6px 10px)',
    stripe: 'repeating-linear-gradient(90deg,#00000024 0 3px,transparent 3px 8px)',
    dobby: 'repeating-linear-gradient(45deg,#0000001f 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,#0000001f 0 2px,transparent 2px 6px)',
    wood: 'repeating-linear-gradient(90deg,#0000000f 0 2px,transparent 2px 9px,#ffffff14 9px 11px,transparent 11px 17px)',
    marble: 'linear-gradient(115deg,transparent 30%,#00000012 31%,transparent 33%,transparent 60%,#0000000d 61%,transparent 63%)'
  };
  const bg = (col, tex) => (tex ? tex + ',' : '') + col;

  /* ---------- 3D primitives: world x right, y up, z towards the viewer ---------- */
  const LIGHT = [-.45, .89];
  /* an outline [[x, z], ...] extruded from y0 up to y0 + h; faces take their own shading */
  function prism(pts, y0, h, col, o = {}) {
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const cx = xs.reduce((a, b) => a + b, 0) / pts.length, cz = zs.reduce((a, b) => a + b, 0) / pts.length;
    const clip = `polygon(${pts.map(([x, z]) => `${f(x - x0)}px ${f(z - z0)}px`).join(',')})`;
    const flat = (y, c) => `<i class="f3" style="width:${f(x1 - x0)}px;height:${f(z1 - z0)}px;clip-path:${clip};background:${c};transform:translate3d(${f(x0)}px,${f(-y)}px,${f(z0)}px) rotateX(90deg)"></i>`;
    let s = '';
    if (h > 0) for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < .01) continue;
      let nx = dz / L, nz = -dx / L; const mx = (a[0] + b[0]) / 2 - cx, mz = (a[1] + b[1]) / 2 - cz; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz }
      const lt = nx * LIGHT[0] + nz * LIGHT[1];
      s += `<i class="f3" style="width:${f(L + .9)}px;height:${f(h)}px;background:${bg(shade(col, lt > 0 ? lt * .06 : lt * .26), o.side)};transform:translate3d(${f(a[0])}px,${f(-(y0 + h))}px,${f(a[1])}px) rotateY(${Math.atan2(-dz, dx).toFixed(4)}rad)"></i>`;
    }
    if (!o.noTop) s += flat(y0 + h, bg(shade(col, .05), o.top));
    if (o.bottom !== false) s += flat(y0, shade(col, -.3));
    return s;
  }
  const rect = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
  const circle = (x, z, r, n = 26, rz = r) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * rz] });
  const box = (x, y0, z, w, h, d, col, o) => prism(rect(x, z, w, d), y0, h, col, o);
  const cyl = (x, y0, z, r, h, col, o = {}) => prism(circle(x, z, r, Math.min(o.n || 14, 14)), y0, h, col, { bottom: false, ...o });
  /* a flat plate standing up, facing the viewer (front decals), or lying flat (top decals) */
  const stand = (x, y, z, w, h, b, extra = '') => `<i class="f3" style="width:${f(w)}px;height:${f(h)}px;background:${b};${extra};transform:translate3d(${f(x - w / 2)}px,${f(-(y + h))}px,${f(z)}px)"></i>`;
  const lay = (x, y, z, w, d, b, extra = '', rot = 0) => `<i class="f3" style="width:${f(w)}px;height:${f(d)}px;background:${b};${extra};transform:translate3d(${f(x)}px,${f(-y)}px,${f(z)}px) rotateY(${rot}rad) rotateX(90deg) translate(${f(-w / 2)}px,${f(-d / 2)}px)"></i>`;
  /* the same primitives, shared with the Beyond Supply world */
  window.H3D = { f, shade, bg, TX, prism, box, cyl, stand, lay, rect, circle };
  /* a part: its assembled place plus where it travels when the product opens */
  const part = (p, inner, ex, pop) => `<div class="g3 dp${pop ? ' dp--pop' : ''}" data-p="${p}" style="--ex:translate3d(${ex[0]}px,${-ex[1]}px,${ex[2] || 0}px)"><div class="g3 dp__in">${inner}</div></div>`;

  /* ---------- the six sets: every object is built at its own origin and placed on the set's base ---------- */
  const BY = 14;
  const pl = (x, z, inner, ry = 0, k = 1) => `<div class="g3" style="transform:translate3d(${x}px,0,${z}px) rotateY(${ry}deg) scale3d(${k},${k},${k})">${inner}</div>`;
  const at = (x, z, inner, ry = 0, k = 1) => `<div class="g3" style="transform:translate3d(${x}px,${-BY}px,${z}px) rotateY(${ry}deg)${k !== 1 ? ` scale3d(${k},${k},${k})` : ''}">${inner}</div>`;
  /* a piece of a product: it moves by (x, y up, z) when the product comes apart */
  const sp = (inner, y, x = 0, z = 0) => `<div class="g3 sp" style="--x:${x};--y:${y};--z:${z}">${inner}</div>`;
  const ink = c => /^#(3|F45124|76abae|b08a5c)/i.test(c) ? '#fbf8f2' : '#303941';
  /* the logo: a printed bar or an embroidered ring, on a top face or on a front face */
  const topMark = (s, y, w = 18, c = s.idc) => s.logo === 'none' ? '' : s.logo === 'emb' ? lay(0, y + .7, 0, w * .8, w * .8, 'transparent', `border:2px dashed ${c};border-radius:50%`) : lay(0, y + .7, 0, w, w * .38, c, 'border-radius:2px');
  const frontMark = (s, y, z, w = 16, c = s.idc) => s.logo === 'none' ? '' : s.logo === 'emb' ? stand(0, y, z, w * .8, w * .8, 'transparent', `border:2px dashed ${c};border-radius:50%`) : stand(0, y, z, w, w * .36, c, 'border-radius:2px');
  /* a packed box: body, a band in the identity colour that slides forward, and the logo that lifts off the top */
  const pack = (s, w, h, d, col = s.pack || '#fbf8f2', band = true) => sp(box(0, 0, 0, w, h, d, col), 0) + (band ? sp(stand(0, h * .3, d / 2 + .7, w - 1, Math.max(3, h * .2), s.idc), 4, 0, 22) : '') + sp(topMark(s, h, Math.min(w, d) * .42, col === s.idc ? ink(col) : s.idc), 26);
  /* a box with a lid that lifts */
  const lidBox = (s, w, h, d, col, lidCol, extra = '') => sp(box(0, 0, 0, w, h, d, col), 0) + sp(box(0, h, 0, w + 4, 8, d + 4, lidCol) + topMark(s, h + 8, Math.min(w, d) * .4) + extra, 46);
  /* a bottle: body, label that steps forward, then a cap or a pump that lifts */
  const bottle = (s, r, h, body, o = {}) => {
    const lab = o.lab || s.idc, top = h * 1.08;
    let b = sp(cyl(0, 0, 0, r, h, body, { n: 8 }) + cyl(0, h, 0, r * .42, h * .08, shade(body, -.06), { n: 8, noTop: true }), 0);
    b += sp(stand(0, h * .28, r + .8, r * 1.25, h * .38, lab, 'border-radius:2px') + frontMark(s, h * .5, r + 1.2, r * .8, ink(lab)), 0, 0, 26);
    if (o.pump) b += sp(cyl(0, top, 0, r * .42, h * .1, '#303941', { n: 8 }), 24) + sp(cyl(0, top + h * .1, 0, 3, h * .16, '#3e4952', { n: 8 }) + box(-r * .3, top + h * .26, 0, r * 1.1, 7, 9, '#303941'), 44);
    else b += sp(cyl(0, top, 0, r * .5, h * .16, o.cap || '#303941', { n: 8 }), 30);
    return b;
  };
  const LIQ = { citrus: '#f2d27a', floral: '#e9c3c8', wood: '#c9a27a', herb: '#a9c3a3' };

  /* a slipper in its layers: outsole, foam, insole, upper and logo */
  function slipperShape(col, s) {
    const N = 9, far = [], near = []; /* a coarse outline: every edge is a face, so fewer edges keep it smooth to turn */
    for (let k = 0; k <= N; k++) { const u = k / N, x = -150 + 300 * u, hw = (40 + 18 * u) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3.2)), .42); far.push([x, -hw]); near.push([x, hw]) }
    const ring = [...far, ...near.slice(1, -1).reverse()];
    let g = sp(prism(ring, 0, 9, '#3f3a35', { top: TX.dots, side: TX.dots }), -24) + sp(prism(ring, 9, 14, '#efe8dc', { bottom: false }), 0) + sp(prism(ring, 23, 4, col, { top: TX.terry, bottom: false }), 30);
    const Rz = 50, Ry = 42, X0 = 8, SL = 118, M = 7;
    let strap = '';
    for (let i = 0; i < M; i++) {
      const p0 = Math.PI * i / M, p1 = Math.PI * (i + 1) / M, a = [Rz * Math.cos(p0), Ry * Math.sin(p0)], b = [Rz * Math.cos(p1), Ry * Math.sin(p1)];
      const dY = -(b[1] - a[1]), dZ = b[0] - a[0], c = Math.hypot(dY, dZ), lt = Math.cos(p0 + Math.PI / M / 2 - 1.1);
      strap += `<i class="f3" style="width:${SL}px;height:${f(c + .8)}px;background:${bg(shade(col, lt > 0 ? lt * .05 : lt * .2), TX.terry)};transform:translate3d(${X0}px,${f(-(27 + a[1]))}px,${f(a[0])}px) rotateX(${Math.atan2(dZ, dY).toFixed(4)}rad)"></i>`;
    }
    return g + sp(strap, 74) + sp(`<div class="g3" style="transform:translate3d(${X0 + SL / 2}px,0,0)">${topMark(s, 27 + Ry + .5, 30, col === '#3a454e' ? '#fbf8f2' : s.idc)}</div>`, 120);
  }

  const SETS = [
    /* 01 rooms and suites */
    { base: ['#cfae86', TX.wood], items: s => [
      at(-118, 0, pl(0, -36, slipperShape(s.fab, s), 0, .5) + pl(0, 36, slipperShape(s.fab, s), 0, .5)),
      at(40, -78, pack(s, 104, 46, 58) + sp(lay(0, 47, 0, 40, 18, '#ffffff', 'border-radius:50%;box-shadow:0 0 0 3px #00000010'), 40)),
      at(160, -62, sp(box(0, 0, 0, 64, 104, 46, s.fab, { side: TX.linen, top: TX.linen }), 0) + sp(box(0, 104, 0, 44, 10, 32, shade(s.fab, -.08)), 30) + sp(stand(0, 50, 23.7, 26, 26, s.idc, 'border-radius:3px') + frontMark(s, 58, 24.2, 14, ink(s.idc)), 0, 0, 26)),
      at(42, 28, pack(s, 76, 12, 48) + sp(cyl(-20, 12, 0, 7, 12, '#F45124', { n: 8 }), 34, -14) + sp(cyl(0, 12, 0, 7, 12, '#76abae', { n: 8 }), 46) + sp(cyl(20, 12, 0, 7, 12, '#303941', { n: 8 }), 34, 14)),
      at(148, 66, pack(s, 64, 22, 42) + sp(box(0, 22, 0, 40, 12, 22, '#5a4636'), 40)),
      at(20, 104, sp(box(0, 0, 0, 92, 7, 62, '#fbf8f2', { top: 'repeating-linear-gradient(0deg,#0000 0 9px,#30394122 9px 10px)' }) + topMark(s, 7, 22), 0) + sp(`<div class="g3" style="transform:translate3d(0,-8px,20px) rotateY(-.3rad)">${box(0, 0, 0, 84, 5, 5, s.idc)}</div>`, 34, 0, 14), -6)
    ] },
    /* 02 personal care and bathrooms */
    { base: ['#ece7df', TX.marble], items: s => {
      const pump = s.fmt === 'pump', r = pump ? 26 : 19, h = pump ? 92 : 64, liq = LIQ[s.scent];
      return [
        at(-170, -70, bottle(s, r, h, liq, { pump })),
        at(-108, -70, bottle(s, r, h, shade(liq, .35), { pump })),
        at(-46, -70, bottle(s, r, h * 1.06, shade(liq, -.12), { pump })),
        at(16, -70, bottle(s, r, h * .9, shade(liq, .6), { pump })),
        at(108, -70, pack(s, 74, 20, 48) + sp(box(0, 4, 0, 56, 14, 34, '#f5efe4', { top: TX.marble }), 44)),
        at(170, 58, lidBox(s, 92, 12, 30, s.pack, shade(s.pack, -.05), '') + sp(box(-14, 12, 0, 50, 4, 6, '#76abae') + box(26, 12, 0, 20, 6, 10, '#fbf8f2'), 22), -8),
        at(-150, 62, lidBox(s, 94, 12, 40, s.pack, shade(s.pack, -.05)) + sp(box(-10, 12, 0, 60, 5, 10, '#303941') + box(30, 12, 0, 14, 10, 14, '#d3e5e6'), 22)),
        at(-48, 74, sp(lay(0, .8, 0, 84, 22, 'repeating-linear-gradient(90deg,#303941 0 3px,transparent 3px 6px) 0 0/100% 62% no-repeat,#303941', 'border-radius:3px'), 30), 12),
        at(52, 66, sp(box(0, 0, 0, 56, 4, 40, '#fbf8f2'), 0) + sp(box(0, 4, 0, 56, 4, 40, shade(s.pack, 0)), 22) + sp(box(0, 8, 0, 56, 4, 40, '#fbf8f2') + topMark(s, 12, 20), 44))
      ];
    } },
    /* 03 hospitality and welcome */
    { base: null, items: s => [
      at(-150, -54, lidBox(s, 62, 34, 44, '#4a3a2e', '#3c2f25') + sp(stand(0, 10, 22.7, 42, 12, s.idc, 'border-radius:2px'), 0, 0, 22) + sp([-14, 0, 14].map(x => box(x, 4, 0, 10, 26, 30, '#c9a27a')).join(''), 22)),
      at(-60, -62, lidBox(s, 76, 22, 50, '#e3d3b6', '#d8c6a5') + sp(stand(0, 6, 25.7, 52, 10, s.idc, 'border-radius:2px'), 0, 0, 22) + sp([-24, -8, 8, 24].map(x => box(x, 4, 0, 12, 16, 36, '#fbf8f2')).join(''), 22)),
      at(36, -72, [-27, -9, 9, 27].map((x, k) => sp(cyl(x, 0, 0, 8, 14, ['#303941', '#F45124', '#76abae', '#b08a5c'][k], { n: 8 }) + cyl(x, 14, 0, 8, 1, '#d8d2c6', { n: 8 }), 20 + k * 12, (k - 1.5) * 8)).join('')),
      at(126, -60, sp(cyl(0, 0, 0, 20, 30, '#fbf8f2', { n: 16 }), 0) + [-8, 0, 8].map((x, i) => sp(`<div class="g3" style="transform:translate3d(${x}px,-30px,0) rotateZ(${(i - 1) * 8}deg)">${box(0, 0, 0, 5, 24, 5, i === 1 ? s.idc : '#f5f1e7')}</div>`, 36 + i * 8, (i - 1) * 12)).join('')),
      at(150, 46, sp(cyl(-22, 0, 0, 22, 36, '#fbf8f2', { n: 16 }) + cyl(-22, 36, 0, 18, .6, '#e9e1d2', { n: 16, bottom: false }), 10, -22) + sp(cyl(30, 0, 8, 22, 36, '#fbf8f2', { n: 16 }) + cyl(30, 36, 8, 18, .6, '#e9e1d2', { n: 16, bottom: false }), 10, 22)),
      at(-122, 62, sp(box(0, 0, 0, 96, 42, 64, '#fbf8f2'), 0) + sp(stand(0, 0, 32.7, 12, 42, s.idc) + lay(0, 42.6, 0, 12, 64, s.idc) + topMark(s, 43, 20), 36)),
      at(10, 58, sp(box(0, 0, 0, 108, 50, 74, '#303941'), 0) + sp([-30, 0, 30].map((x, k) => box(x, 20, 0, 22, 34, 50, ['#c9a27a', '#F45124', '#f5f1e7'][k])).join(''), 30) + sp(box(0, 50, 0, 112, 10, 78, '#3a454e') + stand(0, 50, 39.7, 14, 10, '#F45124') + lay(0, 60.6, 0, 14, 78, '#F45124') + topMark(s, 61, 24, '#f5f1e7'), 76))
    ] },
    /* 04 textiles and linen */
    { base: ['#e9e1d2', TX.linen], items: s => {
      const c = s.lin, bt = s.bor === 'plain' ? '' : TX[s.bor];
      const fold = (w, h, d, y0) => box(0, y0, 0, w, h, d, c, { side: TX.terry, top: TX.terry }) + stand(0, y0 + h * .2, d / 2 + .6, w - 2, h * .24, bg(shade(c, -.07), bt));
      return [
        at(-130, -32, sp(fold(150, 22, 100, 0), 0) + sp(fold(120, 18, 80, 22), 30) + sp(fold(90, 14, 60, 40) + `<div class="g3" style="transform:translate3d(0,0,30.7px)">${frontMark(s, 44, 0, 14)}</div>`, 60)),
        at(36, -52, sp(box(0, 0, 0, 120, 34, 88, c, { side: TX.waffle, top: TX.waffle }), 0) + sp(lay(0, 34.6, -24, 60, 40, shade(c, -.06), 'clip-path:polygon(0 0,50% 100%,100% 0,80% 0,50% 60%,20% 0)'), 28, 0, -10) + sp(box(0, 34, 26, 120, 5, 12, shade(c, -.05)), 18, 0, 18) + sp(topMark(s, 34, 22), 46)),
        at(-128, 86, sp(box(0, 0, 0, 128, 12, 68, c, { side: TX.linen, top: TX.linen }), 0) + sp(box(0, 12, 0, 128, 12, 68, shade(c, -.04), { side: TX.linen, top: TX.linen }), 28) + sp(stand(0, 4, 34.7, 126, 4, s.idc), 0, 0, 22)),
        at(162, -48, sp(box(0, 0, 0, 96, 30, 66, c, { side: TX.linen, top: TX.linen }) + lay(0, 30.6, 0, 80, 50, shade(c, .3), 'border-radius:40%'), 0) + sp(box(0, 30, 0, 100, 4, 70, shade(c, -.06), { top: TX.linen }) + topMark(s, 34, 18), 38)),
        at(36, 72, sp(box(0, 0, 0, 116, 9, 84, '#f2ede3'), 0) + sp(box(0, 9, 0, 116, 9, 84, '#fbf8f2', { top: TX.jacq, side: TX.jacq }), 30)),
        at(164, 76, [0, 10, 20].map((y, i) => sp(box(0, y, 0, 72, 10, 60, i === 1 ? shade(c, -.05) : c, { side: TX.linen }), i * 22)).join('') + sp(stand(0, 0, 30.7, 10, 30, s.idc) + lay(0, 30.6, 0, 10, 60, s.idc), 12, 0, 30))
      ];
    } },
    /* 05 apartments and residential units */
    { base: ['#dcd3c4', TX.marble], items: s => [
      at(-140, -40, sp(cyl(0, 0, 0, 42, 38, '#8a949b', { n: 22 }) + box(-50, 26, 0, 14, 6, 10, '#303941') + box(50, 26, 0, 14, 6, 10, '#303941'), 0) + sp(cyl(0, 38, 0, 44, 4, '#6f7a82', { n: 22 }) + cyl(0, 42, 0, 6, 6, '#303941', { n: 8 }), 44) + sp(box(0, 6, 0, 10, 4, 70, '#b98a5f') + box(0, 10, 0, 22, 4, 14, '#b98a5f'), 70, 0, 40)),
      at(-48, -58, bottle(s, 15, 72, '#a9c3a3', { cap: '#76abae' }) + pl(42, 18, sp(box(0, 0, 0, 40, 16, 26, '#f2d27a'), 0, 18) + sp(box(0, 16, 0, 40, 6, 26, '#4e8a5b'), 26, 18))),
      at(70, -56, pack(s, 62, 82, 42) + sp(`<div class="g3" style="transform:translate3d(14px,-82px,0)">${box(0, 0, 0, 22, 14, 10, s.pack === '#3a454e' ? '#56616a' : shade(s.pack, -.15))}</div>`, 40)),
      at(166, -52, sp(cyl(0, 0, 0, 26, 72, '#fbf8f2', { n: 18 }) + cyl(0, 72, 0, 9, .6, '#c9a27a', { n: 8 }), 0) + sp(stand(0, 30, 26.8, 30, 10, s.idc, 'border-radius:2px'), 0, 0, 24) + sp(cyl(0, 0, 0, 8, 80, '#c9a27a', { n: 8 }), 60)),
      at(10, 70, lidBox(s, 150, 40, 84, s.pack, shade(s.pack, -.05)) + sp([-50, -16, 18, 52].map((x, k) => box(x, 6, 0, 26, 30, 56, ['#d3e5e6', '#f2d27a', '#fbf8f2', '#a9c3a3'][k])).join(''), 30))
    ] },
    /* 06 housekeeping and operations */
    { base: ['#c9cdd0', ''], items: s => [
      at(-168, -56, sp(box(0, 0, 0, 40, 70, 28, s.pack === '#fbf8f2' ? '#e9eef0' : s.pack), 0) + sp(stand(0, 20, 14.7, 30, 26, s.idc, 'border-radius:2px'), 0, 0, 24) + sp(box(0, 70, 0, 14, 12, 14, '#303941') + box(-10, 82, 0, 36, 12, 14, '#303941'), 40)),
      at(-98, -60, bottle(s, 17, 80, '#e9eef0', { cap: '#76abae' })),
      at(-34, -64, sp(cyl(0, 0, 0, 14, 60, '#d3e5e6', { n: 14 }), 0) + sp(cyl(0, 60, 0, 12, 10, '#303941', { n: 8 }), 30) + sp(stand(0, 20, 14.8, 18, 20, s.idc, 'border-radius:2px'), 0, 0, 22)),
      at(58, -54, sp(cyl(0, 0, 0, 28, 52, '#303941', { n: 18 }) + cyl(0, 52, 0, 10, .6, '#1d2328', { n: 8 }), 0) + sp(stand(0, 18, 28.6, 26, 8, s.idc, 'border-radius:2px'), 0, 0, 22) + sp(lay(0, 1, 40, 56, 50, '#303941', 'border-radius:4px'), 6, 0, 30)),
      at(150, -40, ['#76abae', '#a9c3a3', '#f2d27a', '#e9c3c8'].map((c, i) => sp(box(0, i * 7, 0, 72, 7, 72, c, { top: TX.waffle }), i * 20)).join('')),
      at(-90, 70, sp(lay(-34, .8, 0, 52, 72, '#f2d27a', 'clip-path:polygon(18% 100%,18% 40%,4% 22%,12% 16%,26% 30%,26% 6%,36% 6%,38% 26%,44% 0,54% 0,54% 26%,62% 4%,72% 6%,70% 30%,80% 12%,90% 16%,82% 46%,82% 100%)', -.3), 20, -20) + sp(lay(34, .8, 6, 52, 72, '#f2d27a', 'clip-path:polygon(18% 100%,18% 40%,4% 22%,12% 16%,26% 30%,26% 6%,36% 6%,38% 26%,44% 0,54% 0,54% 26%,62% 4%,72% 6%,70% 30%,80% 12%,90% 16%,82% 46%,82% 100%)', .25), 20, 20))
    ] }
  ];
  const TRAY = { wood: ['#b98a5f', TX.wood], marble: ['#ece7df', TX.marble], box: ['#303941', ''] };
  function build3d(i, s) {
    const S = SETS[i], B = S.base || TRAY[s.tray], items = S.items(s);
    let base = box(0, 0, 0, 470, BY, 300, B[0], { side: B[1], top: B[1] });
    if (!S.base) base += s.tray === 'box' ? stand(0, 0, 150.7, 26, BY, '#F45124') : box(0, BY, -148, 470, 10, 4, shade(B[0], -.08)) + box(0, BY, 148, 470, 10, 4, shade(B[0], -.04));
    /* each product lifts off and moves outward from where it stands */
    const pos = items.map(h => { const m = /translate3d\((-?[\d.]+)px,-?[\d.]+px,(-?[\d.]+)px\)/.exec(h); return m ? [+m[1], +m[2]] : [0, 0] });
    return part('base', base, [0, -34, 0]) + shown(i, s).map(k => part(k, items[k], [Math.round(pos[k][0] * .2), 26, Math.round(pos[k][1] * .26)])).join('');
  }
  /* which products a set shows at its current options (the welcome set grows with the service level) */
  const shown = (i, s) => D.DETAILS[i].k !== 'welcome' ? D.DETAILS[i].items.map((_, k) => k) : [0, 1, 3, 5].concat(+s.lvl >= 2 ? [2, 4] : [], +s.lvl >= 3 ? [6] : []).sort((a, b) => a - b);
  const STATE = D.DETAILS.map(p => Object.fromEntries(p.opts.map(o => [o.k, o.v[0][0]])));
  const REST = { x: -22, y: -32 };
  let cur = 0, open = false, stage, world, lab, view = { x: REST.x, y: REST.y }, aim = { x: REST.x, y: REST.y }, base = { x: REST.x, y: REST.y }, drag = null, raf = 0, onScreen = true, last = 0, leaveT = 0, active = null, clrT = 0;

  function render() {
    const P = D.DETAILS[cur], s = STATE[cur];
    world.innerHTML = `<div class="g3 dt__shadow"></div>${build3d(cur, s)}`;
    const list = shown(cur, s), SP = D.SPACES[cur];
    $$('.dp', world).forEach((d, n) => d.style.setProperty('--d', n * 70));
    $('#dtParts').innerHTML = `<p class="dt__pt">${esc(t(D.DETAIL_UI.parts))}</p><ul>${list.map((i, n) => `<li data-p="${i}" style="--i:${n}" title="${esc(t(P.items[i]))}">${window.HUI.ic(window.HUI.ITEM[cur][i] || 'check')}<span>${esc(t([SP.p[i][0], SP.p[i][1]]))}</span></li>`).join('')}</ul>`;
    $$('#dtOpts [data-k]').forEach(b => b.setAttribute('aria-checked', String(s[b.dataset.k] === b.dataset.v)));
    const a = active; active = null; if (a != null && list.includes(+a)) setActive(a, lastSrc);
  }
  /* one product at a time: it lifts, comes apart into its pieces, the rest dims, and its name shows */
  let lastSrc = 'list';
  function setActive(p, src = 'list') {
    clearTimeout(clrT); clrT = 0; lastSrc = src;
    if (p === active) return; active = p;
    const on = p != null;
    stage.classList.toggle('focus', on);
    $$('.dp', world).forEach(d => d.classList.toggle('on', on && d.dataset.p === p));
    $$('#dtParts li').forEach(x => x.classList.toggle('hl', on && x.dataset.p === p));
    if (on) {
      const li = $(`#dtParts li[data-p="${p}"]`);
      lab.innerHTML = li ? li.innerHTML : '';
    }
    lab.classList.toggle('show', on);
  }
  const clearSoon = () => { if (active != null && !clrT) clrT = setTimeout(() => { clrT = 0; setActive(null) }, 320) };
  function setOpen(o) {
    open = o; $('#dtStudio').classList.toggle('open', o);
    const b = $('#dtEx'); b.innerHTML = window.HUI.ic('layers') + `<span>${esc(t(o ? D.DETAIL_UI.assemble : D.DETAIL_UI.explode))}</span>`; b.setAttribute('aria-pressed', String(o));
    if (!o) { aim.x = base.x; aim.y = base.y; setActive(null) }
    loop();
  }
  /* rotation: eases towards its aim; while closed the product turns slowly on its own */
  function loop() { if (!raf) raf = requestAnimationFrame(tick) }
  function tick(ts) {
    raf = 0; const dt = Math.min(64, last ? ts - last : 16); last = ts;
    if (!open && !drag && !reduce && onScreen) aim.y = base.y + Math.sin(ts / 2600) * 16;
    const k = 1 - Math.exp(-dt / (drag ? 70 : 220));
    view.x += (aim.x - view.x) * k; view.y += (aim.y - view.y) * k;
    world.style.transform = `rotateX(${view.x.toFixed(2)}deg) rotateY(${view.y.toFixed(2)}deg)`;
    if ((!open && !drag && !reduce && onScreen) || Math.abs(aim.x - view.x) + Math.abs(aim.y - view.y) > .05) loop(); else last = 0;
  }
  function show(i) {
    cur = i; const P = D.DETAILS[i];
    $$('#dtTabs [role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1 });
    $('#dtName').textContent = t(D.SPACES[i].t); $('#dtSub').textContent = t(D.DETAIL_UI.count);
    $('#dtOpts').innerHTML = P.opts.map(o => `<div class="dt__opt"><span class="dt__ol" id="dto-${o.k}">${esc(t(o.t))}</span><div class="dt__ov" role="radiogroup" aria-labelledby="dto-${o.k}">${o.v.map(([v, l]) => {
      const sw = /^#/.test(v); return `<button type="button" role="radio" class="${sw ? 'sw' : 'ch'}" data-k="${o.k}" data-v="${esc(v)}" aria-checked="false"${sw ? ` style="--sw:${v}" aria-label="${esc(t(l))}" title="${esc(t(l))}"` : ''}>${sw ? '' : esc(t(l))}</button>` }).join('')}</div></div>`).join('') + (P.note ? `<p class="dt__note">${esc(t(P.note))}</p>` : '');
    $('#dtAsk').dataset.cust = i;
    base = { ...REST }; aim = { ...REST }; setActive(null); loop();
    stage.classList.add('swap'); render(); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('swap')));
  }

  function build() {
    stage = $('#dtStage'); if (!stage) return;
    const touch = matchMedia('(hover: none)').matches;
    stage.innerHTML = `<div class="dt__3d"><div class="dt__fit"><div class="g3 dt__world"></div></div></div><p class="dt__lab" aria-hidden="true"></p><p class="dt__hint">${esc(t(touch ? D.DETAIL_UI.hintT : D.DETAIL_UI.hint))}</p>`;
    world = $('.dt__world', stage); lab = $('.dt__lab', stage);
    new ResizeObserver(() => stage.style.setProperty('--s', Math.min(1.45, stage.clientWidth / 580).toFixed(3))).observe(stage);
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) loop() }).observe(stage);
    $('#dtTabs').innerHTML = D.DETAILS.map((p, i) => `<button type="button" role="tab" id="dtt-${i}" aria-controls="dtStage" aria-selected="false">${window.HUI.ic(window.HUI.SPACE[i])}<span><b>${esc(t(D.SPACES[i].t))}</b></span></button>`).join('');
    $('#dtTabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) show(+b.id.slice(4)) });
    $('#dtTabs').addEventListener('keydown', e => {
      const n = D.DETAILS.length; let j = null;
      if (e.key === (AR ? 'ArrowLeft' : 'ArrowRight')) j = (cur + 1) % n; else if (e.key === (AR ? 'ArrowRight' : 'ArrowLeft')) j = (cur - 1 + n) % n; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
      if (j != null) { e.preventDefault(); show(j); $('#dtt-' + j).focus() }
    });
    $('#dtOpts').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; STATE[cur][b.dataset.k] = b.dataset.v; render() });
    $('#dtEx').addEventListener('click', () => setOpen(!open));
    const rb = $('#dtMac'); rb.innerHTML = window.HUI.ic('repeat') + `<span>${esc(t(D.DETAIL_UI.reset))}</span>`;
    rb.addEventListener('click', () => { base = { ...REST }; aim = { ...REST }; loop() });
    /* parts list: pointing at a part lifts it out in the model */
    const pl = $('#dtParts');
    pl.addEventListener('pointerover', e => { const li = e.target.closest('li[data-p]'); if (li) setActive(li.dataset.p, 'list'); else clearSoon() });
    pl.addEventListener('pointerleave', () => setActive(null));
    pl.addEventListener('click', e => { const li = e.target.closest('li[data-p]'); if (li) { if (!open) setOpen(true); setActive(active === li.dataset.p ? null : li.dataset.p, 'list') } });

    /* pointer: hover opens the set and picks a product; press and drag turns freely */
    const rel = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5] };
    /* the product under the pointer; empty space keeps the last one for a moment, so a lifting piece never flickers */
    const pick = e => { const el = document.elementFromPoint(e.clientX, e.clientY), d = el && el.closest && el.closest('.dp'); return d && world.contains(d) && d.dataset.p !== 'base' ? d.dataset.p : null };
    stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(leaveT); setOpen(true) } });
    /* it stays open while the pointer is anywhere in the studio, so the parts list and options can be reached */
    $('#dtStudio').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) setOpen(false) });
    stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) { aim.x = base.x; aim.y = base.y; loop(); setActive(null) } });
    stage.addEventListener('pointerdown', e => {
      if (e.button) return;
      clearTimeout(leaveT); if (!open) setOpen(true);
      drag = { x: e.clientX, y: e.clientY, bx: base.x, by: base.y, ax: aim.x, ay: aim.y, moved: false };
      stage.setPointerCapture(e.pointerId); stage.classList.add('grab');
    });
    stage.addEventListener('pointermove', e => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; setActive(null) }
        if (!drag.moved) return;
        aim.y = drag.ay + dx * .5; aim.x = Math.max(-88, Math.min(88, drag.ax - dy * .45)); base = { x: aim.x, y: aim.y }; loop();
      } else if (e.pointerType === 'mouse') {
        if (!open) setOpen(true);
        /* a light parallax only, so the product under the pointer stays under it */
        const [rx, ry] = rel(e); aim.y = base.y + rx * 22; aim.x = Math.max(-88, Math.min(88, base.x - ry * 10)); loop();
        const p = pick(e);
        if (p != null) setActive(p, 'pointer'); else clearSoon();
      }
    });
    const end = e => {
      if (!drag) return; const tap = !drag.moved; drag = null; stage.classList.remove('grab');
      if (tap && e.pointerType !== 'mouse') { const p = pick(e); setActive(p === active ? null : p, 'pointer') }
      if (e.pointerType !== 'mouse') { leaveT = setTimeout(() => setOpen(false), 3500) }
      else { const r = $('#dtStudio').getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) setOpen(false) }
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    show(0); setOpen(reduce); loop();
  }
  function motion() {}
  return { build, motion, state: () => ({ product: t(D.SPACES[cur].t), opts: D.DETAILS[cur].opts.map(o => { const v = o.v.find(x => x[0] === STATE[cur][o.k]); return t(o.t) + ': ' + (v ? t(v[1]) : '') }).join('، ') }) };
})();
