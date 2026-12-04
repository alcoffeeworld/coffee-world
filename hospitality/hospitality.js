(() => {
'use strict';
const D = window.HD, L = window.LANG === 'en' ? 'en' : 'ar', AR = L === 'ar';
const t = v => Array.isArray(v) ? (AR ? v[0] : v[1]) : (v == null ? '' : v);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG = window.HOSP_CONFIG || {}, SITE = window.SITE_CONFIG || {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- static texts, brand, language switch ---------- */
if (!AR) {
  $$('[data-t]').forEach(el => { const v = D.EN[el.dataset.t]; if (v) el.textContent = v });
  const m = $('meta[name=description]'); if (m) m.content = 'Hospitality and operating supplies for hotels, resorts, serviced apartments and residential operators: rooms, personal care, hospitality, textiles, apartments, housekeeping, with customisation and organised continuous supply';
  $('#nav').setAttribute('aria-label', 'Page sections'); $('.brand').setAttribute('aria-label', 'Home'); $('#privClose').setAttribute('aria-label', 'Close'); $('#spRail').setAttribute('aria-label', 'Spaces');
}
const BRAND = AR ? (CFG.brandAr || CFG.brandEn || '') : (CFG.brandEn || CFG.brandAr || '');
$$('[data-brand]').forEach(el => el.textContent = BRAND);
{
  const a = $('#lang'), other = AR ? 'en' : 'ar';
  a.textContent = AR ? 'English' : 'العربية'; a.lang = other; a.hreflang = other;
  const u = new URL(location.href); u.searchParams.set('lang', other); u.hash = ''; a.href = u.pathname + u.search;
  a.addEventListener('click', () => { try { localStorage.setItem('hosp-lang', other) } catch (e) {} });
}
$('#yr').textContent = new Date().getFullYear();
/* icons on the fixed buttons */
[['.hdr__cta', 'share'], ['#exploreBtn', 'explore'], ['.hero .btn--ghost', 'share'], ['#lang', 'globe'], ['#dtAsk', 'plus']].forEach(([q, n]) => { const el = $(q); if (el) el.insertAdjacentHTML('afterbegin', window.HUI.ic(n)) });
{ const ar = $('#dtAsk .arrow'); if (ar) ar.outerHTML = '' }
/* headline words for the reveal */
{ const h = $('#hero-t'); h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ') }

/* ---------- header ---------- */
{
  const h = $('#hdr'), on = () => h.classList.toggle('on', scrollY > 24);
  addEventListener('scroll', on, { passive: true }); on();
  const b = $('#menu'), n = $('#nav');
  b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); n.classList.toggle('open', o) });
  n.addEventListener('click', e => { if (e.target.closest('a')) { b.setAttribute('aria-expanded', 'false'); n.classList.remove('open') } });
  const links = $$('a', n), map = { story: 0, details: 2, scale: 3, how: 4, quote: 4 };
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const k = map[e.target.id]; links.forEach((l, i) => i === k ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')) }), { rootMargin: '-45% 0px -50% 0px' });
  ['story', 'details', 'scale', 'how', 'quote'].forEach(id => $('#' + id) && io.observe($('#' + id)));
}

/* ---------- sections ---------- */
window.HOTEL && window.HOTEL.build();
window.DETAILS && window.DETAILS.build();
window.BEYOND && window.BEYOND.build();
window.SCALE && window.SCALE.build();
window.PROCESS && window.PROCESS.build();
/* "explore" and the spaces link: on desktop they move the pinned camera instead of jumping */
document.addEventListener('click', e => { const a = e.target.closest('a[href="#spaces"]'); if (a && window.HOTEL) { e.preventDefault(); window.HOTEL.goSpaces() } });

/* ---------- quote form: three short steps ---------- */
const F = D.FORM, fT = k => esc(t(F[k]));
const CATS = D.SPACES.map(s => t(s.t));
let calc = null;
$('#qf').innerHTML = `
  <ol class="qf__steps" aria-hidden="true"><li class="on"><b>1</b>${fT('s1')}</li><li><b>2</b>${fT('s2')}</li><li><b>3</b>${fT('s3')}</li></ol>
  <fieldset class="qf__step on" data-s="0"><legend class="vh">${fT('s1')}</legend>
    <div class="fld fld--w"><label for="f-facility">${fT('facility')} <em>*</em></label><input class="inp" id="f-facility" autocomplete="organization" maxlength="160" data-req></div>
    <div class="fld"><label for="f-ftype">${fT('ftype')} <em>*</em></label><select class="inp" id="f-ftype" data-req><option value="">${fT('choose')}</option>${F.types.map(x => `<option>${esc(t(x))}</option>`).join('')}</select></div>
    <div class="fld"><label for="f-rooms">${fT('rooms')}</label><input class="inp" id="f-rooms" type="number" min="1" max="100000" inputmode="numeric" dir="ltr"></div>
    <div class="fld"><label for="f-country">${fT('country')} <em>*</em></label><input class="inp" id="f-country" autocomplete="country-name" maxlength="80" data-req></div>
    <div class="fld"><label for="f-city">${fT('city')}</label><input class="inp" id="f-city" autocomplete="address-level2" maxlength="80"></div>
  </fieldset>
  <fieldset class="qf__step" data-s="1"><legend class="vh">${fT('s2')}</legend>
    <fieldset class="fld fld--w" id="f-cats"><legend>${fT('cats')} <em>*</em></legend><div class="chips">${CATS.map((c, i) => `<label class="chip"><input type="checkbox" name="cat" value="${i}"><span>${window.HUI.ic(window.HUI.SPACE[i])}${esc(c)}</span></label>`).join('')}</div></fieldset>
    <div class="calc fld--w" id="f-goal" hidden><div><b>${esc(t(['هدف التطوير', 'Development goal']))}</b><pre id="f-goal-t"></pre></div><button type="button" class="linkbtn" id="f-goal-x">${fT('calcX')}</button></div>
    <div class="calc fld--w" id="f-calc" hidden><div><b>${fT('calc')}</b><pre id="f-calc-t"></pre></div><button type="button" class="linkbtn" id="f-calc-x">${fT('calcX')}</button></div>
    <div class="fld fld--w"><label for="f-qty">${fT('qty')}</label><input class="inp" id="f-qty" placeholder="${fT('qtyPh')}" maxlength="300"></div>
    <fieldset class="fld fld--w"><legend>${fT('supply')}</legend><div class="seg">${F.supplyV.map((x, i) => `<label><input type="radio" name="supply" value="${i}"${i === 3 ? '' : ''}><span>${window.HUI.ic(window.HUI.SUPPLY[i])}${esc(t(x))}</span></label>`).join('')}</div></fieldset>
    <div class="fld"><label for="f-custom">${fT('custom')}</label><input class="inp" id="f-custom" placeholder="${fT('customPh')}" maxlength="600"></div>
    <div class="fld"><label for="f-date">${fT('date')}</label><input class="inp" id="f-date" type="month" dir="ltr"></div>
    <div class="fld fld--w"><span class="fl" id="f-files-l">${fT('files')}</span><label class="drop" for="f-files"><input type="file" id="f-files" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.zip" aria-labelledby="f-files-l"><strong>${fT('pick')}</strong><small>${fT('filesHint')}</small></label><ul class="files" id="fileList"></ul></div>
  </fieldset>
  <fieldset class="qf__step" data-s="2"><legend class="vh">${fT('s3')}</legend>
    <div class="fld"><label for="f-name">${fT('name')} <em>*</em></label><input class="inp" id="f-name" autocomplete="name" maxlength="120" data-req></div>
    <div class="fld"><label for="f-email">${fT('email')} <em>*</em></label><input class="inp" id="f-email" type="email" autocomplete="email" inputmode="email" dir="ltr" maxlength="160"></div>
    <div class="fld fld--w"><label for="f-phone">${fT('phone')}</label><input class="inp" id="f-phone" type="tel" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="+966" maxlength="24"><small>${fT('phoneHint')}</small></div>
    <div class="fld fld--w"><label for="f-notes">${fT('notes')}</label><textarea class="inp" id="f-notes" maxlength="2000"></textarea></div>
    <label class="check fld--w"><input type="checkbox" id="f-ok"><span>${fT('consent')}</span></label>
  </fieldset>
  <div class="status" id="status" tabindex="-1" aria-live="polite"></div>
  <div class="qf__foot"><button type="button" class="linkbtn" id="qBack" hidden>${fT('back')}</button><button type="button" class="btn" id="qNext">${fT('next')} <span class="arrow">→</span></button><button type="submit" class="btn" id="qSend" hidden>${window.HUI.ic('send')}${fT('submit')}</button></div>`;
{
  const f = $('#qf'), st = $('#status'); let step = 0;
  const steps = $$('.qf__step', f), dots = $$('.qf__steps li', f);
  $('#f-files').addEventListener('change', e => { $('#fileList').innerHTML = [...e.target.files].map(x => `<li>${esc(x.name)}</li>`).join('') });
  const clearErr = () => { $$('.err', f).forEach(w => { w.classList.remove('err'); w.querySelector('.e')?.remove() }); $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid')) };
  const err = (el, msg) => { const w = el.closest('.fld') || el.closest('.check'); w.classList.add('err'); const s = document.createElement('span'); s.className = 'e'; s.textContent = msg; w.appendChild(s); if (el.setAttribute) el.setAttribute('aria-invalid', 'true') };
  function check(k) {
    clearErr(); let bad = null; const mark = (el, m) => { err(el, m); bad = bad || el };
    $$('[data-req]', steps[k]).forEach(el => { if (!el.value.trim()) mark(el, t(F.req)) });
    if (k === 1 && !$$('[name=cat]:checked', f).length) mark($('#f-cats input'), t(F.needCat));
    if (k === 2) {
      const em = $('#f-email'); if (!em.value.trim()) mark(em, t(F.req)); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) mark(em, t(F.badEmail));
      const ph = $('#f-phone'); if (ph.value.trim() && !/^\+?\d[\d\s-]{6,}$/.test(ph.value.trim())) mark(ph, t(F.badPhone));
      if (!$('#f-ok').checked) mark($('#f-ok'), t(F.needConsent));
    }
    if (bad) bad.focus();
    return !bad;
  }
  function goStep(k) {
    step = k;
    steps.forEach((s, i) => s.classList.toggle('on', i === k)); dots.forEach((d, i) => { d.classList.toggle('on', i === k); d.classList.toggle('done', i < k) });
    $('#qBack').hidden = k === 0; $('#qNext').hidden = k === 2; $('#qSend').hidden = k !== 2;
    st.innerHTML = '';
    const first = steps[k].querySelector('input:not([type=checkbox]):not([type=radio]),select'); if (first && document.activeElement && f.contains(document.activeElement)) first.focus({ preventScroll: true });
    if (!reduce) steps[k].animate([{ opacity: 0, transform: `translateX(${AR ? -18 : 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  $('#qNext').addEventListener('click', () => { if (check(step)) goStep(step + 1) });
  $('#qBack').addEventListener('click', () => { clearErr(); goStep(step - 1) });
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && step < 2 && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); $('#qNext').click() } });

  /* simulation results from section 04 */
  const setCalc = c => { calc = c; $('#f-calc').hidden = !c; $('#f-calc-t').textContent = c ? c.text : ''; if (c && c.rooms && !$('#f-rooms').value) $('#f-rooms').value = c.rooms; if (c) { const idx = { opening: 0, periodic: 2, seasonal: 3, expansion: 4 }[c.modelKey]; const r = $$('[name=supply]', f)[idx]; if (r) r.checked = true } };
  document.addEventListener('hosp:calc', e => setCalc(e.detail));
  $('#f-calc-x').addEventListener('click', () => setCalc(null));
  /* the goal picked in Beyond Supply */
  let goal = '';
  const setGoal = g => { goal = g || ''; $('#f-goal').hidden = !goal; $('#f-goal-t').textContent = goal };
  $('#f-goal-x').addEventListener('click', () => setGoal(''));
  document.addEventListener('click', e => { const a = e.target.closest('[data-goal]'); if (a && window.BEYOND) setGoal(window.BEYOND.goal(+a.dataset.goal)) });
  /* links that prefill: a space's category, or the customisation chosen in the studio */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cat],[data-cust]'); if (!a) return;
    const tick = i => { const c = $$('[name=cat]', f)[i]; if (c) c.checked = true };
    if (a.dataset.cat != null) tick(+a.dataset.cat);
    if (a.dataset.cust != null && window.DETAILS) { const s = window.DETAILS.state(); tick(+a.dataset.cust); const c = $('#f-custom'); c.value = `${s.product} — ${s.opts}`.slice(0, 600) }
  });

  f.addEventListener('submit', e => {
    e.preventDefault();
    for (let k = 0; k < 3; k++) if (!check(k)) { goStep(k); check(k); return }
    const v = id => $('#' + id).value.trim();
    const cats = $$('[name=cat]:checked', f).map(c => CATS[+c.value]);
    const sup = $('[name=supply]:checked', f), supply = sup ? t(F.supplyV[+sup.value]) : '';
    const files = [...$('#f-files').files].map(x => x.name).join(', ');
    const d = { facility: v('f-facility'), ftype: v('f-ftype'), rooms: v('f-rooms'), country: v('f-country'), city: v('f-city'), cats: cats.join('، '), qty: v('f-qty'), supply, custom: v('f-custom'), date: v('f-date'), files, name: v('f-name'), email: v('f-email'), phone: v('f-phone'), notes: v('f-notes') };
    const hasDb = !!(SITE.supabaseUrl && SITE.supabaseAnonKey), hasMail = !!SITE.web3formsKey;
    if (!hasDb && !hasMail) { st.innerHTML = `<p class="warn">${fT('off')}</p>`; st.focus(); return }
    const btn = $('#qSend'), old = btn.innerHTML; btn.disabled = true; btn.innerHTML = window.HUI.ic('send') + esc(t(F.sending));
    /* the admin inbox shows the notes in full, so the key facts lead them (labels in Arabic, like the inbox) */
    const head = [['هدف التطوير', goal], ['المنشأة', d.facility], ['النوع', d.ftype], ['الغرف', d.rooms], ['نوع التوريد', d.supply], ['الهاتف', d.phone], ['الموعد المستهدف', d.date], ['الملفات', d.files && `${d.files} (أُرفقت أسماؤها فقط، اطلبها من العميل)`]].filter(x => x[1]).map(([k, x]) => `${k}: ${x}`).join('\n');
    const notes = [head, d.custom && `التخصيص: ${d.custom}`, d.notes && `ملاحظات العميل:\n${d.notes}`, calc && `${t(F.calc)}:\n${calc.text}`].filter(Boolean).join('\n\n').slice(0, 3900);
    const jobs = [];
    if (hasDb) {
      /* the same inbox as the rest of the site (admin > messages) */
      const row = { purpose: 'supply', name: d.name, contact: d.email, via: 'email', notes: notes || null,
        details: { kind: 'hospitality', source: 'hospitality-landing', lang: L, goal: goal || undefined, item: d.cats, qty: d.qty, dest: [d.city, d.country].filter(Boolean).join('، '), company: d.facility, facility_type: d.ftype, rooms: d.rooms, supply_type: d.supply, customization: d.custom, target_date: d.date, phone: d.phone, files: d.files, simulation: calc ? calc.text : '' } };
      jobs.push(fetch(SITE.supabaseUrl.replace(/\/$/, '') + '/rest/v1/messages', { method: 'POST', headers: { apikey: SITE.supabaseAnonKey, Authorization: 'Bearer ' + SITE.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(r => { if (!r.ok) throw new Error('db ' + r.status) }));
    }
    if (hasMail) {
      const lines = [['هدف التطوير', goal], ['المنشأة', d.facility], ['نوع المنشأة', d.ftype], ['عدد الغرف', d.rooms], ['الموقع', [d.city, d.country].filter(Boolean).join('، ')], ['الفئات', d.cats], ['الكميات', d.qty], ['نوع التوريد', d.supply], ['التخصيص', d.custom], ['الموعد المستهدف', d.date], ['الملفات', d.files], ['الاسم', d.name], ['البريد', d.email], ['الهاتف', d.phone], ['ملاحظات', d.notes], ['المحاكاة', calc ? calc.text : '']];
      const body = { access_key: SITE.web3formsKey, subject: `طلب ضيافة جديد من ${d.facility}`, from_name: BRAND || 'Hospitality', replyto: d.email };
      lines.forEach(([k, x]) => { if (x) body[k] = x });
      jobs.push(fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).then(j => { if (!j.success) throw new Error(j.message || 'mail') }));
    }
    /* the confirmation only appears once a delivery has actually succeeded */
    Promise.allSettled(jobs).then(rs => {
      btn.disabled = false; btn.innerHTML = old;
      if (rs.some(r => r.status === 'fulfilled')) { f.reset(); $('#fileList').innerHTML = ''; setCalc(null); setGoal(''); goStep(0); st.innerHTML = `<p class="ok">${fT('ok')}</p>` }
      else st.innerHTML = `<p class="bad">${fT('bad')}</p>`;
      st.focus();
    });
  });
}

/* ---------- direct contact and footer: only real, configured details ---------- */
{
  const wa = String(CFG.whatsapp || '').replace(/\D/g, ''), em = String(CFG.email || '').trim(), d = $('#direct');
  const btns = [];
  if (wa) btns.push(`<a class="btn btn--ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">${window.HUI.ic('chat')}${fT('whatsapp')}</a>`);
  if (em) btns.push(`<a class="btn btn--ghost" href="mailto:${esc(em)}">${window.HUI.ic('mail')}${fT('emailBtn')}</a>`);
  if (btns.length) { d.innerHTML = `<span>${fT('direct')}</span>` + btns.join(''); d.hidden = false }
  const H = window.HOTEL;
  if (H) $('#qtArt').innerHTML = `<svg viewBox="-260 -150 520 170" aria-hidden="true"><ellipse cx="0" cy="6" rx="240" ry="16" fill="url(#hPlinth)"/>${[['towels', -170, 1.1], ['robe', -70, 1.25], ['kit', 40, 1], ['shampoo', 120, 1.1], ['slippers', 190, .9]].map(([n, x, s], i) => `<g class="qa" style="--i:${i}">${H.icon(n, x, 0, s)}</g>`).join('')}</svg>`;
  const FL = [['#spaces', D.EN['nav.spaces'], 'المساحات'], ['#details', D.EN['nav.details'], 'التفاصيل والتخصيص'], ['#beyond', D.EN['nav.beyond'], 'ما بعد التوريد'], ['#scale', D.EN['nav.scale'], 'الكميات والتوريد'], ['#how', D.EN['nav.how'], 'آلية التعامل'], ['#quote', 'Quote request', 'طلب عرض سعر']];
  $('#fLinks').innerHTML = FL.map(([h, en, ar]) => `<li><a href="${h}">${esc(AR ? ar : en)}</a></li>`).join('');
  const cl = [];
  if (em) cl.push(`<li><a href="mailto:${esc(em)}" dir="ltr">${esc(em)}</a></li>`);
  if (wa) cl.push(`<li><a href="https://wa.me/${wa}" target="_blank" rel="noopener" dir="ltr">+${wa}</a></li>`);
  const soc = CFG.social || {}, SN = { instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X', tiktok: 'TikTok' };
  Object.entries(soc).forEach(([k, u]) => { if (u && /^https:\/\//.test(u)) cl.push(`<li><a href="${esc(u)}" target="_blank" rel="noopener">${SN[k] || esc(k)}</a></li>`) });
  cl.push(`<li><a href="#quote">${esc(t(['نموذج طلب عرض السعر', 'Quote request form']))}</a></li>`);
  $('#fContactList').innerHTML = cl.join('');
}
/* privacy dialog */
{
  const dlg = $('#priv');
  $('#privBody').innerHTML = D.PRIVACY.map(p => `<h3>${esc(t(p[0]))}</h3><p>${esc(t(p[1]))}</p>`).join('');
  $('#privOpen').addEventListener('click', () => dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''));
  $('#privClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
}

/* ---------- motion ---------- */
function motion() {
  const G = window.gsap, ST = window.ScrollTrigger, root = document.documentElement;
  root.classList.remove('pre');
  if (!G || !ST) { root.classList.add('no-motion'); window.HOTEL && window.HOTEL.motion(null, null); return }
  G.registerPlugin(ST);
  if (reduce) root.classList.add('no-motion');
  window.HOTEL && window.HOTEL.motion(G, ST);
  window.DETAILS && window.DETAILS.motion(G, ST);
  window.BEYOND && window.BEYOND.motion(G, ST);
  window.SCALE && window.SCALE.motion(G, ST);
  window.PROCESS && window.PROCESS.motion(G, ST);
  if (!reduce) {
    G.from('.hero h1 .w > span', { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: .09, delay: .25 });
    G.from(['.hero__lead', '.hero__tag', '.hero__copy .row', '.hero__cue'], { y: 22, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .12, delay: .75 });
    G.from('.hero__frame,.hero__art', { opacity: 0, duration: 1.4, ease: 'power2.out' });
    $$('.dt__head,.sc__head,.pw__head,.qt__side>*').forEach(el => G.from(el, { y: 36, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
    G.from('.qa', { y: 50, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#qtArt', start: 'top 92%' } });
  }
  addEventListener('load', () => ST.refresh());
  setTimeout(() => ST.refresh(), 800);
}
if (window.gsap) motion(); else addEventListener('load', motion);
})();
