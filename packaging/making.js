/* Manufacturing journey: an illustrated production line per product.
   Silver machine with a glass housing, raw material in on one side, the pack out on the other.
   Simplified on purpose: general stages only, no specifications. */
window.MAKING = (function () {
  'use strict';
  const SD = window.SD, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LINES = SD.MAKE, U = SD.MAKE_UI;

  /* colours: raw materials natural, machine silver, finished packs in brand colours */
  const W = '#f7f4ee', W2 = '#e9e3d8', K = '#c8a678', K2 = '#ad8a5d', K3 = '#dcc4a0', G = '#a9a39a', G2 = '#8f897f', S = '#303841', S2 = '#46525e', O = '#ff5722', B = '#efe8dd', B2 = '#e2d7c6', GOLD = 'url(#mkGold)';

  /* ---------- small drawing helpers (product bottom sits on y = 0, centred on x = 0) ---------- */
  const P = (pts) => 'M' + pts.map(p => p.map(n => (+n).toFixed(1)).join(' ')).join('L') + 'Z';
  const isoP = (x, y, z, oy) => [(x - y) * 0.866, oy + (x + y) * 0.5 - z];
  /* closed box or open tray; a,b half-sizes, h height */
  function ibox(a, b, h, top, left, right, opts = {}) {
    const oy = -(a + b) * 0.5 + (opts.dy || 0), p = (x, y, z) => isoP(x, y, z, oy);
    if (opts.tray) {
      const t2 = 4;
      return `<path d="${P([p(-a, -b, h), p(a, -b, h), p(a, b, h), p(-a, b, h)])}" fill="${opts.inside || shade(top, -.25)}"/>` +
        `<path d="${P([p(-a + t2, -b + t2, 2), p(a - t2, -b + t2, 2), p(a - t2, b - t2, 2), p(-a + t2, b - t2, 2)])}" fill="${shade(top, -.12)}"/>` +
        `<path d="${P([p(-a + t2, -b + t2, 2), p(a - t2, -b + t2, 2), p(a - t2, -b + t2, h), p(-a + t2, -b + t2, h)])}" fill="${shade(top, -.2)}"/>` +
        `<path d="${P([p(-a + t2, -b + t2, 2), p(-a + t2, b - t2, 2), p(-a + t2, b - t2, h), p(-a + t2, -b + t2, h)])}" fill="${shade(top, -.28)}"/>` +
        `<path d="${P([p(-a, b, 0), p(a, b, 0), p(a, b, h), p(-a, b, h)])}" fill="${left}"/>` +
        `<path d="${P([p(a, -b, 0), p(a, b, 0), p(a, b, h), p(a, -b, h)])}" fill="${right}"/>` +
        `<path d="M${p(-a, b, h)}L${p(a, b, h)}L${p(a, -b, h)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>` + (opts.extra || '');
    }
    return `<path d="${P([p(-a, b, 0), p(a, b, 0), p(a, b, h), p(-a, b, h)])}" fill="${left}"/>` +
      `<path d="${P([p(a, -b, 0), p(a, b, 0), p(a, b, h), p(a, -b, h)])}" fill="${right}"/>` +
      `<path d="${P([p(-a, -b, h), p(a, -b, h), p(a, b, h), p(-a, b, h)])}" fill="${top}"/>` +
      `<path d="M${p(-a, b, h)}L${p(a, b, h)}L${p(a, -b, h)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>` + (opts.extra || '');
  }
  /* a point on a box face, to place logos */
  const faceMat = (a, b, h, zc, dy = 0) => { const oy = -(a + b) * 0.5 + dy; return `matrix(.866 .5 0 1 ${(-0.866 * b).toFixed(1)} ${(oy + 0.5 * b - zc).toFixed(1)})` };
  const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
  function shade(c, k) { if (!/^#/.test(c)) return c; const n = parseInt(hex6(c).slice(1), 16), f = k < 0 ? 0 : 255, a = Math.abs(k); const ch = s => Math.round(((n >> s) & 255) * (1 - a) + f * a); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') }
  const sym = (name, vars, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.2}" viewBox="0 0 100 120" style="${Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(';')}"><use href="#p-${name}"/></svg>`;
  const logo = (fill = O, s = 1) => `<g transform="scale(${s})"><rect x="-12" y="-9" width="9" height="9" rx="2" fill="${fill}"/><rect x="0" y="-7.5" width="15" height="2.6" rx="1.3" fill="${fill}"/><rect x="0" y="-3.4" width="10" height="2.2" rx="1.1" fill="${fill}" opacity=".7"/></g>`;
  const heat = (y, w = 60) => `<g class="mk__heat"><path d="M${-w / 2} ${y}q6 -6 12 0t12 0 12 0 12 0 12 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M${-w / 2 + 6} ${y + 8}q6 -6 12 0t12 0 12 0 12 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>`;

  /* paper cup body */
  const cone = (body = W, band = '', rim = false, seam = false, bottom = '') =>
    `<path d="M-40 -118L40 -118L29 0L-29 0Z" fill="${body}"/><path d="M-40 -118L-10 -118L-17 0L-29 0Z" fill="#fff" opacity=".35"/><path d="M14 -118L40 -118L29 0L10 0Z" fill="#000" opacity=".07"/>` +
    (band ? `<path d="M-37.5 -92L37.5 -92L33.5 -40L-33.5 -40Z" fill="${band}"/>` : '') +
    (seam ? `<path d="M22 -118L16 0" stroke="${O}" stroke-width="2.4" stroke-dasharray="5 4"/>` : '') +
    (bottom || '') +
    (rim ? `<ellipse cx="0" cy="-118" rx="42" ry="6.5" fill="${shade(body === W ? W2 : body, -.05)}" stroke="#fff" stroke-opacity=".6" stroke-width="2.5"/>` : `<ellipse cx="0" cy="-118" rx="40" ry="5" fill="${W2}" opacity=".9"/>`);
  /* fan blank lying flat-ish */
  const fan = (dy = 0, op = 1, print = false) => `<g transform="translate(0 ${dy})" opacity="${op}"><path d="M-92 -14 Q0 -64 92 -14 L60 -2 Q0 -30 -60 -2Z" fill="${W}" stroke="${W2}" stroke-width="1.2"/>${print ? `<path d="M-40 -24 Q0 -40 40 -24" stroke="${S}" stroke-width="8" fill="none" opacity=".9"/>` : ''}</g>`;
  /* corrugated sheet in perspective */
  const sheet = (dy = 0, fill = K, print = '') => `<g transform="translate(0 ${dy})"><path d="M-120 -6L40 -6L120 -40L-40 -40Z" fill="${fill}"/><path d="M-120 -6L40 -6L40 0L-120 0Z" fill="${K2}"/><path d="M40 -6L120 -40L120 -34L40 0Z" fill="${shade(K2, -.1)}"/><path d="M-118 -3h156" stroke="${K3}" stroke-dasharray="3 3" stroke-width="2"/>${print}</g>`;
  /* the box net seen from above at an angle */
  const net = (cut = false, crease = false, print = true) => {
    const o = cut ? `stroke="${O}" stroke-width="2" stroke-dasharray="6 4"` : `stroke="${K2}" stroke-width="1"`;
    const c = crease ? `<path d="M-60 -56L60 -56M-60 -30L60 -30M-60 -56L-60 -30M-20 -56L-20 -30M20 -56L20 -30M60 -56L60 -30" stroke="${S}" stroke-width="2" stroke-dasharray="4 4" opacity=".75"/>` : '';
    return `<g transform="skewX(-20)"><path d="M-100 -56H-60V-74H60V-56H100V-30H60V-12H-60V-30H-100Z" fill="${K}" ${o}/>${print ? `<g transform="translate(0 -43)">${logo(S, 1.3)}</g>` : ''}${c}</g>`;
  };
  /* paper bag shapes */
  const bagFront = (fill, handles = false, print = false, bottom = false) =>
    `<path d="M-42 -126H42V0H-42Z" fill="${fill}"/><path d="M-42 -126H-14V0H-42Z" fill="#fff" opacity=".18"/><path d="M42 -126L58 -132V-6L42 0Z" fill="${shade(fill, -.18)}"/>` +
    (bottom ? `<path d="M-42 -16L0 -6L42 -16V0H-42Z" fill="${shade(fill, -.12)}"/>` : '') +
    (print ? `<g transform="translate(0 -62)">${logo(S, 2.2)}</g>` : '') +
    (handles ? `<path d="M-20 -126V-150Q0 -170 20 -150V-126" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>` : '');
  /* film layers */
  const film = (dy, fill, op = 1, stroke = '') => `<g transform="translate(0 ${dy})" opacity="${op}"><path d="M-110 0L50 0L110 -28L-50 -28Z" fill="${fill}" ${stroke}/></g>`;
  /* pouch outline */
  const pouchShape = (fill, extra = '') => `<path d="M-44 -132H44L48 -6Q0 4 -48 -6Z" fill="${fill}"/><path d="M-44 -132H-16L-18 -4Q-34 -2 -48 -6Z" fill="#fff" opacity=".18"/>${extra}`;

  /* ---------- the product at each stage ---------- */
  const DRAW = {
    cup: [
      () => fan(0) + `<g transform="translate(96 -20)"><ellipse cx="0" cy="0" rx="16" ry="20" fill="${W}" stroke="${W2}" stroke-width="2"/><ellipse cx="0" cy="0" rx="6" ry="8" fill="${G}"/></g>`,
      () => fan(-14, .55, true) + fan(-7, .8, true) + fan(0, 1, true),
      () => cone(W, S, false, true),
      () => cone(W, S, false, false, `<ellipse cx="0" cy="-30" rx="27" ry="5" fill="${W2}" stroke="${G}" stroke-width="1.2" class="mk__drop"/>`),
      () => cone(W, S, false, false, `<ellipse cx="0" cy="-6" rx="28" ry="4.5" fill="${W2}"/>`) + heat(-8, 70),
      () => cone(W, S, true),
      () => `<g transform="translate(-74 0) scale(.82)" opacity=".85">${cone(W, S, true, false, `<circle cx="0" cy="-66" r="9" fill="${O}"/>`)}</g><g transform="translate(74 0) scale(.82)" opacity=".85">${cone(S, B, true, false, `<circle cx="0" cy="-66" r="9" fill="${O}"/>`)}</g>` + cone(W, S, true, false, `<circle cx="0" cy="-66" r="10" fill="${O}"/>`)
    ],
    box: [
      () => sheet(-16, shade(K, .08)) + sheet(-8, shade(K, .04)) + sheet(0),
      () => sheet(0, K, `<g transform="translate(0 -23) skewX(-40) scale(1.4 .7)">${logo(S, 1.6)}</g>`),
      () => net(true, false),
      () => net(false, true),
      () => { const oy = -48, q = (x, y, z) => isoP(x, y, z, oy);
        return ibox(56, 40, 46, K3, K, K2, { tray: true, inside: K2 }) +
          `<path d="${P([q(-56, 40, 46), q(56, 40, 46), q(56, 62, 70), q(-56, 62, 70)])}" fill="${K3}" stroke="${K2}"/>` +
          `<path d="${P([q(56, -40, 46), q(56, 40, 46), q(80, 40, 66), q(80, -40, 66)])}" fill="${shade(K3, -.06)}" stroke="${K2}"/>` +
          `<path d="M${q(-56, 40, 46)}L${q(56, 40, 46)}L${q(56, -40, 46)}" stroke="${S}" stroke-width="2" stroke-dasharray="4 4" fill="none" opacity=".7"/>` },
      () => `<g transform="skewX(-20)"><path d="M-80 -40H80V-6H-80Z" fill="${K}"/><path d="M-80 -40H80V-34H-80Z" fill="${K2}"/>${[-60, -30, 0, 30, 60].map(x => `<circle cx="${x}" cy="-21" r="3.4" fill="${O}"/>`).join('')}</g>`,
      () => `<g transform="translate(-92 0) scale(.62)" opacity=".85">${ibox(60, 44, 60, K3, K, K2)}</g>` + ibox(60, 44, 60, K3, K, K2, { extra: `<g transform="${faceMat(60, 44, 60, 30)}">${logo(S, 1.8)}</g>` })
    ],
    rigid: [
      () => `<g transform="translate(-60 0)">${ibox(36, 30, 5, G, G2, shade(G2, -.1))}</g><g transform="translate(10 -16)">${ibox(36, 6, 30, G, G2, shade(G2, -.1))}</g><g transform="translate(70 0)">${ibox(30, 6, 30, G, G2, shade(G2, -.1))}</g>`,
      () => ibox(58, 42, 40, G, G2, shade(G2, -.1), { tray: true }),
      () => ibox(58, 42, 40, G, G2, shade(G2, -.1), { tray: true, extra: [[-58, 42], [58, 42], [58, -42]].map(([x, y]) => { const a = isoP(x, y, 0, -50), b = isoP(x, y, 40, -50); return `<path d="M${a}L${b}" stroke="${O}" stroke-width="5"/>` }).join('') }),
      () => `<path d="${P([isoP(-90, 70, 0, -50), isoP(90, 70, 0, -50), isoP(90, -70, 0, -50), isoP(-90, -70, 0, -50)])}" fill="${B}"/>` + ibox(58, 42, 40, B, B2, shade(B2, -.08), { tray: true, inside: G2 }),
      () => ibox(58, 42, 40, S2, S, shade(S, -.15), { tray: true, inside: shade(S, -.3), extra: `<g transform="${faceMat(58, 42, 40, 20)}">${logo(B, 1.2)}</g>` }),
      () => ibox(62, 46, 18, S2, S, shade(S, -.15), { extra: `<g transform="${faceMat(62, 46, 18, 9)}">${logo(GOLD, 1.3)}</g>` }) + `<path d="${P([isoP(-22, -14, 18.2, -54), isoP(22, -14, 18.2, -54), isoP(22, 14, 18.2, -54), isoP(-22, 14, 18.2, -54)])}" fill="${GOLD}" opacity=".9"/>`,
      () => ibox(58, 42, 34, S2, S, shade(S, -.15), { tray: true, inside: shade(S, -.3) }) + `<g transform="translate(0 -64)">${ibox(62, 46, 16, S2, S, shade(S, -.15))}</g>` + [[-40, 42], [40, 42]].map(([x, y]) => { const a = isoP(x, y, 34, -50); return `<circle cx="${a[0]}" cy="${a[1]}" r="4.2" fill="${O}"/>` }).join(''),
      () => ibox(58, 42, 34, S2, S, shade(S, -.15), { tray: true, inside: B2, extra: sym('perfume', { a: '#f4efe6', b: '#e8dccb', c: S, l: O }, -22, -112, 44) }) + `<g transform="translate(118 -16) rotate(-8)" opacity=".95">${ibox(40, 30, 12, S2, S, shade(S, -.15), { extra: `<g transform="${faceMat(40, 30, 12, 6)}">${logo(GOLD, .9)}</g>` })}</g>`
    ],
    bag: [
      () => `<g transform="translate(-70 -54)"><circle r="52" fill="${K}"/><circle r="52" fill="none" stroke="${K2}" stroke-width="2"/><circle r="40" fill="none" stroke="${K3}" stroke-width="1.5"/><circle r="28" fill="none" stroke="${K3}" stroke-width="1.5"/><circle r="12" fill="${G}"/></g><path d="M-70 -2L130 -2L130 -14L-26 -14Q-40 -6 -70 -2Z" fill="${K}"/>`,
      () => `<path d="M-130 -2H130V-16H-130Z" fill="${K}"/><path d="M-130 -16H130L118 -30H-118Z" fill="${K3}"/>${[-80, -10, 60].map(x => `<g transform="translate(${x} -23) scale(1 .5)">${logo(S, 1.4)}</g>`).join('')}`,
      () => `<path d="M-100 -4H100V-74H-100Z" fill="${K}"/><path d="M-100 -60H100V-74H-100Z" fill="${K2}"/><path d="M-100 -62H100" stroke="${O}" stroke-width="2.4" stroke-dasharray="6 4"/><g transform="translate(0 -36)">${logo(S, 1.6)}</g>`,
      () => `<path d="M-108 -4H-6V-74H-108Z" fill="${K}"/><path d="M6 -4H108V-74H6Z" fill="${K}"/><path d="M0 -84V6" stroke="${O}" stroke-width="2.4" stroke-dasharray="5 4"/><g transform="translate(-57 -36)">${logo(S, 1.3)}</g><g transform="translate(57 -36)">${logo(S, 1.3)}</g>`,
      () => bagFront(K, false, true, true),
      () => bagFront(K, true, true, true),
      () => `<g transform="translate(-86 0) scale(.75)" opacity=".9">${bagFront(S, true, false, true)}<g transform="translate(0 -62)">${logo(O, 2.2)}</g></g>` + bagFront(K, true, true, true)
    ],
    flex: [
      () => film(-70, '#dfe9ee', .85, `stroke="#b6c8d1"`) + film(-36, '#c9ced2') + `<g transform="translate(0 -36)"><path d="M-110 0L50 0L110 -28L-50 -28Z" fill="url(#mkMetal)" opacity=".7"/></g>` + film(0, W),
      () => film(-70, '#dfe9ee', .95) + `<g transform="translate(0 -70)"><path d="M-80 -6L20 -6L60 -22L-40 -22Z" fill="${S}"/><circle cx="-10" cy="-14" r="5" fill="${O}"/></g>` + film(-36, '#c9ced2') + film(0, W),
      () => film(-12, W) + film(-8, '#c9ced2') + film(-4, '#dfe9ee') + `<g transform="translate(0 -4)"><path d="M-80 -6L20 -6L60 -22L-40 -22Z" fill="${S}"/><circle cx="-10" cy="-14" r="5" fill="${O}"/></g>`,
      () => `<g transform="translate(-60 0)">${film(0, S)}</g>`.replace('M-110 0L50 0L110 -28L-50 -28Z', 'M-50 0L20 0L50 -28L-20 -28Z') + `<g transform="translate(60 0)">${film(0, S)}</g>`.replace('M-110 0L50 0L110 -28L-50 -28Z', 'M-50 0L20 0L50 -28L-20 -28Z') + `<path d="M0 -40V8" stroke="${O}" stroke-width="2.4" stroke-dasharray="5 4"/>`,
      () => pouchShape(S, `<path d="M-44 -132H44" stroke="${O}" stroke-width="4"/><path d="M-44 -132L-48 -6M44 -132L48 -6" stroke="${O}" stroke-width="3" stroke-dasharray="4 3"/>`),
      () => pouchShape(S, `<path d="M-42 -112H42" stroke="${B}" stroke-width="3"/><circle cx="0" cy="-90" r="7" fill="${B2}"/><circle cx="0" cy="-90" r="3" fill="${S}"/>`),
      () => sym('pouch', { a: B, b: B2, c: S, l: O }, -104, -112, 76) + sym('pouch', { a: S, b: S2, c: '#22282f', l: O }, -48, -150, 110) + sym('pouch', { a: K, b: S, c: K2, l: O }, 34, -108, 76)
    ],
    print: [
      () => ibox(60, 44, 58, W, W2, shade(W2, -.08)),
      () => ibox(60, 44, 58, S2, S, shade(S, -.15)),
      () => ibox(60, 44, 58, S2, S, shade(S, -.15), { extra: `<g transform="${faceMat(60, 44, 58, 29)}">${logo(GOLD, 2)}</g>` }),
      () => ibox(60, 44, 58, S2, S, shade(S, -.15), { extra: `<g transform="${faceMat(60, 44, 58, 29)}"><g transform="translate(1.2 1.2)" opacity=".5">${logo('#000', 2)}</g>${logo(GOLD, 2)}</g><path d="${P([isoP(-60, -44, 58.2, -52), isoP(60, -44, 58.2, -52), isoP(60, 44, 58.2, -52), isoP(-60, 44, 58.2, -52)])}" fill="url(#mkGloss)"/>` }),
      () => `<g transform="translate(-80 0) scale(.75)">${ibox(60, 44, 58, W, W2, shade(W2, -.08))}</g><path d="M-22 -50h22" stroke="${G2}" stroke-width="2"/><path d="M-4 -56l6 6-6 6" fill="none" stroke="${G2}" stroke-width="2"/><g transform="translate(76 0)">${ibox(60, 44, 58, S2, S, shade(S, -.15), { extra: `<g transform="${faceMat(60, 44, 58, 29)}">${logo(GOLD, 2)}</g>` })}</g>`
    ]
  };
  /* what waits at the entrance */
  const RAW = {
    cup: () => `<ellipse cx="0" cy="-22" rx="18" ry="22" fill="${W}" stroke="${W2}" stroke-width="2"/><ellipse cx="0" cy="-22" rx="7" ry="9" fill="${G}"/>`,
    box: () => [0, 1, 2, 3].map(i => `<path d="M-30 ${-4 - i * 6}H26L34 ${-12 - i * 6}H-22Z" fill="${i % 2 ? K : K3}"/>`).join(''),
    rigid: () => [0, 1, 2].map(i => `<rect x="-28" y="${-10 - i * 9}" width="56" height="7" rx="1" fill="${i % 2 ? G : G2}"/>`).join(''),
    bag: () => `<circle cx="0" cy="-26" r="26" fill="${K}"/><circle cx="0" cy="-26" r="8" fill="${G}"/>`,
    flex: () => `<ellipse cx="-12" cy="-26" rx="12" ry="26" fill="#dfe9ee"/><ellipse cx="2" cy="-26" rx="12" ry="26" fill="#c9ced2"/><ellipse cx="16" cy="-26" rx="12" ry="26" fill="${W}"/>`,
    print: () => `<rect x="-20" y="-40" width="10" height="40" fill="#22a6b3"/><rect x="-8" y="-40" width="10" height="40" fill="#d6336c"/><rect x="4" y="-40" width="10" height="40" fill="#f2c94c"/><rect x="16" y="-40" width="10" height="40" fill="${S}"/>`
  };
  /* tools hang from the machine head; contact point at y = 0 */
  const metal = 'url(#mkMetal)', dark = 'url(#mkDark)';
  const TOOL = {
    none: () => '',
    feed: () => `<rect x="-6" y="-120" width="12" height="90" fill="${metal}"/><rect x="-70" y="-34" width="140" height="10" rx="3" fill="${metal}"/>${[-50, 0, 50].map(x => `<rect x="${x - 3}" y="-24" width="6" height="12" fill="${dark}"/><path d="M${x - 10} -6h20l-4 -6h-12z" fill="${S}"/>`).join('')}`,
    mandrel: () => `<rect x="-8" y="-150" width="16" height="40" fill="${metal}"/><path d="M-36 -112H36L26 -10H-26Z" fill="${metal}" opacity=".55"/><path d="M-36 -112H36L26 -10H-26Z" fill="none" stroke="#fff" stroke-opacity=".7"/>`,
    punch: () => `<rect x="-6" y="-150" width="12" height="70" fill="${metal}"/><rect x="-30" y="-84" width="60" height="18" rx="3" fill="${metal}"/><path d="M-26 -66h52l-4 6h-44z" fill="${dark}"/>`,
    heat: () => `<rect x="-6" y="-150" width="12" height="60" fill="${metal}"/><rect x="-36" y="-92" width="72" height="34" rx="4" fill="${metal}"/><rect x="-36" y="-62" width="72" height="5" fill="${O}" class="mk__glow"/>`,
    curl: () => [-48, 48].map(x => `<g transform="translate(${x} -122)"><rect x="-4" y="-34" width="8" height="30" fill="${metal}"/><circle r="12" fill="${metal}"/><circle r="12" fill="none" stroke="${G2}"/><g class="mk__spin"><path d="M-8 0h16M0 -8v16" stroke="${G2}" stroke-width="2"/></g></g>`).join(''),
    rollers: () => [-58, 0].map((y, i) => `<g transform="translate(0 ${y - 22})"><rect x="-120" y="-16" width="240" height="32" rx="16" fill="${metal}"/><ellipse cx="-120" cy="0" rx="6" ry="16" fill="${dark}"/><rect x="-120" y="-16" width="240" height="8" rx="4" fill="#fff" opacity=".35"/>${i === 1 ? `<rect x="-60" y="10" width="120" height="6" rx="3" fill="${S}" opacity=".6"/>` : ''}</g>`).join(''),
    die: () => `<rect x="-6" y="-150" width="12" height="60" fill="${metal}"/><rect x="-120" y="-96" width="240" height="24" rx="4" fill="${metal}"/><path d="M-110 -72${Array.from({ length: 22 }, (_, i) => `l5 ${i % 2 ? -8 : 8}`).join('')}" fill="none" stroke="${dark}" stroke-width="2"/>`,
    crease: () => `<rect x="-6" y="-150" width="12" height="60" fill="${metal}"/><rect x="-120" y="-96" width="240" height="24" rx="4" fill="${metal}"/>${[-80, -40, 0, 40, 80].map(x => `<rect x="${x - 3}" y="-74" width="6" height="10" rx="3" fill="${dark}"/>`).join('')}`,
    fold: () => [-1, 1].map(s => `<g transform="translate(${s * 84} -40) rotate(${s * 28})"><rect x="-6" y="-90" width="12" height="90" rx="4" fill="${metal}"/><circle cx="0" cy="0" r="8" fill="${dark}"/></g>`).join(''),
    glue: () => `<rect x="-6" y="-150" width="12" height="70" fill="${metal}"/><path d="M-16 -84h32l-10 24h-12z" fill="${metal}"/><path d="M-2 -60h4v10h-4z" fill="${dark}"/><circle cx="0" cy="-40" r="4.5" fill="${O}" class="mk__drip"/>`,
    cut: () => `<rect x="-6" y="-150" width="12" height="70" fill="${metal}"/><rect x="-24" y="-84" width="48" height="14" fill="${metal}"/><path d="M-20 -70h40l-20 30z" fill="#e8ecef" stroke="${G2}"/>`,
    form: () => `<rect x="-6" y="-160" width="12" height="70" fill="${metal}"/><rect x="-60" y="-94" width="120" height="30" rx="4" fill="${metal}"/>${[-1, 1].map(s => `<rect x="${s * 70 - 5}" y="-70" width="10" height="50" fill="${metal}"/>`).join('')}`,
    tape: () => `<g transform="translate(70 -110)"><circle r="20" fill="${O}" opacity=".85"/><circle r="8" fill="${metal}"/><rect x="-4" y="-50" width="8" height="32" fill="${metal}"/></g><rect x="40" y="-92" width="8" height="40" fill="${metal}"/>`,
    wrap: () => `<g transform="translate(0 -96)"><rect x="-110" y="-14" width="220" height="28" rx="14" fill="${metal}"/><rect x="-110" y="-14" width="220" height="7" rx="3" fill="#fff" opacity=".35"/></g>`,
    foil: () => `<rect x="-6" y="-160" width="12" height="60" fill="${metal}"/><rect x="-46" y="-104" width="92" height="26" rx="4" fill="${metal}"/><rect x="-46" y="-80" width="92" height="4" fill="${O}" class="mk__glow"/><path d="M-130 -70H130" stroke="${GOLD}" stroke-width="7"/>`,
    emboss: () => `<rect x="-6" y="-160" width="12" height="60" fill="${metal}"/><rect x="-46" y="-104" width="92" height="30" rx="4" fill="${metal}"/><g transform="translate(0 -70)">${logo(G2, 1.6)}</g>`,
    press: () => `<rect x="-6" y="-170" width="12" height="70" fill="${metal}"/><rect x="-80" y="-104" width="160" height="20" rx="4" fill="${metal}"/>`,
    lam: () => [-50, -8].map(y => `<g transform="translate(0 ${y - 30})"><rect x="-120" y="-14" width="240" height="28" rx="14" fill="${metal}"/><rect x="-120" y="-14" width="240" height="7" rx="3" fill="#fff" opacity=".35"/></g>`).join('') + heat(-20, 60),
    seal: () => [-1, 1].map(s => `<g transform="translate(${s * 62} -60)"><rect x="-8" y="-70" width="16" height="96" rx="3" fill="${metal}"/><rect x="${s < 0 ? 6 : -10}" y="-60" width="4" height="80" fill="${O}" class="mk__glow"/></g>`).join(''),
    zip: () => `<g transform="translate(64 -150)"><circle r="18" fill="${metal}"/><circle r="6" fill="${dark}"/><g class="mk__spin"><path d="M-12 0h24M0 -12v24" stroke="${G2}" stroke-width="2"/></g></g><rect x="60" y="-132" width="8" height="30" fill="${metal}"/>`,
    out: () => ''
  };

  /* ---------- machine ---------- */
  const SCENE = `<svg viewBox="112 14 776 474" id="mkSvg" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="mkMetal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset=".45" stop-color="#c5cbd0"/><stop offset=".55" stop-color="#b3bac0"/><stop offset="1" stop-color="#e6e9eb"/></linearGradient>
    <linearGradient id="mkMetalH" x1="0" x2="1"><stop offset="0" stop-color="#d9dde0"/><stop offset=".5" stop-color="#f6f7f8"/><stop offset="1" stop-color="#bfc5ca"/></linearGradient>
    <linearGradient id="mkDark" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5f676e"/><stop offset="1" stop-color="#3a4046"/></linearGradient>
    <linearGradient id="mkGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#9c7a42"/><stop offset=".5" stop-color="#f3dfae"/><stop offset="1" stop-color="#8f6d38"/></linearGradient>
    <linearGradient id="mkGloss" x1="0" x2="1" y1="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".4"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="mkGlass" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".35" stop-color="#fff" stop-opacity=".08"/><stop offset=".42" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient>
    <radialGradient id="mkShadow"><stop offset="0" stop-color="#303841" stop-opacity=".3"/><stop offset="1" stop-color="#303841" stop-opacity="0"/></radialGradient>
    <pattern id="mkBelt" width="22" height="18" patternUnits="userSpaceOnUse"><rect width="22" height="18" fill="#4a5258"/><rect width="2" height="18" fill="#6b747b"/></pattern>
  </defs>
  <ellipse cx="500" cy="512" rx="460" ry="30" fill="url(#mkShadow)"/>
  <!-- frame and legs -->
  <g>${[150, 850].map(x => `<rect x="${x - 10}" y="410" width="20" height="96" fill="url(#mkMetalH)"/><rect x="${x - 26}" y="500" width="52" height="8" rx="2" fill="#9aa1a7"/>`).join('')}
    <rect x="110" y="386" width="780" height="36" rx="6" fill="url(#mkMetal)"/><rect x="110" y="386" width="780" height="6" rx="3" fill="#fff" opacity=".6"/>
    <rect x="40" y="368" width="920" height="18" rx="9" fill="url(#mkBelt)" class="mk__belt"/>
    ${[52, 948].map(x => `<circle cx="${x}" cy="377" r="11" fill="url(#mkMetal)" stroke="#9aa1a7"/>`).join('')}
  </g>
  <!-- input and output -->
  <g id="mkRaw" transform="translate(172 368)"></g>
  <g id="mkOut" transform="translate(826 368)" opacity="0"></g>
  <!-- housing: back panel, product, tool, then the glass and covers that lift away -->
  <rect x="236" y="96" width="528" height="272" fill="#eef1f2" opacity=".55"/>
  <g id="mkProd" transform="translate(500 368)"></g>
  <g id="mkTool" transform="translate(500 250)"></g>
  <g id="mkCase">
    <rect x="226" y="86" width="548" height="282" rx="10" fill="none" stroke="url(#mkMetalH)" stroke-width="14"/>
    <rect x="233" y="93" width="534" height="268" rx="4" fill="url(#mkGlass)" stroke="#fff" stroke-opacity=".6"/>
    <g id="mkCover"><rect x="214" y="56" width="572" height="36" rx="8" fill="url(#mkMetal)"/><rect x="214" y="56" width="572" height="6" rx="3" fill="#fff" opacity=".6"/>
      <circle cx="736" cy="74" r="7" fill="#9aa1a7"/><circle cx="736" cy="74" r="4" class="mk__led" fill="#ff5722"/><rect x="250" y="68" width="120" height="12" rx="3" fill="#cfd4d8"/></g>
    <g id="mkSideL"><rect x="196" y="96" width="26" height="272" rx="6" fill="url(#mkMetalH)"/></g>
    <g id="mkSideR"><rect x="778" y="96" width="26" height="272" rx="6" fill="url(#mkMetalH)"/></g>
  </g>
  <!-- stage label beside the working part -->
  <g id="mkTag" transform="translate(640 128)"><g id="mkTagLine"><path d="M0 0L-80 60" stroke="#ff5722" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="-80" cy="60" r="5" fill="#ff5722"/></g><rect x="0" y="-18" width="1" height="36" fill="none"/><g id="mkTagBox"></g></g>
</svg>`;

  const TAB_ICON = {
    cup: '<path d="M6 4.5h12V7H6Z"/><path d="M7 7h10l-1.2 13H8.2Z"/><path d="M7.6 11.5h8.8"/>',
    box: '<path d="M3 8l9-4 9 4-9 4Z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>',
    bag: '<path d="M5 8h14l-1 12H6Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    print: '<path d="M7 9V4h10v5"/><path d="M5 9h14v7H5Z"/><path d="M8 14h8v6H8Z"/>'
  };
  const TAB_SUB = { cup: ['من المروحة إلى الكوب', 'From blank to cup'], box: ['من اللوح إلى الصندوق', 'From sheet to box'], bag: ['من اللفافة إلى الكيس', 'From reel to bag'], print: ['من الخام إلى الهوية', 'From plain to branded'] };
  let line = 0, stage = 0, built = false, st = null;
  function build() {
    if (built) return; built = true;
    $('#mkTabs').innerHTML = LINES.map((l, i) => `<button class="mk__tab" role="tab" id="mkt-${l.id}" aria-controls="mkPanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON[l.id] || ''}</svg><span><b>${esc(t(l.t))}</b><em>${esc(t(TAB_SUB[l.id] || ''))} · ${l.stages.length} ${esc(t(['مراحل', 'stages']))}</em></span></button>`).join('');
    $('#mkScene').innerHTML = SCENE;
    $('#mkNote').textContent = t(U.note);
    $('#mkTabs').addEventListener('click', e => { const b = e.target.closest('.mk__tab'); if (b) pickLine(+b.dataset.i) });
    $('#mkTabs').addEventListener('keydown', e => {
      const n = LINES.length, k = e.key; let j = null;
      if (k === (AR ? 'ArrowLeft' : 'ArrowRight')) j = (line + 1) % n; else if (k === (AR ? 'ArrowRight' : 'ArrowLeft')) j = (line - 1 + n) % n;
      if (j != null) { e.preventDefault(); pickLine(j); $$('.mk__tab')[j].focus() }
    });
    $('#mkTrack').addEventListener('click', e => { const li = e.target.closest('[data-s]'); if (li) go(+li.dataset.s) });
    $('#mkPanel').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) go(stage + +b.dataset.step) });
    const io = new IntersectionObserver(es => es.forEach(e => $('#making').classList.toggle('open', e.isIntersecting)), { threshold: .35 });
    io.observe($('#mkScene'));
    renderLine(); show(0, true);
  }
  function renderLine() {
    const L = LINES[line];
    $$('.mk__tab').forEach((b, k) => { b.setAttribute('aria-selected', k === line); b.tabIndex = k === line ? 0 : -1 });
    $('#mkPanel').setAttribute('aria-labelledby', 'mkt-' + L.id);
    $('#mkTrack').innerHTML = L.stages.map((s, i) => `<li data-s="${i}" tabindex="0" role="button"><span dir="ltr">${pad(i + 1)}</span><em>${esc(t(s.t))}</em></li>`).join('');
    $$('#mkTrack li').forEach(li => li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(+li.dataset.s) } }));
    $('#mkRaw').innerHTML = RAW[L.id]();
    const fin = DRAW[L.id][L.stages.length - 1]();
    $('#mkOut').innerHTML = `<g transform="scale(.42)">${fin}</g>`;
  }
  function show(i, instant) {
    const L = LINES[line], n = L.stages.length; i = Math.max(0, Math.min(n - 1, i));
    const changed = i !== stage || instant; stage = i;
    const s = L.stages[i], last = i === n - 1;
    $$('#mkTrack li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i) });
    $('#mkTrack').style.setProperty('--p', (n > 1 ? i / (n - 1) : 1).toFixed(3));
    $('#mkPanel').innerHTML = `<p class="mk__count">${esc(t(U.step))} <span dir="ltr">${i + 1}</span> ${esc(t(U.of))} <span dir="ltr">${n}</span></p><h3>${esc(t(s.t))}</h3><p class="mk__desc">${esc(t(s.d))}</p>
      <div class="mk__nav"><button class="btn btn--ghost btn--sm" data-step="-1" ${i === 0 ? 'disabled' : ''}>${esc(t(U.prev))}</button><button class="btn btn--sm" data-step="1" ${last ? 'disabled' : ''}>${esc(t(U.next))} <span class="arrow">→</span></button></div>`;
    if (!changed) return;
    const prod = $('#mkProd'), tool = $('#mkTool');
    prod.innerHTML = `<g class="mk__p">${DRAW[L.id][i]()}</g>`;
    tool.innerHTML = `<g class="mk__t">${TOOL[s.tool] ? TOOL[s.tool]() : ''}</g>`;
    $('#mkOut').setAttribute('opacity', last ? 1 : 0);
    $('#mkRaw').setAttribute('opacity', i === 0 ? 1 : .55);
    /* the finished pack steps forward and grows */
    prod.setAttribute('transform', last ? 'translate(500 368) scale(1.12)' : 'translate(500 368)');
    $('#mkTagLine').setAttribute('opacity', s.tool === 'none' || s.tool === 'out' ? 0 : 1);
    $('#mkTagBox').innerHTML = `<rect x="0" y="-16" width="${Math.max(80, t(s.t).length * 8 + 44)}" height="32" rx="16" fill="#303841"/><text x="16" y="5" fill="#ff5722" font-size="13" font-weight="600" font-family="Inter,sans-serif" direction="ltr">${pad(i + 1)}</text><text x="40" y="5" fill="#efe8dd" font-size="13" font-family="IBM Plex Sans Arabic,Inter,sans-serif" ${AR ? 'direction="ltr"' : ''}>${esc(t(s.t))}</text>`;
    if (!reduce && !instant) {
      const pg = $('.mk__p', prod), tg = $('.mk__t', tool);
      pg.animate([{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
      if (tg && tg.childNodes.length) tg.animate([{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
      if (last) pg.animate([{ transform: 'scale(.9) rotate(-4deg)' }, { transform: 'scale(1.04) rotate(2deg)', offset: .6 }, { transform: 'none' }], { duration: 900, delay: 150, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }
  function pickLine(i) {
    if (i === line) return;
    line = i; stage = -1; renderLine();
    if (st && st.isActive !== undefined && innerWidth > 900) { scrollTo({ top: st.start + 2, behavior: reduce ? 'auto' : 'smooth' }) }
    show(0);
  }
  function go(i) {
    const n = LINES[line].stages.length; i = Math.max(0, Math.min(n - 1, i));
    if (st && innerWidth > 900) { scrollTo({ top: st.start + (st.end - st.start) * (i + .5) / n, behavior: reduce ? 'auto' : 'smooth' }); return }
    show(i);
  }
  /* desktop: pinned, scroll walks through the stages of the chosen line, forwards and back */
  function pin(G, ST) {
    st = ST.create({ trigger: '#mkPin', start: 'top top', end: () => '+=' + innerHeight * 3.4, pin: true, anticipatePin: 1,
      onUpdate: s => { const n = LINES[line].stages.length; show(Math.min(n - 1, Math.floor(s.progress * n))) } });
    return () => { st && st.kill(); st = null };
  }
  return { build, pin };
})();
