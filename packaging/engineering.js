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
  const PRODUCTS = [
    { id: 'cup', icon: '<path d="M6 4.5h12V7H6Z"/><path d="M7 7h10l-1.2 13H8.2Z"/><path d="M7.6 11.5h8.8"/>',
      name: ['هندسة الكوب', 'Cup engineering'], sub: ['الطبقات والعزل والتشكيل', 'Layers, insulation, forming'],
      title: ['أكثر من مجرد كوب.', 'More than a cup.'], text: ['من طبقات الورق إلى تفاصيل الغطاء، تتكامل مكونات الكوب لتمنح المشروبات تجربة تقديم عملية وهوية مميزة.', 'From paper layers to lid details, the parts of a cup work together for practical serving and a distinct identity.'],
      parts: ['القاعدة', 'الكوب الداخلي', 'الجدار الخارجي', 'الغطاء'], partsEn: ['Bottom disc', 'Inner cup', 'Outer sleeve', 'Lid'],
      build: () =>
        part(disc(46, '#dccfb8'), 0, 6, 0, [0, -70, 0]) +
        part(cylinder(48, 150, '#e6d9c3', 30, { cap: '#d9cbb2' }) + disc(51, 'radial-gradient(closest-side,#0000 88%,#fbf8f2 90%)', 151), 0, 0, 0, [0, 0, 0]) +
        part(cylinder(52, 72, S, 30) + decal(28, 28, 53, 22, O, true), 0, 40, 0, [0, 90, 0]) +
        part(cylinder(55, 14, '#3a4450', 30, { cap: '#46525e', base: '#2a3139' }) + disc(20, '#3a4450', 22) + `<div class="f3" style="width:14px;height:5px;left:24px;top:-24px;background:#1d2228;transform:translateY(-22px) rotateX(90deg)"></div>`, 0, 150, 0, [0, 170, 0]) },
    { id: 'pizza', icon: '<path d="M3 11h18v7H3Z"/><path d="M3 11l3-4h12l3 4"/>',
      name: ['هندسة الصندوق', 'Box engineering'], sub: ['القص والطي والبنية', 'Cutting, folding, structure'],
      title: ['من سطحٍ مسطح، إلى بنية متكاملة.', 'From a flat sheet to a complete structure.'], text: ['تبدأ الصناديق بتصميم هندسي مسطح، تتحول تفاصيله وطياته إلى عبوة تحمي الطعام وتسهّل تقديمه ونقله.', 'Boxes start as a flat design whose folds become a pack that protects food and makes it easy to serve and carry.'],
      build: () =>
        part(cuboid(230, 34, 230, KR, { topBg: shade(KR, -.18) }), 0, 0, 0, [0, -40, 0]) +
        part(disc(98, '#e8b45a', 0, '<i class="pz-top"></i>') + cylinder(98, 10, '#d99a3e', 36), 0, 6, 0, [0, 60, 0]) +
        part(cuboid(212, 6, 212, '#e2d0b4'), 0, 30, 0, [0, 105, 0]) +
        part(cuboid(236, 8, 236, '#d0ae7f', { top: '<i class="pz-logo"></i>' }), 0, 34, 0, [0, 155, 0]) },
    { id: 'pouch', icon: '<path d="M7 4h10l1 16H6Z"/><circle cx="12" cy="9" r="1.3"/><path d="M7.5 6.5h9"/>',
      name: ['هندسة الحفظ', 'Preservation engineering'], sub: ['الحماية والفتح والإغلاق', 'Protection, opening, resealing'],
      title: ['نحفظ ما لا تراه.', 'Keeping what you cannot see.'], text: ['تعمل طبقات التغليف وأنظمة الإغلاق والصمامات معًا للمساعدة في الحفاظ على خصائص القهوة وتسهيل استخدامها اليومي.', 'Layers, closures and valves work together to help keep coffee at its best and make it easy to use every day.'],
      build: () =>
        part(cuboid(130, 200, 6, '#f6f1e8'), 0, 0, -16, [0, 0, -70]) +
        part(cuboid(130, 200, 6, '#c9cdd0', { front: '<i class="pu-foil"></i>' }), 0, 0, 0, [0, 0, 0]) +
        part(cuboid(130, 200, 6, S, { front: '<i class="pu-label"></i>' }), 0, 0, 16, [0, 0, 80]) +
        part(decal(28, 28, 0, 0, '#efe8dd', true) + decal(10, 10, 1, 9, '#9a8a72', true), 0, 138, 22, [0, 0, 150]) +
        part(cuboid(136, 8, 26, '#9a8a72'), 0, 172, 0, [0, 70, 0]) },
    { id: 'gift', icon: '<path d="M4 9h16v11H4Z"/><path d="M3 6h18v3H3Z"/><path d="M12 6v14"/><path d="M12 6c-2-3-5-2-4 0M12 6c2-3 5-2 4 0"/>',
      name: ['هندسة التجربة', 'Experience engineering'], sub: ['الحماية والتقديم وتجربة الاستلام', 'Protection, presentation, unboxing'],
      title: ['تبدأ التجربة قبل أن يصل العميل إلى المنتج.', 'The experience starts before the customer reaches the product.'], text: ['من حماية المحتويات أثناء الشحن إلى لحظة فتح الصندوق، نصمم تفاصيل التغليف لتجمع بين الوظيفة والحضور وتجربة الاستلام.', 'From protecting the contents in transit to the moment the box opens, we design packaging that brings function and presence together.'],
      build: () =>
        part(cuboid(220, 70, 170, '#2f4a50', { topBg: '#efe8dd' }), 0, 0, 0, [0, -40, 0]) +
        part(cuboid(204, 26, 154, '#e3d6bf', { top: '<i class="gb-hole"></i>' }), 0, 40, 0, [0, 50, 0]) +
        part(cuboid(64, 56, 64, '#f6f1e8', { top: '<i class="gb-dot"></i>' }), 0, 50, 0, [0, 130, 0]) +
        part(cuboid(206, 3, 156, '#fbf8f2', { topBg: 'radial-gradient(#ff572226 1.5px,#fbf8f2 1.5px) 0 0/12px 12px' }), 0, 70, 0, [0, 190, 0]) +
        part(cuboid(130, 3, 84, '#ffffff', { top: '<i class="gb-card"></i>' }), 0, 74, 0, [0, 230, 0]) +
        part(cuboid(228, 28, 178, '#35565c', { top: '<i class="gb-logo"></i>' }), 0, 70, 0, [0, 280, 0]) }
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
    new ResizeObserver(() => stage.style.setProperty('--s', Math.min(1, stage.clientWidth / 820).toFixed(3))).observe(stage);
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
      stage.innerHTML = `<div class="eg__3d"><div class="eg__fit"><div class="eg__world"><div class="g3 eg__shadow"></div>${P.build()}</div></div></div><p class="eg__hint">${esc(t(touch ? HINT_T : HINT))}</p>`;
      panel.innerHTML = `<h3>${esc(t(P.title))}</h3><p>${esc(t(P.text))}</p>`;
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
