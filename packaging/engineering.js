/* Packaging engineering: four packs built in CSS 3D. As the section comes into view,
   the chosen pack separates into its parts (an exploded view) and reassembles when scrolled back.
   Simplified illustrations, not manufacturing drawings. */
window.ENGINEERING = (function () {
  'use strict';
  const AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hex6 = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;
  const shade = (c, k) => { const n = parseInt(hex6(c).slice(1), 16), f = k < 0 ? 0 : 255, a = Math.abs(k); const ch = s => Math.round(((n >> s) & 255) * (1 - a) + f * a); return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0') };

  /* ---------- 3D primitives (y up, bottom of each piece at y = 0) ---------- */
  const st = o => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';');
  function cuboid(w, h, d, c, extra = {}) {
    const f = (css, bg, inner = '') => `<div class="f3" style="${st(css)};background:${bg}">${inner}</div>`;
    return f({ width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h + 'px', transform: `translateZ(${d / 2}px)` }, shade(c, -.06), extra.front || '') +
      f({ width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h + 'px', transform: `rotateY(180deg) translateZ(${d / 2}px)` }, shade(c, -.2)) +
      f({ width: d + 'px', height: h + 'px', left: -d / 2 + 'px', top: -h + 'px', transform: `rotateY(90deg) translateZ(${w / 2}px)` }, shade(c, -.16)) +
      f({ width: d + 'px', height: h + 'px', left: -d / 2 + 'px', top: -h + 'px', transform: `rotateY(-90deg) translateZ(${w / 2}px)` }, shade(c, -.1)) +
      f({ width: w + 'px', height: d + 'px', left: -w / 2 + 'px', top: -d / 2 + 'px', transform: `translateY(${-h}px) rotateX(90deg)` }, extra.topBg || shade(c, .08), extra.top || '') +
      f({ width: w + 'px', height: d + 'px', left: -w / 2 + 'px', top: -d / 2 + 'px', transform: 'rotateX(-90deg)' }, shade(c, -.25));
  }
  function cylinder(r, h, c, n = 30, opts = {}) {
    const sw = 2 * Math.PI * r / n + 1.2;
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = i * 360 / n, light = Math.cos((a - 25) * Math.PI / 180);
      s += `<div class="f3" style="width:${sw}px;height:${h}px;left:${-sw / 2}px;top:${-h}px;background:${shade(c, light > 0 ? light * .1 : light * .22)};transform:rotateY(${a}deg) translateZ(${r}px)"></div>`;
    }
    if (opts.cap) s += disc(r, opts.cap, h);
    if (opts.base) s += disc(r, opts.base, 0);
    return s;
  }
  const disc = (r, c, y = 0, inner = '') => `<div class="f3 d3" style="width:${2 * r}px;height:${2 * r}px;left:${-r}px;top:${-r}px;background:${c};transform:translateY(${-y}px) rotateX(90deg)">${inner}</div>`;
  const decal = (w, h, z, y, bg, round) => `<div class="f3" style="width:${w}px;height:${h}px;left:${-w / 2}px;top:${-y - h}px;background:${bg};border-radius:${round ? '50%' : '4px'};transform:translateZ(${z}px)"></div>`;
  /* a part: wrapper positioned at its assembled place, with an explode offset */
  const part = (inner, x, y, z, ex) => `<div class="g3 eg__part" data-ex="${ex.join(',')}" style="transform:translate3d(${x}px,${-y}px,${z}px)"><div class="g3 eg__pp">${inner}</div></div>`;

  /* ---------- the four packs ---------- */
  const O = '#ff5722', S = '#303841', PAPER = '#f4eee3', KR = '#c8a678';
  const BEANS = () => [[-24, 0, 0], [0, 6, 10], [22, 2, -6], [-10, 20, -8], [14, 22, 8], [-2, 40, 0], [24, 38, -4], [-22, 34, 6]].map(([x, y, z], i) => `<div class="f3 bean" style="left:${x - 9}px;top:${-y - 13}px;transform:translateZ(${z}px) rotate(${i * 40}deg)"></div>`).join('');
  /* each part: [name ar, name en, function ar, function en] then its 3D build */
  const P_ = (ar, en, far, fen, html) => ({ n: [ar, en], f: [far, fen], html });
  const PRODUCTS = [
    { id: 'cup', icon: '<path d="M6 4.5h12V7H6Z"/><path d="M7 7h10l-1.2 13H8.2Z"/><path d="M7.6 11.5h8.8"/>',
      name: ['هندسة الكوب', 'Cup engineering'], sub: ['الطبقات والعزل والتشكيل', 'Layers, insulation, forming'],
      title: ['أكثر من مجرد كوب.', 'More than a cup.'], text: ['من طبقات الورق إلى تفاصيل الغطاء، تتكامل مكونات الكوب لتمنح المشروبات تجربة تقديم عملية وهوية مميزة.', 'From paper layers to lid details, the parts of a cup work together for practical serving and a distinct identity.'],
      parts: [
        P_('القاعدة', 'Bottom disc', 'قرص ورقي يُثبَّت ويُحكم أسفل الكوب.', 'A paper disc fixed and sealed at the base.', part(disc(46, '#d4c5ab') + disc(40, '#cbbb9f', 1), 0, 6, 0, [0, -95, 0])),
        P_('الطبقة الحاجزة', 'Inner barrier', 'طبقة رقيقة داخل الكوب تفصل المشروب عن الورق.', 'A thin inner layer that keeps the drink off the paper.', part(cylinder(45, 146, '#cfe3e4', 28), 0, 2, 0, [-150, 0, 0])),
        P_('الكوب الداخلي', 'Inner cup', 'جسم ورقي يُلف ويُلحم جانبه.', 'A paper body wrapped and seamed at the side.', part(cylinder(48, 150, '#e6d9c3', 30, { cap: '#d9cbb2' }) + `<div class="f3" style="width:4px;height:150px;left:-2px;top:-150px;background:#ff5722;transform:rotateY(150deg) translateZ(49px)"></div>`, 0, 0, 0, [0, 0, 0])),
        P_('الحافة الملفوفة', 'Rolled rim', 'حافة ملفوفة تمنح الكوب صلابة وراحة عند الشرب.', 'A rolled edge for stiffness and a comfortable sip.', part(cylinder(51, 7, '#f6f1e8', 30, { cap: '#efe5d3' }), 0, 147, 0, [0, 70, 0])),
        P_('الجدار الخارجي', 'Outer sleeve', 'جدار ثانٍ يترك فراغًا عازلًا حول الكوب.', 'A second wall leaving an insulating gap.', part(cylinder(53, 74, S, 30), 0, 38, 0, [150, 0, 0])),
        P_('الطباعة والشعار', 'Print and logo', 'هوية علامتك على سطح الجدار الخارجي.', 'Your brand on the outer wall.', part(decal(34, 34, 0, 0, O, true) + decal(16, 4, 1, 15, '#efe8dd'), 0, 58, 55, [150, 0, 110])),
        P_('الغطاء', 'Lid', 'غطاء يُثبَّت على الحافة الملفوفة.', 'A lid that clicks onto the rolled rim.', part(cylinder(56, 14, '#3a4450', 30, { cap: '#46525e', base: '#2a3139' }) + disc(22, '#3a4450', 22) + cylinder(22, 8, '#3a4450', 20), 0, 154, 0, [0, 150, 0])),
        P_('فتحة الشرب', 'Sip opening', 'فتحة الشرب وسدادتها الصغيرة.', 'The sip hole and its small tab.', part(cuboid(18, 5, 8, '#1d2228'), 30, 176, 0, [40, 225, 0]))
      ] },
    { id: 'pizza', icon: '<path d="M3 11h18v7H3Z"/><path d="M3 11l3-4h12l3 4"/>',
      name: ['هندسة الصندوق', 'Box engineering'], sub: ['القص والطي والبنية', 'Cutting, folding, structure'],
      title: ['من سطحٍ مسطح، إلى بنية متكاملة.', 'From a flat sheet to a complete structure.'], text: ['تبدأ الصناديق بتصميم هندسي مسطح، تتحول تفاصيله وطياته إلى عبوة تحمي الطعام وتسهّل تقديمه ونقله.', 'Boxes start as a flat design whose folds become a pack that protects food and makes it easy to serve and carry.'],
      parts: [
        P_('البطانة السفلية', 'Bottom liner', 'الطبقة الخارجية لقاعدة الكرتون.', 'The outer liner of the base board.', part(cuboid(230, 3, 230, '#b99566'), 0, 0, 0, [0, -110, 0])),
        P_('التموّج', 'Flute', 'طبقة متموجة تمنح الكرتون صلابته مع خفة وزنه.', 'A fluted core that makes the board stiff yet light.', part(cuboid(230, 6, 230, '#c8a678', { topBg: 'repeating-linear-gradient(90deg,#b08c5f 0 3px,#d6b98c 3px 9px)' }), 0, 3, 0, [0, -70, 0])),
        P_('جدران الصندوق', 'Box walls', 'جوانب مطوية على خطوط التخديد.', 'Walls folded along the crease lines.', part(cuboid(230, 34, 230, KR, { topBg: shade(KR, -.18) }), 0, 9, 0, [0, -30, 0])),
        P_('ألسنة الإغلاق', 'Locking tabs', 'ألسنة تُدخل في فتحاتها لتثبيت الصندوق.', 'Tabs that slot in to lock the box.', part(cuboid(40, 26, 4, '#bf9b6b'), -95, 12, 117, [-150, 0, 60]) + part(cuboid(40, 26, 4, '#bf9b6b'), 95, 12, 117, [150, 0, 60])),
        P_('ورق مقاوم للدهون', 'Grease-proof sheet', 'ورقة تفصل الطعام عن الكرتون.', 'A sheet that keeps food off the board.', part(cuboid(214, 2, 214, '#fbf8f2'), 0, 12, 0, [0, 40, 0])),
        P_('البيتزا', 'The pizza', 'المنتج الذي صُمم الصندوق حوله.', 'The product the box is designed around.', part(disc(98, '#e8b45a', 0, '<i class="pz-top"></i>') + cylinder(98, 10, '#d99a3e', 36), 0, 14, 0, [0, 90, 0])),
        P_('حامل الوسط', 'Centre support', 'قطعة صغيرة تمنع الغطاء من ملامسة الطعام.', 'A small stand that keeps the lid off the food.', part(cylinder(8, 18, '#fbf8f2', 12, { cap: '#fbf8f2' }), 0, 24, 0, [0, 135, 0])),
        P_('الغطاء', 'Lid', 'يدور حول مفصل مطوي في الكرتون نفسه.', 'Turns on a hinge folded into the board.', part(cuboid(236, 8, 236, '#d0ae7f'), 0, 43, 0, [0, 185, 0])),
        P_('الطباعة', 'Print', 'هوية المطعم على سطح الغطاء.', 'The restaurant identity on the lid.', part(`<div class="f3" style="width:110px;height:110px;left:-55px;top:-55px;transform:rotateX(90deg)"><i class="pz-logo"></i></div>`, 0, 52, 0, [0, 235, 0]))
      ] },
    { id: 'pouch', icon: '<path d="M7 4h10l1 16H6Z"/><circle cx="12" cy="9" r="1.3"/><path d="M7.5 6.5h9"/>',
      name: ['هندسة الحفظ', 'Preservation engineering'], sub: ['الحماية والفتح والإغلاق', 'Protection, opening, resealing'],
      title: ['نحفظ ما لا تراه.', 'Keeping what you cannot see.'], text: ['تعمل طبقات التغليف وأنظمة الإغلاق والصمامات معًا للمساعدة في الحفاظ على خصائص القهوة وتسهيل استخدامها اليومي.', 'Layers, closures and valves work together to help keep coffee at its best and make it easy to use every day.'],
      parts: [
        P_('حبوب القهوة', 'Coffee beans', 'المنتج المحفوظ داخل الكيس.', 'The product kept inside.', part(BEANS(), 0, 40, 0, [-170, 0, 0])),
        P_('الطبقة الداخلية', 'Inner sealing layer', 'طبقة تُلحم أطرافها بالحرارة لإغلاق الكيس.', 'A layer whose edges heat-seal the bag.', part(cuboid(130, 200, 5, '#f6f1e8'), 0, 0, -16, [0, 0, -75])),
        P_('الطبقة الحاجزة', 'Barrier layer', 'طبقة معدنية توضيحية تقلل نفاذ الضوء والهواء.', 'An illustrative metal layer that limits light and air.', part(cuboid(130, 200, 5, '#c9cdd0', { front: '<i class="pu-foil"></i>' }), 0, 0, 0, [0, 0, 0])),
        P_('الطبقة الخارجية', 'Outer print layer', 'الطبقة التي تحمل الطباعة والهوية.', 'The layer that carries print and identity.', part(cuboid(130, 200, 5, S, { front: '<i class="pu-label"></i>' }), 0, 0, 16, [0, 0, 80])),
        P_('القاعدة المسطحة', 'Flat bottom', 'قاعدة مطوية تجعل الكيس يقف وحده.', 'A folded base so the bag stands on its own.', part(cuboid(130, 4, 40, '#3a4450'), 0, 0, 0, [0, -70, 0])),
        P_('الصمام', 'Valve', 'يسمح بخروج الغاز من البن المحمّص دون دخول الهواء.', 'Lets roasted-coffee gas out without letting air in.', part(decal(30, 30, 0, 0, '#efe8dd', true) + decal(12, 12, 1, 9, '#9a8a72', true), 0, 136, 22, [0, 0, 150])),
        P_('مرشّح الصمام', 'Valve filter', 'قرص داخلي يعمل حسب فرق الضغط.', 'An inner disc that works on pressure difference.', part(decal(22, 22, 0, 0, '#5b8f93', true), 0, 140, 22, [0, 0, 205])),
        P_('مسار الإغلاق', 'Zipper profiles', 'مساران يتشابكان لإعادة إغلاق الكيس.', 'Two profiles that lock to reseal the bag.', part(cuboid(136, 5, 8, '#9a8a72'), 0, 168, 4, [0, 60, 30]) + part(cuboid(136, 5, 8, '#7d6f5b'), 0, 162, -4, [0, 44, -30])),
        P_('شريط الفتح', 'Tear strip', 'يُنزع على مسار تمزيق مخصص قبل أول استخدام.', 'Torn off along a set line before first use.', part(cuboid(136, 12, 20, '#d6c9b4'), 0, 188, 0, [0, 120, 0]))
      ] },
    { id: 'gift', icon: '<path d="M4 9h16v11H4Z"/><path d="M3 6h18v3H3Z"/><path d="M12 6v14"/><path d="M12 6c-2-3-5-2-4 0M12 6c2-3 5-2 4 0"/>',
      name: ['هندسة التجربة', 'Experience engineering'], sub: ['الحماية والتقديم وتجربة الاستلام', 'Protection, presentation, unboxing'],
      title: ['تبدأ التجربة قبل أن يصل العميل إلى المنتج.', 'The experience starts before the customer reaches the product.'], text: ['من حماية المحتويات أثناء الشحن إلى لحظة فتح الصندوق، نصمم تفاصيل التغليف لتجمع بين الوظيفة والحضور وتجربة الاستلام.', 'From protecting the contents in transit to the moment the box opens, we design packaging that brings function and presence together.'],
      parts: [
        P_('قاعدة الصندوق', 'Box base', 'كرتون صلب مغلف بورق خارجي.', 'Rigid board wrapped in outer paper.', part(cuboid(220, 70, 170, '#2f4a50', { topBg: '#efe8dd' }), 0, 0, 0, [0, -55, 0])),
        P_('المغناطيس', 'Magnets', 'يثبّت الغطاء عند الإغلاق.', 'Hold the lid shut.', part(cylinder(7, 5, '#8f979e', 14, { cap: '#aab1b6' }), -60, 60, 86, [-40, 0, 110]) + part(cylinder(7, 5, '#8f979e', 14, { cap: '#aab1b6' }), 60, 60, 86, [40, 0, 110])),
        P_('البطانة الداخلية', 'Inner lining', 'ورق يكسو داخل الصندوق.', 'Paper that lines the inside.', part(cuboid(210, 2, 160, '#efe8dd'), 0, 38, 0, [0, 15, 0])),
        P_('قالب الحماية', 'Protective insert', 'تجويف يثبّت المنتج أثناء الشحن.', 'A cavity that holds the product in transit.', part(cuboid(204, 26, 154, '#e3d6bf', { top: '<i class="gb-hole"></i>' }), 0, 40, 0, [0, 56, 0])),
        P_('المنتج', 'The product', 'يستقر في تجويفه داخل القالب.', 'Sits in its cavity in the insert.', part(cuboid(64, 56, 64, '#f6f1e8', { top: '<i class="gb-dot"></i>' }), 0, 50, 0, [0, 122, 0])),
        P_('ورق التغليف', 'Tissue paper', 'يغطي المحتوى ويضيف لحظة كشف.', 'Covers the contents and adds a reveal.', part(cuboid(206, 3, 156, '#fbf8f2', { topBg: 'radial-gradient(#ff572226 1.5px,#fbf8f2 1.5px) 0 0/12px 12px' }), 0, 70, 0, [0, 188, 0])),
        P_('ملصق الإغلاق', 'Seal sticker', 'يثبّت ورق التغليف ويحمل الشعار.', 'Holds the tissue and carries the logo.', part(disc(14, O, 0), 0, 74, 0, [0, 212, 0])),
        P_('بطاقة الترحيب', 'Welcome card', 'أول ما يراه العميل عند الفتح.', 'The first thing the customer sees.', part(cuboid(130, 3, 84, '#ffffff', { top: '<i class="gb-card"></i>' }), 0, 74, 0, [0, 240, 0])),
        P_('الغطاء', 'Lid', 'غطاء صلب بتشطيب ورقائق معدنية.', 'A rigid lid with foil finishing.', part(cuboid(228, 28, 178, '#35565c', { top: '<i class="gb-logo"></i>' }), 0, 70, 0, [0, 285, 0]))
      ] }
  ];

  let stage, panel, pick, cur = -1, tl = null, G = null, world = null, sway = null, rx = null, ry = null, live = false, leaveT = 0;
  const REST = { x: -16, y: -28 };
  const HINT = ['مرّر الماوس فوق المجسّم لتفكيكه وتحريكه', 'Hover the model to take it apart and turn it'];
  const HINT_T = ['المس المجسّم واسحب لتحريكه', 'Touch and drag the model to turn it'];
  function build() {
    stage = $('#engStage'); panel = $('#engPanel'); pick = $('#engPick');
    if (!stage) return;
    G = window.gsap || null;
    pick.innerHTML = PRODUCTS.map((p, i) => `<button class="eg__pk" role="tab" aria-selected="false" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${p.icon}</svg><span><b>${esc(t(p.name))}</b><em>${esc(t(p.sub))}</em></span></button>`).join('');
    pick.addEventListener('click', e => { const b = e.target.closest('.eg__pk'); if (b) select(+b.dataset.i) });
    new ResizeObserver(() => stage.style.setProperty('--s', Math.min(.9, stage.clientWidth / 900).toFixed(3))).observe(stage);
    /* hover: explode and follow the pointer; leave: reassemble and settle */
    const turn = e => {
      if (!live || !rx) return;
      const r = stage.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      ry(REST.y + dx * 220); rx(REST.x + dy * 70);
    };
    stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open() });
    stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || live) turn(e) });
    stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') close() });
    stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { clearTimeout(leaveT); open(); turn(e) } });
    stage.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { clearTimeout(leaveT); leaveT = setTimeout(close, 1400) } });
    select(0, true);
  }
  function open() {
    if (!G || !tl || reduce) return;
    live = true; stage.classList.add('live');
    if (sway) sway.pause();
    G.to(tl, { progress: 1, duration: 1, ease: 'power3.out', overwrite: true });
  }
  function close() {
    if (!G || !tl) return;
    live = false; stage.classList.remove('live');
    G.to(tl, { progress: 0, duration: .9, ease: 'power3.inOut', overwrite: true });
    G.to(world, { rotationX: REST.x, rotationY: REST.y, duration: 1, ease: 'power3.inOut', overwrite: true, onComplete: startSway });
  }
  function startSway() {
    if (!G || reduce || live) return;
    if (sway) sway.kill();
    sway = G.to(world, { rotationY: REST.y + 18, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
  function select(i, first) {
    if (i === cur) return;
    $$('.eg__pk', pick).forEach((b, k) => b.setAttribute('aria-selected', k === i));
    const swap = () => {
      cur = i;
      const P = PRODUCTS[i];
      const touch = matchMedia('(hover: none)').matches;
      stage.innerHTML = `<div class="eg__3d"><div class="eg__fit"><div class="eg__world"><div class="g3 eg__shadow"></div>${P.parts.map(x => x.html).join('')}</div></div></div><p class="eg__hint">${esc(t(touch ? HINT_T : HINT))}</p>`;
      panel.innerHTML = `<h3>${esc(t(P.title))}</h3><p>${esc(t(P.text))}</p><ol class="eg__parts">${P.parts.map((x, k) => `<li style="--i:${k}"><b dir="ltr">${String(k + 1).padStart(2, '0')}</b><span><strong>${esc(t(x.n))}</strong><em>${esc(t(x.f))}</em></span></li>`).join('')}</ol>`;
      world = $('.eg__world', stage);
      if (G) {
        if (sway) sway.kill();
        G.set(world, { rotationX: REST.x, rotationY: REST.y, transformPerspective: 0 });
        rx = G.quickTo(world, 'rotationX', { duration: .8, ease: 'power3' });
        ry = G.quickTo(world, 'rotationY', { duration: .8, ease: 'power3' });
        tl = G.timeline({ paused: true });
        $$('.eg__part', stage).forEach((el, k) => { const [x, y, z] = el.dataset.ex.split(',').map(Number); tl.to($('.eg__pp', el), { x, y: -y, z, duration: 1, ease: 'power2.inOut' }, k * .06) });
        tl.to($('.eg__shadow', stage), { scale: 1.25, opacity: .55, duration: 1 }, 0);
        if (reduce) tl.progress(1);
        else if (live) open(); else startSway();
      }
      stage.classList.remove('swap');
    };
    if (first) swap(); else { stage.classList.add('swap'); setTimeout(swap, 250) }
  }
  function motion() {}
  return { build, motion };
})();
