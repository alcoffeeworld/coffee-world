/* Working with us: one connected isometric world of seven commercial stations, from the first request to ongoing supply.
   Same visual language as the sourcing journey (journey.js) and reuses its drawing kit.
   Desktop: pinned, the camera travels with scroll and the orange line draws itself. Phones: auto-advance.
   Illustrative only: no prices, quantities, lead times or payment terms are shown. */
window.DEAL = (function () {
  'use strict';
  const AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OR = '#F45124', SKY = '#D3E5E6', CR = '#F5F1E7', CH = '#344D52', CH2 = '#4b666b', BE = '#e2d7c6', BE2 = '#cdbfaa', TE = '#76abae', WH = '#fbf8f2';
  const FONT = 'Thmanyah Serif Text,IBM Plex Sans Arabic,Inter,sans-serif';

  const STAGES = [
    { k: 'REQUEST & REQUIREMENTS', t: ['شاركنا احتياجاتك', 'Share your needs'],
      d: ['نبدأ بفهم احتياجات أعمالك، وتحديد المنتجات والمواصفات والكميات والخامات والهوية المطلوبة والميزانية والموعد المستهدف', 'We start by understanding your business: the products, specifications, quantities, materials, branding, budget and target date'],
      x: [['تحديد المنتجات المطلوبة', 'The products you need'], ['المنتجات الجاهزة أو التصنيع المخصص', 'Ready-made or custom-made'], ['المقاسات والخامات والألوان', 'Sizes, materials and colours'], ['الكميات الأولية والمتوقعة', 'Initial and expected quantities'], ['الميزانية والوجهة', 'Budget and destination'], ['طلب مستقل أو تجهيز مشروع متكامل', 'A single order or a complete project']] },
    { k: 'QUANTITIES & PRICING', t: ['الكميات وعرض السعر', 'Quantities & quotation'],
      d: ['نوضح خيارات الكميات والتكاليف بما يتناسب مع طبيعة طلبك، ونقدم عرضًا تجاريًا يحدد تفاصيل المنتجات والتنفيذ والتوريد', 'We set out quantity and cost options that fit your order, and send a commercial offer covering products, production and supply'],
      x: [['الحد الأدنى للطلب MOQ', 'Minimum order quantity (MOQ)'], ['سعر الوحدة', 'Unit price'], ['شرائح الأسعار حسب الكميات', 'Price tiers by quantity'], ['تكاليف التصنيع والتخصيص', 'Manufacturing and customisation costs'], ['تكاليف الطباعة والقوالب عند الحاجة', 'Printing and tooling costs where needed'], ['تكاليف العينات والشحن', 'Sample and shipping costs'], ['المدة التقديرية للتنفيذ', 'Estimated lead time'], ['إجمالي التكاليف المشمولة في العرض', 'Total costs included in the offer']] },
    { k: 'SAMPLES & CUSTOMIZATION', t: ['العينات والتخصيص', 'Samples & customisation'],
      d: ['ننسّق تجهيز العينات وفق احتياجاتك، لتتمكن من مراجعة تفاصيل المنتج وتخصيصه واعتماده قبل بدء الإنتاج التجاري', 'We arrange samples to your needs, so you can review, customise and approve the product before commercial production starts'],
      x: [['العينات الجاهزة والمخصصة', 'Ready and custom samples'], ['تكلفة العينة ومدة تجهيزها', 'Sample cost and preparation time'], ['تنسيق إرسال العينات', 'Sample dispatch'], ['اختيار الخامات والمقاسات', 'Choosing materials and sizes'], ['تخصيص الألوان والهوية', 'Colours and branding'], ['الطباعة والتشطيبات', 'Printing and finishes'], ['مراجعة التعديلات', 'Reviewing revisions'], ['اعتماد العينة النهائية', 'Approving the final sample']] },
    { k: 'ORDER CONFIRMATION', t: ['الاتفاق وتأكيد الطلب', 'Agreement & order confirmation'],
      d: ['بعد اعتماد التفاصيل، نثبت المواصفات والكميات والتكاليف والشروط التجارية، لتبدأ عملية التنفيذ وفق اتفاق واضح', 'Once the details are approved, we fix specifications, quantities, costs and commercial terms, so production starts on a clear agreement'],
      x: [['اعتماد عرض السعر النهائي', 'Approving the final quotation'], ['تأكيد المواصفات والكميات', 'Confirming specifications and quantities'], ['اعتماد التصميم والعينة', 'Approving design and sample'], ['إصدار الفاتورة الأولية', 'Issuing the proforma invoice'], ['تأكيد أمر الشراء', 'Confirming the purchase order'], ['تحديد مدة التنفيذ', 'Setting the production time'], ['شروط الدفع والتسليم', 'Payment and delivery terms'], ['تحديد المسؤوليات والالتزامات', 'Responsibilities and commitments']] },
    { k: 'PAYMENT & FINANCIAL TERMS', t: ['الدفع والدفعات', 'Payment & instalments'],
      d: ['آلية دفع واضحة، تُحدد وفق طبيعة الطلب والشروط التجارية المتفق عليها', 'A clear payment process, set by the nature of the order and the agreed commercial terms'],
      x: [['تحديد عملة التعامل', 'Agreeing the currency'], ['تحديد وسيلة الدفع المتاحة', 'Agreeing the payment method'], ['إصدار الفواتير', 'Issuing invoices'], ['الدفعة المقدمة عند الاتفاق عليها', 'Advance payment where agreed'], ['جدولة الدفعات', 'Scheduling instalments'], ['ربط المستحقات بمراحل التنفيذ', 'Linking payments to production stages'], ['توثيق عمليات الدفع', 'Documenting every payment'], ['تسوية المبالغ المتبقية وفق الاتفاق', 'Settling balances as agreed']] },
    { k: 'PRODUCTION & ORDER MANAGEMENT', t: ['التنفيذ والمتابعة', 'Production & follow-up'],
      d: ['نتابع تنفيذ طلبك وفق المواصفات المعتمدة، ونبقيك على اطلاع بمراحل العمل حتى يصبح جاهزًا للتوريد', 'We follow your order against the approved specifications and keep you updated at every stage until it is ready to supply'],
      x: [['تجهيز المواد والخامات', 'Preparing materials'], ['بدء التصنيع', 'Starting production'], ['تنفيذ التخصيص والطباعة', 'Customisation and printing'], ['متابعة تقدم الطلب', 'Tracking progress'], ['تحديثات مراحل التنفيذ', 'Stage updates'], ['تنسيق فحص الجودة', 'Coordinating quality checks'], ['مراجعة الكميات والمواصفات', 'Checking quantities and specifications'], ['معالجة الملاحظات وفق الاتفاق', 'Handling remarks as agreed'], ['التعبئة والاستعداد للتوريد', 'Packing and getting ready to supply']] },
    { k: 'DELIVERY & REPLENISHMENT', t: ['الاستلام واستمرارية التوريد', 'Delivery & ongoing supply'],
      d: ['لا تنتهي علاقتنا بتسليم الطلب، بل تمتد إلى احتياجات أعمالك القادمة، من إعادة الطلب إلى تجهيز المشاريع والتوسع والتوريد الدوري', 'Our work does not end at delivery: it carries on into your next needs, from reorders to new projects, expansion and regular supply'],
      x: [['تنسيق استلام الطلب', 'Coordinating receipt'], ['مراجعة المنتجات بعد الاستلام', 'Reviewing products after delivery'], ['متابعة الملاحظات', 'Following up on feedback'], ['إعادة الطلب بالمواصفات المعتمدة', 'Reordering to approved specifications'], ['تعديل الكميات والمواصفات', 'Adjusting quantities and specifications'], ['التوريد الشهري والدوري', 'Monthly and regular supply'], ['تجهيز الفروع والافتتاحات', 'Fitting out branches and openings'], ['الطلبات الموسمية والتوسع', 'Seasonal orders and expansion']] }
  ];
  const ZW = 640, N = STAGES.length, W = ZW * N + 160, H = 760, VW = 880, VH = 575, VY = 105, GY = 470;
  const CAM = STAGES.map((_, i) => Math.max(0, Math.min(W - VW, i * ZW + ZW / 2 - VW / 2)));

  let K;
  /* paper cup standing with its base centre at (cx, by) */
  function cup(cx, by, h, rb, c = WH, band = OR) {
    const rt = rb * 1.32, e = .32, top = by - h;
    const body = `M${cx - rb} ${by}A${rb} ${rb * e} 0 0 0 ${cx + rb} ${by}L${cx + rt} ${top}L${cx - rt} ${top}Z`;
    const y1 = by - h * .62, y2 = by - h * .3, r1 = rb + (rt - rb) * .62, r2 = rb + (rt - rb) * .3;
    return `<g>${K.shadow(cx, by + 2, rb * 1.6)}<path d="${body}" fill="${c}"/><path d="${body}" fill="url(#dlCup)"/>
      <path d="M${cx - r1} ${y1}L${cx - r2} ${y2}A${r2} ${r2 * e} 0 0 0 ${cx + r2} ${y2}L${cx + r1} ${y1}A${r1} ${r1 * e} 0 0 1 ${cx - r1} ${y1}Z" fill="${band}"/>
      <ellipse cx="${cx}" cy="${top}" rx="${rt + 2}" ry="${(rt + 2) * e}" fill="${K.sh(c, -.08)}"/><ellipse cx="${cx}" cy="${top - 4}" rx="${rt}" ry="${rt * e}" fill="${K.sh(c, .2)}"/><path d="M${cx - rt} ${top - 4}v4M${cx + rt} ${top - 4}v4" stroke="${K.sh(c, -.08)}" stroke-width="2"/></g>`;
  }
  /* paper bag: a tall box with a handle */
  function bag(sx, sy, c = BE) {
    const a = K.pt(sx, sy, 10, 14, 66), b = K.pt(sx, sy, 34, 14, 66);
    return K.shadow(sx + 6, sy + 30, 34) + K.box(sx, sy, 44, 28, 66, c) + `<path d="M${a[0]} ${a[1]}C${a[0] + 2} ${a[1] - 26} ${b[0] - 2} ${b[1] - 26} ${b[0]} ${b[1]}" fill="none" stroke="${CH}" stroke-width="3" stroke-linecap="round"/>` +
      K.face(sx, sy, 28, `<rect x="12" y="-44" width="20" height="18" rx="2" fill="${OR}"/>`);
  }
  /* carton with a tape strip */
  function carton(sx, sy, w, d, h, c = BE) {
    const a = K.pt(sx, sy, w / 2 - 4, 0, h), b = K.pt(sx, sy, w / 2 - 4, d, h), c2 = K.pt(sx, sy, w / 2 + 4, d, h), e = K.pt(sx, sy, w / 2 + 4, 0, h);
    return K.box(sx, sy, w, d, h, c) + `<path d="${K.P([a, b, c2, e])}" fill="#000" opacity=".07"/>`;
  }
  /* flat document card */
  function doc(x, y, w, h, rows, o = {}) {
    let s = `<g transform="translate(${x} ${y})"><rect x="3" y="6" width="${w}" height="${h}" rx="10" fill="${CH}" opacity=".08"/><rect width="${w}" height="${h}" rx="10" fill="#fff" stroke="${BE2}"/>`;
    s += `<rect x="14" y="14" width="${w * .42}" height="7" rx="3.5" fill="${o.head || OR}"/>`;
    for (let r = 0; r < rows; r++) s += `<rect x="14" y="${34 + r * 15}" width="${w - 28}" height="5" rx="2.5" fill="${BE}"/><rect class="dl__fill" style="animation-delay:${r * .45}s" x="14" y="${34 + r * 15}" width="${(w - 28) * (.45 + ((r * 37) % 50) / 100)}" height="5" rx="2.5" fill="${o.fill || TE}"/>`;
    if (o.total) s += `<path d="M14 ${h - 30}H${w - 14}" stroke="${BE2}"/><rect x="14" y="${h - 22}" width="${w * .3}" height="7" rx="3.5" fill="${CH}"/><rect x="${w - 14 - w * .28}" y="${h - 22}" width="${w * .28}" height="7" rx="3.5" fill="${OR}"/>`;
    if (o.ok) s += `<g class="dl__ok" style="transform-origin:${w - 24}px ${h - 24}px"><circle cx="${w - 24}" cy="${h - 24}" r="13" fill="${TE}"/><path d="M${w - 30} ${h - 24}l4.5 4.5 8-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return s + '</g>';
  }
  const label = (x, y, txt, c = CH, fs = 13, wt = 600) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${fs}" font-weight="${wt}" fill="${c}">${esc(t(txt))}</text>`;
  const okBadge = (x, y, r = 16, cls = 'dl__ok') => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${TE}"/><path d="M${x - r * .4} ${y}l${r * .3} ${r * .3} ${r * .55} ${-r * .6}" stroke="#fff" stroke-width="${r / 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;

  const Z = [
    /* 01 request: products on a plinth, measuring lines, swatches, a request form filling in */
    x => {
      const px = x + 110, py = GY - 40, at = (u, v) => K.pt(px, py, u, v, 16);
      let s = K.shadow(x + 250, GY + 80, 160) + K.box(px, py, 260, 160, 16, '#efe8dd');
      const c0 = at(30, 26), cw = 70, cd = 56, ch = 54;
      s += carton(c0[0], c0[1], cw, cd, ch, BE);
      const b0 = at(150, 24); s += bag(b0[0], b0[1]);
      const u1 = at(120, 120), u2 = at(185, 112); s += cup(u1[0], u1[1], 54, 17) + cup(u2[0], u2[1], 40, 13, CH, WH);
      const q = (u, v, z) => K.pt(c0[0], c0[1], u, v, z);
      const h1 = q(0, cd + 14, 0), h2 = q(cw, cd + 14, 0), v1 = q(cw + 14, cd, 0), v2 = q(cw + 14, cd, ch);
      const tick = (p, dx, dy) => `M${p[0] - dx} ${p[1] - dy}L${p[0] + dx} ${p[1] + dy}`;
      s += `<g class="dl__dim" stroke="${OR}" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M${h1}L${h2}" pathLength="1"/><path d="M${v1}L${v2}" pathLength="1"/></g>`;
      s += `<path d="${tick(h1, 4, -6)}${tick(h2, 4, -6)}${tick(v1, 6, 0)}${tick(v2, 6, 0)}" stroke="${OR}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
      s += `<g class="dl__float">${[[OR, 0], [TE, 1], [BE2, 2], [CH, 3]].map(([col, i]) => `<circle cx="${x + 110 + i * 30}" cy="${200 + (i % 2) * 14}" r="11" fill="${col}" stroke="#fff" stroke-width="3" style="animation-delay:${-i * .7}s"/>`).join('')}</g>`;
      s += `<g class="dl__lift">${doc(x + 440, 150, 140, 190, 7, { ok: true })}</g>`;
      return s;
    },
    /* 02 quantities: one cup multiplies into rows, cartons and a pallet; tier columns and a clean quotation */
    x => {
      let s = `<g class="dl__pop dl__p0">${cup(x + 70, GY + 70, 46, 14)}</g>`;
      let g = '';
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g += cup(x + 140 + k * 26 - r * 14, GY + 36 + r * 16 + k * 6, 26, 8);
      s += `<g class="dl__pop dl__p1">${g}</g>`;
      let st = '';
      [[0, 0, 0], [40, 0, 0], [0, 34, 0], [40, 34, 0], [0, 0, 32], [40, 0, 32], [0, 34, 32]].forEach(([a, b, c]) => { const q = K.pt(x + 280, GY + 10, a, b, c); st += carton(q[0], q[1], 38, 32, 30, c ? '#e9dfcf' : BE) });
      s += `<g class="dl__pop dl__p2">${K.shadow(x + 300, GY + 70, 60)}${st}</g>`;
      let pl = K.box(x + 380, GY + 40, 120, 90, 12, '#c9a982');
      [[0, 0], [40, 0], [80, 0], [0, 44], [40, 44], [80, 44]].forEach(([a, b]) => { const q = K.pt(x + 380, GY + 40, a, b, 12); pl += carton(q[0], q[1], 38, 42, 36) });
      [[20, 0], [60, 0], [20, 44]].forEach(([a, b]) => { const q = K.pt(x + 380, GY + 40, a, b, 48); pl += carton(q[0], q[1], 38, 42, 34, '#e9dfcf') });
      s += `<g class="dl__pop dl__p3">${K.shadow(x + 420, GY + 120, 90)}${pl}</g>`;
      s += `<g>${[[0, 40, TE], [1, 70, CH2], [2, 104, OR]].map(([i, h, col]) => `<g class="dl__rise" style="animation-delay:${i * .35}s">${K.box(x + 90 + i * 40, 300 - h * .2, 26, 26, h, col)}</g>`).join('')}</g>`;
      s += `<g class="dl__lift">${doc(x + 460, 140, 130, 150, 5, { total: true, fill: BE2 })}</g>`;
      return s;
    },
    /* 03 samples: exploded box (base, insert, lid) that reassembles, swatches cycling, approval */
    x => {
      const cx = x + 250, cy = GY - 10;
      let s = K.shadow(cx + 30, cy + 90, 110);
      s += `<g class="dl__exA">${K.box(cx, cy, 130, 96, 34, BE)}</g>`;
      s += `<g class="dl__exB">${K.box(cx + 8, cy + 6 - 34, 114, 84, 10, WH)}${[0, 1, 2].map(i => { const q = K.pt(cx + 8, cy - 28, 22 + i * 34, 42, 10); return `<ellipse cx="${q[0]}" cy="${q[1]}" rx="13" ry="7" fill="${BE2}"/>` }).join('')}</g>`;
      const top = K.pt(cx - 4, cy - 2 - 34, 0, 0, 16);
      s += `<g class="dl__exC">${K.box(cx - 4, cy - 2 - 34, 138, 104, 16, OR)}<g transform="matrix(.866 .5 -.866 .5 ${top[0].toFixed(1)} ${top[1].toFixed(1)})"><rect x="44" y="30" width="50" height="44" rx="6" fill="#fff" class="dl__brand"/><rect x="54" y="44" width="30" height="5" rx="2.5" fill="${OR}"/><rect x="54" y="54" width="20" height="5" rx="2.5" fill="${CH}"/></g></g>`;
      s += `<g class="dl__swatch">${[OR, TE, CH2, BE2, '#e6b85c'].map((col, i) => { const a = -Math.PI * .9 + i * Math.PI * .45, rx = cx + 40 + Math.cos(a) * 230, ry = cy - 70 + Math.sin(a) * 120; return `<g style="animation-delay:${-i * .8}s"><circle cx="${rx}" cy="${ry}" r="15" fill="${col}" stroke="#fff" stroke-width="4"/></g>` }).join('')}</g>`;
      s += `<g transform="translate(${x + 470} 160)"><rect width="96" height="70" rx="10" fill="#fff" stroke="${BE2}"/><rect x="12" y="12" width="32" height="32" rx="6" fill="${CR}"/><rect x="52" y="14" width="32" height="5" rx="2.5" fill="${BE}"/><rect x="52" y="26" width="24" height="5" rx="2.5" fill="${BE}"/><rect x="12" y="52" width="72" height="5" rx="2.5" fill="${BE}"/></g>`;
      s += okBadge(x + 560, 220, 18, 'dl__ok dl__ok--late');
      return s;
    },
    /* 04 agreement: the approved sample, quantities and specs meet on one commercial document, then the seal */
    x => {
      const sx = x + 260, sy = GY - 90, w = 150, d = 210, o = K.pt(sx, sy, 0, 0, 8);
      let s = K.shadow(sx + 10, sy + 150, 150) + K.box(sx, sy, w, d, 8, '#fff');
      let lines = `<rect x="18" y="18" width="70" height="10" rx="5" fill="${OR}"/>`;
      for (let r = 0; r < 8; r++) lines += `<rect class="dl__write" style="animation-delay:${r * .35}s" x="18" y="${44 + r * 18}" width="${w - 36 - (r % 3) * 18}" height="6" rx="3" fill="${r % 4 === 3 ? TE : BE}"/>`;
      lines += `<rect x="18" y="${d - 34}" width="44" height="6" rx="3" fill="${CH}"/><rect x="${w - 62}" y="${d - 34}" width="44" height="6" rx="3" fill="${CH}"/>`;
      s += `<g transform="matrix(.866 .5 -.866 .5 ${o[0].toFixed(1)} ${o[1].toFixed(1)})">${lines}</g>`;
      const seal = K.pt(sx, sy, w - 40, d - 60, 8);
      s += `<g class="dl__stamp" style="transform-origin:${seal[0]}px ${seal[1]}px"><ellipse cx="${seal[0]}" cy="${seal[1]}" rx="30" ry="17" fill="${OR}"/><ellipse cx="${seal[0]}" cy="${seal[1]}" rx="22" ry="12" fill="none" stroke="#fff" stroke-width="2"/><path d="M${seal[0] - 9} ${seal[1]}l6 4 12-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      s += `<g class="dl__in" style="--fx:-60px;--fy:-30px">${K.box(x + 90, GY + 20, 60, 46, 22, OR)}</g>`;
      s += `<g class="dl__in" style="--fx:60px;--fy:-34px;animation-delay:.4s">${carton(x + 470, GY + 30, 50, 42, 40)}</g>`;
      s += `<g class="dl__in" style="--fx:-40px;--fy:40px;animation-delay:.8s">${doc(x + 60, 170, 110, 90, 3, { head: CH })}</g>`;
      return s;
    },
    /* 05 payment: invoice in the middle, a financial path through the production milestones, gentle confirmations */
    x => {
      let s = `<g class="dl__lift">${doc(x + 70, 150, 150, 200, 6, { total: true, head: CH })}</g>`;
      const path = `M${x + 230} ${GY + 30}C${x + 300} ${GY + 120} ${x + 360} ${GY + 120} ${x + 420} ${GY + 70}S${x + 520} ${GY - 10} ${x + 600} ${GY + 60}`;
      s += `<path d="${path}" fill="none" stroke="${CH}" stroke-opacity=".18" stroke-width="10" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${TE}" stroke-width="3" stroke-linecap="round" class="dl__flow" pathLength="1"/>`;
      const NODES = [[x + 270, GY + 82, ['دفعة', 'Advance']], [x + 360, GY + 104, ['تصنيع', 'Production']], [x + 470, GY + 28, ['فحص', 'Inspection']], [x + 580, GY + 44, ['تسوية', 'Settlement']]];
      s += NODES.map(([a, b, l], i) => `<g class="dl__node" style="animation-delay:${i * 1}s"><circle cx="${a}" cy="${b}" r="15" fill="#fff" stroke="${BE2}" stroke-width="2"/><circle cx="${a}" cy="${b}" r="7" fill="${OR}" class="dl__core"/></g>${label(a, b + 36, l, CH, 13)}`).join('');
      s += `<circle r="6" fill="${OR}" stroke="#fff" stroke-width="2.5"><animateMotion dur="6s" repeatCount="indefinite" path="${path}"/></circle>`;
      s += [[x + 300, 190, 0], [x + 450, 150, 1.5], [x + 380, 280, 3]].map(([a, b, dl]) => `<g class="dl__note" style="animation-delay:${dl}s"><g transform="translate(${a} ${b})"><rect width="120" height="44" rx="12" fill="#fff" stroke="${BE2}"/><circle cx="22" cy="22" r="10" fill="${TE}"/><path d="M17.5 22l3.5 3.5 6-7" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="15" width="62" height="5" rx="2.5" fill="${CH}" opacity=".7"/><rect x="40" y="26" width="44" height="5" rx="2.5" fill="${BE}"/></g></g>`).join('');
      return s;
    },
    /* 06 production: the order reaches the line, machines run, products pass inspection and packing, a calm progress bar */
    x => {
      let s = K.factory(x + 70, GY - 80, 170, 100, 70) + K.chimney(x + 260, GY - 40, 100);
      const bx = x + 150, by = GY + 90;
      s += `<path d="${K.P([K.pt(bx, by, 0, 0, 14), K.pt(bx, by, 330, 0, 14), K.pt(bx, by, 330, 34, 14), K.pt(bx, by, 0, 34, 14)])}" fill="${CH}"/><path d="${K.P([K.pt(bx, by, 0, 34, 0), K.pt(bx, by, 330, 34, 0), K.pt(bx, by, 330, 34, 14), K.pt(bx, by, 0, 34, 14)])}" fill="${K.sh(CH, -.2)}"/>`;
      s += `<g class="jr__belt">${[0, 1, 2, 3, 4].map(i => `<g style="animation-delay:${-i * 1.8}s">${cup(bx + 8, by - 8, 26, 8, i % 2 ? WH : BE)}</g>`).join('')}</g>`;
      const g1 = K.pt(bx, by, 160, -6, 14), g2 = K.pt(bx, by, 160, 40, 14);
      s += `<path d="M${g1[0]} ${g1[1]}V${g1[1] - 70}L${g2[0]} ${g2[1] - 70}V${g2[1]}" fill="none" stroke="${CH2}" stroke-width="8" stroke-linejoin="round"/><path class="dl__scan" d="M${g1[0]} ${g1[1] - 64}L${g2[0]} ${g2[1] - 64}" stroke="${OR}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<g transform="translate(${bx + 70} ${by - 40})"><rect x="-22" y="-80" width="44" height="18" rx="3" fill="${CH2}"/><g class="jr__press"><rect x="-6" y="-62" width="12" height="40" fill="#b8c0c4"/><rect x="-18" y="-24" width="36" height="10" rx="2" fill="${CH}"/></g></g>`;
      s += `<g class="jr__drop" style="animation-duration:5s">${carton(x + 490, GY + 150, 46, 40, 34)}</g>` + carton(x + 540, GY + 140, 46, 40, 34) + carton(x + 540, GY + 106, 46, 40, 34, '#e9dfcf');
      s += `<g transform="translate(${x + 330} 150)"><rect width="230" height="56" rx="14" fill="#fff" stroke="${BE2}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${16 + i * 41}" y="22" width="35" height="12" rx="6" fill="${BE}"/><rect class="dl__seg" style="animation-delay:${i * .8}s" x="${16 + i * 41}" y="22" width="35" height="12" rx="6" fill="${i === 4 ? TE : OR}"/>`).join('')}</g>`;
      return s;
    },
    /* 07 delivery: boxes reach your site, stock is used, and a product loops back for the next order */
    x => {
      let s = K.shadow(x + 330, GY + 40, 150) + K.box(x + 250, GY - 70, 160, 100, 96, '#efe8dd');
      const awn = (u, v, w) => { let a = ''; const n = 10; for (let k = 0; k < n; k++) a += `<rect x="${u + k * w / n}" y="${v}" width="${w / n}" height="16" fill="${k % 2 ? '#fff' : OR}"/><path d="M${u + k * w / n} ${v + 16}a${w / n / 2} 5 0 0 0 ${w / n} 0Z" fill="${k % 2 ? '#fff' : OR}"/>`; return a };
      s += K.face(x + 250, GY - 70, 100, `<rect x="30" y="-92" width="100" height="22" rx="11" fill="${CH}"/>${label(80, -76, ['منشأتك', 'YOUR SITE'], '#F5F1E7', 13, 700)}` + awn(8, -62, 144) + `<rect x="14" y="-40" width="50" height="34" rx="3" fill="#a9cbcd"/><rect x="96" y="-40" width="50" height="34" rx="3" fill="#a9cbcd"/><rect x="70" y="-40" width="20" height="40" rx="2" fill="${CH}"/>`);
      s += `<g class="jr__drive" style="--tx:150px;--ty:86px;animation-duration:9s"><g transform="translate(${x + 20} ${GY + 70})">${K.truck(BE)}</g></g>`;
      s += [0, 1, 2].map(i => `<g class="jr__drop" style="animation-delay:${i * 1.2}s;animation-duration:4.5s">${carton(x + 190 + i * 30, GY + 90 + i * 17, 26, 22, 20)}</g>`).join('');
      s += `<g transform="translate(${x + 500} 180)"><rect width="34" height="130" rx="17" fill="#fff" stroke="${BE2}" stroke-width="2"/><rect class="dl__stock" x="6" y="6" width="22" height="118" rx="11" fill="${TE}"/></g>`;
      /* the loop back to the start: a flat ring on the ground with a cup riding it */
      const lx = x + 120, ly = GY + 40, rx = 86, ry = 36, a0 = -.2 * Math.PI, a1 = 1.45 * Math.PI, P2 = a => [lx + Math.cos(a) * rx, ly + Math.sin(a) * ry];
      const p0 = P2(a0), p1 = P2(a1), tip = P2(a1 + .12), ring = `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}A${rx} ${ry} 0 1 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
      const ang = Math.atan2(tip[1] - p1[1], tip[0] - p1[0]), hd = (d, o) => [tip[0] - Math.cos(ang + o) * d, tip[1] - Math.sin(ang + o) * d];
      s += `<path d="${ring}" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M${hd(11, .5)}L${tip}L${hd(11, -.5)}" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<g><animateMotion dur="7s" repeatCount="indefinite" path="${ring}"/>${cup(0, 6, 24, 7)}</g>`;
      return s;
    }
  ];
  const ROUTE = `M120 ${GY + 60}C300 ${GY + 140} 520 ${GY + 150} 700 ${GY + 130}S1050 ${GY + 70} 1300 ${GY + 130}S1700 ${GY + 190} 1950 ${GY + 120}S2350 ${GY + 70} 2600 ${GY + 140}S2950 ${GY + 160} 3200 ${GY + 120}S3600 ${GY + 80} 3850 ${GY + 140}S4250 ${GY + 160} 4420 ${GY + 120}`;

  function scene() {
    return `<svg viewBox="${CAM[0]} ${VY} ${VW} ${VH}" id="dlSvg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="dlCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".02"/><stop offset=".35" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="${SKY}"/><path d="M0 ${GY - 40}H${W}V${H}H0Z" fill="${CR}"/>
      <path d="${ROUTE}" fill="none" stroke="none" id="dlRoute"/><g id="dlTiles"></g>
      ${STAGES.map((_, i) => `<g class="dl__zone" data-z="${i}">${Z[i](i * ZW)}</g>`).join('')}
      <g id="dlToken"><ellipse rx="20" ry="7" fill="${CH}" opacity=".16" filter="url(#jrBlur)" class="dl__tsh"/><g class="dl__hop">${K.box(-15.6, -26, 18, 18, 16, OR)}<path d="M-8 -30l8 4.6 8 -4.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></g></g>
    </svg>`;
  }

  let root, svg, route, token, tiles = [], lit = -1, len, cur = -1, autoT = 0;
  function build() {
    root = $('#dlStage'); if (!root || !window.JOURNEY) return;
    K = window.JOURNEY.kit;
    root.innerHTML = scene();
    svg = $('#dlSvg', root); route = $('#dlRoute', root); token = $('#dlToken', root);
    len = route.getTotalLength();
    /* a paved path of soft stepping tiles under the scene; tiles light up as the order passes */
    const STEP = 46, n = Math.floor(len / STEP), stops = CAM.map(c => c + VW / 2);
    let html = '';
    for (let k = 0; k <= n; k++) {
      const q = route.getPointAtLength(k * STEP), big = stops.some(sx => Math.abs(q.x - sx) < STEP / 2), w = big ? 24 : 15, h = w * .56;
      html += `<path class="dl__tile${big ? ' dl__tile--stop' : ''}" d="M${q.x.toFixed(1)} ${(q.y - h).toFixed(1)}l${w} ${h}l${-w} ${h}l${-w} ${-h}Z"/>`;
    }
    $('#dlTiles', root).innerHTML = html; tiles = [...root.querySelectorAll('#dlTiles path')];
    $('#dlSteps').innerHTML = STAGES.map((s, i) => `<li data-i="${i}" tabindex="0" role="button"><b dir="ltr">${pad(i + 1)}</b><span>${esc(t(s.t))}</span></li>`).join('');
    progress(0);
  }
  let open = false;
  function setStage(i) {
    if (i === cur) return; cur = i;
    $$('#dlSteps li').forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i) });
    $$('.dl__zone', svg).forEach((z, k) => { z.classList.toggle('on', k === i); if (k === i && z.getAnimations) z.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = 0 } catch (e) {} }) });
    const s = STAGES[i], card = $('#dlCard');
    card.innerHTML = `<span class="jr__n" dir="ltr">${pad(i + 1)}</span><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p>
      <details class="dl__more"${open ? ' open' : ''}><summary>${esc(t(['التفاصيل', 'Details']))}</summary><ul>${s.x.map(v => `<li>${esc(t(v))}</li>`).join('')}</ul></details>`;
    $('details', card).addEventListener('toggle', e => { open = e.target.open });
    if (!reduce) card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  function progress(p) {
    const f = p * (N - 1), i = Math.floor(f), k = f - i, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const a = CAM[Math.min(i, N - 1)], b = CAM[Math.min(i + 1, N - 1)];
    svg.setAttribute('viewBox', `${(a + (b - a) * e).toFixed(1)} ${VY} ${VW} ${VH}`);
    const r = Math.min(1, p * 1.03);
    const q = route.getPointAtLength(len * r);
    token.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
    const m = Math.round(r * (tiles.length - 1));
    if (m !== lit) { tiles.forEach((el, k) => el.classList.toggle('on', k <= m)); lit = m }
    setStage(Math.min(N - 1, Math.round(f)));
  }
  function motion(G, ST) {
    if (!root || !svg) return;
    if (reduce) { progress(0); $$('#dlSteps li').forEach((li, k) => li.onclick = () => progress(k / (N - 1))); return }
    const mm = G.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const o = { p: 0 };
      const st = ST.create({ trigger: '#dlPin', start: () => 'center ' + Math.round((72 + innerHeight) / 2) + 'px', end: () => '+=' + innerHeight * 5, pin: true, anticipatePin: 1, scrub: .8, refreshPriority: -1,
        onUpdate: s => G.to(o, { p: s.progress, duration: .5, ease: 'power2.out', overwrite: true, onUpdate: () => progress(o.p) }) });
      $$('#dlSteps li').forEach((li, i) => li.onclick = () => scrollTo({ top: st.start + (st.end - st.start) * i / (N - 1), behavior: 'smooth' }));
      return () => st.kill();
    });
    mm.add('(max-width: 900px)', () => {
      const o = { p: 0 }; let i = 0, on = false;
      const goTo = k => { i = k; G.to(o, { p: k / (N - 1), duration: 1.4, ease: 'power2.inOut', overwrite: true, onUpdate: () => progress(o.p) }) };
      autoT = setInterval(() => { if (on && !document.hidden && !open) goTo((i + 1) % N) }, 5200);
      const s2 = ST.create({ trigger: root, start: 'top 80%', end: 'bottom 20%', onToggle: s => { on = s.isActive } });
      $$('#dlSteps li').forEach((li, k) => li.onclick = () => goTo(k));
      return () => { clearInterval(autoT); s2.kill() };
    });
  }
  return { build, motion };
})();
