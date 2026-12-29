/* عالم القهوة: motion layer for the trial page (motion.html).
   Sits on top of the site's own animations and touches no content.
   Everything moves with the scroll or the pointer; nothing loops on its own. */
(function () {
  const G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  G.registerPlugin(ST);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const pad = n => String(n).padStart(2, '0');

  /* ---------- 1. headlines: each word rises out of its own mask ---------- */
  function split(el) {
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const f = document.createElement('span'); f.className = 'mwl';   // one box, so flex headings keep normal word spacing
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return }
        const o = document.createElement('span'), i = document.createElement('span');
        o.className = 'mw'; i.className = 'mw__i'; i.textContent = w; o.appendChild(i); f.appendChild(o);
      });
      n.replaceWith(f);
    });
    return $$('.mw__i', el);
  }
  $$('.band .h2').forEach(h => {
    const w = split(h);
    G.fromTo(w, { yPercent: 115, rotation: 4 }, { yPercent: 0, rotation: 0, ease: 'none', stagger: .12, scrollTrigger: { trigger: h, start: 'top 96%', end: 'top 66%', scrub: .5 } });
  });
  // hero title: the one entrance that plays on arrival, once
  $$('.hero h1 > span').forEach((line, k) => G.from(split(line), { yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: .08, delay: .15 + k * .22 }));

  /* ---------- 2. dark chapters open like a curtain ---------- */
  $$('.band.dark').forEach(b => {
    G.fromTo(b, { clipPath: 'inset(0% 7% 0% 7% round 56px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: b, start: 'top 98%', end: 'top 35%', scrub: .5 } });
  });

  /* ---------- 3. chapter rail: where you are, and how far through it ---------- */
  const CH = [['world', 'المعالجة'], ['map', 'الخريطة'], ['trade', 'التجارة'], ['cafe', 'المقاهي'], ['journey', 'رحلة كوب'], ['contact', 'التواصل']]
    .map(([id, name]) => ({ id, name, el: document.getElementById(id) })).filter(c => c.el);
  const rail = document.createElement('nav');
  rail.className = 'chap'; rail.setAttribute('aria-label', 'أقسام الصفحة');
  rail.innerHTML = `<div class="chap__n" dir="ltr"><span class="chap__clip"><span class="chap__cur">01</span></span><span class="chap__of">/ ${pad(CH.length)}</span></div>
    <ol>${CH.map((c, i) => `<li><a href="#${c.id}" data-i="${i}"><i><b></b></i><span>${c.name}</span></a></li>`).join('')}</ol>`;
  document.body.appendChild(rail);
  const links = $$('a', rail), bars = $$('b', rail), cur = $('.chap__cur', rail);
  let active = -1;
  const setActive = i => {
    if (i === active) return; active = i;
    links.forEach((a, k) => a.classList.toggle('on', k === i));
    if (i >= 0) { cur.textContent = pad(i + 1); G.fromTo(cur, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'expo.out' }) }
  };
  CH.forEach((c, i) => ST.create({
    trigger: c.el, start: 'top 55%', end: 'bottom 55%',
    onToggle: s => { if (s.isActive) setActive(i) },
    onUpdate: s => { bars[i].style.transform = `scaleY(${s.progress.toFixed(3)})` }
  }));
  // the rail takes its colour from whatever background is actually behind it
  const darks = $$('.band.dark');
  const tone = () => { const r = rail.getBoundingClientRect(), y = r.top + r.height / 2; rail.classList.toggle('chap--dark', darks.some(d => { const b = d.getBoundingClientRect(); return y > b.top && y < b.bottom })) };
  ST.create({ start: 0, end: 'max', onUpdate: tone }); tone();
  ST.create({ trigger: CH[0].el, start: 'top 70%', end: () => CH[CH.length - 1].el.getBoundingClientRect().bottom + scrollY - innerHeight * .4, onToggle: s => rail.classList.toggle('chap--on', s.isActive) });

  /* ---------- 4. the lead story's photo settles into its frame ---------- */
  const fi = $('#fImg');
  if (fi) G.fromTo(fi, { scale: 1.18, yPercent: -4 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#feat', start: 'top 95%', end: 'bottom 40%', scrub: .6 } });

  /* ---------- 5. production figures count up with the scroll ---------- */
  const t9 = $('#top9');
  if (t9) {
    let prog = 0;
    const paint = () => $$('.t9 .v', t9).forEach(v => {
      const f = parseFloat(v.dataset.final), d = +v.dataset.dec || 0;
      if (!isNaN(f)) v.textContent = (f * prog).toFixed(d);
    });
    const remember = () => $$('.t9 .v', t9).forEach(v => {
      if (v.dataset.shown === v.textContent) return;          // our own frame, not new data
      const t = v.textContent.trim(), f = parseFloat(t.replace(/[^\d.]/g, ''));
      if (isNaN(f)) return;
      v.dataset.final = f; v.dataset.dec = (t.split('.')[1] || '').replace(/\D/g, '').length;
    });
    const tick = () => { paint(); $$('.t9 .v', t9).forEach(v => v.dataset.shown = v.textContent) };
    new MutationObserver(() => { remember(); tick() }).observe(t9, { childList: true });
    remember();
    ST.create({ trigger: t9, start: 'top 95%', end: 'top 55%', onUpdate: s => { prog = G.parseEase('power2.out')(s.progress); tick() }, onLeave: () => { prog = 1; tick() } });
  }

  /* ---------- 6. trade options arrive like cards dealt onto a table ---------- */
  const p3 = $$('.p3');
  if (p3.length) {
    G.fromTo(p3, { y: 90, opacity: 0, rotation: i => [-5, 3, -3][i % 3], transformOrigin: '50% 100%' }, { y: 0, opacity: 1, rotation: 0, ease: 'none', stagger: .18, scrollTrigger: { trigger: '.p3s', start: 'top 98%', end: 'top 55%', scrub: .5 } });
    $$('.p3__vis img').forEach((im, i) => G.fromTo(im, { y: 30 + (i % 2) * 24 }, { y: -10 - (i % 2) * 14, ease: 'none', scrollTrigger: { trigger: im.closest('.p3'), start: 'top bottom', end: 'bottom top', scrub: .8 } }));
  }

  /* ---------- 7. contact: fields fall into place one after another ---------- */
  const f = $('#inq');
  if (f) G.fromTo($$('.pp, .chs, .fld:not([hidden])', f), { y: 26, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', stagger: .06, scrollTrigger: { trigger: f, start: 'top 90%', end: 'top 45%', scrub: .5 } });

  /* ---------- 8. footer rises from under the last section ---------- */
  const ft = $('.ftr .wrap');
  if (ft) G.fromTo(ft.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', stagger: .08, scrollTrigger: { trigger: '.ftr', start: 'top 98%', end: 'top 60%', scrub: .5 } });

  /* ---------- 9. depth: scene pieces lean towards the pointer ----------
     Written to the CSS `translate` property so it never fights the scroll tweens on `transform`. */
  if (FINE) {
    const depth = (scope, items) => {
      const box = $(scope); if (!box) return;
      const qs = items.map(([sel, d]) => $$(sel, box).map(el => {
        const p = { x: 0, y: 0 }, set = () => { el.style.translate = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px` };
        return { d, x: G.quickTo(p, 'x', { duration: .9, ease: 'power3', onUpdate: set }), y: G.quickTo(p, 'y', { duration: .9, ease: 'power3', onUpdate: set }) };
      })).flat();
      box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; qs.forEach(q => { q.x(-dx * 34 * q.d); q.y(-dy * 22 * q.d) }) });
      box.addEventListener('pointerleave', () => qs.forEach(q => { q.x(0); q.y(0) }));
    };
    depth('#scene', [['.sc-sack', 1], ['.sc-sample', 1.6], ['.sc-b', 2.2], ['.ticket', .35]]);
    depth('#jfig', [['#jsvg', .5]]);
    depth('.p3s', [['.p3__vis', 1]]);

    /* buttons lean a little towards the cursor */
    $$('.btn').forEach(b => {
      const p = { x: 0, y: 0 }, set = () => { b.style.translate = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px` };
      const qx = G.quickTo(p, 'x', { duration: .5, ease: 'power3', onUpdate: set }), qy = G.quickTo(p, 'y', { duration: .5, ease: 'power3', onUpdate: set });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .22); qy((e.clientY - r.top - r.height / 2) * .3) });
      b.addEventListener('pointerleave', () => { qx(0); qy(0) });
    });
  }

  addEventListener('load', () => ST.refresh());
  setTimeout(() => ST.refresh(), 900);
})();
