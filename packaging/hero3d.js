/* Hero in real 3D (Three.js): a lineup of packs on a display stand.
   Simple modelled shapes in the page palette, studio light and soft shadows.
   Falls back to the SVG lineup when WebGL or Three.js is unavailable. */
window.HERO3D = (function () {
  'use strict';
  let T, renderer, scene, camera, group, plinth, items = [], host, visible = true, raf = 0, clock;
  const st = { p: 0, mx: 0, my: 0, rx: 0, ry: 0, intro: 0 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { beige: '#e2d7c6', beige2: '#ebe2d3', beige3: '#d9ccb8', sand: '#efe8dd', paper: '#f6f1e8', slate: '#303841', slate2: '#46525e', orange: '#ff5722', deep: '#b9a98f', tape: '#f1e6cf', white: '#fbf8f3' };

  /* ---------- materials and helpers ---------- */
  const mats = {};
  function M(c, o = {}) {
    const k = c + JSON.stringify(o);
    if (mats[k]) return mats[k];
    const m = new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: o.r != null ? o.r : .62, metalness: o.m || 0, transparent: o.op != null, opacity: o.op != null ? o.op : 1 });
    return (mats[k] = m);
  }
  function add(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, shadow = true) {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m;
  }
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, s = 48) => new T.CylinderGeometry(rt, rb, h, s);
  const plane = (w, h) => new T.PlaneGeometry(w, h);
  const decal = c => M(c, { r: .5 });

  /* ---------- packs; each sits on y = 0 ---------- */
  const B = {
    box() { const g = new T.Group();
      add(g, box(2.1, 1.25, 1.7), M(C.beige), 0, .625);
      add(g, box(2.16, .5, 1.76), M(C.beige2), 0, 1.4);
      add(g, plane(.72, .13), decal(C.orange), 0, .78, .852, 0, 0, 0, false);
      add(g, plane(.46, .05), decal(C.orange), 0, .6, .852, 0, 0, 0, false);
      return g },
    mailer() { const g = new T.Group();
      add(g, box(1.7, 1.2, 1.3), M(C.beige3), 0, .6);
      add(g, box(.34, .02, 1.32), M(C.tape), 0, 1.21);
      add(g, box(.34, 1.2, .02), M(C.tape), 0, .6, .66);
      add(g, plane(.42, .26), decal(C.white), -.5, .72, .652, 0, 0, 0, false);
      add(g, plane(.3, .03), decal(C.slate), -.5, .76, .654, 0, 0, 0, false);
      return g },
    bag() { const g = new T.Group();
      add(g, box(1.1, 1.4, .5), M(C.beige), 0, .7);
      add(g, new T.TorusGeometry(.27, .035, 12, 32, Math.PI), M(C.slate), 0, 1.4, 0);
      add(g, plane(.4, .4), decal(C.orange), 0, .78, .252, 0, 0, 0, false);
      return g },
    foodbox() { const g = new T.Group();
      add(g, cyl(.78, .56, .8, 4), M(C.sand), 0, .4, 0, 0, Math.PI / 4);
      add(g, cyl(.6, .8, .2, 4), M(C.beige3), 0, .9, 0, 0, Math.PI / 4);
      return g },
    cup() { const g = new T.Group();
      add(g, cyl(.42, .32, 1.15), M(C.paper), 0, .575);
      add(g, cyl(.412, .368, .5), M(C.slate), 0, .62);
      add(g, cyl(.46, .44, .1), M(C.slate), 0, 1.2);
      add(g, new T.CircleGeometry(.085, 32), decal(C.orange), 0, .63, .395, -.09, 0, 0, false);
      return g },
    pouch() { const g = new T.Group();
      add(g, box(.95, 1.35, .3), M(C.slate), 0, .675);
      add(g, box(.96, .1, .31), M(C.slate2), 0, 1.3);
      add(g, plane(.6, .36), decal(C.beige2), 0, .6, .152, 0, 0, 0, false);
      add(g, plane(.32, .08), decal(C.orange), 0, .6, .154, 0, 0, 0, false);
      add(g, cyl(.06, .06, .03, 24), M(C.beige2), 0, 1.05, .16, Math.PI / 2);
      return g },
    perfume() { const g = new T.Group();
      add(g, box(.8, .85, .45), M(C.paper, { r: .12, op: .82 }), 0, .425);
      add(g, box(.66, .6, .33), M('#e3d6c2', { r: .3 }), 0, .34, 0, 0, 0, 0, false);
      add(g, cyl(.08, .08, .12, 24), M(C.deep), 0, .91);
      add(g, box(.42, .36, .32), M(C.slate, { r: .35 }), 0, 1.15);
      add(g, plane(.42, .14), decal(C.orange), 0, .42, .227, 0, 0, 0, false);
      return g },
    jar() { const g = new T.Group();
      add(g, cyl(.5, .5, .55), M(C.paper), 0, .275);
      add(g, cyl(.52, .52, .22), M(C.beige3), 0, .66);
      add(g, new T.CircleGeometry(.08, 32), decal(C.orange), 0, .28, .502, 0, 0, 0, false);
      return g },
    pump() { const g = new T.Group();
      add(g, cyl(.3, .3, .95, 40), M(C.sand), 0, .475);
      add(g, plane(.34, .3), decal(C.slate), 0, .5, .302, 0, 0, 0, false);
      add(g, cyl(.14, .14, .12, 24), M(C.beige3), 0, 1.01);
      add(g, cyl(.04, .04, .2, 12), M(C.beige3), 0, 1.16);
      add(g, box(.34, .08, .1), M(C.beige3), .08, 1.28);
      return g },
    tube() { const g = new T.Group();
      add(g, cyl(.16, .16, .24, 24), M(C.deep), 0, .12);
      add(g, cyl(.25, .19, .95, 32), M(C.paper), 0, .715);
      add(g, box(.52, .07, .1), M(C.paper), 0, 1.22);
      add(g, plane(.22, .3), decal(C.slate), 0, .75, .232, -.06, 0, 0, false);
      return g },
    dropper() { const g = new T.Group();
      add(g, cyl(.2, .2, .55, 32), M('#e8dccb', { r: .2 }), 0, .275);
      add(g, cyl(.1, .1, .12, 20), M(C.slate), 0, .61);
      const b = add(g, new T.SphereGeometry(.09, 20, 16), M(C.slate), 0, .78); b.scale.y = 1.5;
      return g }
  };
  /* lineup: [model, x, scale, turn] — largest in the middle */
  const ROW = {
    d: [['tube', -7.9, .9, .3], ['jar', -6.7, .9, .2], ['cup', -5.4, .95, 0], ['foodbox', -3.85, 1, .2], ['bag', -2.2, 1.05, .35], ['box', 0, 1.15, .55], ['mailer', 2.6, 1.05, -.45], ['pouch', 4.3, 1, -.3], ['perfume', 5.55, .95, -.3], ['pump', 6.8, .9, 0], ['dropper', 7.9, .95, 0]],
    m: [['cup', -3.1, .95, 0], ['bag', -1.75, 1, .35], ['box', 0, 1.1, .55], ['mailer', 1.95, 1, -.45], ['pouch', 3.3, .95, -.3]]
  };

  function supported() {
    if (!window.THREE) return false;
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch (e) { return false }
  }

  function init(el) {
    if (!supported()) return false;
    T = window.THREE; host = el;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return false }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(28, 1, .1, 100);
    /* studio light */
    scene.add(new T.HemisphereLight(new T.Color('#ffffff').convertSRGBToLinear(), new T.Color('#9fb9bb').convertSRGBToLinear(), .5));
    const key = new T.DirectionalLight(0xffffff, .72); key.position.set(-3, 12, 6); key.castShadow = true;
    key.shadow.mapSize.set(2048, 1024); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 5, bottom: -5, near: 1, far: 30 }); key.shadow.radius = 9; key.shadow.bias = -.0006;
    scene.add(key);
    const fill = new T.DirectionalLight(0xffffff, .22); fill.position.set(2, 3, 9); scene.add(fill);
    const rim = new T.DirectionalLight(0xffffff, .3); rim.position.set(6, 4, -6); scene.add(rim);
    /* the stand */
    plinth = new T.Mesh(cyl(1, 1, .3, 96), M('#e4d9c7', { r: .9 }));
    plinth.receiveShadow = true; plinth.position.y = -.15; plinth.userData.sx = 1; plinth.userData.sz = 1;
    scene.add(plinth);
    group = new T.Group(); scene.add(group);
    build();
    clock = new T.Clock();
    addEventListener('resize', resize); resize();
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop() }).observe(host);
    host.closest('.hero').classList.add('is3d');
    if (reduce) { st.intro = 1; render(0) } else loop();
    return true;
  }
  let mobile = null;
  function build() {
    mobile = innerWidth < 760;
    group.clear(); items = [];
    const row = mobile ? ROW.m : ROW.d;
    row.forEach(([k, x, s, turn], i) => {
      const g = B[k](); g.scale.setScalar(s); g.position.x = x; g.rotation.y = turn;
      g.userData = { x, s, turn, phase: i * .9, d: 1 - Math.min(1, Math.abs(x) / (mobile ? 3.6 : 8.4)), drop: 0 };
      group.add(g); items.push(g);
    });
    const half = mobile ? 4 : 8.9;
    plinth.scale.set(half, 1, mobile ? 1.6 : 2.1);
    plinth.userData.sx = half;
  }
  function resize() {
    if (!renderer) return;
    if ((innerWidth < 760) !== mobile) build();
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* keep the whole lineup in frame at any width */
    const half = (mobile ? 4.2 : 9.2), tanH = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    camera.userData.dist = Math.max(mobile ? 9 : 11, half / tanH);
    camera.updateProjectionMatrix();
  }
  const ease = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) };
  function render(time) {
    const p = st.p, dist = camera.userData.dist || 11;
    /* pointer: the scene leans toward the cursor */
    st.rx += (st.my - st.rx) * .05; st.ry += (st.mx - st.ry) * .05;
    group.rotation.y = st.ry * .22; group.rotation.x = st.rx * .05;
    plinth.rotation.y = group.rotation.y;
    /* scroll: the camera moves in, packs grow, spread and turn */
    camera.position.set(st.ry * .6, 2.6 + p * .9, dist * (1 - p * .18));
    camera.lookAt(0, .95 + p * .9, 0);
    const intro = st.intro, half = plinth.userData.sx;
    plinth.scale.x = half * ease(Math.min(1, intro * 1.6)) * (1 + p * .25);
    items.forEach((g, i) => {
      const u = g.userData, delay = (1 - u.d) * .45, k = Math.max(0, Math.min(1, (intro - .25 - delay) / .5));
      const drop = reduce ? 1 : back(k);
      const bob = reduce ? 0 : Math.sin(time * .9 + u.phase) * .05;
      g.position.x = u.x * (1 + p * .35);
      g.position.y = (1 - drop) * 6 + bob + p * (u.d * .7 + .1);
      g.scale.setScalar(u.s * (.6 + .4 * Math.min(1, k * 1.4)) * (1 + p * (.15 + u.d * .3)));
      g.rotation.y = u.turn + (reduce ? 0 : Math.sin(time * .45 + u.phase) * .22) + p * (u.x > 0 ? -.9 : .9) * (1 - u.d * .5);
      g.visible = k > 0 || reduce;
    });
    renderer.render(scene, camera);
  }
  function loop() {
    raf = 0;
    if (!visible) return;
    render(clock.getElapsedTime());
    raf = requestAnimationFrame(loop);
  }
  /* GSAP drives the intro and ties the scroll progress to the hero */
  function motion(G, ST) {
    if (!renderer) return;
    if (reduce) { st.intro = 1; return }
    G.to(st, { intro: 1.5, duration: 2.6, ease: 'none', delay: .2 });
    ST.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6, onUpdate: s => { st.p = s.progress } });
    if (matchMedia('(hover: hover)').matches) {
      const hero = host.closest('.hero');
      hero.addEventListener('pointermove', e => { st.mx = e.clientX / innerWidth - .5; st.my = e.clientY / innerHeight - .5 });
      hero.addEventListener('pointerleave', () => { st.mx = 0; st.my = 0 });
    }
  }
  /* without GSAP the packs still land */
  function settle() { st.intro = 1.5 }
  return { init, motion, settle };
})();
