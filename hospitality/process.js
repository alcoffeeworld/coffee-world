/* Section 05: how we work, as one connected isometric world of six stations, from the request to the supplies
   reaching the property and coming round again. Same mechanism as the packaging page's "working with us" scene
   (packaging/deal.js) and the same drawing kit (window.JOURNEY.kit from packaging/journey.js), with hotel supplies.
   Desktop: pinned, the camera travels with scroll along a path of tiles. Phones: it moves on its own.
   No prices, quantities, lead times or payment terms are shown. */
window.PROCESS = (function () {
  'use strict';
  const D = window.HD, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OR = '#F45124', SKY = '#D3E5E6', CR = '#F5F1E7', CH = '#303941', CH2 = '#4a5763', BE = '#e7dccb', BE2 = '#d6c8b1', TE = '#76abae', WH = '#fbf8f2', WOOD = '#b98a5f';
  const FONT = "'Thmanyah Serif Text','IBM Plex Sans Arabic',Inter,sans-serif";
  const STEPS = D.STEPS, N = STEPS.length;
  const ZW = 640, W = ZW * N + 160, H = 760, VW = 880, VH = 575, VY = 105, GY = 470;
  const CAM = STEPS.map((_, i) => Math.max(0, Math.min(W - VW, i * ZW + ZW / 2 - VW / 2)));
  let K, I;

  const ic = (n, x, y, s = .5) => I(n, x, y, s);
  const carton = (sx, sy, w, d, h, c = BE) => { const a = K.pt(sx, sy, w / 2 - 4, 0, h), b = K.pt(sx, sy, w / 2 - 4, d, h), c2 = K.pt(sx, sy, w / 2 + 4, d, h), e = K.pt(sx, sy, w / 2 + 4, 0, h); return K.box(sx, sy, w, d, h, c) + `<path d="${K.P([a, b, c2, e])}" fill="#000" opacity=".07"/>` };
  function doc(x, y, w, h, rows, o = {}) {
    let s = `<g transform="translate(${x} ${y})"><rect x="3" y="6" width="${w}" height="${h}" rx="10" fill="${CH}" opacity=".08"/><rect width="${w}" height="${h}" rx="10" fill="#fff" stroke="${BE2}"/><rect x="14" y="14" width="${w * .42}" height="7" rx="3.5" fill="${o.head || OR}"/>`;
    for (let r = 0; r < rows; r++) s += `<rect x="14" y="${34 + r * 15}" width="${w - 28}" height="5" rx="2.5" fill="${BE}"/><rect class="dl__fill" style="animation-delay:${r * .45}s" x="14" y="${34 + r * 15}" width="${(w - 28) * (.45 + ((r * 37) % 50) / 100)}" height="5" rx="2.5" fill="${o.fill || TE}"/>`;
    if (o.total) s += `<path d="M14 ${h - 30}H${w - 14}" stroke="${BE2}"/><rect x="14" y="${h - 22}" width="${w * .3}" height="7" rx="3.5" fill="${CH}"/><rect x="${w - 14 - w * .28}" y="${h - 22}" width="${w * .28}" height="7" rx="3.5" fill="${OR}"/>`;
    if (o.ok) s += okBadge(w - 24, h - 24, 13);
    return s + '</g>';
  }
  const okBadge = (x, y, r = 16, cls = 'dl__ok') => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${TE}"/><path d="M${x - r * .4} ${y}l${r * .3} ${r * .3} ${r * .55} ${-r * .6}" stroke="#fff" stroke-width="${r / 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const label = (x, y, txt, c = CH, fs = 13) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${fs}" font-weight="600" fill="${c}">${esc(t(txt))}</text>`;
  /* a small hotel in the kit's isometric language */
  function hotel(sx, sy, lit) {
    let s = K.building(sx, sy, 150, 90, 170, BE, '#fff');
    const a = K.pt(sx, sy, 20, 90, 0);
    s += K.face(sx, sy, 90, `<rect x="56" y="-36" width="38" height="36" fill="${CH}"/><rect x="40" y="-46" width="70" height="10" fill="${OR}"/>`);
    if (lit) s += `<g class="pw__lit">${[0, 1, 2, 3, 4, 5].map(i => { const q = K.pt(sx, sy, 20 + (i % 3) * 42, 90, 60 + Math.floor(i / 3) * 44); return `<path style="animation-delay:${i * .5}s" d="${K.P([q, [q[0] + 18, q[1] + 10], [q[0] + 18, q[1] - 12], [q[0], q[1] - 22]])}" fill="#f6d9a8"/>` }).join('')}</g>`;
    return s;
  }

  const Z = [
    /* 01 needs: the property and its products gather into one request */
    x => {
      let s = hotel(x + 60, GY - 120, false);
      const px = x + 260, py = GY - 30;
      s += K.shadow(px + 120, py + 80, 120) + K.box(px, py, 200, 130, 14, '#efe8dd');
      const at = (u, v) => K.pt(px, py, u, v, 14);
      const p1 = at(40, 30), p2 = at(110, 30), p3 = at(70, 90), p4 = at(150, 80);
      s += `<g class="dl__in" style="--fx:-40px;--fy:-30px">${ic('towels', p1[0], p1[1], .48)}</g><g class="dl__in" style="--fx:30px;--fy:-40px;animation-delay:.4s">${ic('shampoo', p2[0], p2[1], .55)}${ic('lotion', p2[0] + 18, p2[1] + 8, .5)}</g><g class="dl__in" style="--fx:-30px;--fy:30px;animation-delay:.8s">${ic('slippers', p3[0], p3[1], .45)}</g><g class="dl__in" style="--fx:40px;--fy:30px;animation-delay:1.2s">${ic('kit', p4[0], p4[1], .45)}</g>`;
      s += `<g class="dl__float">${[[OR, 0], [TE, 1], [BE2, 2], [CH, 3]].map(([col, i]) => `<circle cx="${x + 260 + i * 30}" cy="${210 + (i % 2) * 14}" r="11" fill="${col}" stroke="#fff" stroke-width="3" style="animation-delay:${-i * .7}s"/>`).join('')}</g>`;
      s += `<g class="dl__lift">${doc(x + 470, 150, 130, 190, 7, { ok: true })}</g>`;
      return s;
    },
    /* 02 quantities: one towel stack becomes rows, cartons and a pallet; tiers and a clean quotation */
    x => {
      let s = `<g class="dl__pop dl__p0">${ic('towels', x + 70, GY + 70, .55)}</g>`;
      let g = ''; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g += ic(k % 2 ? 'shampoo' : 'towels', x + 140 + k * 26 - r * 14, GY + 40 + r * 16 + k * 6, .32);
      s += `<g class="dl__pop dl__p1">${g}</g>`;
      let st = ''; [[0, 0, 0], [40, 0, 0], [0, 34, 0], [40, 34, 0], [0, 0, 32], [40, 0, 32], [0, 34, 32]].forEach(([a, b, c]) => { const q = K.pt(x + 280, GY + 10, a, b, c); st += carton(q[0], q[1], 38, 32, 30, c ? '#efe4d2' : BE) });
      s += `<g class="dl__pop dl__p2">${K.shadow(x + 300, GY + 70, 60)}${st}</g>`;
      let pl = K.box(x + 380, GY + 40, 120, 90, 12, '#c9a982');
      [[0, 0], [40, 0], [80, 0], [0, 44], [40, 44], [80, 44]].forEach(([a, b]) => { const q = K.pt(x + 380, GY + 40, a, b, 12); pl += carton(q[0], q[1], 38, 42, 36) });
      [[20, 0], [60, 0], [20, 44]].forEach(([a, b]) => { const q = K.pt(x + 380, GY + 40, a, b, 48); pl += carton(q[0], q[1], 38, 42, 34, '#efe4d2') });
      s += `<g class="dl__pop dl__p3">${K.shadow(x + 420, GY + 120, 90)}${pl}</g>`;
      s += [[0, 40, TE], [1, 70, CH2], [2, 104, OR]].map(([i, h, col]) => `<g class="dl__rise" style="animation-delay:${i * .35}s">${K.box(x + 90 + i * 40, 300 - h * .2, 26, 26, h, col)}</g>`).join('');
      s += `<g class="dl__lift">${doc(x + 460, 140, 130, 150, 5, { total: true, fill: BE2 })}</g>`;
      return s;
    },
    /* 03 samples: a sample box opens, swatches and scents turn, the sample is approved */
    x => {
      const cx = x + 250, cy = GY - 10;
      let s = K.shadow(cx + 30, cy + 90, 110);
      s += `<g class="dl__exA">${K.box(cx, cy, 130, 96, 34, BE)}</g>`;
      s += `<g class="dl__exB">${K.box(cx + 8, cy + 6 - 34, 114, 84, 10, WH)}</g>`;
      const top = K.pt(cx - 4, cy - 2 - 34, 0, 0, 16);
      s += `<g class="dl__exC">${K.box(cx - 4, cy - 2 - 34, 138, 104, 16, CH)}<g transform="matrix(.866 .5 -.866 .5 ${top[0].toFixed(1)} ${top[1].toFixed(1)})"><rect x="44" y="30" width="50" height="44" rx="6" fill="${CR}"/><circle cx="69" cy="52" r="10" fill="${OR}"/></g></g>`;
      const q = K.pt(cx + 8, cy - 28, 40, 40, 10);
      s += `<g class="dl__exB">${ic('slippers', q[0] - 20, q[1] + 8, .34)}${ic('shampoo', q[0] + 26, q[1] + 18, .34)}</g>`;
      s += `<g class="dl__swatch">${[OR, TE, '#e7dccb', CH2, '#d9c8ad'].map((col, i) => { const a = -Math.PI * .9 + i * Math.PI * .45, rx = cx + 40 + Math.cos(a) * 230, ry = cy - 70 + Math.sin(a) * 120; return `<g style="animation-delay:${-i * .8}s"><circle cx="${rx}" cy="${ry}" r="15" fill="${col}" stroke="#fff" stroke-width="4"/></g>` }).join('')}</g>`;
      s += `<g transform="translate(${x + 470} 160)"><rect width="96" height="70" rx="10" fill="#fff" stroke="${BE2}"/><rect x="12" y="12" width="32" height="32" rx="6" fill="${CR}"/><rect x="52" y="14" width="32" height="5" rx="2.5" fill="${BE}"/><rect x="52" y="26" width="24" height="5" rx="2.5" fill="${BE}"/><rect x="12" y="52" width="72" height="5" rx="2.5" fill="${BE}"/></g>`;
      s += okBadge(x + 560, 220, 18, 'dl__ok dl__ok--late');
      return s;
    },
    /* 04 agreement and payment: the quotation becomes a commercial document, then a payment path tied to delivery */
    x => {
      const sx = x + 170, sy = GY - 110, w = 130, d = 180, o = K.pt(sx, sy, 0, 0, 8);
      let s = K.shadow(sx + 10, sy + 130, 130) + K.box(sx, sy, w, d, 8, '#fff');
      let lines = `<rect x="16" y="16" width="60" height="9" rx="4.5" fill="${OR}"/>`;
      for (let r = 0; r < 7; r++) lines += `<rect class="dl__write" style="animation-delay:${r * .35}s" x="16" y="${40 + r * 16}" width="${w - 32 - (r % 3) * 16}" height="6" rx="3" fill="${r % 4 === 3 ? TE : BE}"/>`;
      s += `<g transform="matrix(.866 .5 -.866 .5 ${o[0].toFixed(1)} ${o[1].toFixed(1)})">${lines}</g>`;
      const seal = K.pt(sx, sy, w - 36, d - 50, 8);
      s += `<g class="dl__stamp" style="transform-origin:${seal[0]}px ${seal[1]}px"><ellipse cx="${seal[0]}" cy="${seal[1]}" rx="28" ry="16" fill="${OR}"/><ellipse cx="${seal[0]}" cy="${seal[1]}" rx="20" ry="11" fill="none" stroke="#fff" stroke-width="2"/><path d="M${seal[0] - 8} ${seal[1]}l5 4 11-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      const path = `M${x + 330} ${GY + 40}C${x + 380} ${GY + 110} ${x + 430} ${GY + 110} ${x + 470} ${GY + 60}S${x + 540} ${GY - 10} ${x + 610} ${GY + 50}`;
      s += `<path d="${path}" fill="none" stroke="${CH}" stroke-opacity=".18" stroke-width="10" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${TE}" stroke-width="3" stroke-linecap="round" class="dl__flow" pathLength="1"/>`;
      const NODES = [[x + 350, GY + 76, ['تأكيد', 'Confirm']], [x + 430, GY + 94, ['فاتورة', 'Invoice']], [x + 510, GY + 22, ['دفعات', 'Instalments']], [x + 595, GY + 38, ['تسليم', 'Delivery']]];
      s += NODES.map(([a, b, l], i) => `<g class="dl__node" style="animation-delay:${i}s"><circle cx="${a}" cy="${b}" r="15" fill="#fff" stroke="${BE2}" stroke-width="2"/><circle cx="${a}" cy="${b}" r="7" fill="${OR}" class="dl__core"/></g>${label(a, b + 36, l)}`).join('');
      s += `<circle r="6" fill="${OR}" stroke="#fff" stroke-width="2.5"><animateMotion dur="6s" repeatCount="indefinite" path="${path}"/></circle>`;
      s += [[x + 380, 190, 0], [x + 470, 270, 2]].map(([a, b, dl]) => `<g class="dl__note" style="animation-delay:${dl}s"><g transform="translate(${a} ${b})"><rect width="120" height="44" rx="12" fill="#fff" stroke="${BE2}"/><circle cx="22" cy="22" r="10" fill="${TE}"/><path d="M17.5 22l3.5 3.5 6-7" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="16" width="62" height="5" rx="2.5" fill="${BE}"/><rect x="40" y="26" width="44" height="5" rx="2.5" fill="${BE}"/></g></g>`).join('');
      return s;
    },
    /* 05 preparation: items move along the line, pass inspection, and are packed for delivery */
    x => {
      let s = K.building(x + 70, GY - 110, 150, 100, 90, '#efe8dd', TE);
      const bx = x + 150, by = GY + 90;
      s += `<path d="${K.P([K.pt(bx, by, 0, 0, 14), K.pt(bx, by, 330, 0, 14), K.pt(bx, by, 330, 34, 14), K.pt(bx, by, 0, 34, 14)])}" fill="${CH}"/><path d="${K.P([K.pt(bx, by, 0, 34, 0), K.pt(bx, by, 330, 34, 0), K.pt(bx, by, 330, 34, 14), K.pt(bx, by, 0, 34, 14)])}" fill="${K.sh(CH, -.2)}"/>`;
      const items = ['towels', 'shampoo', 'slippers', 'kit', 'gel'];
      s += `<g class="jr__belt">${items.map((n, i) => `<g style="animation-delay:${-i * 1.8}s">${ic(n, bx + 8, by - 10, .32)}</g>`).join('')}</g>`;
      const g1 = K.pt(bx, by, 160, -6, 14), g2 = K.pt(bx, by, 160, 40, 14);
      s += `<path d="M${g1[0]} ${g1[1]}V${g1[1] - 70}L${g2[0]} ${g2[1] - 70}V${g2[1]}" fill="none" stroke="${CH2}" stroke-width="8" stroke-linejoin="round"/><path class="dl__scan" d="M${g1[0]} ${g1[1] - 64}L${g2[0]} ${g2[1] - 64}" stroke="${OR}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<g class="jr__drop" style="animation-duration:5s">${carton(x + 490, GY + 150, 46, 40, 34)}</g>` + carton(x + 540, GY + 140, 46, 40, 34) + carton(x + 540, GY + 106, 46, 40, 34, '#efe4d2');
      s += `<g transform="translate(${x + 330} 150)"><rect width="230" height="56" rx="14" fill="#fff" stroke="${BE2}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${16 + i * 41}" y="22" width="35" height="12" rx="6" fill="${BE}"/><rect class="dl__seg" style="animation-delay:${i * .8}s" x="${16 + i * 41}" y="22" width="35" height="12" rx="6" fill="${i === 4 ? TE : OR}"/>`).join('')}</g>`;
      return s;
    },
    /* 06 delivery: the truck reaches the hotel, the rooms light up, and the supply loops back for the next order */
    x => {
      let s = K.shadow(x + 360, GY + 40, 160) + hotel(x + 290, GY - 140, true);
      s += `<g class="jr__drive" style="--tx:150px;--ty:86px;animation-duration:9s"><g transform="translate(${x + 20} ${GY + 70})">${K.truck(BE)}</g></g>`;
      s += [0, 1, 2].map(i => `<g class="jr__drop" style="animation-delay:${i * 1.2}s;animation-duration:4.5s">${carton(x + 190 + i * 30, GY + 90 + i * 17, 26, 22, 20)}</g>`).join('');
      s += `<g transform="translate(${x + 540} 170)"><rect width="34" height="130" rx="17" fill="#fff" stroke="${BE2}" stroke-width="2"/><rect class="dl__stock" x="6" y="6" width="22" height="118" rx="11" fill="${TE}"/></g>`;
      const lx = x + 130, ly = GY + 40, rx = 86, ry = 36, a0 = -.2 * Math.PI, a1 = 1.45 * Math.PI, P2 = a => [lx + Math.cos(a) * rx, ly + Math.sin(a) * ry];
      const p0 = P2(a0), p1 = P2(a1), tip = P2(a1 + .12), ring = `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}A${rx} ${ry} 0 1 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
      const ang = Math.atan2(tip[1] - p1[1], tip[0] - p1[0]), hd = (dd, o) => [tip[0] - Math.cos(ang + o) * dd, tip[1] - Math.sin(ang + o) * dd];
      s += `<path d="${ring}" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M${hd(11, .5)}L${tip}L${hd(11, -.5)}" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<g><animateMotion dur="7s" repeatCount="indefinite" path="${ring}"/>${ic('shampoo', 0, 6, .3)}</g>`;
      return s;
    }
  ];
  const ROUTE = `M120 ${GY + 60}C300 ${GY + 140} 520 ${GY + 150} 700 ${GY + 130}S1050 ${GY + 70} 1300 ${GY + 130}S1700 ${GY + 190} 1950 ${GY + 120}S2350 ${GY + 70} 2600 ${GY + 140}S2950 ${GY + 160} 3200 ${GY + 120}S3600 ${GY + 80} 3850 ${GY + 140}`;

  function scene() {
    return `<svg viewBox="${CAM[0]} ${VY} ${VW} ${VH}" id="pwSvg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="jrSoft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="jrBlur" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6"/></filter></defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="${SKY}"/><path d="M0 ${GY - 40}H${W}V${H}H0Z" fill="${CR}"/>
      <path d="${ROUTE}" fill="none" stroke="none" id="pwRoute"/><g id="pwTiles"></g>
      ${STEPS.map((_, i) => `<g class="pw__zone" data-z="${i}">${Z[i](i * ZW)}</g>`).join('')}
      <g id="pwToken"><ellipse rx="20" ry="7" fill="${CH}" opacity=".16" filter="url(#jrBlur)" class="dl__tsh"/><g class="dl__hop">${K.box(-15.6, -26, 18, 18, 16, OR)}</g></g>
    </svg>`;
  }

  let root, svg, route, token, tiles = [], lit = -1, len, cur = -1, open = false;
  function build() {
    root = $('#pwStage'); if (!root || !window.JOURNEY || !window.HOTEL) return;
    K = window.JOURNEY.kit; I = window.HOTEL.icon;
    root.innerHTML = scene();
    svg = $('#pwSvg', root); route = $('#pwRoute', root); token = $('#pwToken', root);
    len = route.getTotalLength();
    const STEP = 46, n = Math.floor(len / STEP), stops = CAM.map(c => c + VW / 2);
    let html = '';
    for (let k = 0; k <= n; k++) { const q = route.getPointAtLength(k * STEP), big = stops.some(sx => Math.abs(q.x - sx) < STEP / 2), w = big ? 24 : 15, h = w * .56; html += `<path class="dl__tile${big ? ' dl__tile--stop' : ''}" d="M${q.x.toFixed(1)} ${(q.y - h).toFixed(1)}l${w} ${h}l${-w} ${h}l${-w} ${-h}Z"/>` }
    $('#pwTiles', root).innerHTML = html; tiles = [...root.querySelectorAll('#pwTiles path')];
    $('#pwSteps').innerHTML = STEPS.map((s, i) => `<li><button type="button" data-i="${i}"><b dir="ltr">${pad(i + 1)}</b><span>${esc(t(s.t))}</span></button></li>`).join('');
    progress(0);
  }
  function setStage(i) {
    if (i === cur) return; cur = i;
    $$('#pwSteps li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i) });
    $$('.pw__zone', svg).forEach((z, k) => { z.classList.toggle('on', k === i); if (k === i && z.getAnimations) z.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = 0 } catch (e) {} }) });
    const s = STEPS[i], card = $('#pwCard');
    card.innerHTML = `<span class="pw__n" dir="ltr">${pad(i + 1)}</span><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p><details class="pw__more"${open ? ' open' : ''}><summary>${esc(t(['التفاصيل', 'Details']))}</summary><ul>${s.x.map(v => `<li>${esc(t(v))}</li>`).join('')}</ul></details>`;
    $('details', card).addEventListener('toggle', e => { open = e.target.open });
    if (!reduce) card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  function progress(p) {
    const f = p * (N - 1), i = Math.floor(f), k = f - i, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const a = CAM[Math.min(i, N - 1)], b = CAM[Math.min(i + 1, N - 1)];
    svg.setAttribute('viewBox', `${(a + (b - a) * e).toFixed(1)} ${VY} ${VW} ${VH}`);
    const r = Math.min(1, p * 1.03), q = route.getPointAtLength(len * r);
    token.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
    const m = Math.round(r * (tiles.length - 1));
    if (m !== lit) { tiles.forEach((el, kk) => el.classList.toggle('on', kk <= m)); lit = m }
    setStage(Math.min(N - 1, Math.round(f)));
  }
  function motion(G, ST) {
    if (!svg) return;
    new IntersectionObserver(es => es.forEach(e => svg.classList.toggle('paused', !e.isIntersecting))).observe(svg);
    const steps = $('#pwSteps');
    if (reduce) { progress(0); steps.onclick = e => { const b = e.target.closest('[data-i]'); if (b) progress(+b.dataset.i / (N - 1)) }; return }
    const mm = G.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const o = { p: 0 };
      const st = ST.create({ trigger: '#pwPin', start: () => 'center ' + Math.round((72 + innerHeight) / 2) + 'px', end: () => '+=' + innerHeight * 4.5, pin: true, anticipatePin: 1, scrub: .8, refreshPriority: -1,
        onUpdate: s => G.to(o, { p: s.progress, duration: .5, ease: 'power2.out', overwrite: true, onUpdate: () => progress(o.p) }) });
      steps.onclick = e => { const b = e.target.closest('[data-i]'); if (b) scrollTo({ top: st.start + (st.end - st.start) * +b.dataset.i / (N - 1), behavior: 'smooth' }) };
      return () => st.kill();
    });
    mm.add('(max-width: 900px)', () => {
      const o = { p: 0 }; let i = 0, on = false;
      const goTo = k => { i = k; G.to(o, { p: k / (N - 1), duration: 1.4, ease: 'power2.inOut', overwrite: true, onUpdate: () => progress(o.p) }) };
      const tm = setInterval(() => { if (on && !document.hidden && !open) goTo((i + 1) % N) }, 5200);
      const s2 = ST.create({ trigger: root, start: 'top 80%', end: 'bottom 20%', onToggle: s => { on = s.isActive } });
      steps.onclick = e => { const b = e.target.closest('[data-i]'); if (b) goTo(+b.dataset.i) };
      return () => { clearInterval(tm); s2.kill() };
    });
  }
  return { build, motion };
})();
