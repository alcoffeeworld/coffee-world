/* Sectors we serve: an accordion gallery of illustrated scenes.
   Each strip shows a slice of its scene; the open one shows it whole, with depth layers
   that follow the pointer and packs that drop into place. A real photo can replace any
   scene: set `img` on that sector in packaging-data.js (SERVE). */
window.SECTORS = (function () {
  'use strict';
  const SD = window.SD, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PRE = {
    paperG: { a: '#f6f1e8', b: '#303841', c: '#303841', l: '#efe8dd' }, char: { a: '#303841', b: '#efe8dd', c: '#22282f' },
    kraft: { a: '#e2d7c6', b: '#efe8dd', c: '#cdbfaa' }, kraftG: { a: '#e2d7c6', b: '#303841', c: '#cdbfaa', l: '#ff5722' },
    charG: { a: '#303841', b: '#4a5763', c: '#22282f', l: '#ff5722' }, whiteG: { a: '#f6f1e8', b: '#e2d7c6', c: '#cdbfaa', l: '#ff5722' },
    beigeG: { a: '#efe8dd', b: '#f7f3ec', c: '#d9ccb8', l: '#303841' }, pulp: { a: '#e2d7c6', b: '#ece3d5', c: '#cdbfaa' },
    gold: { a: '#3a4450', b: '#4a5763', c: '#2a3139', l: '#d9bd84' }, gov: { a: '#2f4a44', b: '#3f5f57', c: '#22362f', l: '#d9bd84' },
    govBag: { a: '#efe8dd', b: '#2f4a44', c: '#d9ccb8', l: '#2f4a44' }, paperK: { a: '#f6f1e8', b: '#cdbfaa', c: '#e2d7c6' }
  };
  const pack = (sym, pre, x, y, w) => `<g class="sx__pk"><svg x="${x}" y="${y}" width="${w}" height="${w * 1.2}" viewBox="0 0 100 120" style="${Object.entries(PRE[pre]).map(([k, v]) => `--${k}:${v}`).join(';')};overflow:visible"><use href="#p-${sym}"/></svg></g>`;
  /* pack standing on a line: bottom of the symbol sits at y */
  const on = (sym, pre, cx, y, w) => pack(sym, pre, cx - w / 2, y - w * 1.2 + w * .06, w);
  const L = (n, inner) => `<g class="sx__L sx__L${n}">${inner}</g>`;

  const SCENES = [
    /* restaurants & cafés: counter, menu board, pendant lamps */
    () => L(1, `<rect width="600" height="520" fill="#e9dcc8"/><rect y="400" width="600" height="120" fill="#cdb898"/>
        <rect x="70" y="60" width="210" height="120" rx="10" fill="#303841"/>${[90, 112, 134].map((y, i) => `<rect x="94" y="${y}" width="${[150, 120, 136][i]}" height="7" rx="3.5" fill="#efe8dd" opacity=".8"/>`).join('')}<circle cx="246" cy="156" r="9" fill="#ff5722"/>`) +
      L(2, `${[380, 480].map(x => `<path d="M${x} 0V96" stroke="#303841" stroke-width="2"/><path d="M${x - 34} 128a34 34 0 0 1 68 0Z" fill="#ff5722"/><ellipse cx="${x}" cy="128" rx="34" ry="6" fill="#ffd3c2"/><path d="M${x - 70} 380L${x - 30} 130h60l40 250Z" fill="#fff" opacity=".1"/>`).join('')}
        <rect x="70" y="250" width="70" height="80" rx="8" fill="#c5cbd0"/><rect x="80" y="262" width="50" height="22" rx="4" fill="#8f979e"/><rect x="96" y="290" width="18" height="24" fill="#5f676e"/>
        <rect x="30" y="330" width="540" height="18" rx="4" fill="#efe8dd"/><rect x="40" y="348" width="520" height="80" fill="#3a4450"/><rect x="40" y="348" width="520" height="8" fill="#000" opacity=".15"/>`) +
      L(3, on('cup', 'paperG', 215, 332, 70) + on('foodbox', 'kraft', 320, 332, 116) + on('bag', 'kraftG', 445, 332, 104) + on('cup', 'char', 525, 332, 54)),
    /* online stores: warehouse shelves and a laptop with a basket */
    () => L(1, `<rect width="600" height="520" fill="#d5e6e7"/><rect y="410" width="600" height="110" fill="#b6cfd0"/>
        ${[40, 300].map(x => `<rect x="${x}" y="70" width="8" height="340" fill="#8f979e"/><rect x="${x + 240}" y="70" width="8" height="340" fill="#8f979e"/>${[150, 250, 350].map(y => `<rect x="${x}" y="${y}" width="248" height="8" fill="#a7b0b6"/>`).join('')}`).join('')}
        ${[[60, 112, 50, 38], [118, 120, 44, 30], [176, 104, 60, 46], [330, 118, 56, 32], [396, 106, 48, 44], [450, 120, 70, 30], [62, 214, 66, 36], [140, 206, 50, 44], [334, 212, 60, 38], [404, 220, 44, 30], [460, 204, 60, 46]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9c09b"/><rect x="${x + w / 2 - 4}" y="${y}" width="8" height="${h}" fill="#efe1c8"/>`).join('')}`) +
      L(2, `<rect x="360" y="300" width="200" height="12" rx="4" fill="#efe8dd"/><rect x="372" y="312" width="10" height="100" fill="#8f979e"/><rect x="538" y="312" width="10" height="100" fill="#8f979e"/>
        <rect x="400" y="222" width="122" height="78" rx="6" fill="#303841"/><rect x="408" y="230" width="106" height="62" rx="3" fill="#efe8dd"/><path d="M440 252h40l-6 22h-28Z" fill="none" stroke="#ff5722" stroke-width="3" stroke-linejoin="round"/><circle cx="450" cy="280" r="3" fill="#ff5722"/><circle cx="470" cy="280" r="3" fill="#ff5722"/><rect x="384" y="298" width="154" height="6" rx="3" fill="#4a5763"/>`) +
      L(3, on('mailer', 'kraft', 120, 414, 150) + on('mailer', 'kraft', 250, 414, 100) + on('pouch', 'charG', 330, 414, 66) + on('tape', 'kraft', 300, 300, 0)),
    /* companies: office desk by a window with a skyline */
    () => L(1, `<rect width="600" height="520" fill="#e5ecee"/><rect y="420" width="600" height="100" fill="#cdd8da"/>
        <rect x="60" y="50" width="480" height="250" rx="8" fill="#b9d3d5"/>${[[90, 150, 50], [150, 110, 44], [204, 170, 60], [276, 90, 40], [326, 140, 56], [392, 120, 46], [448, 160, 60]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}" fill="#8fb0b3"/>${Array.from({ length: Math.floor((280 - y) / 22) }, (_, k) => `<rect x="${x + 8}" y="${y + 12 + k * 22}" width="${w - 16}" height="6" fill="#d5e6e7" opacity=".6"/>`).join('')}`).join('')}
        <rect x="56" y="46" width="488" height="258" rx="10" fill="none" stroke="#efe8dd" stroke-width="10"/><path d="M300 50V300" stroke="#efe8dd" stroke-width="8"/>`) +
      L(2, `<rect x="60" y="330" width="480" height="16" rx="4" fill="#efe8dd"/><rect x="80" y="346" width="12" height="90" fill="#3a4450"/><rect x="508" y="346" width="12" height="90" fill="#3a4450"/>
        <rect x="380" y="250" width="120" height="76" rx="6" fill="#303841"/><rect x="386" y="256" width="108" height="62" rx="3" fill="#4a5763"/><rect x="432" y="326" width="16" height="6" fill="#303841"/>
        <path d="M110 330c-6-40 6-70 26-80" stroke="#5b8f93" stroke-width="10" stroke-linecap="round" fill="none"/><ellipse cx="128" cy="250" rx="22" ry="12" fill="#76abae" transform="rotate(-30 128 250)"/><ellipse cx="102" cy="278" rx="20" ry="10" fill="#5b8f93" transform="rotate(25 102 278)"/><rect x="94" y="300" width="36" height="32" rx="4" fill="#cdbfaa"/>`) +
      L(3, on('box', 'gold', 230, 332, 140) + on('bag', 'charG', 340, 332, 84) + on('cup', 'char', 160, 332, 48)),
    /* organisations: reception desk and a logo wall */
    () => L(1, `<rect width="600" height="520" fill="#efe8dd"/><rect y="410" width="600" height="110" fill="#d9ccb8"/>
        <rect x="150" y="50" width="300" height="190" rx="18" fill="#3a4450"/><rect x="262" y="96" width="76" height="76" rx="16" fill="#ff5722"/><rect x="280" y="114" width="40" height="26" rx="4" fill="none" stroke="#efe8dd" stroke-width="4"/><rect x="230" y="192" width="140" height="10" rx="5" fill="#efe8dd" opacity=".7"/>
        ${[60, 500].map(x => `<rect x="${x}" y="60" width="40" height="350" fill="#e2d7c6"/>`).join('')}`) +
      L(2, `<path d="M70 340Q300 300 530 340V420H70Z" fill="#46525e"/><path d="M70 340Q300 300 530 340" stroke="#efe8dd" stroke-width="10" fill="none"/>`) +
      L(3, on('box', 'whiteG', 230, 328, 120) + on('bag', 'whiteG', 360, 328, 86) + on('mailer', 'kraft', 450, 334, 84)),
    /* events & exhibitions: booth with spotlights */
    () => L(1, `<rect width="600" height="520" fill="#2c343c"/><rect y="420" width="600" height="100" fill="#3a434c"/>
        ${[120, 300, 480].map(x => `<path d="M${x - 14} 0h28l90 420H${x - 104}Z" fill="#fff" opacity=".06"/>`).join('')}`) +
      L(2, `<rect x="90" y="70" width="420" height="300" rx="10" fill="#efe8dd"/><rect x="90" y="70" width="420" height="56" rx="10" fill="#ff5722"/><rect x="90" y="110" width="420" height="16" fill="#ff5722"/>
        <rect x="270" y="150" width="60" height="60" rx="14" fill="#303841"/><rect x="284" y="166" width="32" height="22" rx="3" fill="none" stroke="#efe8dd" stroke-width="4"/><rect x="230" y="224" width="140" height="9" rx="4.5" fill="#303841" opacity=".5"/>
        <ellipse cx="300" cy="400" rx="200" ry="28" fill="#cdbfaa"/><rect x="100" y="370" width="400" height="30" fill="#e2d7c6"/><ellipse cx="300" cy="370" rx="200" ry="28" fill="#f6f1e8"/>`) +
      L(3, on('tray', 'pulp', 200, 378, 110) + on('bag', 'kraftG', 300, 378, 92) + on('box', 'beigeG', 400, 378, 90) + on('cup', 'paperG', 140, 380, 44) + on('cup', 'paperK', 470, 380, 40)),
    /* government entities: a formal building with columns */
    () => L(1, `<rect width="600" height="520" fill="#d5e6e7"/><rect y="430" width="600" height="90" fill="#cdbfaa"/>
        <circle cx="500" cy="90" r="40" fill="#efe8dd" opacity=".7"/>`) +
      L(2, `<path d="M90 140L300 50L510 140Z" fill="#efe8dd"/><path d="M90 140L300 50L510 140" fill="none" stroke="#d9ccb8" stroke-width="6"/><rect x="100" y="140" width="400" height="20" fill="#e2d7c6"/>
        ${[130, 200, 270, 340, 410].map(x => `<rect x="${x}" y="160" width="34" height="200" fill="#f6f1e8"/><rect x="${x + 22}" y="160" width="12" height="200" fill="#000" opacity=".06"/>`).join('')}
        <rect x="290" y="250" width="56" height="110" rx="4" fill="#3a4450"/>
        <rect x="80" y="360" width="440" height="24" fill="#e2d7c6"/><rect x="60" y="384" width="480" height="24" fill="#d9ccb8"/><rect x="40" y="408" width="520" height="24" fill="#cdbfaa"/>`) +
      L(3, on('box', 'gov', 150, 412, 120) + on('bag', 'govBag', 470, 412, 84) + on('mailer', 'kraft', 520, 432, 0))
  ];

  let cur = 0, timer = 0, inView = false, hover = false, root;
  function build() {
    root = $('#sectorsAcc');
    if (!root) return;
    root.innerHTML = SD.SERVE.map((s, i) => `<button class="sx${i ? '' : ' on'}" data-i="${i}" aria-expanded="${!i}" aria-controls="sxd-${i}">
        <span class="sx__img" aria-hidden="true">${s.img ? `<img src="${esc(s.img)}" alt="" loading="lazy">` : `<svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice">${SCENES[i] ? SCENES[i]() : ''}</svg>`}</span>
        <span class="sx__shade" aria-hidden="true"></span>
        <span class="sx__mini"><b dir="ltr">${pad(i + 1)}</b><em>${esc(t(s.t))}</em></span>
        <span class="sx__info" id="sxd-${i}"><b dir="ltr">${pad(i + 1)} / ${pad(SD.SERVE.length)}</b><strong>${esc(t(s.t))}</strong><span>${esc(t(s.d))}</span></span>
        <span class="sx__bar" aria-hidden="true"><i></i></span>
      </button>`).join('');
    const panels = $$('.sx', root);
    root.addEventListener('click', e => { const b = e.target.closest('.sx'); if (b) { open(+b.dataset.i); restart() } });
    /* hover intent on desktop */
    let hv = 0;
    root.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.sx'); if (!b) return; clearTimeout(hv); hv = setTimeout(() => open(+b.dataset.i), 220) });
    root.addEventListener('pointerenter', () => { hover = true; root.classList.add('held') });
    root.addEventListener('pointerleave', () => { hover = false; clearTimeout(hv); root.classList.remove('held'); restart() });
    /* depth: layers follow the pointer inside the open panel */
    root.addEventListener('pointermove', e => {
      const p = panels[cur], r = p.getBoundingClientRect();
      p.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      p.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) restart() }, { threshold: .3 }).observe(root);
    if (!reduce) drop(panels[0], true);
  }
  function drop(p, first) {
    const G = window.gsap; if (!G || reduce) return;
    const pk = $$('.sx__pk', p);
    G.fromTo(pk, { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .07, ease: 'back.out(1.4)', delay: first ? .2 : .25 });
    G.fromTo($$('.sx__info > *', p), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .06, ease: 'power3.out', delay: .3 });
  }
  function open(i) {
    if (i === cur) return;
    const panels = $$('.sx', root);
    panels[cur].classList.remove('on'); panels[cur].setAttribute('aria-expanded', 'false');
    panels[cur].style.setProperty('--mx', 0); panels[cur].style.setProperty('--my', 0);
    cur = i; panels[i].classList.add('on'); panels[i].setAttribute('aria-expanded', 'true');
    drop(panels[i]);
  }
  function restart() {
    clearInterval(timer);
    const bar = $('.sx.on .sx__bar i', root); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '' }
    if (reduce) return;
    timer = setInterval(() => { if (!inView || hover || document.hidden) return; open((cur + 1) % SD.SERVE.length); restart() }, 4200);
  }
  return { build };
})();
