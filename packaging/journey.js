/* Global sourcing journey: one connected isometric world, from sourcing to regional delivery.
   Desktop: pinned, the camera travels along the scene with scroll and the orange route draws itself.
   Phones: the camera moves on its own from stage to stage. Illustrative; nothing shown as owned assets. */
window.JOURNEY = (function () {
  'use strict';
  const AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OR = '#F45124', SKY = '#D3E5E6', CR = '#F5F1E7', CH = '#344D52', CH2 = '#4b666b', BE = '#e2d7c6', BE2 = '#cdbfaa', TE = '#76abae';

  const STAGES = [
    { t: ['من المصدر الصحيح', 'From the right source'], d: ['البحث عن المصانع، اختيار الموردين، مقارنة الخيارات، التفاوض وتحديد المواصفات', 'Finding factories, choosing suppliers, comparing options, negotiating and setting specifications'] },
    { t: ['تصنيع حول احتياجاتك', 'Manufacturing around your needs'], d: ['تطوير العينات، تخصيص المنتجات، اعتماد الخامات، متابعة الإنتاج وتنسيق فحص الجودة', 'Developing samples, customising products, approving materials, following production and coordinating quality checks'] },
    { t: ['مصادر متعددة، رحلة واحدة', 'Many sources, one journey'], d: ['النقل من المصانع، تجميع الطلبات، تنسيق التخزين، تجهيز الشحنات وتحميل الحاويات', 'Collecting from factories, consolidating orders, coordinating storage, preparing shipments and loading containers'] },
    { t: ['لكل شحنة طريقها', 'Every shipment has its route'], d: ['الشحن البحري والجوي والبري، الحاويات الكاملة والجزئية، وتنسيق النقل متعدد الوسائط', 'Sea, air and land freight, full and shared containers, and multimodal coordination'] },
    { t: ['نهتم بما وراء الشحنة', 'Beyond the shipment'], d: ['تنسيق المستندات التجارية، متطلبات المطابقة، التأمين، التخليص ومتابعة وصول الشحنات', 'Coordinating trade documents, conformity requirements, insurance, clearance and arrival tracking'] },
    { t: ['إلى حيث تعمل', 'To where you work'], d: ['تنسيق التوزيع والتسليم للفنادق والشركات والمكاتب والمصانع والمنشآت التجارية والسكنية، وتخطيط إعادة التوريد', 'Coordinating distribution and delivery to hotels, companies, offices, factories, commercial and residential sites, and planning reorders'] }
  ];
  const ZW = 640, W = ZW * 6 + 160, H = 760, VW = 880, VH = 575, VY = 105, GY = 470;
  const CAM = STAGES.map((_, i) => Math.max(0, Math.min(W - VW, i * ZW + ZW / 2 - VW / 2)));

  /* ---------- isometric drawing ---------- */
  const P = pts => 'M' + pts.map(p => p.map(n => (+n).toFixed(1)).join(' ')).join('L') + 'Z';
  const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
  const sh = (c, k) => { const n = parseInt(hex6(c).slice(1), 16), f = k < 0 ? 0 : 255, a = Math.abs(k); const ch = s => Math.round(((n >> s) & 255) * (1 - a) + f * a); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') };
  /* box with its back ground corner at (sx, sy); x runs down-right, y runs down-left */
  function box(sx, sy, w, d, h, c, extra = '') {
    const p = (x, y, z) => [sx + (x - y) * .866, sy + (x + y) * .5 - z];
    const L = P([p(0, d, 0), p(w, d, 0), p(w, d, h), p(0, d, h)]), Rr = P([p(w, 0, 0), p(w, d, 0), p(w, d, h), p(w, 0, h)]);
    return `<g><path d="${L}" fill="${sh(c, -.07)}"/><path d="${L}" fill="url(#jrSoft)"/><path d="${Rr}" fill="${sh(c, -.18)}"/><path d="${Rr}" fill="url(#jrSoft)"/><path d="${P([p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)])}" fill="${sh(c, .07)}"/><path d="M${p(0, d, h)}L${p(w, d, h)}L${p(w, 0, h)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-linejoin="round"/>${extra}</g>`;
  }
  const pt = (sx, sy, x, y, z = 0) => [sx + (x - y) * .866, sy + (x + y) * .5 - z];
  const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .3}" fill="${CH}" opacity=".16" filter="url(#jrBlur)"/>`;
  /* draw on the left (front) face of a box: u runs along the face, v = -height */
  const face = (sx, sy, d, inner) => { const o = pt(sx, sy, 0, d, 0); return `<g transform="matrix(.866 .5 0 1 ${o[0].toFixed(1)} ${o[1].toFixed(1)})">${inner}</g>` };
  function factory(sx, sy, w, d, h, c = BE, roof = CH2) {
    let s = shadow(sx + (w - d) * .43, sy + (w + d) * .25 + 8, (w + d) * .55) + box(sx, sy, w, d, h, c);
    const teeth = 4, tw = w / teeth;
    for (let i = 0; i < teeth; i++) { const a = pt(sx, sy, i * tw, 0, h), b = pt(sx, sy, i * tw, d, h), c2 = pt(sx, sy, (i + 1) * tw, d, h), e = pt(sx, sy, (i + 1) * tw, 0, h), top = pt(sx, sy, i * tw, 0, h + 26), top2 = pt(sx, sy, i * tw, d, h + 26); s += `<path d="${P([a, top, top2, b])}" fill="${sh(roof, .1)}"/><path d="${P([top, e, c2, top2])}" fill="${roof}"/>` }
    for (let i = 0; i < 3; i++) { const q = pt(sx, sy, w * (.2 + i * .28), d, 22); s += `<rect x="${q[0] - 7}" y="${q[1] - 14}" width="14" height="12" rx="2" fill="${SKY}" opacity=".85"/>` }
    return s;
  }
  function chimney(x, y, h) { return `<rect x="${x}" y="${y - h}" width="16" height="${h}" fill="${CH2}"/><rect x="${x - 2}" y="${y - h}" width="20" height="6" fill="${CH}"/><g class="jr__smoke">${[0, 1, 2].map(i => `<circle cx="${x + 8}" cy="${y - h - 8}" r="${8 + i * 2}" fill="#fff" style="animation-delay:${i * .9}s"/>`).join('')}</g>` }
  function truck(c = OR) { return box(0, 0, 70, 26, 32, c) + box(72 * .866, 72 * .5, 22, 26, 24, CH2) + [[-12, 20], [28, 43], [53, 57]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy + 2}" rx="6.5" ry="5.5" fill="${CH}"/><ellipse cx="${cx}" cy="${cy + 2}" rx="2.5" ry="2" fill="#c5cbd0"/>`).join('') }
  const container = (sx, sy, c) => box(sx, sy, 60, 24, 24, c, [0, 1, 2, 3].map(i => { const a = pt(sx, sy, 8 + i * 13, 24, 3), b = pt(sx, sy, 8 + i * 13, 24, 21); return `<path d="M${a}L${b}" stroke="#000" stroke-opacity=".12" stroke-width="2"/>` }).join(''));
  const pin = (x, y) => `<g class="jr__pin" transform="translate(${x} ${y})"><path d="M0 0c-12-14-16-20-16-28a16 16 0 0 1 32 0c0 8-4 14-16 28Z" fill="${OR}"/><circle cx="0" cy="-28" r="6" fill="#fff"/></g>`;
  const card = (x, y, ok) => `<g transform="translate(${x} ${y})"><rect width="92" height="62" rx="8" fill="#fff" stroke="${BE2}"/><rect x="12" y="12" width="40" height="6" rx="3" fill="${OR}"/><rect x="12" y="26" width="64" height="5" rx="2.5" fill="${BE}"/><rect x="12" y="38" width="50" height="5" rx="2.5" fill="${BE}"/>${ok ? `<circle cx="74" cy="46" r="10" fill="${TE}"/><path d="M69 46l4 4 7-8" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : ''}</g>`;
  function building(sx, sy, w, d, h, c, win = '#fff') {
    let s = shadow(sx + (w - d) * .43, sy + (w + d) * .25 + 6, (w + d) * .5) + box(sx, sy, w, d, h, c);
    const rows = Math.floor((h - 20) / 22), cols = Math.max(2, Math.floor(w / 22));
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const q = pt(sx, sy, 8 + k * (w - 14) / cols, d, 14 + r * 22); s += `<path d="${P([q, [q[0] + 9, q[1] + 5], [q[0] + 9, q[1] - 7], [q[0], q[1] - 12]])}" fill="${win}" opacity=".6" stroke="${win}" stroke-width="1.5" stroke-linejoin="round"/>` }
    return s;
  }

  /* ---------- the six zones ---------- */
  const Z = [
    /* 01 sourcing: several factories, pins, comparison cards, a scanning lens */
    x => factory(x + 110, GY - 40, 110, 70, 50) + pin(x + 150, GY - 70) + factory(x + 330, GY - 70, 90, 60, 44, '#e9dfcf') + pin(x + 360, GY - 96) +
      factory(x + 250, GY + 70, 100, 64, 46, '#ddd0bb') + pin(x + 290, GY + 44) +
      card(x + 60, 150, true) + card(x + 400, 120, false) + card(x + 470, 230, true) +
      `<g class="jr__lens"><circle cx="${x + 300}" cy="${GY - 130}" r="34" fill="#ffffff55" stroke="${CH}" stroke-width="6"/><path d="M${x + 324} ${GY - 106}l26 26" stroke="${CH}" stroke-width="9" stroke-linecap="round"/></g>`,
    /* 02 manufacturing: big factory, chimney, conveyor with packs, press */
    x => factory(x + 150, GY - 70, 220, 120, 80) + chimney(x + 390, GY - 30, 120) +
      `<path d="${P([pt(x + 120, GY + 120, 0, 0, 14), pt(x + 120, GY + 120, 340, 0, 14), pt(x + 120, GY + 120, 340, 34, 14), pt(x + 120, GY + 120, 0, 34, 14)])}" fill="${CH}"/>` +
      `<path d="${P([pt(x + 120, GY + 120, 0, 34, 0), pt(x + 120, GY + 120, 340, 34, 0), pt(x + 120, GY + 120, 340, 34, 14), pt(x + 120, GY + 120, 0, 34, 14)])}" fill="${sh(CH, -.2)}"/>` +
      `<g class="jr__belt">${[0, 1, 2, 3, 4].map(i => `<g style="animation-delay:${-i * 1.2}s">${box(x + 120, GY + 120 - 14 - 22, 24, 22, 20, i % 2 ? BE : OR)}</g>`).join('')}</g>` +
      `<g transform="translate(${x + 300} ${GY + 70})"><rect x="-22" y="-80" width="44" height="18" rx="3" fill="${CH2}"/><g class="jr__press"><rect x="-6" y="-62" width="12" height="40" fill="#b8c0c4"/><rect x="-18" y="-24" width="36" height="10" rx="2" fill="${CH}"/></g></g>`,
    /* 03 consolidation: trucks into a warehouse, container stacks, crane */
    x => building(x + 120, GY - 40, 200, 110, 70, '#e9dfcf', SKY) +
      container(x + 380, GY - 10, OR) + container(x + 380, GY - 34, CH2) + container(x + 440, GY + 24, TE) + container(x + 440, GY, OR) + container(x + 500, GY + 58, CH2) +
      `<g class="jr__crane"><rect x="${x + 560}" y="${GY - 220}" width="12" height="260" fill="${CH}"/><g class="jr__arm"><rect x="${x + 430}" y="${GY - 226}" width="170" height="10" fill="${CH}"/><path d="M${x + 470} ${GY - 216}v60" stroke="${CH}" stroke-width="2"/><g class="jr__hook">${box(x + 445, GY - 166, 50, 20, 20, OR)}</g></g></g>` +
      `<g class="jr__drive" style="--tx:120px;--ty:69px">${'<g transform="translate(' + (x + 20) + ' ' + (GY + 60) + ')">' + truck(OR) + '</g>'}</g>` +
      `<g class="jr__drive" style="--tx:120px;--ty:69px;animation-delay:-2.5s">${'<g transform="translate(' + (x - 30) + ' ' + (GY + 110) + ')">' + truck(TE) + '</g>'}</g>`,
    /* 04 freight: sea with a ship, a plane, a truck on the road */
    x => `<path d="M${x} ${GY + 40}H${x + ZW}V${H}H${x}Z" fill="#9fc6c8"/><g class="jr__waves" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none">${[0, 1, 2, 3].map(i => `<path d="M${x + 40 + i * 140} ${GY + 120 + (i % 2) * 70}q15 -8 30 0t30 0"/>`).join('')}</g>` +
      `<rect x="${x}" y="${GY + 10}" width="${ZW * .45}" height="30" fill="${BE2}"/>` +
      `<g class="jr__ship"><g transform="translate(${x + 300} ${GY + 120})"><path d="M-10 0H260L230 46H20Z" fill="${CH}"/><path d="M-10 0H260L256 8H-6Z" fill="${OR}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${10 + i * 44}" y="-26" width="40" height="24" fill="${[OR, TE, BE, CH2, OR][i]}"/><rect x="${10 + i * 44}" y="-50" width="40" height="24" fill="${[TE, OR, CH2, BE, TE][i]}"/>`).join('')}<rect x="220" y="-56" width="30" height="56" fill="#fff"/><rect x="226" y="-48" width="18" height="8" fill="${SKY}"/></g></g>` +
      `<g class="jr__plane"><g transform="translate(${x + 120} 150)"><path d="M0 0L90 -8L104 -4L90 2L0 8Z" fill="#fff"/><path d="M40 -4L20 -34H32L62 -4ZM40 4L22 30H34L62 4Z" fill="#fff"/><path d="M0 -2L-10 -18H0L12 -2Z" fill="${OR}"/></g></g>`,
    /* 05 clearance: customs gate, barrier, documents and checks */
    x => building(x + 220, GY - 30, 120, 90, 70, '#e9dfcf', SKY) +
      `<rect x="${x + 120}" y="${GY + 60}" width="12" height="54" fill="${CH}"/><g class="jr__gate"><rect x="${x + 126}" y="${GY + 60}" width="200" height="10" rx="5" fill="${OR}"/></g>` +
      `<g class="jr__docs">${card(x + 380, 120, true)}${card(x + 440, 210, true)}${card(x + 340, 260, false)}</g>` +
      `<g transform="translate(${x + 110} 180)"><path d="M30 0L60 12V36C60 54 46 66 30 72C14 66 0 54 0 36V12Z" fill="${TE}"/><path d="M18 36l9 9 16-18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>` +
      `<g class="jr__drive" style="--tx:160px;--ty:92px;animation-duration:7s"><g transform="translate(${x + 40} ${GY + 70})">${truck(OR)}</g></g>`,
    /* 06 delivery: a city of four venues, each receiving its order */
    x => {
      const SIGN = { hotel: ['فندق', 'HOTEL'], rest: ['مطعم', 'RESTAURANT'], cafe: ['كافيه', 'CAFÉ'], bank: ['بنك', 'BANK'] };
      const label = (u, v, w, txt, bg = OR, fg = '#fff', fs = 13) => `<rect x="${u}" y="${v}" width="${w}" height="${fs + 9}" rx="${(fs + 9) / 2}" fill="${bg}"/><text x="${u + w / 2}" y="${v + fs + 2}" text-anchor="middle" font-family="Thmanyah Serif Text,IBM Plex Sans Arabic,Inter,sans-serif" font-size="${fs}" font-weight="700" fill="${fg}">${esc(t(txt))}</text>`;
      const glass = (u, v, w, h) => `<rect x="${u}" y="${v}" width="${w}" height="${h}" rx="3" fill="#a9cbcd"/><rect x="${u}" y="${v}" width="${w * .35}" height="${h}" rx="3" fill="#fff" opacity=".25"/>`;
      const awning = (u, v, w, c1, c2) => { let st = ''; const n = Math.round(w / 12); for (let k = 0; k < n; k++) st += `<rect x="${u + k * w / n}" y="${v}" width="${w / n}" height="16" fill="${k % 2 ? c2 : c1}"/><path d="M${u + k * w / n} ${v + 16}a${w / n / 2} 5 0 0 0 ${w / n} 0Z" fill="${k % 2 ? c2 : c1}"/>`; return st };
      const roofDrop = (sx, sy, w, d, h, k) => { const q = pt(sx, sy, w / 2 - 9, d / 2 - 9, h); return `<g class="jr__drop" style="animation-delay:${k * .9}s"><g transform="translate(${q[0].toFixed(1)} ${(q[1] - 34).toFixed(1)})">${box(0, 0, 18, 18, 16, OR)}</g></g>` };
      const venue = (sx, sy, w, d, h, c, front, k) => shadow(sx + (w - d) * .43, sy + (w + d) * .25 + 6, (w + d) * .52) + box(sx, sy, w, d, h, c) + face(sx, sy, d, front) + roofDrop(sx, sy, w, d, h, k);
      /* distant skyline for depth */
      let out = `<g opacity=".45">${[[x + 30, GY - 150, 46, 40, 170], [x + 250, GY - 175, 40, 36, 210], [x + 520, GY - 160, 50, 40, 180]].map(([a, b, w, d, h]) => box(a, b, w, d, h, '#a9c5c7')).join('')}</g>`;
      /* road */
      out += `<path d="${P([pt(x + 40, GY + 150, 0, 0), pt(x + 40, GY + 150, 640, 0), pt(x + 40, GY + 150, 640, 46), pt(x + 40, GY + 150, 0, 46)])}" fill="#d9d3c6"/><path d="M${pt(x + 40, GY + 150, 0, 23)}L${pt(x + 40, GY + 150, 640, 23)}" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>`;
      /* hotel */
      out += venue(x + 100, GY - 80, 90, 66, 176, '#e9dfcf',
        [0, 1, 2, 3, 4, 5].map(r => [0, 1, 2, 3].map(c2 => glass(10 + c2 * 20, -164 + r * 22, 12, 14)).join('')).join('') +
        label(12, -42, 66, SIGN.hotel, OR, '#fff', 14) + `<rect x="34" y="-16" width="22" height="16" rx="2" fill="${CH}"/><path d="M28 -18h34l-4 -6h-26Z" fill="${CH2}"/>`, 0);
      /* bank */
      out += venue(x + 330, GY - 70, 116, 70, 92, '#f2ece2',
        `<path d="M0 -92L58 -116L116 -92Z" fill="#e2d7c6"/>` + label(26, -112, 64, SIGN.bank, CH, '#F5F1E7', 14) +
        [0, 1, 2, 3, 4].map(c2 => `<rect x="${10 + c2 * 22}" y="-80" width="10" height="66" rx="2" fill="#fbf8f2"/><rect x="${17 + c2 * 22}" y="-80" width="3" height="66" fill="#000" opacity=".06"/>`).join('') +
        `<rect x="0" y="-86" width="116" height="6" fill="#e2d7c6"/><rect x="-6" y="-14" width="128" height="7" fill="#e2d7c6"/><rect x="-10" y="-7" width="136" height="7" fill="#d4c7b1"/><rect x="52" y="-44" width="14" height="30" rx="2" fill="${CH}"/>`, 1);
      /* restaurant */
      out += venue(x + 150, GY + 66, 116, 66, 72, '#efe8dd',
        label(16, -72, 84, SIGN.rest, OR, '#fff', 14) + awning(6, -46, 104, OR, '#fff') + glass(10, -28, 40, 26) + glass(64, -28, 40, 26) + `<rect x="50" y="-28" width="14" height="28" rx="2" fill="${CH}"/>`, 2) +
        [[x + 240, GY + 170], [x + 286, GY + 196]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="15" ry="6" fill="#fbf8f2"/><rect x="${a - 1.5}" y="${b}" width="3" height="14" fill="${CH2}"/><circle cx="${a - 18}" cy="${b + 6}" r="5" fill="${OR}"/><circle cx="${a + 18}" cy="${b + 6}" r="5" fill="${OR}"/>`).join('');
      /* café */
      out += venue(x + 430, GY + 50, 86, 60, 64, '#dceaea',
        label(8, -64, 70, SIGN.cafe, CH, '#F5F1E7', 14) + awning(4, -42, 78, TE, '#fff') + glass(8, -24, 30, 22) + `<rect x="44" y="-24" width="13" height="24" rx="2" fill="${CH}"/><path d="M62 -18h12v8a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z" fill="${OR}"/><path d="M74 -15a3 3 0 0 1 0 6" fill="none" stroke="${OR}" stroke-width="2"/>`, 3) +
        `<rect x="${x + 520}" y="${GY + 130}" width="3" height="46" fill="${CH2}"/><path d="M${x + 494} ${GY + 134}Q${x + 521} ${GY + 108} ${x + 548} ${GY + 134}Z" fill="${TE}"/><ellipse cx="${x + 521}" cy="${GY + 176}" rx="13" ry="5" fill="#fbf8f2"/>`;
      /* delivery van running along the road */
      out += `<g class="jr__drive" style="--tx:300px;--ty:173px;animation-duration:10s"><g transform="translate(${x + 60} ${GY + 166}) scale(.72)">${truck(BE)}</g></g>`;
      return out;
    }
  ];
  /* one route through every stage,  */
  const ROUTE = `M150 ${GY + 30}C330 ${GY + 120} 520 ${GY + 140} 760 ${GY + 160}S1150 ${GY + 70} 1380 ${GY + 120}S1700 ${GY + 200} 1980 ${GY + 90}S2400 ${GY + 60} 2700 ${GY + 150}S3080 ${GY + 160} 3300 ${GY + 110}S3600 ${GY + 60} 3700 ${GY + 40}`;

  function scene() {
    return `<svg viewBox="${CAM[0]} ${VY} ${VW} ${VH}" id="jrSvg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="jrSoft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="jrBlur" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6"/></filter></defs><rect x="0" y="0" width="${W}" height="${H}" fill="${SKY}"/>
      <path d="M0 ${GY - 40}H${W}V${H}H0Z" fill="${CR}"/>
      ${STAGES.map((_, i) => `<g class="jr__zone" data-z="${i}">${Z[i](i * ZW)}</g>`).join('')}
      <path d="${ROUTE}" fill="none" stroke="${OR}" stroke-width="10" stroke-linecap="round" opacity=".1" id="jrGlow"/>
      <path d="${ROUTE}" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" opacity=".9" id="jrRoute"/>
      <circle r="11" fill="${OR}" opacity=".18" id="jrHalo"/><circle r="6" fill="${OR}" stroke="#fff" stroke-width="3" id="jrDot"/>
    </svg>`;
  }

  let root, svg, route, glow, halo, dot, len, cur = -1, autoT = 0;
  function build() {
    root = $('#jrStage'); if (!root) return;
    root.innerHTML = scene();
    svg = $('#jrSvg', root); route = $('#jrRoute', root); glow = $('#jrGlow', root); halo = $('#jrHalo', root); dot = $('#jrDot', root);
    len = route.getTotalLength();
    route.style.strokeDasharray = len; glow.style.strokeDasharray = len;
    $('#jrSteps').innerHTML = STAGES.map((s, i) => `<li data-i="${i}" tabindex="0" role="button"><b dir="ltr">${pad(i + 1)}</b><span>${esc(t(s.t))}</span></li>`).join('');
    progress(reduce ? 1 : 0);
  }
  function setStage(i) {
    if (i === cur) return; cur = i;
    $$('#jrSteps li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i) });
    const s = STAGES[i], card = $('#jrCard');
    card.innerHTML = `<span class="jr__n" dir="ltr">${pad(i + 1)}</span><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p>`;
    if (!reduce) card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  /* p: 0..1 over the whole journey */
  function progress(p) {
    const f = p * (STAGES.length - 1), i = Math.floor(f), k = f - i, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const camX = CAM[Math.min(i, CAM.length - 1)] + ((CAM[Math.min(i + 1, CAM.length - 1)] || 0) - CAM[Math.min(i, CAM.length - 1)]) * e;
    svg.setAttribute('viewBox', `${camX.toFixed(1)} ${VY} ${VW} ${VH}`);
    const r = Math.min(1, p * 1.04);
    route.style.strokeDashoffset = glow.style.strokeDashoffset = len * (1 - r);
    const q = route.getPointAtLength(len * r); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); halo.setAttribute('cx', q.x); halo.setAttribute('cy', q.y);
    setStage(Math.min(STAGES.length - 1, Math.round(f)));
  }
  function motion(G, ST) {
    if (!root) return;
    if (reduce) { progress(1); return }
    const mm = G.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const o = { p: 0 };
      const st = ST.create({ trigger: '#jrPin', start: () => 'center ' + Math.round((72 + innerHeight) / 2) + 'px', end: () => '+=' + innerHeight * 4, pin: true, anticipatePin: 1, scrub: .8, refreshPriority: -1,
        onUpdate: s => G.to(o, { p: s.progress, duration: .5, ease: 'power2.out', overwrite: true, onUpdate: () => progress(o.p) }) });
      $$('#jrSteps li').forEach((li, i) => li.onclick = () => scrollTo({ top: st.start + (st.end - st.start) * i / (STAGES.length - 1), behavior: 'smooth' }));
      return () => st.kill();
    });
    mm.add('(max-width: 900px)', () => {
      const o = { p: 0 }; let i = 0, on = false;
      const goTo = k => { i = k; G.to(o, { p: k / (STAGES.length - 1), duration: 1.4, ease: 'power2.inOut', overwrite: true, onUpdate: () => progress(o.p) }) };
      autoT = setInterval(() => { if (on && !document.hidden) goTo((i + 1) % STAGES.length) }, 4200);
      const s2 = ST.create({ trigger: root, start: 'top 80%', end: 'bottom 20%', onToggle: s => { on = s.isActive } });
      $$('#jrSteps li').forEach((li, k) => li.onclick = () => goTo(k));
      return () => { clearInterval(autoT); s2.kill() };
    });
  }
  return { build, motion, kit: { box, pt, P, sh, shadow, face, factory, chimney, truck, card, building } };
})();
