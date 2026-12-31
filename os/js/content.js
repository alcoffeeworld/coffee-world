/* Coffee OS: content calendar in every department's media side (تقويم المحتوى).
   One page: an idea bank to jot ideas down, an editor to develop them, and a month calendar
   to place them by drag and drop. Each department has its own bank and calendar; all of them
   live in the site's one content plan (public.ideas, tagged by department), which the admin
   dashboard also uses. The content department (Media & Growth) can also see every department. */
(function () {
  const S = OS.social; if (!S) return;
  const sb = () => OS.sb, q = OS.q, h = OS.h;
  const STAGES = [['فكرة', '#83919a', 'مكتوبة كبداية'], ['بحث', '#5f8f96', 'نجمع التفاصيل'], ['سكربت', '#b8873a', 'نكتب النص'], ['إنتاج', '#d9460f', 'تصوير وتصميم'], ['جاهز', '#2f7f73', 'جاهز للنشر'], ['منشور', '#2b3a45', 'تم النشر']];
  const SC = Object.fromEntries(STAGES.map(s => [s[0], s[1]]));
  const PL = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['x', 'X'], ['linkedin', 'LinkedIn'], ['outreach', 'تواصل مباشر']];
  const FORMATS = ['ريل', 'فيديو تيك توك', 'بوست صورة', 'كاروسيل', 'ستوري', 'منشور لينكدإن', 'مقال لينكدإن', 'تغريدة', 'ثريد', 'رسالة تواصل', 'زيارة', 'اتصال'];
  const PILLARS = ['من المنشأ', 'من السوق', 'داخل المقهى', 'قصص الناس', 'تعليمي', 'عروض وأخبار'];
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const MAXCHIPS = 3, DEF_H = 10;

  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const weekStart = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 1) % 7); return x; };
  const at = (key, time) => { const [y, m, dd] = key.split('-').map(Number), [hh, mm] = (time || `${DEF_H}:00`).split(':').map(Number); return new Date(y, m - 1, dd, hh || 0, mm || 0).toISOString(); };
  const plat = k => k === 'outreach' ? `<span class="slogo xs" style="--c:#b84732" title="تواصل مباشر" aria-label="تواصل مباشر">${OS.icon('chat')}</span>` : S.logo(k, 'xs');
  const plats = i => (i.platforms || []).map(plat).join('');

  let IDEAS = [];
  const isHub = d => (d.modules || []).includes('content');
  const load = async (d, dep) => {
    let x = sb().from('ideas').select('*').order('created_at', { ascending: false });
    if (!isHub(d)) x = x.eq('department_id', d.id);
    else if (dep === 'mine') x = x.or(`department_id.eq.${d.id},department_id.is.null`);
    else if (dep !== 'all') x = x.eq('department_id', dep);
    const keep = !isHub(d) ? i => i.department_id === d.id : dep === 'mine' ? i => !i.department_id || i.department_id === d.id : dep === 'all' ? () => true : i => i.department_id === dep;
    return (IDEAS = (await q(x)).filter(keep));
  };
  const depOf = i => OS.dept(i.department_id);
  const depTag = i => { const x = depOf(i); return x ? `<span class="ccdep" style="--dc:${h(x.color)}">${h(x.name)}</span>` : ''; };
  const save = async (id, patch) => {
    const r = await q(id ? sb().from('ideas').update(patch).eq('id', id).select().single() : sb().from('ideas').insert(patch).select().single());
    const k = IDEAS.findIndex(x => x.id === r.id); if (k > -1) IDEAS[k] = r; else IDEAS.unshift(r);
    return r;
  };

  // ───────── the page ─────────
  async function page(el, d, ctx) {
    const st = el._st && el._st.d === d.id ? el._st : (el._st = { d: d.id, m: new Date(new Date().getFullYear(), new Date().getMonth(), 1), f: 'all', dep: 'mine' });
    const hub = isHub(d), wide = hub && st.dep !== 'mine';
    st.newDep = hub && st.dep !== 'mine' && st.dep !== 'all' ? st.dep : d.id;
    if (!ctx.cached) { try { await load(d, st.dep); } catch (e) { el.innerHTML = `<div class="sempty">${OS.icon('lock')}<b>تقويم المحتوى غير متاح</b><p>${h(OS.errText(e))}</p></div>`; return; } }
    WIDE = wide;
    const bank = IDEAS.filter(i => !i.scheduled_at && i.stage !== 'منشور');
    const shown = st.f === 'all' ? bank : bank.filter(i => i.stage === st.f);
    const y = st.m.getFullYear(), m = st.m.getMonth();
    const inMonth = IDEAS.filter(i => i.scheduled_at && new Date(i.scheduled_at).getFullYear() === y && new Date(i.scheduled_at).getMonth() === m);
    const deps = hub ? OS.meta.departments.filter(x => !x.archived_at && x.id !== d.id && (x.modules || []).includes('social')) : [];
    el.innerHTML = `<div class="ch tabhead"><div><h3>تقويم المحتوى</h3><p class="muted sm">بنك أفكار وتقويم خاصّان بقسم ${h(d.name)}: اكتب الفكرة، طوّرها، ثم اسحبها إلى يوم النشر.</p></div>
        <div class="acts"><button class="btn pri" data-a="new">${OS.icon('plus')}فكرة جديدة</button></div></div>
      ${hub ? `<div class="ccdeps" role="tablist" aria-label="عرض أفكار"><span class="muted sm">عرض:</span>${[['mine', 'قسمنا', d.color], ['all', 'كل الأقسام', ''], ...deps.map(x => [x.id, x.name, x.color])].map(([k, l, c]) => `<button type="button" role="tab" data-dep="${k}" aria-selected="${st.dep === k}" class="${st.dep === k ? 'on' : ''}">${c ? `<i style="--dc:${h(c)}"></i>` : ''}${h(l)}</button>`).join('')}</div>` : ''}
      <div class="cc">
        <aside class="card ccbank" data-drop="bank" aria-label="بنك الأفكار">
          <div class="ccbh"><h4>بنك الأفكار <span class="num">${bank.length}</span></h4><small class="muted">أفكار بدون موعد · اسحبها إلى التقويم</small></div>
          <form class="ccadd"><input class="inp" id="cc-q" maxlength="200" placeholder="اكتب فكرة سريعة واضغط Enter…" autocomplete="off"><button class="btn pri icon" aria-label="إضافة إلى البنك">${OS.icon('plus')}</button></form>
          ${bank.length ? `<div class="ccf">${[['all', 'الكل', bank.length], ...STAGES.slice(0, 5).map(([s]) => [s, s, bank.filter(i => i.stage === s).length]).filter(x => x[2])].map(([k, l, n]) => `<button type="button" data-f="${h(k)}" class="${st.f === k ? 'on' : ''}">${k !== 'all' ? `<i style="--sc:${SC[k]}"></i>` : ''}${h(l)} <span class="num">${n}</span></button>`).join('')}</div>` : ''}
          <ul class="cclist">${shown.map(card).join('') || `<li class="ccnone">${bank.length ? 'لا أفكار في هذه المرحلة.' : 'البنك فارغ. اكتب أول فكرة في الأعلى، أو أعد فكرة من التقويم بسحبها إلى هنا.'}</li>`}</ul>
        </aside>
        <section class="card ccmain">
          <div class="ccnav"><div class="ccmon"><button type="button" class="btn icon ghost" data-m="-1" aria-label="الشهر السابق">${OS.icon('chev')}</button><b>${MONTHS[m]} ${y}</b><button type="button" class="btn icon ghost ccnext" data-m="1" aria-label="الشهر التالي">${OS.icon('chev')}</button><button type="button" class="btn sm ghost" data-m="0">اليوم</button></div>
            <span class="muted sm">${inMonth.length ? `هذا الشهر: <b class="num">${inMonth.length}</b> مجدولة · <b class="num">${inMonth.filter(i => i.stage === 'منشور').length}</b> منشورة` : 'لا شيء مجدول هذا الشهر بعد'}</span></div>
          <div class="ccdow">${DAYS.map(x => `<span>${x}</span>`).join('')}</div>
          <div class="ccgrid">${grid(y, m)}</div>
          <div class="cclegend">${STAGES.map(([s, c]) => `<span><i style="--sc:${c}"></i>${s}</span>`).join('')}</div>
        </section>
      </div>`;
    bind(el, d, ctx);
  }

  let WIDE = false;
  const card = i => `<li class="ccard" data-i="${i.id}" tabindex="0" style="--sc:${SC[i.stage] || '#83919a'}"><b>${h(i.title)}</b>
    <span class="ccm"><span class="ccst">${h(i.stage)}</span>${i.format ? `<span>${h(i.format)}</span>` : ''}<span class="ccpl">${plats(i)}</span>${i.priority === 1 ? '<span class="cchi">أولوية عالية</span>' : ''}${WIDE ? depTag(i) : ''}</span>${OS.icon('drag', 'ccgrip')}</li>`;
  const chip = i => { const t = new Date(i.scheduled_at); return `<button type="button" class="cchip${i.stage === 'منشور' ? ' pub' : ''}" data-i="${i.id}" style="--sc:${SC[i.stage] || '#83919a'}" title="${h(i.title)} · ${h(i.stage)}${WIDE && depOf(i) ? ' · ' + h(depOf(i).name) : ''}"><time dir="ltr">${WIDE && depOf(i) ? `<i class="ccdd" style="--dc:${h(depOf(i).color)}"></i>` : ''}${hm(t)}</time><span>${h(i.title)}</span></button>`; };

  function grid(y, m) {
    const start = weekStart(new Date(y, m, 1)), tk = dayKey(new Date()), by = {};
    IDEAS.forEach(i => { if (i.scheduled_at) (by[dayKey(new Date(i.scheduled_at))] ||= []).push(i); });
    Object.values(by).forEach(a => a.sort((p, r) => new Date(p.scheduled_at) - new Date(r.scheduled_at)));
    let out = '';
    for (let k = 0; k < 42; k++) {
      const dt = new Date(start); dt.setDate(start.getDate() + k);
      if (k === 35 && dt.getMonth() !== m) break;
      const key = dayKey(dt), its = by[key] || [], more = its.length - MAXCHIPS;
      out += `<div class="ccday${dt.getMonth() !== m ? ' out' : ''}${key === tk ? ' today' : ''}${key < tk ? ' past' : ''}" data-d="${key}">
        <div class="ccdh"><span class="ccdn num">${dt.getDate()}</span><span class="ccdw">${DAYS[k % 7]}</span><button type="button" class="ccplus" data-add="${key}" aria-label="فكرة في ${dt.getDate()} ${MONTHS[dt.getMonth()]}">${OS.icon('plus')}</button></div>
        <div class="ccits">${its.slice(0, more > 0 ? MAXCHIPS - 1 : MAXCHIPS).map(chip).join('')}${more > 0 ? `<button type="button" class="ccmore" data-day="${key}">+${more + 1} أخرى</button>` : ''}</div></div>`;
    }
    return out;
  }

  // ───────── interactions ─────────
  function bind(el, d, ctx) {
    const re = () => page(el, d, Object.assign({}, ctx, { cached: true }));
    const form = OS.$('.ccadd', el);
    form.onsubmit = async e => {
      e.preventDefault(); const inp = OS.$('#cc-q', el), t = inp.value.trim(); if (!t) return inp.focus();
      inp.disabled = true;
      try { await save(null, { title: t, stage: 'فكرة', goal: 'محتوى', department_id: el._st.newDep }); el._st.f = 'all'; await re(); OS.$('#cc-q', el).focus(); OS.toast('أُضيفت إلى بنك الأفكار'); }
      catch (er) { inp.disabled = false; OS.fail(er); }
    };
    el.onclick = e => {
      if (el._dragged) { el._dragged = false; return; }
      const t = e.target;
      const dp = t.closest('[data-dep]'); if (dp) { el._st.dep = dp.dataset.dep; el._st.f = 'all'; return page(el, d, Object.assign({}, ctx, { cached: false })); }
      if (t.closest('[data-a=new]')) return editor({ department_id: el._st.newDep }, re);
      const mb = t.closest('[data-m]'); if (mb) { const v = +mb.dataset.m, s = el._st; s.m = v ? new Date(s.m.getFullYear(), s.m.getMonth() + v, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); return re(); }
      const f = t.closest('[data-f]'); if (f) { el._st.f = f.dataset.f; return re(); }
      const ad = t.closest('[data-add]'); if (ad) return editor({ scheduled_at: at(ad.dataset.add), department_id: el._st.newDep }, re);
      const dm = t.closest('[data-day]'); if (dm) return dayList(dm.dataset.day, re, el._st.newDep);
      const it = t.closest('[data-i]'); if (it) return editor(IDEAS.find(x => x.id === it.dataset.i), re);
    };
    el.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('.ccard')) editor(IDEAS.find(x => x.id === e.target.dataset.i), re); };
    dragging(el, async (id, target) => {
      const i = IDEAS.find(x => x.id === id); if (!i) return;
      let when;
      if (target.dataset.drop === 'bank') { if (!i.scheduled_at) return; when = null; }
      else { const old = i.scheduled_at ? new Date(i.scheduled_at) : null; when = at(target.dataset.d, old ? hm(old) : null); if (when === i.scheduled_at) return; }
      const was = i.scheduled_at; i.scheduled_at = when; re();
      try { await save(i.id, { scheduled_at: when }); OS.toast(when ? `جُدولت في ${OS.fmt.date(when)} · ${hm(new Date(when))}` : 'أُعيدت إلى بنك الأفكار'); }
      catch (er) { i.scheduled_at = was; re(); OS.fail(er); }
    });
  }

  // drag with the mouse, or long-press then drag on touch screens
  function dragging(el, drop) {
    el.onpointerdown = e => {
      const src = e.target.closest('.ccard,.cchip'); if (!src || e.button > 0) return;
      const touch = e.pointerType !== 'mouse', x0 = e.clientX, y0 = e.clientY;
      let ghost = null, over = null, timer = touch ? setTimeout(() => begin(x0, y0), 320) : null;
      const begin = (x, y) => {
        timer = null; ghost = document.createElement('div'); ghost.className = 'ccghost';
        ghost.style.setProperty('--sc', src.style.getPropertyValue('--sc')); ghost.textContent = IDEAS.find(i => i.id === src.dataset.i)?.title || '';
        document.body.append(ghost); src.classList.add('ccsrc'); el.classList.add('ccdragging'); move(x, y);
        if (touch && navigator.vibrate) navigator.vibrate(12);
      };
      const move = (x, y) => {
        ghost.style.transform = `translate(${x + 12}px, ${y + 12}px)`;
        const t = document.elementFromPoint(x, y)?.closest('[data-d],[data-drop=bank]');
        const ok = t && el.contains(t) ? t : null;
        if (ok !== over) { over?.classList.remove('over'); over = ok; over?.classList.add('over'); }
      };
      const pm = ev => { if (ghost) return move(ev.clientX, ev.clientY); const dist = Math.hypot(ev.clientX - x0, ev.clientY - y0); if (touch) { if (dist > 8) end(); } else if (dist > 5) begin(ev.clientX, ev.clientY); };
      const tm = ev => { if (ghost) ev.preventDefault(); };
      const end = () => {
        clearTimeout(timer); document.removeEventListener('pointermove', pm); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', end); document.removeEventListener('touchmove', tm);
        ghost?.remove(); src.classList.remove('ccsrc'); el.classList.remove('ccdragging'); over?.classList.remove('over');
      };
      const up = () => { const t = over, was = !!ghost; end(); if (was) { el._dragged = true; setTimeout(() => { el._dragged = false; }, 0); if (t) drop(src.dataset.i, t); } };
      document.addEventListener('pointermove', pm); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', end);
      document.addEventListener('touchmove', tm, { passive: false });
    };
    el.oncontextmenu = e => { if (e.target.closest('.ccard,.cchip') && e.pointerType !== 'mouse') e.preventDefault(); };
  }

  function dayList(key, re, dayDep) {
    const its = IDEAS.filter(i => i.scheduled_at && dayKey(new Date(i.scheduled_at)) === key).sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));
    const [y, m, dd] = key.split('-').map(Number);
    const dl = OS.dialog({ title: `${DAYS[(new Date(y, m - 1, dd).getDay() + 1) % 7]} ${dd} ${MONTHS[m - 1]}`, body: `<div class="ccdaylist">${its.map(chip).join('')}</div>`, foot: `<button class="btn ghost" data-add>${OS.icon('plus')}فكرة في هذا اليوم</button>` });
    dl.el.onclick = e => {
      const c = e.target.closest('[data-i]'); if (c) { dl.close(); return editor(IDEAS.find(x => x.id === c.dataset.i), re); }
      if (e.target.closest('[data-add]')) { dl.close(); editor({ scheduled_at: at(key), department_id: dayDep }, re); }
    };
  }

  // ───────── developing an idea ─────────
  function editor(i0, re) {
    const i = Object.assign({ title: '', stage: 'فكرة', platforms: [], format: '', pillar: '', priority: 2, angle: '', research: '', hook: '', cta: '', caption: '', hashtags: '', published_url: '', scheduled_at: null }, i0);
    const isNew = !i.id, when = i.scheduled_at ? new Date(i.scheduled_at) : null;
    const opt = (list, v) => `<option value="">—</option>${list.map(x => `<option${x === v ? ' selected' : ''}>${h(x)}</option>`).join('')}`;
    const ta = (id, label, v, ph, rows = 3) => `<label class="fld"><span>${label}</span><textarea class="inp" id="${id}" rows="${rows}" placeholder="${h(ph)}">${h(v || '')}</textarea></label>`;
    const dl = OS.sheet({
      title: (isNew ? 'فكرة جديدة' : 'تطوير الفكرة') + (depOf(i) ? ' · ' + depOf(i).name : ''),
      body: `<label class="fld"><span>الفكرة</span><input class="inp big" id="ce-t" maxlength="200" value="${h(i.title)}" placeholder="مثال: قصة أول كوب في الفرع الجديد"></label>
        <div class="fld"><span>المرحلة</span><div class="ccsteps" role="radiogroup" aria-label="المرحلة">${STAGES.map(([s, c, hint], k) => `<button type="button" role="radio" data-s="${s}" aria-checked="${s === i.stage}" class="${s === i.stage ? 'on' : ''}${STAGES.findIndex(x => x[0] === i.stage) > k ? ' done' : ''}" style="--sc:${c}" title="${hint}"><span class="num">${k + 1}</span>${s}</button>`).join('')}</div></div>
        <div class="fld"><span>المنصات</span><div class="ccpls">${PL.map(([k, l]) => `<button type="button" data-p="${k}" aria-pressed="${(i.platforms || []).includes(k)}" class="${(i.platforms || []).includes(k) ? 'on' : ''}">${plat(k)}${l}</button>`).join('')}</div></div>
        <div class="row3"><label class="fld"><span>الشكل</span><select class="inp sel" id="ce-f">${opt(FORMATS, i.format)}</select></label>
          <label class="fld"><span>محور المحتوى</span><select class="inp sel" id="ce-pi">${opt(PILLARS, i.pillar)}</select></label>
          <label class="fld"><span>الأولوية</span><select class="inp sel" id="ce-pr">${[[1, 'عالية'], [2, 'متوسطة'], [3, 'منخفضة']].map(([v, l]) => `<option value="${v}"${+i.priority === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
        ${ta('ce-a', 'الزاوية: لماذا تهم هذه الفكرة؟', i.angle, 'ما الذي يجعل الناس يتوقفون عندها؟', 2)}
        <h4 class="gh2">التطوير</h4>
        ${ta('ce-r', 'التفاصيل والبحث', i.research, 'معلومات، أرقام، أسماء منتجات، أشخاص نصوّرهم، ملاحظات…', 4)}
        <div class="row2"><label class="fld"><span>الافتتاحية (أول 3 ثوانٍ)</span><input class="inp" id="ce-h" value="${h(i.hook)}" placeholder="جملة توقف المشاهد عن التمرير"></label>
          <label class="fld"><span>الدعوة للتفاعل</span><input class="inp" id="ce-c" value="${h(i.cta)}" placeholder="مثال: احفظ المنشور وشاركه"></label></div>
        ${(i.scenes || []).length ? `<p class="muted sm">${OS.icon('info')} للفكرة سكربت من ${i.scenes.length} مشاهد في لوحة الإدارة، ويبقى كما هو.</p>` : ''}
        ${ta('ce-cap', 'الكابشن', i.caption, 'النص الذي يُنشر مع المحتوى', 4)}
        <label class="fld"><span>الهاشتاقات</span><input class="inp" id="ce-tag" value="${h(i.hashtags)}" placeholder="#قهوة_مختصة"></label>
        <h4 class="gh2">موعد النشر</h4>
        <div class="ccwhen"><label class="fld"><span>اليوم</span><input class="inp" type="date" id="ce-d" dir="ltr" value="${when ? dayKey(when) : ''}"></label>
          <label class="fld"><span>الساعة</span><input class="inp" type="time" id="ce-tm" dir="ltr" value="${when ? hm(when) : ''}"></label>
          <button type="button" class="btn sm ghost" id="ce-x">بدون موعد</button></div>
        <p class="muted sm">بدون موعد تبقى الفكرة في البنك. يمكنك أيضًا سحبها إلى أي يوم في التقويم.</p>
        <label class="fld" id="ce-uw"${i.stage === 'منشور' ? '' : ' hidden'}><span>رابط المنشور</span><input class="inp" id="ce-u" dir="ltr" value="${h(i.published_url)}" placeholder="https://"></label>`,
      foot: `${isNew ? '' : `<button class="btn ghost danger" data-del>${OS.icon('trash')}حذف</button>`}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`
    });
    const $ = s => OS.$(s, dl.el);
    let stage = i.stage, ps = [...(i.platforms || [])];
    dl.el.addEventListener('click', e => {
      const sb_ = e.target.closest('[data-s]'); if (sb_) { stage = sb_.dataset.s; const k = STAGES.findIndex(x => x[0] === stage); OS.$$('[data-s]', dl.el).forEach((b, j) => { b.classList.toggle('on', j === k); b.classList.toggle('done', j < k); b.setAttribute('aria-checked', j === k); }); $('#ce-uw').hidden = stage !== 'منشور'; }
      const pb = e.target.closest('[data-p]'); if (pb) { const k = pb.dataset.p, on = !ps.includes(k); ps = on ? [...ps, k] : ps.filter(x => x !== k); pb.classList.toggle('on', on); pb.setAttribute('aria-pressed', on); }
    });
    $('#ce-d').onchange = () => { if ($('#ce-d').value && !$('#ce-tm').value) $('#ce-tm').value = `${DEF_H}:00`; };
    $('#ce-x').onclick = () => { $('#ce-d').value = ''; $('#ce-tm').value = ''; };
    $('[data-c]').onclick = () => dl.close();
    if ($('[data-del]')) $('[data-del]').onclick = async () => {
      if (!await OS.confirm(`حذف الفكرة «${i.title}» من خطة المحتوى؟ تُحذف من التقويم ولوحة الإدارة معًا.`, { ok: 'حذف', danger: true })) return;
      try { await q(sb().from('ideas').delete().eq('id', i.id)); IDEAS = IDEAS.filter(x => x.id !== i.id); dl.close(); OS.toast('حُذفت الفكرة'); re(); } catch (er) { OS.fail(er); }
    };
    $('[data-ok]').onclick = async () => {
      const title = $('#ce-t').value.trim(); if (!title) return $('#ce-t').focus();
      const dv = $('#ce-d').value;
      let url = $('#ce-u').value.trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      const row = { title, stage, platforms: ps, format: $('#ce-f').value, pillar: $('#ce-pi').value, priority: +$('#ce-pr').value, angle: $('#ce-a').value.trim(), research: $('#ce-r').value.trim(), hook: $('#ce-h').value.trim(), cta: $('#ce-c').value.trim(), caption: $('#ce-cap').value.trim(), hashtags: $('#ce-tag').value.trim(), published_url: url, scheduled_at: dv ? at(dv, $('#ce-tm').value) : null };
      if (isNew) { row.goal = 'محتوى'; row.department_id = i.department_id; }
      const b = $('[data-ok]'); b.disabled = true;
      try { await save(i.id, row); dl.close(); OS.toast(isNew ? (row.scheduled_at ? 'أُضيفت إلى التقويم' : 'أُضيفت إلى بنك الأفكار') : 'تم الحفظ'); re(); }
      catch (er) { b.disabled = false; OS.fail(er); }
    };
  }

  OS.deptTabs = Object.assign(OS.deptTabs || {}, { scal: page });
})();
