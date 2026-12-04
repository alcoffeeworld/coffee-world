/* Section 03: four products built in CSS 3D. Hovering takes the product apart and the parts list opens beside it;
   the model follows the pointer, and pressing and dragging turns it to any angle. Options change the model in place.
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
  const cyl = (x, y0, z, r, h, col, o = {}) => prism(circle(x, z, r, o.n || 26), y0, h, col, o);
  /* a flat plate standing up, facing the viewer (front decals), or lying flat (top decals) */
  const stand = (x, y, z, w, h, b, extra = '') => `<i class="f3" style="width:${f(w)}px;height:${f(h)}px;background:${b};${extra};transform:translate3d(${f(x - w / 2)}px,${f(-(y + h))}px,${f(z)}px)"></i>`;
  const lay = (x, y, z, w, d, b, extra = '', rot = 0) => `<i class="f3" style="width:${f(w)}px;height:${f(d)}px;background:${b};${extra};transform:translate3d(${f(x)}px,${f(-y)}px,${f(z)}px) rotateY(${rot}rad) rotateX(90deg) translate(${f(-w / 2)}px,${f(-d / 2)}px)"></i>`;
  /* a part: its assembled place plus where it travels when the product opens */
  const part = (p, inner, ex, pop) => `<div class="g3 dp${pop ? ' dp--pop' : ''}" data-p="${p}" style="--ex:translate3d(${ex[0]}px,${-ex[1]}px,${ex[2] || 0}px)"><div class="g3 dp__in">${inner}</div></div>`;

  /* ---------- slipper ---------- */
  function slipper(s) {
    const N = 30, far = [], near = [];
    for (let k = 0; k <= N; k++) { const u = k / N, x = -150 + 300 * u, hw = (40 + 18 * u) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3.2)), .42); far.push([x, -hw]); near.push([x, hw]) }
    const ring = [...far, ...near.slice(1, -1).reverse()];
    const inset = ring.map(([x, z]) => [x * .9, z * .8]);
    const thk = s.thk === '1' ? .6 : s.thk === '3' ? 1.55 : 1, fh = 14 * thk, mat = TX[s.mat], col = s.col;
    const soleTx = s.sole === 'flat' ? '' : TX[s.sole];
    const y1 = 9, y2 = y1 + fh, y3 = y2 + 4;
    /* the strap: a tunnel over the toe half, as strips around its arch */
    const Rz = 50, Ry = 44, X0 = 8, SL = 118, M = 14;
    let strap = '';
    for (let i = 0; i < M; i++) {
      const p0 = Math.PI * i / M, p1 = Math.PI * (i + 1) / M;
      const a = [Rz * Math.cos(p0), Ry * Math.sin(p0)], b = [Rz * Math.cos(p1), Ry * Math.sin(p1)];
      const dY = -(b[1] - a[1]), dZ = b[0] - a[0], c = Math.hypot(dY, dZ), lt = Math.cos(p0 + Math.PI / M / 2 - 1.1);
      strap += `<i class="f3" style="width:${SL}px;height:${f(c + .8)}px;background:${bg(shade(col, lt > 0 ? lt * .05 : lt * .2), mat)};border-radius:${i === 0 || i === M - 1 ? '0' : '0'};transform:translate3d(${X0}px,${f(-(y3 + a[1]))}px,${f(a[0])}px) rotateX(${Math.atan2(dZ, dY).toFixed(4)}rad)"></i>`;
    }
    /* piping where the strap meets the opening */
    strap += Array.from({ length: M }, (_, i) => { const p0 = Math.PI * i / M, p1 = Math.PI * (i + 1) / M, a = [Rz * Math.cos(p0), Ry * Math.sin(p0)], b = [Rz * Math.cos(p1), Ry * Math.sin(p1)], dY = -(b[1] - a[1]), dZ = b[0] - a[0], c = Math.hypot(dY, dZ); return `<i class="f3" style="width:5px;height:${f(c + .8)}px;background:${shade(col, -.18)};transform:translate3d(${X0 - 1}px,${f(-(y3 + a[1]))}px,${f(a[0])}px) rotateX(${Math.atan2(dZ, dY).toFixed(4)}rad)"></i>` }).join('');
    /* stitching: short dashes along the inset outline */
    let st = '';
    for (let i = 0; i < inset.length; i += 1) { const a = inset[i], b = inset[(i + 1) % inset.length], ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); st += lay((a[0] + b[0]) / 2, y3 + .6, (a[1] + b[1]) / 2, 6, 1.8, '#c9bfae', 'border-radius:1px', ang) }
    const logo = s.id === 'emb' ? lay(X0 + SL / 2, y3 + Ry + 1, 0, 26, 26, 'transparent', 'border:2.5px dashed #F45124;border-radius:50%') + lay(X0 + SL / 2, y3 + Ry + 1.4, 0, 10, 10, '#F45124', 'border-radius:2px;clip-path:polygon(50% 0,100% 100%,0 100%)')
      : s.id === 'print' ? lay(X0 + SL / 2, y3 + Ry + 1, 0, 34, 12, '#303941', 'border-radius:2px') : '';
    return [
      part(3, prism(ring, 0, y1, '#3f3a35', { side: soleTx, top: soleTx }), [0, -70, 0]),
      part(2, prism(ring, y1, fh, '#efe8dc'), [0, -14, 0]),
      part(1, prism(ring, y2, 4, col, { top: mat }), [0, 46, 0]),
      part(4, st, [0, 84, 0]),
      part(0, strap, [24, 130, 0]),
      part(5, logo || lay(X0 + SL / 2, y3 + Ry + 1, 0, 1, 1, 'transparent'), [24, 168, 0])
    ].join('');
  }

  /* ---------- towels: three folded pieces ---------- */
  function towels(s) {
    const den = s.den === '1' ? .78 : s.den === '3' ? 1.25 : 1, col = s.col, mat = TX[s.mat];
    const borTx = s.bor === 'plain' ? '' : TX[s.bor];
    const piece = (w, d, h, y0, x, z) => box(x, y0, z, w, h, d, col, { side: mat, top: mat }) + stand(x, y0 + h * .18, z + d / 2 + .6, w - 2, h * .22, bg(shade(col, -.07), borTx));
    const h1 = 34 * den, h2 = 28 * den, h3 = 20 * den;
    const emb = s.id === 'emb' ? stand(0, 0, 0, 20, 20, 'transparent', 'border:2.4px dashed #F45124;border-radius:50%') : s.id === 'mono' ? stand(0, 0, 0, 20, 22, '#F45124', 'clip-path:polygon(0 100%,0 0,50% 55%,100% 0,100% 100%,82% 100%,82% 38%,50% 78%,18% 38%,18% 100%)') : '';
    return [
      part(0, piece(270, 176, h1, 0, 0, 0), [0, -50, 0]),
      part(1, piece(210, 136, h2, h1, -8, -6), [-10, 34, 0]),
      part(2, piece(150, 98, h3, h1 + h2, -14, -10), [-20, 110, 0]),
      part(3, box(0, 0, 0, 200, 12, 5, shade(col, -.06), { side: borTx, top: borTx }), [175, 40, 150], true),
      part(4, lay(0, 0, 0, 84, 84, bg(col, TX.terry), 'border-radius:6px;box-shadow:inset 0 0 0 1px #0000000d'), [-170, 150, 60], true),
      part(5, `<div class="g3" style="transform:translate3d(-14px,${f(-(h1 + h2 + h3 * .55))}px,${f(39 + .8)}px)">${emb}</div>`, [0, 110, 90])
    ].join('');
  }

  /* ---------- personal care: one bottle that comes apart ---------- */
  function care(s) {
    const LIQ = { citrus: '#f2d27a', floral: '#e9c3c8', wood: '#c9a27a', herb: '#a9c3a3' };
    const k = s.size === '1' ? .82 : s.size === '3' ? 1.14 : 1, pump = s.fmt === 'pump';
    const r = (pump ? 50 : 36) * k, h = (pump ? 196 : 138) * k, lab = s.lab, liq = LIQ[s.scent];
    const body = cyl(0, 0, 0, r, h, '#f3efe7', { n: 30 }) + cyl(0, h, 0, r * .42, 16 * k, '#ebe5da', { n: 22 });
    const formula = cyl(0, 6, 0, r * .86, h * .74, liq, { n: 26 });
    /* the label: a band round the front half */
    const n = 14, lr = r + .8, lh = h * .38, ly = h * .3;
    let label = '';
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI * (.05 + .9 * i / n), a1 = Math.PI * (.05 + .9 * (i + 1) / n), A = [Math.cos(a0) * lr, Math.sin(a0) * lr], B = [Math.cos(a1) * lr, Math.sin(a1) * lr], dx = B[0] - A[0], dz = B[1] - A[1];
      label += `<i class="f3" style="width:${f(Math.hypot(dx, dz) + .8)}px;height:${f(lh)}px;background:${shade(lab, i < n / 2 ? .04 : -.08)};transform:translate3d(${f(A[0])}px,${f(-(ly + lh))}px,${f(A[1])}px) rotateY(${Math.atan2(-dz, dx).toFixed(4)}rad)"></i>`;
    }
    const mark = lab === '#303941' ? '#F5F1E7' : lab === '#F45124' ? '#fff' : '#303941';
    label += stand(0, ly + lh * .55, lr + 1, 30, 4, mark, 'border-radius:2px') + stand(0, ly + lh * .3, lr + 1, 18, 3, mark, 'border-radius:2px;opacity:.6');
    const top = h + 16 * k;
    const cap = pump ? cyl(0, top, 0, r * .5, 22 * k, '#303941', { n: 22 }) : cyl(0, top, 0, r * .55, 30 * k, '#303941', { n: 22 });
    const head = pump ? cyl(0, top + 22 * k, 0, 6, 34 * k, '#3e4952', { n: 12 }) + box(-14 * k, top + 56 * k, 0, 46 * k, 12 * k, 18 * k, '#303941')
      : cyl(0, top + 30 * k, 0, 7, 14 * k, '#3e4952', { n: 12 });
    return [
      part(2, body, [0, 0, 0]),
      part(3, formula, [AR ? 170 : -170, 30, 40]),
      part(4, label, [AR ? -150 : 150, 20, 60]),
      part(0, cap, [0, 90, 0]),
      part(1, head, [0, 170, 0])
    ].join('');
  }

  /* ---------- welcome kit: a tray that fills with the service level ---------- */
  function kit(s) {
    const lvl = +s.lvl, tray = s.tray;
    const T = { wood: ['#b98a5f', TX.wood], marble: ['#ece7df', TX.marble], box: ['#303941', ''] }[tray];
    const th = tray === 'box' ? 54 : 20;
    let base = box(0, 0, 0, 340, th, 220, T[0], { side: T[1], top: T[1] });
    if (tray === 'box') base += stand(0, 0, 110.6, 24, th, '#F45124') + lay(0, th + .5, 0, 24, 220, '#F45124');
    else base += box(0, th, -108, 340, 10, 4, shade(T[0], -.08)) + box(0, th, 108, 340, 10, 4, shade(T[0], -.04));
    const Y = th;
    const cardC = { hotel: '#303941', apt: '#76abae', resort: '#c9a27a' }[s.type];
    const coffee = box(-100, Y, -40, 62, 40, 44, '#4a3a2e') + stand(-100, Y + 12, -40 + 22.6, 40, 12, '#F45124', 'border-radius:2px');
    const tea = box(-20, Y, -46, 74, 28, 50, '#e3d3b6') + stand(-20, Y + 8, -46 + 25.6, 50, 10, '#76abae', 'border-radius:2px');
    const cups = cyl(70, Y, -40, 22, 36, '#fbf8f2') + cyl(122, Y, -30, 22, 36, '#fbf8f2') + cyl(70, Y + 36, -40, 18, .5, '#e9e1d2', { bottom: false }) + cyl(122, Y + 36, -30, 18, .5, '#e9e1d2', { bottom: false });
    const sweets = cyl(-70, Y, 52, 30, 24, '#d9c3a3', { n: 28 }) + cyl(-70, Y + 24, 52, 30, 4, '#F45124', { n: 28 });
    const card = `<div class="g3" style="transform:translate3d(108px,${f(-Y)}px,62px) rotateY(-.25rad) rotateX(-.2rad)">${box(0, 0, 0, 96, 66, 3, '#fbf8f2')}${stand(-20, 44, 1.8, 40, 6, cardC, 'border-radius:2px')}${stand(-10, 32, 1.8, 60, 3, '#30394155', 'border-radius:2px')}${stand(-16, 24, 1.8, 48, 3, '#30394133', 'border-radius:2px')}</div>`;
    return [
      part(0, base, [0, -50, 0]),
      part(1, coffee, [-50, 120, -20]),
      part(2, tea, [0, 150, -40]),
      lvl >= 2 ? part(4, cups, [50, 130, -20]) : '',
      lvl >= 3 ? part(3, sweets, [-60, 100, 60]) : '',
      part(5, card, [40, 110, 80])
    ].join('');
  }

  const BUILD = { slip: slipper, towel: towels, care, kit };
  /* which parts a product shows at its current options (the kit grows with the service level) */
  const shown = (P, s) => P.id !== 'kit' ? P.parts.map((_, i) => i) : [0, 1, 2, 5].concat(+s.lvl >= 2 ? [4] : [], +s.lvl >= 3 ? [3] : []).sort((a, b) => a - b);
  const STATE = D.DETAILS.map(p => Object.fromEntries(p.opts.map(o => [o.k, o.v[0][0]])));
  const REST = { x: -22, y: -32 };
  let cur = 0, open = false, stage, world, view = { x: REST.x, y: REST.y }, aim = { x: REST.x, y: REST.y }, base = { x: REST.x, y: REST.y }, drag = null, raf = 0, onScreen = true, swayT = 0, leaveT = 0;

  function render() {
    const P = D.DETAILS[cur], s = STATE[cur];
    world.innerHTML = `<div class="g3 dt__shadow"></div>${BUILD[P.id](s)}`;
    const list = shown(P, s);
    $$('.dp', world).forEach((d, n) => d.style.setProperty('--d', n * 70));
    $('#dtParts').innerHTML = `<p class="dt__pt">${esc(t(D.DETAIL_UI.parts))}</p><ol>${list.map((i, n) => `<li data-p="${i}" style="--i:${n}"><b dir="ltr">${String(n + 1).padStart(2, '0')}</b><div><strong>${esc(t([P.parts[i][0], P.parts[i][1]]))}</strong><span>${esc(t([P.parts[i][2], P.parts[i][3]]))}</span></div></li>`).join('')}</ol>`;
    $$('#dtOpts [data-k]').forEach(b => b.setAttribute('aria-checked', String(s[b.dataset.k] === b.dataset.v)));
  }
  function setOpen(o) {
    open = o; $('#dtStudio').classList.toggle('open', o);
    const b = $('#dtEx'); b.innerHTML = window.HUI.ic('layers') + `<span>${esc(t(o ? D.DETAIL_UI.assemble : D.DETAIL_UI.explode))}</span>`; b.setAttribute('aria-pressed', String(o));
    if (!o) { aim.x = base.x; aim.y = base.y }
    loop();
  }
  /* rotation: eases towards its aim; while closed the product turns slowly on its own */
  function loop() { if (!raf) raf = requestAnimationFrame(tick) }
  function tick(ts) {
    raf = 0;
    if (!open && !drag && !reduce && onScreen) { swayT = ts; aim.y = base.y + Math.sin(ts / 2600) * 16 }
    view.x += (aim.x - view.x) * .12; view.y += (aim.y - view.y) * .12;
    world.style.transform = `rotateX(${view.x.toFixed(2)}deg) rotateY(${view.y.toFixed(2)}deg)`;
    if ((!open && !drag && !reduce && onScreen) || Math.abs(aim.x - view.x) + Math.abs(aim.y - view.y) > .05) loop();
  }
  function show(i) {
    cur = i; const P = D.DETAILS[i];
    $$('#dtTabs [role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1 });
    $('#dtName').textContent = t(P.t); $('#dtSub').textContent = t(P.s);
    $('#dtOpts').innerHTML = P.opts.map(o => `<div class="dt__opt"><span class="dt__ol" id="dto-${o.k}">${esc(t(o.t))}</span><div class="dt__ov" role="radiogroup" aria-labelledby="dto-${o.k}">${o.v.map(([v, l]) => {
      const sw = /^#/.test(v); return `<button type="button" role="radio" class="${sw ? 'sw' : 'ch'}" data-k="${o.k}" data-v="${esc(v)}" aria-checked="false"${sw ? ` style="--sw:${v}" aria-label="${esc(t(l))}" title="${esc(t(l))}"` : ''}>${sw ? '' : esc(t(l))}</button>` }).join('')}</div></div>`).join('') + (P.note ? `<p class="dt__note">${esc(t(P.note))}</p>` : '');
    $('#dtAsk').dataset.cust = i;
    base = { ...REST }; aim = { ...REST }; loop();
    stage.classList.add('swap'); render(); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('swap')));
  }

  function build() {
    stage = $('#dtStage'); if (!stage) return;
    const touch = matchMedia('(hover: none)').matches;
    stage.innerHTML = `<div class="dt__3d"><div class="dt__fit"><div class="g3 dt__world"></div></div></div><p class="dt__hint">${esc(t(touch ? D.DETAIL_UI.hintT : D.DETAIL_UI.hint))}</p>`;
    world = $('.dt__world', stage);
    new ResizeObserver(() => stage.style.setProperty('--s', Math.min(1.45, stage.clientWidth / 580).toFixed(3))).observe(stage);
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) loop() }).observe(stage);
    $('#dtTabs').innerHTML = D.DETAILS.map((p, i) => `<button type="button" role="tab" id="dtt-${i}" aria-controls="dtStage" aria-selected="false">${window.HUI.ic(window.HUI.PRODUCT[i])}<span><b>${esc(t(p.t))}</b></span></button>`).join('');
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
    pl.addEventListener('pointerover', e => { const li = e.target.closest('li[data-p]'); stage.classList.toggle('focus', !!li); $$('.dp', world).forEach(d => d.classList.toggle('hl', !!li && d.dataset.p === li.dataset.p)); $$('li', pl).forEach(x => x.classList.toggle('hl', x === li)) });
    pl.addEventListener('pointerleave', () => { stage.classList.remove('focus'); $$('.hl', $('#dtStudio')).forEach(x => x.classList.remove('hl')) });

    /* pointer: hover opens and follows; press and drag turns freely */
    const rel = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5] };
    stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(leaveT); setOpen(true) } });
    /* it stays open while the pointer is anywhere in the studio, so the parts list and options can be reached */
    $('#dtStudio').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) setOpen(false) });
    stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) { aim.x = base.x; aim.y = base.y; loop() } });
    stage.addEventListener('pointerdown', e => {
      if (e.button) return;
      clearTimeout(leaveT); if (!open) setOpen(true);
      drag = { x: e.clientX, y: e.clientY, bx: base.x, by: base.y, ax: aim.x, ay: aim.y };
      stage.setPointerCapture(e.pointerId); stage.classList.add('grab');
    });
    stage.addEventListener('pointermove', e => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        aim.y = drag.ay + dx * .5; aim.x = Math.max(-88, Math.min(88, drag.ax - dy * .45)); base = { x: aim.x, y: aim.y }; loop();
      } else if (e.pointerType === 'mouse') { if (!open) setOpen(true); const [rx, ry] = rel(e); aim.y = base.y + rx * 70; aim.x = Math.max(-88, Math.min(88, base.x - ry * 30)); loop() }
    });
    const end = e => {
      if (!drag) return; drag = null; stage.classList.remove('grab');
      if (e.pointerType !== 'mouse') { leaveT = setTimeout(() => setOpen(false), 3500) }
      else { const r = $('#dtStudio').getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) setOpen(false) }
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    show(0); setOpen(reduce); loop();
  }
  function motion() {}
  return { build, motion, state: () => ({ product: t(D.DETAILS[cur].t), opts: D.DETAILS[cur].opts.map(o => { const v = o.v.find(x => x[0] === STATE[cur][o.k]); return t(o.t) + ': ' + (v ? t(v[1]) : '') }).join('، ') }) };
})();
