/* Packaging engineering: four switchable experiences, each with its own motion.
   01 cup (layers, SVG) · 02 pizza box (folding, CSS 3D pivots) · 03 coffee bag (preservation, SVG)
   04 mailer / gift box (unboxing, CSS 3D). Simplified illustrations, not manufacturing drawings. */
window.ENGINEERING = (function () {
  'use strict';
  const AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const O = '#ff5722', S = '#303841', B = '#efe8dd', PW = '#f7f3ec';
  const ICON = {
    cup: '<path d="M6 4.5h12V7H6Z"/><path d="M7 7h10l-1.2 13H8.2Z"/><path d="M7.6 11.5h8.8"/>',
    pizza: '<path d="M3 11h18v7H3Z"/><path d="M3 11l3-4h12l3 4"/>',
    pouch: '<path d="M7 4h10l1 16H6Z"/><circle cx="12" cy="9" r="1.3"/><path d="M7.5 6.5h9"/>',
    gift: '<path d="M4 9h16v11H4Z"/><path d="M3 6h18v3H3Z"/><path d="M12 6v14"/><path d="M12 6c-2-3-5-2-4 0M12 6c2-3 5-2 4 0"/>'
  };
  const fib = '<pattern id="egFib" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#000" stroke-opacity=".05"/></pattern>';
  const shadeG = '<linearGradient id="egShade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>';
  const kraft = 'repeating-linear-gradient(90deg,#ffffff0d 0 2px,#0000 2px 7px)';

  /* ---------- 01 cup ---------- */
  const cupBody = 'M225 156L375 156L354 380L246 380Z';
  const cupHTML = () => `<svg viewBox="0 0 600 460" class="eg__svg"><defs>${fib}${shadeG}<clipPath id="egCz"><circle cx="478" cy="232" r="84"/></clipPath></defs>
    <ellipse cx="300" cy="394" rx="118" ry="13" fill="${S}" opacity=".13"/>
    <g id="cAll">
      <g id="cIn"><path d="M232 146L368 146L348 376L252 376Z" fill="${PW}"/><path d="M232 146L368 146L348 376L252 376Z" fill="url(#egShade)"/><ellipse cx="300" cy="147" rx="70" ry="8" fill="#e6dccb" stroke="#fff" stroke-width="3"/></g>
      <g id="cBot"><ellipse cx="300" cy="374" rx="50" ry="7" fill="#d4c6af"/></g>
      <g id="cOut"><path d="${cupBody}" fill="${B}"/><path d="${cupBody}" fill="url(#egFib)"/><path d="${cupBody}" fill="url(#egShade)"/>
        <g id="cPrint"><path d="M229.6 206L370.4 206L362.6 292L237.4 292Z" fill="${S}"/><circle cx="300" cy="249" r="17" fill="${O}"/><path d="M290 249h20" stroke="${B}" stroke-width="4" stroke-linecap="round"/></g></g>
      <g id="cLid"><path d="M216 158L384 158L378 138L222 138Z" fill="${S}"/><path d="M228 138Q300 110 372 138Z" fill="#46525e"/><rect x="318" y="126" width="24" height="6" rx="3" fill="#1d2228"/></g>
      <g id="cSteam" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0"><path class="eg__steam" d="M276 104q-12-18 0-36t0-36"/><path class="eg__steam" d="M300 98q-12-18 0-36t0-36"/><path class="eg__steam" d="M324 104q-12-18 0-36t0-36"/></g>
    </g>
    <g id="cFan" opacity="0"><path d="M118 214Q300 112 482 214L422 352Q300 292 178 352Z" fill="${B}"/><path d="M118 214Q300 112 482 214L422 352Q300 292 178 352Z" fill="url(#egFib)"/>
      <path class="eg__cut" d="M118 214Q300 112 482 214L422 352Q300 292 178 352Z" fill="none" stroke="${O}" stroke-width="2.5"/>
      <path class="eg__cut" d="M150 232L198 342" stroke="${O}" stroke-width="2" stroke-dasharray="6 5"/>
      <circle class="eg__cut" cx="514" cy="394" r="32" fill="${B}" stroke="${O}" stroke-width="2.5"/></g>
    <g id="cZoom" opacity="0"><path d="M362 232H392" stroke="${O}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="362" cy="232" r="5" fill="${O}"/>
      <circle cx="478" cy="232" r="90" fill="#fff"/>
      <g clip-path="url(#egCz)"><rect x="380" y="140" width="44" height="190" fill="${B}"/><rect x="380" y="140" width="44" height="190" fill="url(#egFib)"/>
        <rect x="424" y="140" width="44" height="190" fill="#eef4f4"/>${[[438, 170], [452, 205], [440, 240], [455, 272], [442, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#9fc6c8"/>`).join('')}
        <rect x="468" y="140" width="38" height="190" fill="${PW}"/><rect x="506" y="140" width="9" height="190" fill="#76abae"/><rect x="515" y="140" width="80" height="190" fill="#fdfbf7"/></g>
      <circle cx="478" cy="232" r="84" fill="none" stroke="${S}" stroke-width="2"/>
      <g font-size="12" font-weight="600" fill="${S}" text-anchor="middle" font-family="IBM Plex Sans Arabic,Inter,sans-serif">${(AR ? ['خارجي', 'فراغ', 'داخلي', 'حاجز'] : ['Outer', 'Gap', 'Inner', 'Barrier']).map((s, i) => `<text x="${[402, 446, 487, 532][i]}" y="${i % 2 ? 342 : 334}">${s}</text>`).join('')}</g></g>
  </svg>`;
  function cupTL(G, root) {
    const q = s => root.querySelector(s), tl = G.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 1 } });
    G.set(q('#cPrint'), { opacity: 0 });
    tl.fromTo(q('#cAll'), { y: 70, opacity: 0 }, { y: 0, opacity: 1 }, 0)
      .to(q('#cLid'), { y: -92 }, 1)
      .to(q('#cOut'), { x: 140 }, 2).to(q('#cBot'), { y: 34 }, 2)
      .fromTo(q('#cZoom'), { opacity: 0, scale: .6, svgOrigin: '478 232' }, { opacity: 1, scale: 1 }, 3)
      .to(q('#cZoom'), { opacity: 0, duration: .35 }, 4).to(['#cOut', '#cIn', '#cBot', '#cLid'].map(q), { opacity: 0, duration: .35 }, 4)
      .fromTo(q('#cFan'), { opacity: 0, scaleY: .5, svgOrigin: '300 280' }, { opacity: 1, scaleY: 1, duration: .6 }, 4.35)
      .fromTo($$('#cFan .eg__cut', root), { strokeDasharray: 900, strokeDashoffset: 900 }, { strokeDashoffset: 0, duration: .6 }, 4.4)
      .to(q('#cFan'), { opacity: 0, scaleX: .35, svgOrigin: '300 280', duration: .45 }, 5)
      .to(q('#cOut'), { x: 0, opacity: 1, duration: .55 }, 5.4).to(['#cIn', '#cBot'].map(q), { opacity: 1, y: 0, duration: .55 }, 5.4).to(q('#cLid'), { opacity: 1, y: 0, duration: .55 }, 5.45)
      .fromTo(q('#cPrint'), { opacity: 0 }, { opacity: 1, duration: .6 }, 6).to(q('#cSteam'), { opacity: .9, duration: .4 }, 6.5);
    return tl;
  }

  /* ---------- 02 pizza box: panels turn on their fold lines ---------- */
  const pizzaHTML = () => `<div class="eg__3d"><div class="eg__fit"><div class="eg__world" data-w><div class="eg__spin" data-s>
      <div class="g3 eg__floor" style="left:-150px;top:-150px;width:300px;height:300px"></div>
      <div class="g3 pz pz-base" style="left:-100px;top:-100px;width:200px;height:200px">
        <svg class="pz-die" viewBox="-36 -266 272 502" style="left:-36px;top:-266px;width:272px;height:502px"><path d="M0 236H200V200H236V0H200V-236H190V-266H10V-236H0V0H-36V200H0Z" fill="none" stroke="${O}" stroke-width="2.5" class="die"/><path d="M0 200H200M200 0V200M0 0V200M0 0H200M0 -36H200M10 -236H190" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="7 6" class="die"/></svg>
        <div class="g3 pz pz-front" style="left:0;top:200px;width:200px;height:36px"></div>
        <div class="g3 pz pz-left" style="left:-36px;top:0;width:36px;height:200px"></div>
        <div class="g3 pz pz-right" style="left:200px;top:0;width:36px;height:200px"></div>
        <div class="g3 pz pz-back" style="left:0;top:-36px;width:200px;height:36px">
          <div class="g3 pz pz-lid" style="left:0;top:-200px;width:200px;height:200px"><div class="pz-print"><i></i></div>
            <div class="g3 pz pz-flap" style="left:12px;top:-30px;width:176px;height:30px"></div></div></div>
      </div></div></div></div></div>
    <div class="eg__zoom" data-z><svg viewBox="0 0 200 200"><defs><clipPath id="egCc"><circle cx="100" cy="100" r="92"/></clipPath></defs><circle cx="100" cy="100" r="96" fill="#fff"/>
      <g clip-path="url(#egCc)"><rect x="0" y="62" width="200" height="12" fill="#c8a678"/><path d="M0 100${Array.from({ length: 10 }, (_, i) => `q10 ${i % 2 ? 26 : -26} 20 0`).join('')}" transform="translate(0 0)" fill="none" stroke="#b08c5f" stroke-width="5"/><rect x="0" y="126" width="200" height="12" fill="#c8a678"/></g>
      <circle cx="100" cy="100" r="92" fill="none" stroke="${S}" stroke-width="2"/>
      <g font-size="12" font-weight="600" fill="${S}" text-anchor="middle" font-family="IBM Plex Sans Arabic,Inter,sans-serif"><text x="100" y="54">${AR ? 'بطانة' : 'Liner'}</text><text x="100" y="104" fill="${O}">${AR ? 'تموّج' : 'Flute'}</text><text x="100" y="158">${AR ? 'بطانة' : 'Liner'}</text></g></svg></div></div>`;
  const pzClosed = { front: { rotationX: 90 }, back: { rotationX: -90 }, left: { rotationY: 90 }, right: { rotationY: -90 }, lid: { rotationX: -90 }, flap: { rotationX: -90 } };
  function pizzaTL(G, root) {
    const q = s => root.querySelector(s), w = q('[data-w]'), sp = q('[data-s]'), P = k => q('.pz-' + k);
    G.set(w, { rotationX: 56 }); G.set(sp, { rotationZ: -40 });
    Object.entries(pzClosed).forEach(([k, v]) => G.set(P(k), v));
    G.set(q('.pz-die'), { opacity: 0, z: 1 }); G.set(q('.pz-print'), { opacity: 0 }); G.set(q('[data-z]'), { opacity: 0, scale: .6 });
    const tl = G.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 1 } });
    tl.fromTo(w, { opacity: 0 }, { opacity: 1, duration: .6 }, 0).fromTo(sp, { rotationZ: -70 }, { rotationZ: -40 }, 0)
      .to(P('lid'), { rotationX: 22 }, 1)
      .to(P('flap'), { rotationX: 0, duration: .35 }, 2).to(P('front'), { rotationX: 0, duration: .55 }, 2.15).to(P('left'), { rotationY: 0, duration: .55 }, 2.2).to(P('right'), { rotationY: 0, duration: .55 }, 2.2)
      .to(P('back'), { rotationX: 0, duration: .55 }, 2.4).to(P('lid'), { rotationX: 0, duration: .55 }, 2.4)
      .to(w, { rotationX: 0, scale: .62, duration: .7 }, 3).to(sp, { rotationZ: 0, duration: .7 }, 3)
      .to(q('.pz-die'), { opacity: 1, duration: .2 }, 3.6).fromTo($$('.pz-die .die', root), { strokeDashoffset: 1600, strokeDasharray: '1600' }, { strokeDashoffset: 0, duration: .4 }, 3.6)
      .set($$('.pz-die .die', root)[1], { strokeDasharray: '7 6' }, 4)
      .to(q('[data-z]'), { opacity: 1, scale: 1, duration: .6 }, 4)
      .to(q('[data-z]'), { opacity: 0, scale: .6, duration: .3 }, 5).to(q('.pz-die'), { opacity: 0, duration: .25 }, 5)
      .to(w, { rotationX: 56, scale: 1, duration: .55 }, 5.1).to(sp, { rotationZ: -40, duration: .55 }, 5.1)
      .to(P('front'), { rotationX: 90, duration: .35 }, 5.3).to(P('left'), { rotationY: 90, duration: .35 }, 5.4).to(P('right'), { rotationY: -90, duration: .35 }, 5.4)
      .to(P('back'), { rotationX: -90, duration: .35 }, 5.55).to(P('lid'), { rotationX: -90, duration: .35 }, 5.75).to(P('flap'), { rotationX: -90, duration: .2 }, 5.8)
      .to(q('.pz-print'), { opacity: 1, duration: .5 }, 6.2);
    return tl;
  }

  /* ---------- 03 coffee bag ---------- */
  const pBody = 'M226 118L374 118L390 380Q300 394 210 380Z';
  const pouchHTML = () => `<svg viewBox="0 0 600 460" class="eg__svg"><defs>${fib}${shadeG}
      <clipPath id="egZz"><circle cx="472" cy="150" r="66"/></clipPath><clipPath id="egVz"><circle cx="478" cy="300" r="86"/></clipPath>
      <linearGradient id="egFoil" x1="0" x2="1"><stop offset="0" stop-color="#b9bec1"/><stop offset=".5" stop-color="#eef0f1"/><stop offset="1" stop-color="#a7adb1"/></linearGradient></defs>
    <ellipse cx="300" cy="402" rx="120" ry="12" fill="${S}" opacity=".13"/>
    <g id="pAll"><g class="eg__sway">
      <path d="M374 118L390 380L398 375L382 122Z" fill="#cdbfaa"/>
      <path d="M210 380Q300 394 390 380L384 394Q300 408 216 394Z" fill="#cdbfaa"/>
      <path d="${pBody}" fill="#e2d7c6"/><path d="${pBody}" fill="url(#egFib)"/><path d="${pBody}" fill="url(#egShade)"/>
      <g id="pPrint" opacity="0"><path d="${pBody}" fill="${S}"/><path d="${pBody}" fill="url(#egShade)"/><rect x="254" y="236" width="92" height="62" rx="6" fill="${O}"/><path d="M272 258h56M272 274h38" stroke="${B}" stroke-width="5" stroke-linecap="round"/></g>
      <g id="pLabel"><rect x="256" y="238" width="88" height="58" rx="6" fill="${PW}"/><path d="M272 258h56M272 274h38" stroke="#cdbfaa" stroke-width="5" stroke-linecap="round"/></g>
      <g id="pValve"><circle cx="300" cy="204" r="11" fill="${B}" stroke="#9a8a72" stroke-width="2"/><circle cx="300" cy="204" r="4" fill="#9a8a72"/></g>
      <path id="pZipA" d="M232 148H368" stroke="#9a8a72" stroke-width="3"/><path id="pZipB" d="M232 153H368" stroke="#9a8a72" stroke-width="3"/>
      <ellipse id="pMouth" cx="300" cy="126" rx="70" ry="14" fill="#3a2a1e"/>
      <g id="pBeans">${[[272, 124], [292, 120], [312, 125], [330, 121], [284, 130], [318, 131], [302, 128]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5.5" fill="${i % 2 ? '#6b4a2f' : '#7a5636'}" transform="rotate(${i * 25} ${x} ${y})"/><path d="M${x - 5} ${y}h10" stroke="#3a2a1e" stroke-width="1.2" transform="rotate(${i * 25} ${x} ${y})"/>`).join('')}</g>
      <g id="pTear"><rect x="226" y="118" width="148" height="14" fill="#d6c9b4"/><path d="M226 118l6 7-6 7" fill="${B}"/></g>
      <path id="pPerf" d="M226 132H374" stroke="#9a8a72" stroke-width="1.5" stroke-dasharray="3 3"/>
    </g></g>
    <g id="pZz" opacity="0"><path d="M368 150H404" stroke="${O}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="472" cy="150" r="70" fill="#fff"/>
      <g clip-path="url(#egZz)"><g id="pZf"><path d="M454 148v14a18 18 0 0 0 36 0v-14" fill="none" stroke="${S}" stroke-width="7" stroke-linecap="round"/><path d="M472 180v50" stroke="${S}" stroke-width="7"/></g>
        <g id="pZm"><path d="M472 70v80" stroke="${O}" stroke-width="7"/><circle cx="472" cy="160" r="9" fill="${O}"/></g></g>
      <circle cx="472" cy="150" r="66" fill="none" stroke="${S}" stroke-width="2"/></g>
    <g id="pVz" opacity="0"><path d="M311 204H392" stroke="${O}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="478" cy="300" r="90" fill="#fff"/>
      <g clip-path="url(#egVz)"><g class="eg__gas">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${452 + (i % 3) * 26}" cy="356" r="${4 + (i % 2)}" fill="#9fc6c8" style="animation-delay:${i * .35}s"/>`).join('')}</g>
        <rect x="418" y="330" width="120" height="26" rx="4" fill="#c5cbd0"/>${[438, 458, 478, 498, 518].map(x => `<circle cx="${x}" cy="343" r="4" fill="#8f979e"/>`).join('')}
        <path class="eg__disc" d="M424 330Q478 300 532 330" fill="none" stroke="#5b8f93" stroke-width="7" stroke-linecap="round"/></g>
      <circle cx="478" cy="300" r="86" fill="none" stroke="${S}" stroke-width="2"/>
      <text x="478" y="246" text-anchor="middle" font-size="14" font-weight="700" fill="#5b8f93" font-family="Inter,sans-serif">CO₂</text></g>
    <g id="pLz" opacity="0"><path d="M210 290H196" stroke="${O}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="118" cy="290" r="88" fill="#fff"/>
      <rect id="pL1" x="46" y="252" width="144" height="18" rx="4" fill="${S}"/><rect id="pL2" x="46" y="281" width="144" height="18" rx="4" fill="url(#egFoil)"/><rect id="pL3" x="46" y="310" width="144" height="18" rx="4" fill="${PW}" stroke="#d9ccb8"/>
      <circle cx="118" cy="290" r="84" fill="none" stroke="${S}" stroke-width="2"/></g>
  </svg>`;
  function pouchTL(G, root) {
    const q = s => root.querySelector(s), tl = G.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 1 } });
    G.set(q('#pMouth'), { scaleY: 0, svgOrigin: '300 126' }); G.set(q('#pBeans'), { opacity: 0 });
    tl.fromTo(q('#pAll'), { y: 70, opacity: 0 }, { y: 0, opacity: 1 }, 0)
      .to(q('#pAll'), { scaleX: .9, svgOrigin: '300 260', duration: .45 }, 1).to(q('#pAll'), { scaleX: 1, svgOrigin: '300 260', duration: .45 }, 1.5)
      .to(q('#pValve'), { scale: 1.7, svgOrigin: '300 204', duration: .45 }, 1).to(q('#pValve'), { scale: 1, svgOrigin: '300 204', duration: .45 }, 1.5)
      .to(q('#pTear'), { x: 250, y: -40, rotation: 16, svgOrigin: '300 125', opacity: 0, duration: .8 }, 2).to(q('#pPerf'), { opacity: 0, duration: .3 }, 2.6)
      .fromTo(q('#pZz'), { opacity: 0, scale: .6, svgOrigin: '472 150' }, { opacity: 1, scale: 1, duration: .5 }, 3)
      .to(q('#pZm'), { y: -26, duration: .5 }, 3.45).to(q('#pZf'), { y: 26, duration: .5 }, 3.45).to(q('#pZipA'), { y: -6, duration: .5 }, 3.45).to(q('#pZipB'), { y: 6, duration: .5 }, 3.45)
      .to(q('#pZz'), { opacity: 0, duration: .3 }, 4).to(q('#pMouth'), { scaleY: 1, svgOrigin: '300 126', duration: .5 }, 4.1)
      .fromTo(q('#pBeans'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5 }, 4.4)
      .fromTo(q('#pVz'), { opacity: 0, scale: .6, svgOrigin: '478 300' }, { opacity: 1, scale: 1, duration: .6 }, 5)
      .to(q('#pVz'), { opacity: 0, duration: .3 }, 6).fromTo(q('#pLz'), { opacity: 0, scale: .6, svgOrigin: '118 290' }, { opacity: 1, scale: 1, duration: .5 }, 6.1)
      .to(q('#pL1'), { y: -12, duration: .45 }, 6.5).to(q('#pL3'), { y: 12, duration: .45 }, 6.5)
      .to(q('#pLz'), { opacity: 0, duration: .3 }, 7).to(q('#pBeans'), { opacity: 0, y: 10, duration: .3 }, 7).to(q('#pMouth'), { scaleY: 0, svgOrigin: '300 126', duration: .4 }, 7.2)
      .to(['#pZm', '#pZf', '#pZipA', '#pZipB'].map(q), { y: 0, duration: .45 }, 7.45).to(['#pL1', '#pL3'].map(q), { y: 0, duration: .2 }, 7.5)
      .to(q('#pPrint'), { opacity: 1, duration: .6 }, 8).to(q('#pLabel'), { opacity: 0, duration: .4 }, 8.1);
    return tl;
  }

  /* ---------- 04 mailer / gift box: unboxing in 3D ---------- */
  function cube(w, d, h, cls) {
    return `<div class="g3 ${cls}" style="width:${w}px;height:${d}px">
      <div class="cf" style="left:0;top:${d}px;width:${w}px;height:${h}px;transform-origin:50% 0;transform:rotateX(90deg)"></div>
      <div class="cf" style="left:0;top:${-h}px;width:${w}px;height:${h}px;transform-origin:50% 100%;transform:rotateX(-90deg)"></div>
      <div class="cf cf--s" style="left:${-h}px;top:0;width:${h}px;height:${d}px;transform-origin:100% 50%;transform:rotateY(90deg)"></div>
      <div class="cf cf--s" style="left:${w}px;top:0;width:${h}px;height:${d}px;transform-origin:0 50%;transform:rotateY(-90deg)"></div>
      <div class="cf cf--t" style="left:0;top:0;width:${w}px;height:${d}px;transform:translateZ(${h}px)"><i></i></div></div>`;
  }
  const W = 210, D = 170, H = 80;
  const giftHTML = () => `<div class="eg__3d egG" data-skin="gift"><div class="eg__fit"><div class="eg__world" data-w><div class="eg__spin" data-s>
      <div class="g3 eg__floor" style="left:-170px;top:-150px;width:340px;height:300px"></div>
      <div class="g3 gb gb-bot" style="left:${-W / 2}px;top:${-D / 2}px;width:${W}px;height:${D}px">
        <div class="g3 gb gb-wall" style="left:0;top:${D}px;width:${W}px;height:${H}px;transform-origin:50% 0;transform:rotateX(90deg)"><i class="lin"></i><b class="mag" style="left:60px"></b><b class="mag" style="right:60px"></b></div>
        <div class="g3 gb gb-wall" style="left:0;top:${-H}px;width:${W}px;height:${H}px;transform-origin:50% 100%;transform:rotateX(-90deg)"><i class="lin"></i></div>
        <div class="g3 gb gb-wall gb-side" style="left:${-H}px;top:0;width:${H}px;height:${D}px;transform-origin:100% 50%;transform:rotateY(90deg)"><i class="lin"></i></div>
        <div class="g3 gb gb-wall gb-side" style="left:${W}px;top:0;width:${H}px;height:${D}px;transform-origin:0 50%;transform:rotateY(-90deg)"><i class="lin"></i></div>
        <div class="g3 gb-ins" style="left:6px;top:6px;width:${W - 12}px;height:${D - 12}px"><i></i></div>
        <div class="g3 gb-prod" style="left:70px;top:50px">${cube(70, 70, 56, 'gb-cube')}</div>
        <div class="g3 gb-tis gb-tL" style="left:0;top:0;width:${W / 2}px;height:${D}px"></div>
        <div class="g3 gb-tis gb-tR" style="left:${W / 2}px;top:0;width:${W / 2}px;height:${D}px"></div>
        <div class="g3 gb-card" style="left:35px;top:40px;width:140px;height:90px"><i></i><i></i><i></i></div>
        <div class="g3 gb gb-lid" style="left:0;top:0;width:${W}px;height:${D}px"><i class="lin lin--u"></i><div class="gb-logo"><i></i></div>
          <div class="g3 gb gb-flap" style="left:0;top:${D}px;width:${W}px;height:36px"><i class="lin"></i><b class="mag" style="left:60px"></b><b class="mag" style="right:60px"></b></div></div>
      </div></div></div></div></div>
    <div class="eg__zoom" data-z><svg viewBox="0 0 200 200"><defs><clipPath id="egGc"><circle cx="100" cy="100" r="92"/></clipPath><linearGradient id="egGold" x1="0" x2="1"><stop offset="0" stop-color="#9c7a42"/><stop offset=".5" stop-color="#f3dfae"/><stop offset="1" stop-color="#8f6d38"/></linearGradient></defs><circle cx="100" cy="100" r="96" fill="#fff"/>
      <g clip-path="url(#egGc)"><rect x="0" y="58" width="200" height="10" fill="var(--o)"/><rect x="60" y="54" width="80" height="6" rx="2" fill="url(#egGold)"/><rect x="0" y="68" width="200" height="56" fill="#9a958c"/><rect x="0" y="124" width="200" height="10" fill="var(--in)"/></g>
      <circle cx="100" cy="100" r="92" fill="none" stroke="${S}" stroke-width="2"/>
      <g font-size="12" font-weight="600" fill="${S}" text-anchor="middle" font-family="IBM Plex Sans Arabic,Inter,sans-serif"><text x="100" y="44">${AR ? 'ورق خارجي ورقائق' : 'Wrap and foil'}</text><text x="100" y="101" fill="#fff">${AR ? 'كرتون صلب' : 'Rigid board'}</text><text x="100" y="156">${AR ? 'بطانة داخلية' : 'Inner lining'}</text></g></svg></div></div>`;
  function giftTL(G, root) {
    const q = s => root.querySelector(s), w = q('[data-w]'), sp = q('[data-s]');
    G.set(w, { rotationX: 58 }); G.set(sp, { rotationZ: -36 });
    G.set(q('.gb-ins'), { z: 44 }); G.set(q('.gb-prod'), { z: 22 }); G.set(['.gb-tL', '.gb-tR'].map(q), { z: 78 }); G.set(q('.gb-card'), { z: 79 });
    G.set(q('.gb-lid'), { z: H, rotationX: 0 }); G.set(q('.gb-flap'), { rotationX: 90 }); G.set(q('[data-z]'), { opacity: 0, scale: .6 });
    const tl = G.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 1 } });
    tl.fromTo(w, { opacity: 0 }, { opacity: 1, duration: .6 }, 0).fromTo(sp, { rotationZ: -66 }, { rotationZ: -36 }, 0)
      .to(q('.gb-lid'), { rotationX: 118 }, 1)
      .to(q('.gb-card'), { z: 200, rotationX: -22, duration: .9 }, 2)
      .to(q('.gb-card'), { z: 230, x: -150, rotationX: -10, duration: .6 }, 3).to(q('.gb-tL'), { rotationY: -150, duration: .8 }, 3.1).to(q('.gb-tR'), { rotationY: 150, duration: .8 }, 3.1)
      .to(q('.gb-prod'), { z: 170, duration: .9 }, 4)
      .to(q('.gb-ins'), { z: 112, duration: .9 }, 5)
      .to(q('[data-z]'), { opacity: 1, scale: 1, duration: .6 }, 6)
      .to(q('[data-z]'), { opacity: 0, scale: .6, duration: .3 }, 7).to(q('.gb-ins'), { z: 44, duration: .45 }, 7.1).to(q('.gb-prod'), { z: 22, duration: .45 }, 7.15)
      .to(['.gb-tL', '.gb-tR'].map(q), { rotationY: 0, duration: .4 }, 7.35).to(q('.gb-card'), { z: 79, x: 0, rotationX: 0, duration: .4 }, 7.4).to(q('.gb-lid'), { rotationX: 0, duration: .5 }, 7.5);
    return tl;
  }

  const PRODUCTS = [
    { id: 'cup', icon: ICON.cup, name: ['هندسة الكوب', 'Cup engineering'], sub: ['الطبقات والعزل والتشكيل', 'Layers, insulation, forming'],
      title: ['أكثر من مجرد كوب.', 'More than a cup.'], text: ['من طبقات الورق إلى تفاصيل الغطاء، تتكامل مكونات الكوب لتمنح المشروبات تجربة تقديم عملية وهوية مميزة.', 'From paper layers to lid details, the parts of a cup work together for practical serving and a distinct identity.'],
      html: cupHTML, tl: cupTL, steps: [
        [['الكوب النهائي', 'The finished cup'], ['كوب ورقي مزدوج الجدار بغطاء.', 'A double-wall paper cup with lid.'], [50, 50]],
        [['الغطاء', 'The lid'], ['يرتفع الغطاء ليُظهر فتحة الشرب وحافة الإغلاق.', 'The lid lifts to show the sip hole and the seal edge.'], [54, 13]],
        [['جداران منفصلان', 'Two walls'], ['جدار خارجي يحيط بالكوب الداخلي، وتنفصل القاعدة عنهما.', 'An outer wall wraps the inner cup; the bottom disc separates.'], [73, 48]],
        [['الفراغ العازل', 'The insulating gap'], ['مقطع يوضح الجدار الخارجي والفراغ والجدار الداخلي وطبقته الحاجزة.', 'A section through the outer wall, the gap, the inner wall and its barrier.'], [62, 50]],
        [['الورق قبل التشكيل', 'Before forming'], ['يُقص جدار الكوب على شكل مروحة، والقاعدة على شكل دائرة.', 'The wall is cut as a fan, the bottom as a disc.'], [50, 34]],
        [['التشكيل والتجميع', 'Forming and assembly'], ['يلتف الورق حول القالب، وتُثبت القاعدة، ويعود الغطاء.', 'The paper wraps the mandrel, the bottom is fixed, the lid returns.'], [50, 52]],
        [['الطباعة النهائية', 'Final print'], ['تظهر هوية علامتك على سطح الكوب.', 'Your brand appears on the cup.'], [50, 54]]
      ] },
    { id: 'pizza', icon: ICON.pizza, name: ['هندسة الصندوق', 'Box engineering'], sub: ['القص والطي والبنية', 'Cutting, folding, structure'],
      title: ['من سطحٍ مسطح، إلى بنية متكاملة.', 'From a flat sheet to a complete structure.'], text: ['تبدأ الصناديق بتصميم هندسي مسطح، تتحول تفاصيله وطياته إلى عبوة تحمي الطعام وتسهّل تقديمه ونقله.', 'Boxes start as a flat design whose folds become a pack that protects food and makes it easy to serve and carry.'],
      html: pizzaHTML, tl: pizzaTL, steps: [
        [['الصندوق مغلقًا', 'Closed box'], ['صندوق بيتزا من الكرتون المموج.', 'A corrugated pizza box.'], [50, 50]],
        [['فتح الغطاء', 'Opening the lid'], ['يدور الغطاء حول مفصل مطوي في الكرتون نفسه.', 'The lid turns on a hinge folded into the board itself.'], [56, 26]],
        [['فرد الجوانب', 'Unfolding the walls'], ['تنفتح الجوانب وألسنة الإغلاق حتى يعود الصندوق قالبًا مسطحًا.', 'Walls and tabs open until the box is a flat blank again.'], [38, 62]],
        [['خطوط القص والطي', 'Cut and fold lines'], ['الخط المتصل للقص، والمتقطع للطي.', 'Solid lines cut, dashed lines fold.'], [52, 30]],
        [['الكرتون المموج', 'Corrugated board'], ['طبقة متموجة بين بطانتين تمنح الصندوق صلابته.', 'A fluted layer between two liners gives the box its strength.'], [56, 74]],
        [['إعادة الطي', 'Folding back'], ['تُطوى الجوانب بالترتيب، ثم يُغلق الغطاء ولسانه.', 'Walls fold in order, then the lid and its tab close.'], [50, 50]],
        [['الطباعة النهائية', 'Final print'], ['هوية المطعم على غطاء الصندوق.', 'The restaurant identity on the lid.'], [50, 42]]
      ] },
    { id: 'pouch', icon: ICON.pouch, name: ['هندسة الحفظ', 'Preservation engineering'], sub: ['الحماية والفتح والإغلاق', 'Protection, opening, resealing'],
      title: ['نحفظ ما لا تراه.', 'Keeping what you cannot see.'], text: ['تعمل طبقات التغليف وأنظمة الإغلاق والصمامات معًا للمساعدة في الحفاظ على خصائص القهوة وتسهيل استخدامها اليومي.', 'Layers, closures and valves work together to help keep coffee at its best and make it easy to use every day.'],
      html: pouchHTML, tl: pouchTL, steps: [
        [['الكيس', 'The pouch'], ['كيس قهوة بقاعدة مسطحة يقف وحده.', 'A flat-bottom coffee bag that stands on its own.'], [50, 56]],
        [['الصمام', 'The valve'], ['صمام أحادي الاتجاه على واجهة الكيس.', 'A one-way valve on the front of the bag.'], [50, 44]],
        [['شريط الفتح', 'Tear strip'], ['يُنزع على مسار تمزيق مخصص.', 'Torn off along a set tear line.'], [50, 27]],
        [['الإغلاق القابل للإعادة', 'Reseal zipper'], ['مساران يتشابكان عند الإغلاق وينفصلان عند الفتح.', 'Two profiles that lock to close and part to open.'], [50, 33]],
        [['فتح الكيس', 'Opening'], ['تنفتح فوهة الكيس وتظهر حبوب القهوة.', 'The mouth opens onto the coffee beans.'], [50, 27]],
        [['كيف يعمل الصمام', 'How the valve works'], ['يخرج الغاز الناتج عن البن المحمّص عند فرق الضغط، ثم يُغلق الصمام.', 'Gas from roasted coffee escapes under pressure, then the valve closes.'], [50, 44]],
        [['طبقات المادة', 'Material layers'], ['نموذج توضيحي: طبقة خارجية للطباعة، وطبقة حاجزة، وطبقة داخلية للحام.', 'Illustrative: an outer print layer, a barrier layer and an inner sealing layer.'], [58, 70]],
        [['إعادة الإغلاق', 'Resealing'], ['يعود المساران للتشابك ويُغلق الكيس.', 'The profiles lock again and the bag closes.'], [50, 33]],
        [['الهوية النهائية', 'Final identity'], ['الكيس جاهز بهوية المحمصة.', 'The bag ready in the roastery identity.'], [50, 58]]
      ] },
    { id: 'gift', icon: ICON.gift, name: ['هندسة التجربة', 'Experience engineering'], sub: ['الحماية والتقديم وتجربة الاستلام', 'Protection, presentation, unboxing'],
      title: ['تبدأ التجربة قبل أن يصل العميل إلى المنتج.', 'The experience starts before the customer reaches the product.'], text: ['من حماية المحتويات أثناء الشحن إلى لحظة فتح الصندوق، نصمم تفاصيل التغليف لتجمع بين الوظيفة والحضور وتجربة الاستلام.', 'From protecting the contents in transit to the moment the box opens, we design packaging that brings function and presence together.'],
      html: giftHTML, tl: giftTL, skins: true, steps: [
        [['الصندوق مغلقًا', 'Closed box'], ['صندوق بغطاء متصل ولسان أمامي.', 'A box with an attached lid and front flap.'], [50, 46]],
        [['فتح الغطاء', 'Opening'], ['يرتفع الغطاء حول مفصله؛ وفي صندوق الهدايا يثبّته المغناطيس عند الإغلاق.', 'The lid lifts on its hinge; in the gift box, magnets hold it shut.'], [58, 22]],
        [['بطاقة الترحيب', 'Welcome card'], ['أول ما يراه العميل عند الفتح.', 'The first thing the customer sees.'], [50, 18]],
        [['ورق التغليف', 'Tissue paper'], ['ينفتح على الجانبين ليكشف المحتوى.', 'Opens to both sides to reveal the contents.'], [40, 46]],
        [['المنتج', 'The product'], ['يرتفع من مكانه داخل الصندوق.', 'Lifts out of its place in the box.'], [52, 24]],
        [['قالب الحماية', 'Protective insert'], ['تجويف يثبّت المنتج أثناء الشحن.', 'A cavity that holds the product in transit.'], [42, 46]],
        [['مادة الصندوق', 'Box material'], ['ورق خارجي فوق كرتون صلب، مع إمكانية الرقائق المعدنية أو البارز.', 'Outer paper over rigid board, with optional foil or embossing.'], [42, 72]],
        [['إعادة الترتيب والإغلاق', 'Back in place'], ['تعود المكونات إلى أماكنها ويُغلق الصندوق.', 'Everything returns and the box closes.'], [50, 46]]
      ] }
  ];
  const SKINS = [['gift', ['صندوق هدايا', 'Gift box']], ['mailer', ['صندوق شحن', 'Mailer box']]];
  const UI = { prev: ['السابق', 'Previous'], next: ['التالي', 'Next'], replay: ['إعادة', 'Replay'] };

  let stage, panel, pick, cur = -1, tl = null, step = -1, timer = 0, auto = true, inView = false, G = null;
  const N = () => PRODUCTS[cur].steps.length;
  function build() {
    stage = $('#engStage'); panel = $('#engPanel'); pick = $('#engPick');
    if (!stage) return;
    G = window.gsap || null;
    pick.innerHTML = PRODUCTS.map((p, i) => `<button class="eg__pk" role="tab" aria-selected="false" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${p.icon}</svg><span><b>${esc(t(p.name))}</b><em>${esc(t(p.sub))}</em></span></button>`).join('');
    pick.addEventListener('click', e => { const b = e.target.closest('.eg__pk'); if (b) select(+b.dataset.i) });
    panel.addEventListener('click', e => {
      const li = e.target.closest('[data-st]'); if (li) { auto = false; go(+li.dataset.st) }
      const b = e.target.closest('[data-do]'); if (!b) return;
      auto = false; const d = b.dataset.do;
      if (d === 'prev') go(step - 1); else if (d === 'next') go(step + 1); else if (d === 'replay') { auto = true; if (tl) tl.time(0); step = -1; go(0) }
      else if (d.startsWith('skin:')) { const sc = $('.egG', stage); if (sc) sc.dataset.skin = d.slice(5); $$('[data-do^="skin:"]', panel).forEach(x => x.setAttribute('aria-pressed', x === b)) }
    });
    new ResizeObserver(() => stage.style.setProperty('--s', (stage.clientWidth / 640).toFixed(3))).observe(stage);
    new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView && step < 0) go(0); else if (inView && auto) arrive(step) ; else clearTimeout(timer) }, { threshold: .35 }).observe(stage);
    select(0, true);
  }
  function select(i, first) {
    if (i === cur) return;
    clearTimeout(timer); auto = true;
    $$('.eg__pk', pick).forEach((b, k) => b.setAttribute('aria-selected', k === i));
    const swap = () => {
      cur = i; step = -1;
      const P = PRODUCTS[i];
      stage.innerHTML = P.html() + `<div class="eg__call" hidden><svg viewBox="0 0 100 100" preserveAspectRatio="none"><line/></svg><i class="eg__dot"></i><div class="eg__lbl"><b></b><span></span></div></div><div class="eg__bar">${P.steps.map(() => '<i></i>').join('')}</div>`;
      tl = G ? P.tl(G, stage) : null;
      if (tl) { tl.set({}, {}, N()); tl.time(0) }
      renderPanel();
      stage.classList.remove('swap');
      if (inView || first === 'now') go(0);
    };
    if (first) swap(); else { stage.classList.add('swap'); setTimeout(swap, 260) }
  }
  function renderPanel() {
    const P = PRODUCTS[cur];
    panel.innerHTML = `<h3>${esc(t(P.title))}</h3><p>${esc(t(P.text))}</p>
      ${P.skins ? `<div class="eg__skins">${SKINS.map(([k, n], j) => `<button data-do="skin:${k}" aria-pressed="${!j}">${esc(t(n))}</button>`).join('')}</div>` : ''}
      <ol class="eg__steps">${P.steps.map((s, k) => `<li data-st="${k}" tabindex="0"><b dir="ltr">${pad(k + 1)}</b><span>${esc(t(s[0]))}</span></li>`).join('')}</ol>
      <div class="eg__ctl"><button data-do="prev" aria-label="${esc(t(UI.prev))}"><span>‹</span></button><button data-do="next" aria-label="${esc(t(UI.next))}"><span>›</span></button><button data-do="replay" aria-label="${esc(t(UI.replay))}">↺</button></div>`;
    $$('[data-st]', panel).forEach(li => li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); auto = false; go(+li.dataset.st) } }));
  }
  function mark(i) {
    $$('[data-st]', panel).forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i) });
    $$('.eg__bar i', stage).forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i) });
  }
  function hideCall() { const c = $('.eg__call', stage); if (c) { c.hidden = true; c.classList.remove('on') } }
  function showCall(i) {
    const c = $('.eg__call', stage); if (!c) return;
    const [name, desc, [ax, ay]] = PRODUCTS[cur].steps[i];
    const lx = Math.max(20, Math.min(62, ax + (ax < 50 ? -14 : 14))), ly = Math.max(18, Math.min(92, ay - 16));
    const ln = $('line', c); ln.setAttribute('x1', ax); ln.setAttribute('y1', ay); ln.setAttribute('x2', lx); ln.setAttribute('y2', ly);
    const d = $('.eg__dot', c); d.style.left = ax + '%'; d.style.top = ay + '%';
    const l = $('.eg__lbl', c); l.style.left = lx + '%'; l.style.top = ly + '%';
    $('b', l).textContent = t(name); $('span', l).textContent = t(desc);
    c.hidden = false; void c.offsetWidth; c.classList.add('on');
  }
  function go(i) {
    if (cur < 0) return;
    i = Math.max(0, Math.min(N() - 1, i));
    clearTimeout(timer); hideCall(); step = i; mark(i);
    const target = i + 1;
    if (!tl || reduce) { if (tl) tl.time(target); arrive(i); return }
    const dist = Math.abs(target - tl.time());
    tl.tweenTo(target, { duration: Math.min(2.4, Math.max(.5, dist * .95)), ease: 'power1.inOut', overwrite: true, onComplete: () => arrive(i) });
  }
  function arrive(i) {
    if (i < 0 || i !== step) return;
    showCall(i);
    clearTimeout(timer);
    if (auto && inView && i < N() - 1) timer = setTimeout(() => go(i + 1), 2800);
  }
  return { build };
})();
