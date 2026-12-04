/* Section 03: four products in a studio. Each one is drawn large, separates into its layers (exploded view),
   opens a material close-up, and changes colour, material and identity in place when an option is picked.
   Options describe choices only; nothing here claims a performance, an ingredient or a certification. */
window.DETAILS = (function () {
  'use strict';
  const D = window.HD, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FONT = "'IBM Plex Sans Arabic',Inter,sans-serif";
  const f1 = n => (+n).toFixed(1);
  const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const line = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const VW = 900, VH = 600;

  /* textures, shared by products and the close-up lens */
  const TEX = `<pattern id="xTerry" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.6" fill="#000" opacity=".09"/><circle cx="11" cy="11" r="2.6" fill="#000" opacity=".09"/><circle cx="4" cy="3" r="1" fill="#fff" opacity=".5"/><circle cx="11" cy="10" r="1" fill="#fff" opacity=".5"/></pattern>
    <pattern id="xWaffle" width="16" height="16" patternUnits="userSpaceOnUse"><rect x="2" y="2" width="12" height="12" rx="2" fill="#000" opacity=".08"/><rect x="2" y="2" width="12" height="3" fill="#fff" opacity=".35"/></pattern>
    <pattern id="xLinen" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 2H8M0 6H8" stroke="#000" stroke-opacity=".07"/><path d="M2 0V8M6 0V8" stroke="#000" stroke-opacity=".05"/></pattern>
    <pattern id="xJacq" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 4L36 20L20 36L4 20Z" fill="none" stroke="#000" stroke-opacity=".09" stroke-width="3"/><circle cx="20" cy="20" r="3" fill="#000" opacity=".08"/></pattern>
    <pattern id="xDots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="#000" opacity=".22"/></pattern>
    <pattern id="xWave" width="24" height="10" patternUnits="userSpaceOnUse"><path d="M0 5Q6 0 12 5T24 5" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2.4"/></pattern>
    <pattern id="xStripe" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="#000" opacity=".12"/></pattern>
    <pattern id="xDobby" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 5L7 0L14 5L7 10Z" fill="#000" opacity=".1"/></pattern>
    <linearGradient id="xSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
    <linearGradient id="xRound" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <linearGradient id="xLiquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="xFloor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
  const MATS = { terry: 'xTerry', waffle: 'xWaffle', velour: 'xSheen', linen: 'xLinen', jacq: 'xJacq' };
  const SOLES = { dots: 'xDots', wave: 'xWave', flat: '' };
  /* material overlays stacked, one visible at a time, so a change crossfades */
  const texStack = (d, keys, attr = 'mat') => keys.map(k => `<path class="tx" data-${attr}="${k}" d="${d}" fill="url(#${MATS[k] || SOLES[k]})"/>`).join('');
  const callout = (ax, ay, lx, ly, txt, i) => { const w = String(txt).length * 13 * .58 + 26, x0 = lx - (AR ? w : 0); return `<g class="co" style="--i:${i}"><path d="M${f1(ax)} ${f1(ay)}L${f1(lx)} ${f1(ly)}" stroke="#F5F1E7" stroke-opacity=".5" stroke-width="1.4"/><circle cx="${f1(ax)}" cy="${f1(ay)}" r="4" fill="#F45124"/><rect x="${f1(x0)}" y="${f1(ly - 15)}" width="${f1(w)}" height="30" rx="15" fill="#F5F1E7" fill-opacity=".1" stroke="#F5F1E7" stroke-opacity=".3"/><text x="${f1(x0 + w / 2)}" y="${f1(ly + 5)}" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="500" fill="#F5F1E7">${esc(txt)}</text></g>` };
  const LX = AR ? 140 : 760; /* callout labels on the reading side */

  /* ---------- slipper: a sampled outline in a tilted plane, extruded layer by layer ---------- */
  function slipper(o) {
    const cx = 450, cy = 330, a = -.17, ca = Math.cos(a), sa = Math.sin(a);
    const PR = (x, y, z) => [cx + x * ca - y * .46 * sa, cy + x * sa + y * .46 * ca - z];
    const N = 36, far = [], near = [];
    for (let k = 0; k <= N; k++) { const u = k / N, x = -210 + 420 * u, hw = (56 + 22 * u) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3.2)), .42); far.push([x, -hw]); near.push([x, hw]) }
    const ring = [...far, ...near.slice().reverse()];
    const top = z => poly(ring.map(([x, y]) => PR(x, y, z)));
    const band = (z0, z1) => poly([...near.map(([x, y]) => PR(x, y, z1)), ...near.slice().reverse().map(([x, y]) => PR(x, y, z0))]);
    const S = {
      sole: `<g class="ly" style="--ey:70px"><g class="sole-move"><path d="${band(0, 16)}" fill="#3a3530"/>${texStack(band(0, 16), ['dots', 'wave'], 'sole')}<path d="${top(16)}" fill="#4a443e"/></g></g>`,
      foam: `<g class="ly" style="--ey:24px"><path class="foam" d="${band(16, 36)}" fill="#efe8dc"/><path d="${top(36)}" fill="#f6f1e8"/></g>`,
      insole: `<g class="ly" style="--ey:-26px"><path d="${band(36, 41)}" style="fill:var(--col)" class="cf"/><path d="${band(36, 41)}" fill="#000" opacity=".1"/><path d="${top(41)}" style="fill:var(--col)" class="cf"/>${texStack(top(41), ['terry', 'waffle', 'velour', 'linen'])}<path d="${line(ring.map(([x, y]) => PR(x * .93, y * .86, 41)))}Z" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.6" stroke-dasharray="5 5"/></g>`
    };
    /* the strap over the toe: its opening edge arches up towards the heel */
    const fr = ring.filter(([x]) => x >= 10), farP = far.filter(([x]) => x >= 10), nearP = near.filter(([x]) => x >= 10).reverse();
    const F = PR(10, farP[0][1], 41), Nn = PR(10, nearP[nearP.length - 1][1], 41), C2 = PR(-30, 0, 128);
    const strap = `M${f1(F[0])} ${f1(F[1])}L${[...farP.slice(1), ...nearP].map(([x, y]) => PR(x * 1.01, y * 1.06, 44 + 40 * Math.max(0, Math.cos((x - 120) / 190 * 1.4)) * (1 - Math.abs(y) / 90))).map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}Q${f1(C2[0])} ${f1(C2[1])} ${f1(F[0])} ${f1(F[1])}Z`;
    const lg = PR(110, 0, 104);
    S.upper = `<g class="ly" style="--ey:-104px"><path d="${strap}" style="fill:var(--col)" class="cf"/>${texStack(strap, ['terry', 'waffle', 'velour', 'linen'])}<path d="${strap}" fill="url(#xSheen)"/><path d="M${f1(Nn[0])} ${f1(Nn[1])}Q${f1(C2[0])} ${f1(C2[1])} ${f1(F[0])} ${f1(F[1])}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2" stroke-dasharray="6 5"/>
      <g class="idm" data-id="emb"><circle cx="${f1(lg[0])}" cy="${f1(lg[1])}" r="17" fill="none" stroke="#F45124" stroke-width="3" stroke-dasharray="3 2"/><path d="M${f1(lg[0] - 8)} ${f1(lg[1] + 6)}L${f1(lg[0])} ${f1(lg[1] - 8)}L${f1(lg[0] + 8)} ${f1(lg[1] + 6)}" fill="none" stroke="#F45124" stroke-width="3" stroke-linecap="round"/></g>
      <g class="idm" data-id="print"><rect x="${f1(lg[0] - 22)}" y="${f1(lg[1] - 7)}" width="44" height="14" rx="3" fill="#303941"/></g></g>`;
    /* the mate, behind, only while assembled */
    const mate = `<g class="mate" transform="translate(-60 -70) scale(.92)"><path d="${band(0, 36)}" fill="#3a3530" opacity=".9"/><path d="${top(41)}" style="fill:var(--col)" class="cf"/><path d="${top(41)}" fill="#000" opacity=".12"/><path d="${strap}" style="fill:var(--col)" class="cf"/><path d="${strap}" fill="#000" opacity=".1"/></g>`;
    const p = D.DETAILS[0].parts.map(t);
    const an = [PR(60, -40, 108), PR(-120, 0, 41), PR(-160, 50, 26), PR(-140, 60, 6), PR(150, 62, 41), lg];
    const ey = [-104, -26, 24, 70, -26, -104];
    const co = an.map((q, i) => callout(q[0], q[1] + ey[i], LX, 120 + i * 62, p[i], i)).join('');
    return `<ellipse cx="450" cy="${cy + 70}" rx="300" ry="44" fill="url(#xFloor)" class="flr"/><g class="prod">${mate}${S.sole}${S.foam}${S.insole}${S.upper}</g>${co}`;
  }

  /* ---------- towels: three folded pieces in an oblique view ---------- */
  function towels() {
    const ob = (x, y, w, d, h, r = 14) => {
      const dx = d * .55, dy = -d * .36;
      const front = `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
      const topF = poly([[x + r * .4, y], [x + w - r * .4, y], [x + w + dx, y + dy], [x + dx + r * .4, y + dy]]);
      const side = poly([[x + w, y + r * .6], [x + w + dx, y + dy + r * .6], [x + w + dx, y + dy + h - r * .4], [x + w, y + h - r * .4]]);
      return { front, topF, side, x, y, w, h, dx, dy };
    };
    const piece = (o, ey, cls, i) => {
      const b = `M${o.x} ${o.y + o.h * .62}H${o.x + o.w}V${o.y + o.h * .8}H${o.x}Z`, tb = poly([[o.x + 10, o.y - 2], [o.x + o.w - 10, o.y - 2], [o.x + o.w - 4 + o.dx * .14, o.y + o.dy * .14 - 2], [o.x + 4 + o.dx * .14, o.y + o.dy * .14 - 2]]);
      return `<g class="ly ${cls}" style="--ey:${ey}px"><g class="thk" style="transform-origin:${o.x + o.w / 2}px ${o.y + o.h}px"><path d="${o.side}" style="fill:var(--col)" class="cf"/><path d="${o.side}" fill="#000" opacity=".16"/><path d="${o.topF}" style="fill:var(--col)" class="cf"/>${texStack(o.topF, ['terry', 'waffle', 'jacq'])}<path d="${o.topF}" fill="#fff" opacity=".16"/>
        <path d="${o.front}" style="fill:var(--col)" class="cf"/>${texStack(o.front, ['terry', 'waffle', 'jacq'])}<path d="${o.front}" fill="url(#xRound)"/>
        <path d="${b}" style="fill:var(--col)" class="cf"/><path d="${b}" fill="#000" opacity=".06"/>${['stripe', 'dobby'].map(k => `<path class="tx" data-bor="${k}" d="${b}" fill="url(#x${k === 'stripe' ? 'Stripe' : 'Dobby'})"/>`).join('')}<path d="${tb}" fill="#000" opacity=".05"/>
        <path d="M${o.x + 12} ${o.y + o.h * .3}Q${o.x + o.w / 2} ${o.y + o.h * .42} ${o.x + o.w - 12} ${o.y + o.h * .3}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="3"/></g></g>`;
    };
    const A = ob(250, 380, 400, 230, 64), B2 = ob(290, 316, 320, 180, 52), Cc = ob(340, 264, 220, 120, 40, 10);
    const em = `<g class="ly" style="--ey:-170px"><g class="thk" style="transform-origin:450px 304px"><g class="idm" data-id="emb"><circle cx="450" cy="285" r="11" fill="none" stroke="#F45124" stroke-width="2.6" stroke-dasharray="3 2"/><path d="M444 290L450 279L456 290" fill="none" stroke="#F45124" stroke-width="2.6" stroke-linecap="round"/></g><g class="idm" data-id="mono"><text x="450" y="293" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-style="italic" fill="#303941" opacity=".75">${AR ? 'ض' : 'H'}</text></g></g></g>`;
    const p = D.DETAILS[1].parts.map(t);
    const an = [[300, 420 + 50], [330, 345 - 40], [390, 280 - 170], [600, 420 + 50], [520, 400 + 50], [450, 285 - 170]];
    return `<ellipse cx="460" cy="460" rx="300" ry="44" fill="url(#xFloor)" class="flr"/><g class="prod">${piece(A, 50, 'tw1', 0)}${piece(B2, -40, 'tw2', 1)}${piece(Cc, -170, 'tw3', 2)}${em}</g>${an.map((q, i) => callout(q[0], q[1], LX, 120 + i * 62, p[i], i)).join('')}`;
  }

  /* ---------- personal care: a hero bottle that comes apart, two companions and a soap ---------- */
  function care() {
    const bottle = (x, by, w, h, cls) => {
      const body = `M${x - w / 2} ${by - h + w * .3}Q${x - w / 2} ${by - h} ${x - w * .2} ${by - h}H${x + w * .2}Q${x + w / 2} ${by - h} ${x + w / 2} ${by - h + w * .3}V${by - 18}Q${x + w / 2} ${by} ${x + w / 2 - 18} ${by}H${x - w / 2 + 18}Q${x - w / 2} ${by} ${x - w / 2} ${by - 18}Z`;
      return `<g class="${cls}">
        <g class="ly" style="--ey:0px"><path d="${body}" fill="#f4f0e8" opacity=".55"/><path class="liq" d="M${x - w / 2 + 6} ${by - h * .62}H${x + w / 2 - 6}V${by - 22}Q${x + w / 2 - 6} ${by - 6} ${x + w / 2 - 22} ${by - 6}H${x - w / 2 + 22}Q${x - w / 2 + 6} ${by - 6} ${x - w / 2 + 6} ${by - 22}Z" style="fill:var(--liq)"/><path d="M${x - w / 2 + 6} ${by - h * .62}H${x + w / 2 - 6}V${by - h * .5}H${x - w / 2 + 6}Z" fill="url(#xLiquid)"/><path d="${body}" fill="url(#xRound)"/><path d="${body}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></g>
        <g class="ly lab" style="--ey:0px;--ex:${AR ? -90 : 90}px"><rect x="${x - w / 2 + 4}" y="${by - h * .48}" width="${w - 8}" height="${h * .3}" rx="4" style="fill:var(--lab)" class="cf"/><rect x="${x - w * .26}" y="${by - h * .4}" width="${w * .52}" height="6" rx="3" fill="#F45124" opacity=".85"/><rect x="${x - w * .2}" y="${by - h * .4 + 14}" width="${w * .4}" height="4" rx="2" fill="#000" opacity=".25"/></g>
        <g class="ly fmt-pump" style="--ey:-70px"><rect x="${x - 10}" y="${by - h - 34}" width="20" height="36" fill="#303941"/><path d="M${x - 10} ${by - h - 34}H${x - 40}V${by - h - 22}H${x - 10}Z" fill="#303941"/></g>
        <g class="ly fmt-mini" style="--ey:-70px"><rect x="${x - 12}" y="${by - h - 14}" width="24" height="16" fill="#3e4952"/></g>
        <g class="ly" style="--ey:-120px"><rect x="${x - w * .3}" y="${by - h - (cls.includes('pmp') ? 50 : 34)}" width="${w * .6}" height="22" rx="6" fill="#303941"/><rect x="${x - w * .3}" y="${by - h - (cls.includes('pmp') ? 50 : 34)}" width="${w * .6}" height="22" rx="6" fill="url(#xRound)"/></g></g>`;
    };
    const p = D.DETAILS[2].parts.map(t);
    const an = [[450, 196 - 120], [450, 214 - 70], [400, 330], [480, 330], [450, 340]];
    const ax = [0, 0, 0, 0, AR ? -90 : 90];
    return `<ellipse cx="450" cy="470" rx="320" ry="44" fill="url(#xFloor)" class="flr"/><g class="prod"><g class="sz">
      <g class="side">${bottle(300, 460, 92, 180, 'b2')}${bottle(600, 460, 92, 200, 'b3')}<g transform="translate(700 460)"><rect x="-56" y="-40" width="112" height="40" rx="18" fill="#f3ede2"/><rect x="-56" y="-40" width="112" height="40" rx="18" fill="url(#xRound)"/><rect x="-60" y="-20" width="120" height="20" rx="4" style="fill:var(--lab)" class="cf"/></g></g>
      ${bottle(450, 470, 120, 250, 'b1 hero pmp')}</g></g>
      <g class="scent" transform="translate(${AR ? 690 : 210} 160)"><circle r="44" fill="#F5F1E7" fill-opacity=".08" stroke="#F5F1E7" stroke-opacity=".25"/>
        <g class="sc" data-scent="citrus"><circle r="18" fill="#f2d27a"/><path d="M0 -18V18M-18 0H18M-13 -13L13 13M13 -13L-13 13" stroke="#fff" stroke-width="1.6" opacity=".7"/></g>
        <g class="sc" data-scent="floral">${[0, 1, 2, 3, 4].map(i => `<ellipse rx="8" ry="16" fill="#e9c3c8" transform="rotate(${i * 72}) translate(0 -12)"/>`).join('')}<circle r="6" fill="#f2d27a"/></g>
        <g class="sc" data-scent="wood"><rect x="-20" y="-6" width="40" height="12" rx="6" fill="#c9a27a"/><rect x="-14" y="-20" width="28" height="10" rx="5" fill="#b38b62"/><rect x="-16" y="10" width="32" height="10" rx="5" fill="#d8b892"/></g>
        <g class="sc" data-scent="herb"><path d="M0 22C-20 0 -14 -18 0 -24C14 -18 20 0 0 22Z" fill="#a9c3a3"/><path d="M0 20V-18" stroke="#7f9a84" stroke-width="2"/></g>
        <text y="66" text-anchor="middle" font-family="${FONT}" font-size="13" fill="#F5F1E7" fill-opacity=".75" id="dtScentName"></text></g>
      ${an.map((q, i) => callout(q[0] + ax[i], q[1], LX, 120 + i * 62, p[i], i)).join('')}`;
  }

  /* ---------- welcome kit: a tray that fills up with the service level ---------- */
  function kit() {
    const H = window.HOTEL, ic = (n, x, y, s, lvl, i) => `<g class="ki" data-l="${lvl}" style="--i:${i}"><g class="ly" style="--ey:${-60 - (i % 3) * 30}px">${H.icon(n, x, y, s)}</g></g>`;
    const tray = (k, inner) => `<g class="tr" data-tray="${k}">${inner}</g>`;
    const base = 'M220 420L300 350H700L640 420Z', front = 'M220 420H640V446H220Z', side = 'M640 420L700 350V376L640 446Z';
    const trays = tray('wood', `<path d="${base}" fill="#b98a5f"/><path d="${front}" fill="#8c6546"/><path d="${side}" fill="#7a573c"/><path d="M240 412L306 358H684L632 412Z" fill="#c99a6e"/>`) +
      tray('marble', `<path d="${base}" fill="#efebe4"/><path d="${front}" fill="#dcd6cc"/><path d="${side}" fill="#cfc8bc"/><path d="M300 380C380 360 420 400 520 372S640 390 680 360" fill="none" stroke="#cfc6b8" stroke-width="2"/>`) +
      tray('box', `<path d="${base}" fill="#303941"/><path d="${front}" fill="#22282f"/><path d="${side}" fill="#1b2026"/><path d="M240 412L306 358H684L632 412Z" fill="#3b4650"/><path d="M430 420V446" stroke="#F45124" stroke-width="10"/>`);
    const items = ic('coffee', 330, 400, .8, 1, 0) + ic('tea', 420, 392, .8, 1, 1) + ic('sugar', 505, 398, .72, 1, 2) + ic('cups', 590, 400, .8, 2, 3) + ic('kit', 380, 418, .74, 2, 4) + ic('capsules', 545, 420, .8, 3, 5) + ic('penpad', 640, 386, .6, 3, 6);
    const card = `<g class="ki" data-l="1"><g class="ly" style="--ey:-40px"><g transform="translate(250 404) rotate(-8)"><rect x="-6" y="-58" width="90" height="62" rx="4" fill="#fff"/><rect x="6" y="-48" width="40" height="5" rx="2.5" fill="#F45124"/><text x="40" y="-22" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="600" fill="#303941">${esc(t(['أهلًا بك', 'Welcome']))}</text><g class="kt" data-type="hotel"><rect x="30" y="-16" width="20" height="14" fill="#cfc1a9"/></g><g class="kt" data-type="apt"><path d="M28 -4V-14L40 -20L52 -14V-4Z" fill="#cfc1a9"/></g><g class="kt" data-type="resort"><circle cx="40" cy="-10" r="7" fill="#f2d27a"/></g></g></g></g>`;
    const p = D.DETAILS[3].parts.map(t);
    const an = [[460, 432], [330, 340 - 60], [420, 330 - 90], [380, 360 - 60], [590, 350 - 60], [280, 360 - 40]];
    return `<ellipse cx="460" cy="460" rx="320" ry="44" fill="url(#xFloor)" class="flr"/><g class="prod">${trays}${card}${items}</g>${an.map((q, i) => callout(q[0], q[1], LX, 120 + i * 62, p[i], i)).join('')}`;
  }

  const DRAW = { slip: slipper, towel: towels, care, kit };
  const LIQ = { citrus: '#f2d27a', floral: '#e9c3c8', wood: '#c9a27a', herb: '#a9c3a3' };
  const STATE = D.DETAILS.map(p => Object.fromEntries(p.opts.map(o => [o.k, o.v[0][0]])));
  let cur = 0, exploded = false, macro = false, lastOpt = 'mat', played = false, timer = 0;

  /* the close-up lens shows the texture of whatever was changed last */
  function lensFor(i) {
    const s = STATE[i], col = s.col || (i === 2 ? LIQ[s.scent] : '#f2ece0');
    let fill = 'xTerry';
    if (i === 0) fill = lastOpt === 'sole' ? (SOLES[s.sole] || '') : (MATS[s.mat] || 'xTerry');
    if (i === 1) fill = lastOpt === 'bor' ? (s.bor === 'stripe' ? 'xStripe' : s.bor === 'dobby' ? 'xDobby' : '') : (MATS[s.mat] || 'xTerry');
    const base = i === 0 && lastOpt === 'sole' ? '#3a3530' : i === 2 ? col : i === 3 ? '#b98a5f' : col;
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs>${TEX}</defs><g transform="scale(${i === 3 || i === 2 ? 2 : 3.2})"><rect width="120" height="120" fill="${base}"/>${fill ? `<rect width="120" height="120" fill="url(#${fill})"/>` : `<rect width="120" height="120" fill="url(#xSheen)"/>`}</g></svg>`;
  }
  function apply() {
    const sv = $('#dtSvg'), s = STATE[cur], P = D.DETAILS[cur];
    if (!sv) return;
    sv.style.setProperty('--col', s.col || '#f2ece0');
    if (cur === 0) { sv.style.setProperty('--thk', s.thk === '1' ? .55 : s.thk === '3' ? 1.6 : 1); }
    if (cur === 1) sv.style.setProperty('--thk', s.den === '1' ? .78 : s.den === '3' ? 1.22 : 1);
    if (cur === 2) { sv.style.setProperty('--liq', LIQ[s.scent]); sv.style.setProperty('--lab', s.lab); sv.style.setProperty('--sz', s.size === '1' ? .86 : s.size === '3' ? 1.1 : 1); const nm = $('#dtScentName'); const o = P.opts[0].v.find(v => v[0] === s.scent); if (nm && o) nm.textContent = t(o[1]) }
    $$('.tx[data-mat]', sv).forEach(el => el.classList.toggle('on', el.dataset.mat === s.mat));
    $$('.tx[data-sole]', sv).forEach(el => el.classList.toggle('on', el.dataset.sole === s.sole));
    $$('.tx[data-bor]', sv).forEach(el => el.classList.toggle('on', el.dataset.bor === s.bor));
    $$('.idm', sv).forEach(el => el.classList.toggle('on', el.dataset.id === s.id));
    $$('.sc', sv).forEach(el => el.classList.toggle('on', el.dataset.scent === s.scent));
    $$('.tr', sv).forEach(el => el.classList.toggle('on', el.dataset.tray === s.tray));
    $$('.kt', sv).forEach(el => el.classList.toggle('on', el.dataset.type === s.type));
    $$('.ki', sv).forEach(el => el.classList.toggle('on', +el.dataset.l <= +(s.lvl || 3)));
    sv.classList.toggle('fmt-p', s.fmt === 'pump'); sv.classList.toggle('fmt-m', s.fmt === 'mini');
    sv.classList.toggle('ex', exploded);
    $('#dtLens').innerHTML = lensFor(cur);
    $('#dtStage').classList.toggle('macro', macro);
    $('#dtEx').innerHTML = window.HUI.ic('layers') + `<span>${esc(t(exploded ? D.DETAIL_UI.assemble : D.DETAIL_UI.explode))}</span>`; $('#dtEx').setAttribute('aria-pressed', exploded);
    $('#dtMac').innerHTML = window.HUI.ic('zoom') + `<span>${esc(t(macro ? D.DETAIL_UI.macroOff : D.DETAIL_UI.macro))}</span>`; $('#dtMac').setAttribute('aria-pressed', macro);
    $$('#dtOpts [data-k]').forEach(b => b.setAttribute('aria-checked', String(s[b.dataset.k] === b.dataset.v)));
  }
  function show(i) {
    cur = i; const P = D.DETAILS[i];
    $$('#dtTabs [role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1 });
    $('#dtStage').querySelector('.dt__svgwrap').innerHTML = `<svg id="dtSvg" class="dt__svg p-${P.id}" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"><defs>${TEX}</defs>${DRAW[P.id]()}</svg>`;
    $('#dtName').textContent = t(P.t); $('#dtSub').textContent = t(P.s);
    $('#dtOpts').innerHTML = P.opts.map(o => `<div class="dt__opt"><span class="dt__ol" id="dto-${o.k}">${esc(t(o.t))}</span><div class="dt__ov" role="radiogroup" aria-labelledby="dto-${o.k}">${o.v.map(([v, l]) => {
      const sw = /^#/.test(v); return `<button type="button" role="radio" class="${sw ? 'sw' : 'ch'}" data-k="${o.k}" data-v="${esc(v)}" aria-checked="false"${sw ? ` style="--sw:${v}" aria-label="${esc(t(l))}" title="${esc(t(l))}"` : ''}>${sw ? '' : esc(t(l))}</button>` }).join('')}</div></div>`).join('') + (P.note ? `<p class="dt__note">${esc(t(P.note))}</p>` : '');
    $('#dtAsk').dataset.cust = i;
    const sv = $('#dtSvg'); sv.classList.add('enter'); requestAnimationFrame(() => requestAnimationFrame(() => sv.classList.remove('enter')));
    apply();
  }
  function build() {
    const root = $('#dtStudio'); if (!root) return;
    const TABI = ['slippers', 'towels', 'shampoo', 'kit'];
    $('#dtTabs').innerHTML = D.DETAILS.map((p, i) => `<button type="button" role="tab" id="dtt-${i}" aria-controls="dtStage" aria-selected="false">${window.HUI.ic(window.HUI.PRODUCT[i])}<span><b>${esc(t(p.t))}</b></span></button>`).join('');
    $('#dtTabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) { stopAuto(); show(+b.id.slice(4)) } });
    $('#dtTabs').addEventListener('keydown', e => {
      const n = D.DETAILS.length; let j = null;
      if (e.key === (AR ? 'ArrowLeft' : 'ArrowRight')) j = (cur + 1) % n; else if (e.key === (AR ? 'ArrowRight' : 'ArrowLeft')) j = (cur - 1 + n) % n; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
      if (j != null) { e.preventDefault(); stopAuto(); show(j); $('#dtt-' + j).focus() }
    });
    $('#dtOpts').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; stopAuto(); STATE[cur][b.dataset.k] = b.dataset.v; lastOpt = b.dataset.k; apply() });
    $('#dtEx').addEventListener('click', () => { stopAuto(); exploded = !exploded; apply() });
    $('#dtMac').addEventListener('click', () => { stopAuto(); macro = !macro; apply() });
    show(0);
  }
  const stopAuto = () => { clearTimeout(timer); played = true };
  /* first time in view: the product assembles, then opens into its layers */
  function motion(G, ST) {
    if (reduce) { exploded = true; apply(); return }
    ST.create({ trigger: '#dtStage', start: 'top 70%', once: true, onEnter: () => { if (played) return; timer = setTimeout(() => { if (!played) { exploded = true; apply() } }, 900) } });
  }
  return { build, motion, state: () => ({ product: t(D.DETAILS[cur].t), opts: D.DETAILS[cur].opts.map(o => { const v = o.v.find(x => x[0] === STATE[cur][o.k]); return t(o.t) + ': ' + (v ? t(v[1]) : '') }).join('، ') }) };
})();
