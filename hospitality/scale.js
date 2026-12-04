/* Section 04: from one room to a portfolio. The architecture grows with the number of rooms (one room, a floor,
   a hotel, a group of properties), lit windows follow occupancy, and the supply stack grows with the estimate.
   The simulation is illustrative: every consumption rate is a starting value the visitor edits, never a standard. */
window.SCALE = (function () {
  'use strict';
  const D = window.HD, S = D.SCALE, AR = window.LANG !== 'en';
  const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const FONT = "'IBM Plex Sans Arabic',Inter,sans-serif";
  const V = Object.fromEntries(S.inputs.map(i => [i.k, i.v]));
  const RATE = Object.fromEntries(S.rates.map(r => [r.k, r.v]));
  let model = 'periodic', level = '', lastHtml = '';

  /* stable pseudo-random so the same windows stay lit while occupancy changes */
  const rnd = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) };
  function calc() {
    const rn = V.rooms * V.occ / 100 * V.days, to = rn / Math.max(.5, V.los), gn = rn * V.gpr, gs = to * V.gpr;
    const base = { rn, to, gn, gs };
    return { rn, to, gn, gs, items: S.rates.map(r => ({ ...r, est: RATE[r.k] * base[r.b] })) };
  }
  function levelOf(n) { return n <= 1 ? 'one' : n <= 24 ? 'floor' : n <= 260 ? 'hotel' : 'group' }

  /* frontal elevations in a 1000 x 600 scene */
  function bld(x, by, cols, floors, rooms, seed, o = {}) {
    const ww = o.ww || 16, wh = o.wh || 20, gx = o.gx || 8, gy = o.gy || 10, pad = 14;
    const W = cols * (ww + gx) - gx + pad * 2, H = floors * (wh + gy) - gy + pad * 2 + 18;
    let s = `<g class="bd" style="--d:${o.d || 0}s"><rect x="${x}" y="${by - H}" width="${W}" height="${H}" fill="url(#hTravF)"/><rect x="${x}" y="${by - H}" width="${W}" height="${H}" fill="url(#hWallShade)"/><rect x="${x - 4}" y="${by - H - 6}" width="${W + 8}" height="8" fill="#cfc1a9"/>`;
    let k = 0;
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      if (k >= rooms) break;
      const lit = rnd(seed + k) < V.occ / 100;
      s += `<rect class="win${lit ? ' lit' : ''}" style="--w:${(k % 60) * 12}ms" x="${x + pad + c * (ww + gx)}" y="${by - pad - 18 - (f + 1) * (wh + gy) + gy}" width="${ww}" height="${wh}" rx="2"/>`;
      k++;
    }
    s += `<rect x="${x + W / 2 - 14}" y="${by - 18}" width="28" height="18" fill="#303941"/></g>`;
    return { s, W, H };
  }
  function crates(total, x, by) {
    const n = Math.max(1, Math.min(28, Math.round(Math.log10(Math.max(10, total)) * 5 - 4)));
    let s = '', k = 0;
    for (let row = 0; k < n; row++) { const per = Math.max(1, 7 - row); for (let c = 0; c < per && k < n; c++, k++) s += `<g class="cr" style="--c:${k * 30}ms"><rect x="${x + c * 26 + row * 13}" y="${by - (row + 1) * 22}" width="24" height="20" rx="2" fill="#e2d4bd"/><rect x="${x + c * 26 + row * 13 + 10}" y="${by - (row + 1) * 22}" width="4" height="20" fill="#cdbb9f"/></g>` }
    return s;
  }
  function scene(r) {
    const n = V.rooms, lv = levelOf(n), GY = 520;
    let s = `<rect width="1000" height="600" fill="url(#hSky)"/><rect y="${GY}" width="1000" height="80" fill="#e8dfd0"/><path d="M0 ${GY}H1000" stroke="#d9cbb5" stroke-width="2"/>`;
    let x0 = 0, w = 0;
    if (lv === 'one') {
      /* a single room, opened like the first space of the hotel */
      s += `<g class="bd"><rect x="400" y="300" width="220" height="220" fill="#3b4650"/><rect x="410" y="310" width="200" height="200" fill="#efe6d8"/><path d="M410 510L450 470H570L610 510Z" fill="#d1b089"/><path d="M410 310L450 350V470L410 510Z" fill="#e6dccb"/><path d="M610 310L570 350V470L610 510Z" fill="#e0d5c3"/><rect x="450" y="350" width="120" height="120" fill="#ece3d4"/><rect x="460" y="420" width="76" height="34" rx="4" fill="#fbf9f5"/><rect x="456" y="450" width="84" height="12" fill="#8c6546"/><rect x="462" y="408" width="30" height="14" rx="6" fill="#fff"/><rect x="498" y="408" width="30" height="14" rx="6" fill="#fff"/><rect x="545" y="365" width="20" height="40" fill="url(#hView)"/></g>`;
      x0 = 400; w = 220;
    } else if (lv === 'floor') {
      const ww = Math.min(40, 560 / n - 14), W = n * (ww + 14) - 14 + 28; const b = bld(500 - W / 2, GY, n, 1, n, 3, { ww, wh: ww * 1.3, gx: 14 }); s += b.s; x0 = 500 - b.W / 2; w = b.W;
    } else if (lv === 'hotel') {
      const cols = Math.min(18, Math.max(6, Math.ceil(Math.sqrt(n * 1.5)))), floors = Math.ceil(n / cols);
      const sc = Math.min(1, 420 / (floors * 22 + 40)), ww = 16 * sc, wh = 18 * sc;
      const W = cols * (ww + 6 * sc) + 28; const b = bld(500 - W / 2, GY, cols, floors, n, 7, { ww, wh, gx: 6 * sc, gy: 4 * sc }); s += b.s; x0 = 500 - b.W / 2; w = b.W;
    } else {
      const count = Math.min(6, Math.ceil(n / 200)), per = Math.ceil(n / count);
      const cols = Math.min(12, Math.max(6, Math.ceil(Math.sqrt(per * 1.2)))), floors = Math.ceil(per / cols);
      const sc = Math.min(.8, 380 / (floors * 20 + 40)), unit = (12 * sc + 4 * sc), W = cols * unit + 28, gap = 26;
      const tot = count * W + (count - 1) * gap, scl = Math.min(1, 900 / tot);
      s += `<g transform="translate(${500 - tot * scl / 2} ${GY}) scale(${scl}) translate(0 ${-GY})">`;
      for (let b = 0; b < count; b++) { const r2 = Math.min(per, n - b * per), bb = bld(b * (W + gap), GY, cols, Math.ceil(r2 / cols), r2, 11 + b * 97, { ww: 12 * sc, wh: 16 * sc, gx: 4 * sc, gy: 4 * sc, d: b * .08 }); s += bb.s }
      s += '</g>'; x0 = 500 - tot * scl / 2; w = tot * scl;
    }
    /* the chosen supply model adds its own sign to the scene */
    const right = Math.min(960, x0 + w + 30), left = Math.max(40, x0 - 190);
    if (model === 'opening') s += `<g class="mdl"><path d="M${right + 20} ${GY}V${GY - 300}M${right + 20} ${GY - 300}H${right - 120}M${right + 20} ${GY - 300}l40 30" stroke="#F45124" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${right - 100} ${GY - 300}v60" stroke="#303941" stroke-width="2"/><rect x="${right - 114}" y="${GY - 240}" width="28" height="22" fill="#e2d4bd"/></g>`;
    if (model === 'seasonal') s += `<g class="mdl"><circle cx="${right + 10}" cy="120" r="34" fill="#f6c76b"/><circle cx="${right + 10}" cy="120" r="54" fill="#f6c76b" opacity=".25"/></g>`;
    if (model === 'expansion') s += `<g class="mdl">${[0, 1].map(i => `<rect x="${right + i * 70}" y="${GY - 160 + i * 40}" width="58" height="${160 - i * 40}" fill="none" stroke="#303941" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 6"/>`).join('')}<path d="M${right + 30} ${GY - 190}v-30M${right + 15} ${GY - 205}h30" stroke="#F45124" stroke-width="5" stroke-linecap="round"/></g>`;
    const total = r.items.reduce((a, b) => a + b.est, 0);
    s += `<g transform="translate(${left} 0)">${crates(total, 0, GY)}</g>`;
    if (model === 'periodic') s += `<g class="mdl"><path d="M${left + 60} ${GY - 150}a54 26 0 1 1 -1 0" fill="none" stroke="#F45124" stroke-width="3" stroke-dasharray="4 7"/><circle r="6" fill="#F45124"><animateMotion dur="5s" repeatCount="indefinite" path="M${left + 60} ${GY - 150}a54 26 0 1 1 -1 0"/></circle></g>`;
    const lvT = { one: S.ui.one, floor: S.ui.floor, hotel: S.ui.hotel, group: S.ui.group }[lv];
    const lvI = { one: 'bed', floor: 'layers', hotel: 'explore', group: 'expand' }[lv], lx = AR ? 1000 - 34 : 34, lw = String(t(lvT)).length * 12 + 46, d = AR ? -1 : 1;
    s += `<g class="sc__lvl">${window.HUI.draw(lvI, lx + d * 15, 46, 30)}<text x="${lx + d * 42}" y="55" text-anchor="${AR ? 'end' : 'start'}" font-family="${FONT}" font-size="24" font-weight="600" fill="#303941" stroke="#eef5f5" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${esc(t(lvT))}</text><rect x="${AR ? lx - lw : lx}" y="70" width="${lw.toFixed(1)}" height="3" rx="1.25" fill="#F45124"/></g>`;
    return { s, lv };
  }

  function render() {
    const r = calc(), vis = $('#scVis');
    const { s, lv } = scene(r);
    const changed = lv !== level; level = lv;
    if (s !== lastHtml) { vis.innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet" class="${changed ? 'grow' : ''}" role="img" aria-label="${esc(t(S.ui.title))}">${s}</svg>`; lastHtml = s }
    $('#scRn').textContent = nf.format(r.rn); $('#scTo').textContent = nf.format(r.to); $('#scGn').textContent = nf.format(r.gn);
    r.items.forEach(it => { const el = $(`#est-${it.k}`); if (el) el.textContent = nf.format(it.est) });
    $('#scDays').textContent = nf.format(V.days);
    return r;
  }
  function build() {
    const root = $('#scale'); if (!root) return;
    $('#scModels').innerHTML = S.models.map(m => `<button type="button" role="radio" aria-checked="${m.k === model}" data-m="${m.k}"><b>${window.HUI.ic(window.HUI.MODEL[m.k])}${esc(t(m.t))}</b><span>${esc(t(m.d))}</span></button>`).join('');
    $('#scIn').innerHTML = S.inputs.map(i => `<div class="si"><label for="r-${i.k}">${esc(t(i.t))}</label><div class="si__row"><input type="range" id="r-${i.k}" min="${i.min}" max="${i.max}" step="${i.step}" value="${i.v}" data-k="${i.k}" aria-describedby="n-${i.k}"><span class="si__num"><input type="number" id="n-${i.k}" min="${i.min}" max="${i.max}" step="${i.step}" value="${i.v}" data-k="${i.k}" inputmode="decimal" aria-label="${esc(t(i.t))}">${i.u ? `<em>${i.u}</em>` : ''}</span></div></div>`).join('');
    $('#scOut').innerHTML = `<div><span>${esc(t(S.out.rn))}</span><b id="scRn" dir="ltr">0</b></div><div><span>${esc(t(S.out.to))}</span><b id="scTo" dir="ltr">0</b></div><div><span>${esc(t(S.out.gn))}</span><b id="scGn" dir="ltr">0</b></div>`;
    $('#scRates').innerHTML = `<summary>${esc(t(S.ui.rates))}</summary><table><thead><tr><th scope="col">${esc(t(S.ui.product))}</th><th scope="col">${esc(t(S.ui.rate))}</th><th scope="col">${esc(t(S.ui.est))} · <span id="scDays" dir="ltr"></span> ${AR ? 'يوم' : 'days'}</th></tr></thead><tbody>${S.rates.map(r => `<tr><th scope="row">${esc(t(r.t))}</th><td><input type="number" min="0" max="50" step=".1" value="${r.v}" data-rate="${r.k}" aria-label="${esc(t(r.t))} — ${esc(t(S.basis[r.b]))}"><small>${esc(t(S.basis[r.b]))}</small></td><td><b id="est-${r.k}" dir="ltr">0</b></td></tr>`).join('')}</tbody></table>`;
    $('#scNote').textContent = t(S.ui.note);
    $('#scAdd').innerHTML = `${window.HUI.ic('calc')}${esc(t(S.ui.add))}`;
    root.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.k) { const i = S.inputs.find(x => x.k === el.dataset.k); let v = parseFloat(el.value); if (isNaN(v)) return; v = Math.max(i.min, Math.min(i.max, v)); V[i.k] = v; const other = el.type === 'range' ? $('#n-' + i.k) : $('#r-' + i.k); if (other) other.value = v; stopIntro(); render() }
      if (el.dataset.rate) { const v = parseFloat(el.value); RATE[el.dataset.rate] = isNaN(v) ? 0 : Math.max(0, v); render() }
    });
    $('#scModels').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; model = b.dataset.m; $$('#scModels [data-m]').forEach(x => x.setAttribute('aria-checked', String(x === b))); lastHtml = ''; render() });
    $('#scAdd').addEventListener('click', () => {
      const r = calc(), m = S.models.find(x => x.k === model);
      const lines = [`${t(S.inputs[0].t)}: ${V.rooms}`, `${t(S.inputs[1].t)}: ${V.occ}%`, `${t(S.inputs[2].t)}: ${V.los}`, `${t(S.inputs[3].t)}: ${V.days}`, `${t(S.inputs[4].t)}: ${V.gpr}`, `${t(S.out.rn)}: ${nf.format(r.rn)}`, `${t(S.out.to)}: ${nf.format(r.to)}`, ...r.items.map(it => `${t(it.t)}: ${nf.format(it.est)} (${RATE[it.k]} ${t(S.basis[it.b])})`)];
      document.dispatchEvent(new CustomEvent('hosp:calc', { detail: { rooms: V.rooms, model: t(m.t), modelKey: model, text: lines.join('\n') } }));
      const b = $('#scAdd'); b.innerHTML = `${window.HUI.ic('check')}${esc(t(S.ui.added))}`; setTimeout(() => { b.innerHTML = `${window.HUI.ic('calc')}${esc(t(S.ui.add))}` }, 2600);
    });
    render();
  }
  /* first time in view: one room becomes a floor, then a hotel */
  let introT = 0, introDone = false;
  const stopIntro = () => { introDone = true; cancelAnimationFrame(introT) };
  function intro() {
    if (introDone) return;
    const target = V.rooms, t0 = performance.now(), dur = 3400;
    const step = now => { if (introDone) return; const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const v = Math.max(1, Math.round(Math.exp(Math.log(target) * e))); V.rooms = v; $('#r-rooms').value = v; $('#n-rooms').value = v; render(); if (k < 1) introT = requestAnimationFrame(step); else introDone = true };
    V.rooms = 1; render(); introT = requestAnimationFrame(step);
  }
  function motion(G, ST) {
    if (reduce) return;
    ST.create({ trigger: '#scVis', start: 'top 75%', once: true, onEnter: () => setTimeout(intro, 300) });
  }
  return { build, motion };
})();
