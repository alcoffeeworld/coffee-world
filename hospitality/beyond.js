/* BEYOND SUPPLY: one physical world beside a rail of six steps; it plays through once, then the visitor picks.
   0 raw potential, 1-6 the six transformations, 7 the complete system; the goal picker sends the camera to a scene.
   Built from the same CSS 3D primitives as section 03 (window.H3D). Illustrative only: no figures, no promised results. */
window.BEYOND = (function () {
  'use strict';
  const D = window.HD, B = D && D.BEYOND, H = window.H3D, AR = window.LANG !== 'en';
  if (!B || !H) return { build() {}, motion() {} };
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { box, cyl, stand, lay, TX } = H, ic = n => window.HUI.ic(n);
  const pad = n => String(n).padStart(2, '0');

  /* ---------- materials ---------- */
  const Y0 = 26;
  const WIN = 'repeating-linear-gradient(0deg,transparent 0 13px,#3039411f 13px 15px),repeating-linear-gradient(90deg,#d3e5e6 0 11px,transparent 11px 20px)';
  const SHEET = 'repeating-linear-gradient(0deg,transparent 0 7px,#30394124 7px 8px) 7px 16px/32px 38px no-repeat,linear-gradient(#F45124,#F45124) 7px 7px/18px 4px no-repeat,#fbf8f2';
  const DASH = 'repeating-linear-gradient(90deg,#F45124 0 14px,transparent 14px 26px),#e7dccb';
  const crate = (w = 30, h = 24) => box(0, 0, 0, w, h, w, '#c9a27a') + lay(0, h + .6, 0, w, 6, '#e6d3b3');
  const tower = (w, h, d, roof = '#303941') => box(0, 0, 0, w, h, d, '#f3ede2', { side: WIN }) + box(0, h, 0, w + 6, 7, d + 6, roof);
  const strip = (a, b, w = 7, bgc = '#F45124') => { const dx = b[0] - a[0], dz = b[1] - a[1]; return lay((a[0] + b[0]) / 2, Y0 + .7, (a[1] + b[1]) / 2, Math.hypot(dx, dz), w, bgc, 'border-radius:4px', -Math.atan2(dz, dx)) };

  /* ---------- the objects: html, where they stand at each scene, and when they are shown ---------- */
  const SC = [[60, -190, 20], [-130, 70, -25], [380, 175, 35]];            // products, scattered
  const SW = [['#fbf8f2', TX.terry], ['#e9e1d2', TX.linen], ['#b98a5f', TX.wood], ['#cfe3e4', ''], ['#ece7df', TX.marble], ['#a9b0b5', 'linear-gradient(135deg,#ffffff55,transparent 60%)']];
  const SWS = [[-60, -40, 30], [150, 40, -20], [-390, 120, 60], [200, 230, 15], [-200, 230, -40], [10, 10, 70]];
  const DOCS = [[-330, 60, 25], [120, -20, -40], [-60, 220, 60], [410, 60, -15], [-200, -230, 35]];
  const ORD = [[-420, 220, 10], [180, 120, -30], [-250, 10, 45], [380, -230, 20], [-20, -120, -25], [130, 235, 40]];
  const LOOP = [[-10, 255], [425, 255], [425, 12], [-10, 12]];
  const O = [];
  const add = (html, pos, vis, cls = '') => O.push({ html, pos, vis: vis || (() => true), cls });
  /* the base and its spaces */
  add(box(0, 0, 0, 920, Y0, 540, '#ece6da', { top: TX.marble }) + stand(0, 9, 270.7, 900, 2, '#d8cfbf'), () => [0, 0, 0]);
  add(box(0, 0, 0, 340, 22, 420, '#e6dfd2', { top: TX.marble }), s => [s >= 6 ? -640 : -300, 0, 0], s => s >= 6);
  add(box(0, 0, 0, 340, 22, 420, '#e6dfd2', { top: TX.marble }), s => [s >= 6 ? 640 : 300, 0, 0], s => s >= 6);
  add(box(0, 0, 0, 300, 12, 170, '#c9a27a', { top: TX.wood, side: TX.wood }), () => [-275, Y0, -115]);                     // development studio
  add(box(0, 0, 0, 330, 4, 190, '#d9dde0', { top: TX.linen }), () => [-25, Y0, 140]);                                       // purchasing area
  add(box(0, 0, 0, 190, 10, 150, '#d6cdbd') + `<div class="g3" style="transform:translate3d(0,-10px,-10px)">${tower(130, 150, 90)}</div>` + stand(0, 10, 35.7, 40, 26, '#303941') + stand(0, 42, 35.8, 30, 6, '#F45124'), () => [270, Y0, -90]);
  /* products: scattered, then gathered in the studio; the towels change material on the way */
  const prodAt = (k, s) => s >= 1 ? [-385 + k * 72, Y0 + 12, -120, 0] : [SC[k][0], Y0, SC[k][1], SC[k][2]];
  add(cyl(0, 0, 0, 16, 58, '#f3efe7', { n: 12 }) + cyl(0, 58, 0, 7, 12, '#303941', { n: 8 }) + stand(0, 18, 16.8, 20, 20, '#F45124', 'border-radius:2px'), s => prodAt(0, s));
  add(`<div class="g3 v-old">${box(0, 0, 0, 84, 14, 56, '#ddd3c2') + box(0, 14, 0, 68, 12, 46, '#d6ccba') + box(0, 26, 0, 54, 10, 38, '#ddd3c2')}</div><div class="g3 v-new">${box(0, 0, 0, 84, 14, 56, '#ffffff', { top: TX.waffle, side: TX.waffle }) + box(0, 14, 0, 68, 12, 46, '#ffffff', { top: TX.waffle, side: TX.waffle }) + box(0, 26, 0, 54, 10, 38, '#ffffff', { top: TX.waffle, side: TX.waffle }) + stand(0, 3, 28.7, 82, 4, '#76abae') + stand(0, 29, 19.7, 52, 3, '#76abae')}</div>`, s => prodAt(1, s), null, 'morph');
  add(box(0, 0, 0, 62, 30, 46, '#303941') + stand(0, 0, 23.7, 10, 30, '#F45124') + lay(0, 30.6, 0, 10, 46, '#F45124'), s => prodAt(2, s));
  /* material samples: scattered, then fanned out in front of the products */
  SW.forEach(([c, tx], k) => add(box(0, 0, 0, 36, 4, 36, c, { top: tx }), s => s >= 1 ? [-395 + k * 46, Y0 + 12 + (s === 1 ? 8 : 0), -52, 0] : [SWS[k][0], Y0, SWS[k][1], SWS[k][2]], null, k === 3 ? 'glass' : ''));
  /* the balance: quality on one side, budget on the other, level from scene 2 */
  add(box(0, 0, 0, 60, 6, 40, '#6f7a82') + box(0, 6, 0, 14, 44, 14, '#8a949b'), () => [-140, Y0 + 4, 125]);
  add(box(0, 0, 0, 176, 5, 14, '#303941') + cyl(-76, 5, 0, 22, 3, '#c9cdd0') + cyl(76, 5, 0, 22, 3, '#c9cdd0') + box(-76, 8, 0, 24, 24, 24, '#F45124') + cyl(76, 8, 0, 12, 6, '#d3e5e6', { n: 10 }) + cyl(76, 14, 0, 12, 6, '#76abae', { n: 10 }) + cyl(76, 20, 0, 12, 6, '#d3e5e6', { n: 10 }), s => [-140, Y0 + 54, 125, 0, 1, 1, s >= 2 ? 0 : 13]);
  /* documents and orders: everywhere, then drawn together into one pile and one pallet */
  DOCS.forEach((p, k) => add(lay(0, 0, 0, 44, 58, SHEET, 'box-shadow:0 0 0 1px #0000000f'), s => s >= 3 ? [20, Y0 + 5 + k * 1.6, 195, -4] : [p[0], Y0 + .5, p[1], p[2]]));
  add(box(0, 0, 0, 116, 8, 80, '#b98a5f', { top: TX.wood }), () => [85, Y0 + 4, 120], s => s >= 3);
  ORD.forEach((p, k) => add(crate(), s => s >= 3 ? [85 + (k % 3 - 1) * 37, Y0 + 12, 120 + (k < 3 ? -19 : 19), 0] : [p[0], Y0, p[1], p[2]]));
  /* a new product: drawn as an outline, then made */
  add(`<div class="g3 v-old wire">${box(0, 0, 0, 58, 52, 46, '#ffffff')}</div><div class="g3 v-new">${box(0, 0, 0, 58, 52, 46, '#76abae') + stand(0, 14, 23.7, 58, 8, '#F45124') + lay(0, 52.6, 0, 22, 22, '#fbf8f2', 'border-radius:50%')}</div>`, () => [-165, Y0 + 12, -120], s => s >= 4, 'morph concept');
  /* the operating cycle: a track round purchasing and the property, crates travelling on it */
  add([0, 1, 2, 3].map(i => strip(LOOP[i], LOOP[(i + 1) % 4], 9, DASH)).join(''), () => [0, 0, 0], s => s >= 5);
  const CR = [0, 1, 2].map(k => { add(crate(22, 18), () => [LOOP[0][0], Y0 + 1, LOOP[0][1]], s => s >= 5, 'crate'); return O.length - 1 });
  /* growth: new properties rise on the new ground */
  add(tower(110, 120, 80), s => [-660, 22, -40, 0, 1, s >= 6 ? 1 : .02], s => s >= 6);
  add(crate(34, 28) + `<div class="g3" style="transform:translate3d(46px,0,10px)">${crate(28, 22)}</div>`, s => [-640, 22, 120, 0, s >= 6 ? 1 : .02], s => s >= 6);
  add(tower(86, 84, 70, '#76abae'), s => [600, 22, -80, 0, 1, s >= 6 ? 1 : .02], s => s >= 6);
  add(tower(70, 134, 64), s => [700, 22, 60, 0, 1, s >= 6 ? 1 : .02], s => s >= 6);
  /* the whole system connected */
  add(strip([-275, -30], [-110, 60]) + strip([60, 50], [200, -15]) + strip([365, -90], [470, -60]) + strip([-470, -90], [-430, -120]) + strip([470, -60], [560, -70]) + strip([-470, -90], [-600, -60]), () => [0, 0, 0], s => s >= 7);

  /* ---------- camera: where it looks, how close, from which angle ---------- */
  const CAM = [
    [0, 0, .66, -38, -24], [-290, -110, 1.25, -30, -16], [-140, 125, 1.3, -22, -30], [-10, 130, .94, -44, -20],
    [-210, -115, 1.22, -26, -34], [190, 110, .86, -46, -26], [0, 0, .46, -40, -22], [0, 0, .47, -58, -30]
  ];
  const ICONS = ['box', 'star', 'calc', 'layers', 'sew', 'repeat', 'expand', 'explore'];
  const SCENES = [B.intro.s, ...B.steps.map(x => x.s), B.final.s];

  let root, cam, world, tag, els = [], stage = -1, onScreen = false, raf = 0, morphT = 0;
  function place(i, s) {
    const p = O[i].pos(s), [x, y, z, ry = 0, k = 1, sy = 1, rz = 0] = p;
    els[i].style.transform = `translate3d(${x}px,${-y}px,${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale3d(${k},${k * sy},${k})`;
    els[i].classList.toggle('h', !O[i].vis(s));
  }
  function setStage(s) {
    if (s === stage) return; stage = s;
    root.dataset.s = s;
    const [fx, fz, k, rx, ry] = CAM[s];
    cam.style.transform = `scale(calc(var(--fs,1) * ${k})) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${-fx}px,0,${-fz}px)`;
    O.forEach((_, i) => place(i, s));
    /* material change and the new product: shown in their old form first, then the new one */
    clearTimeout(morphT);
    $$('.bo.morph', world).forEach(e => { const concept = e.classList.contains('concept'); e.classList.toggle('alt', concept ? s > 4 || (s === 4 && reduce) : s >= 1) });
    if (s === 4 && !reduce) morphT = setTimeout(() => $('.bo.concept', world).classList.add('alt'), 1500);
    tag.innerHTML = `${ic(ICONS[s])}<span>${esc(t(SCENES[s]))}</span>`;
    loop();
  }
  /* crates travel the operating cycle while that scene or a later one is on screen */
  const per = LOOP.map((p, i) => Math.hypot(LOOP[(i + 1) % 4][0] - p[0], LOOP[(i + 1) % 4][1] - p[1])), tot = per.reduce((a, b) => a + b, 0);
  function along(u) { let d = (u % 1) * tot; for (let i = 0; i < 4; i++) { if (d <= per[i]) { const a = LOOP[i], b = LOOP[(i + 1) % 4], r = d / per[i]; return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r] } d -= per[i] } return LOOP[0] }
  function loop() { if (!raf && stage >= 5 && onScreen && !reduce) raf = requestAnimationFrame(tick) }
  function tick(ts) {
    raf = 0; if (stage < 5 || !onScreen) return;
    CR.forEach((i, k) => { const [x, z] = along(ts / 16000 + k / 3); els[i].style.transform = `translate3d(${x}px,${-(Y0 + 1)}px,${z}px)` });
    loop();
  }

  function build() {
    root = $('#beyond'); if (!root) return;
    $('#bsK').textContent = t(B.k); $('#bs-t').textContent = t(B.t); $('#bsLead').textContent = t(B.lead);
    const G = B.goal;
    /* side rail: six steps, the active one opens in place */
    $('#bsSteps').innerHTML = B.steps.map((x, i) => `<li class="bs__step" data-s="${i + 1}"><button type="button" class="bs__btn" aria-expanded="false"><b dir="ltr">${pad(i + 1)}</b>${ic(ICONS[i + 1])}<span>${esc(t(x.k))}</span></button><div class="bs__body"><div><h3>${esc(t(x.t))}</h3><p>${esc(t(x.d))}</p></div></div><i class="bs__bar"></i></li>`).join('');
    $('#bsFinal').textContent = t(B.final.t);
    $('#bsGoal').innerHTML = `<div class="bs__gh"><span class="bs__k">${esc(t(G.k))}</span><h3>${esc(t(G.t))}</h3></div><div class="bs__chips" role="radiogroup" aria-label="${esc(t(G.t))}">${G.items.map((g, i) => `<button type="button" role="radio" aria-checked="false" data-g="${i}">${ic(g[3])}<span>${esc(t(g[0]))}</span></button>`).join('')}</div><div class="bs__res" id="bsRes" aria-live="polite"><p class="bs__hint">${esc(t(G.hint))}</p></div>`;
    cam = $('.bs__cam', root); world = $('.bs__world', root); tag = $('#bsTag');
    world.innerHTML = O.map((o, i) => `<div class="g3 bo ${o.cls}" style="--i:${i}">${o.html}</div>`).join('');
    els = $$('.bo', world);
    const view = $('.bs__view', root), steps = $$('.bs__step', root);
    new ResizeObserver(() => view.style.setProperty('--fs', Math.max(.36, Math.min(1.25, view.clientWidth / 720, view.clientHeight / 600)).toFixed(3))).observe(view);

    const show = s => {
      steps.forEach(x => { const on = +x.dataset.s === s; x.classList.toggle('on', on); $('.bs__btn', x).setAttribute('aria-expanded', String(on)) });
      root.classList.toggle('done', s === 7);
      setStage(s);
    };
    /* plays through once by itself when it comes into view; any click hands control to the visitor */
    const STEP = 5200; let timer = 0, auto = !reduce, played = false;
    const stop = () => { auto = false; clearTimeout(timer); root.classList.remove('auto') };
    const next = () => {
      if (!auto) return;
      const s = stage + 1; show(Math.min(s, 7));
      if (s < 7) timer = setTimeout(next, STEP); else stop();
    };
    new IntersectionObserver(es => {
      onScreen = es[0].isIntersecting; loop();
      if (onScreen && auto && !played) { played = true; root.classList.add('auto'); root.style.setProperty('--dur', STEP + 'ms'); timer = setTimeout(next, 1600) }
    }, { threshold: .45 }).observe(view);
    $('#bsSteps').addEventListener('click', e => {
      const li = e.target.closest('.bs__step'); if (!li) return;
      stop(); const s = +li.dataset.s; show(stage === s ? 7 : s);
    });
    /* goal picker: the camera goes to that scene, and the button carries the goal to the form */
    $('.bs__chips', root).addEventListener('click', e => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      stop(); const i = +b.dataset.g, g = G.items[i];
      $$('.bs__chips [data-g]', root).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      $('#bsRes').innerHTML = `<p><b>${esc(t(g[0]))}:</b> ${esc(t(g[1]))}</p><a class="btn" href="#quote" data-goal="${i}">${ic('share')}${esc(t(G.cta))}</a>`;
      show(g[2] + 1);
    });
    show(reduce ? 7 : 0);
  }
  return { build, motion() {}, goal: i => B.goal.items[i] ? t(B.goal.items[i][0]) : '' };
})();
