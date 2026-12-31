/* Coffee OS: execution layer (Phase 2)
   task work card, time plans + timeline, SOP library with pinned versions, recurring responsibilities.
   Active only once migration 008 has run (OS.meta.exec). */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes, q = OS.q;
  const sb = () => OS.sb;
  const EX = OS.exec = {};
  Object.assign(OS.LINK_KINDS, { planned_in: 'ضمن الخطة', part_of: 'جزء من', guided_by: 'وفق الإجراء', delivers: 'ينتج', for_duty: 'مهمة لمسؤولية' });

  const recs = () => [...OS.store.recs.values()].filter(r => !r.archived_at);
  const open = r => !OS.isClosed(r);
  const nl = s => h(s || '').replace(/\n/g, '<br>');
  const PERIODS = ['سنوية', 'ربعية', 'شهرية', 'أسبوعية', 'يومية'];
  const empty = (t, sub = '') => `<div class="empty sm"><p>${t}</p>${sub ? `<p class="muted sm">${sub}</p>` : ''}</div>`;
  const row = (r, ex = '') => `<li data-go="${r.id}"${r.type_key === 'task' ? ' data-card' : ''}><div class="lm"><b>${h(r.title)}</b><span class="sub"><span class="code">${h(r.code)}</span>${ex}</span></div><div class="lr">${OS.pill(r.status_id)}</div></li>`;
  const goRows = el => {
    if (el._exGo) return; el._exGo = true;
    el.addEventListener('click', e => {
      if (e.target.closest('a,button,input,select,label,textarea,summary')) return;
      const li = e.target.closest('[data-go]'); if (!li || !el.contains(li)) return;
      if (li.hasAttribute('data-card')) EX.card(li.dataset.go); else OS.go('#/r/' + li.dataset.go);
    });
  };
  const versionsOf = id => q(sb().from('os_record_versions').select('*').eq('record_id', id).order('version', { ascending: false }));

  // ───────── wiring into the shell and the operational layer ─────────
  function setup() {
    if (EX._setup || !OS.meta?.exec || !OS.ops) return; EX._setup = true;
    Object.assign(OS.ops.LINK_TARGET, { guided_by: ['sop', 'ربط بإجراء', 'book'], planned_in: ['plan', 'ضمن خطة', 'calendar'], part_of: ['plan', 'جزء من خطة', 'calendar'] });
    const L = OS.ops.LINKABLE;
    ['task', 'request', 'sourcing'].forEach(t => L[t].push('planned_in', 'guided_by'));
    L.responsibility.push('guided_by'); L.workstream.push('planned_in'); L.objective = ['planned_in']; L.plan = ['part_of'];
    OS.ops.RACI_TYPES.push('plan', 'sop');
    OS.ops.OP_KINDS.push('planned_in', 'part_of', 'guided_by');
    OS.ops.MY_TABS.splice(1, 0, ['plan', 'خطتي']);
    OS.ops.MY_TABS.splice(OS.ops.MY_TABS.length - 1, 0, ['sops', 'الإجراءات']);
    OS.ops.dept.tabs.splice(4, 0, ['plans', 'الخطط والجدول']);
    OS.ops.dept.more.splice(2, 0, ['sops', 'الإجراءات']);
    const ws = OS.NAV[0][1], at = ws.findIndex(x => x[0] === 'tasks');
    ws.splice(at + 1, 0, ['sop', 'الإجراءات', 'book']);
    OS.ops.MY.plan = myPlan; OS.ops.MY.sops = mySops;
    OS.ops.dept.render.plans = deptPlans;
    OS.ops.dept.render.sops = (el, d) => { el.onclick = null; return OS.collection(el, { type: 'sop', key: 'd:' + d.id + ':sop', base: r => r._depts.includes(d.id), defaults: { depts: [d.id] }, dept: d.id, layout: 'list' }); };
  }
  const buildShell = OS.buildShell;
  OS.buildShell = () => {
    setup(); buildShell();
    if (OS.meta?.exec && !EX._generated) { EX._generated = true; EX.generate(); }
  };

  // recurring responsibilities: the database claims (responsibility, day) before creating, so this is safe to call on every start
  EX.generate = async () => {
    try {
      const { data, error } = await sb().rpc('os_generate_recurring', { p_today: OS.fmt.dayKey(new Date()) });
      if (error) throw error;
      if (data > 0) {
        await OS.store.ensure('task', true);
        OS.emit('records', 'task');
        OS.toast(`أُنشئت ${data} ${data === 1 ? 'مهمة' : data === 2 ? 'مهمتان' : 'مهام'} من المسؤوليات المتكررة`);
        if (/^#\/(my|overview|tasks|d\/)/.test(location.hash) || location.hash === '') OS.render();
      }
    } catch (e) { console.warn('recurring', e); }
  };

  // ───────── task work card ─────────
  const BASE_LABEL = Object.fromEntries(OS.BASES);
  EX.card = async (id, onDone) => {
    await OS.store.ensure(['task', 'sop', 'plan', 'objective', 'workstream']);
    if (!OS.store.get(id) && !await OS.store.fetch(id)) return OS.toast('المهمة غير متاحة', 'bad');
    let changed = false;
    const sh = OS.sheet({ title: 'بطاقة العمل', body: '<div class="wc"><div class="loading"><span></span></div></div>', foot: '<div class="wcf"></div>', onClose: () => { if (changed) (onDone || OS.render)(); } });
    sh.el.classList.add('wcard-sheet');
    const box = OS.$('.wc', sh.el), foot = OS.$('.wcf', sh.el);
    let st = {};
    const setBase = async (b, reason) => {
      const r = OS.store.get(id), s = OS.statusByBase(r.type_key, b);
      if (!s) throw new Error(`لا توجد حالة مربوطة بـ«${BASE_LABEL[b]}» لهذا النوع. اربطها من الإعدادات ← الحالات.`);
      await OS.saveRecord({ id, status_id: s.id }, { data: reason !== undefined ? { _reason: reason } : {} });
      if (reason) await OS.comments.add(id, reason, 'note').catch(() => { });
      changed = true;
    };
    const draw = async () => {
      const r = OS.store.get(id), me = OS.meta.me.id, base = OS.baseOf(r);
      const ls = await OS.links.of(id);
      const out = k => ls.filter(l => l.from_id === id && l.kind === k).map(l => ({ l, t: OS.store.get(l.to_id) })).filter(x => x.t);
      const deps = out('depends_on').filter(x => open(x.t));
      const guide = out('guided_by')[0];
      let vers = [];
      if (guide) vers = await versionsOf(guide.t.id).catch(() => []);
      const pinned = guide && vers.find(v => v.version === guide.l.version), latest = vers[0];
      const isOwner = r.owner_id === me, isRev = (r.reviewer_id === me || (!r.reviewer_id && r.accountable_id === me)) && !isOwner;
      const canEdit = OS.can('edit') || isOwner || r.created_by === me;
      const cl = r.data?._checklist || [], clDone = cl.filter(c => c.done).length;
      const hasReviewer = !!(r.reviewer_id || r.accountable_id) && (r.reviewer_id || r.accountable_id) !== r.owner_id;
      st = { r, base, deps, guide, latest, isOwner, isRev, canEdit, cl, clDone, hasReviewer };
      const sec = (title, inner, key) => `<section class="wsec"><header><h4>${title}</h4>${key && canEdit ? `<button class="link sm" data-ed="${key}">${(r.data?.[key] || '').trim() ? 'تعديل' : 'إضافة'}</button>` : ''}</header>${inner}</section>`;
      const txt = (k, hint) => (r.data?.[k] || '').trim() ? `<p>${nl(r.data[k])}</p>` : `<p class="muted sm">${hint}</p>`;
      const ctx = [...out('serves'), ...out('in_stream'), ...out('planned_in')];
      const banner = deps.length ? ['warn', 'clock', `لا تبدأ بعد: تنتظر ${deps.map(x => `<a href="#/r/${x.t.id}">${h(x.t.title)}</a>`).join('، ')}`]
        : base === 'blocked' ? ['bad', 'alert', 'متوقفة' + (r.data?._reason ? ': ' + h(r.data._reason) : '')]
        : base === 'waiting' ? ['warn', 'clock', 'منتظرة' + (r.data?._reason ? ': ' + h(r.data._reason) : '')]
        : base === 'revision' ? ['warn', 'edit', 'مطلوب تعديل' + (r.data?._reason ? ': ' + h(r.data._reason) : '')]
        : base === 'in_review' ? ['info', 'eye', `سُلّمت للمراجعة${r.reviewer_id ? ' · المراجع: ' + h(OS.memberName(r.reviewer_id)) : ''}`]
        : OS.isOverdue(r) ? ['bad', 'clock', 'تجاوزت موعدها'] : null;
      box.innerHTML = `
        <header class="wch"><div class="wcm"><span class="code">${h(r.code)}</span>${OS.pill(r.status_id)}<span class="pri" style="--c:${OS.PRI[r.priority]?.[1]}">${OS.icon('flag')}${OS.PRI[r.priority]?.[0]}</span>${r.due_at ? `<span class="${OS.isOverdue(r) ? 'late' : 'muted'}">${OS.icon('clock', 'sm')}${OS.fmt.date(r.due_at)}</span>` : ''}</div>
          <h2>${h(r.title)}</h2>
          <div class="wcp"><span>المنفّذ ${r.owner_id ? OS.avatar(r.owner_id, 'xs') + h(OS.memberName(r.owner_id)) : '—'}</span><span>المراجع ${r.reviewer_id ? OS.avatar(r.reviewer_id, 'xs') + h(OS.memberName(r.reviewer_id)) : '—'}</span><span>${r.estimate_hours != null ? OS.fmt.num(r.estimate_hours, 1) + ' ساعة' : 'بلا تقدير'}</span></div>
          ${ctx.length ? `<div class="wctx">${ctx.map(x => `<a class="chip" href="#/r/${x.t.id}">${OS.icon(x.l.kind === 'serves' ? 'target' : x.l.kind === 'in_stream' ? 'stream' : 'calendar', 'sm')}${h(x.t.title)}</a>`).join('')}</div>` : ''}</header>
        ${banner ? `<div class="wban ${banner[0]}">${OS.icon(banner[1])}<span>${banner[2]}</span></div>` : ''}
        ${sec('لماذا هذه المهمة', txt('why', 'لم يُكتب سبب المهمة. السبب يساعد المنفّذ على اتخاذ القرار الصحيح.'), 'why')}
        ${sec('المطلوب', txt('description', 'لا يوجد وصف.'), 'description')}
        ${sec('طريقة التنفيذ', txt('how', 'لا توجد تعليمات تنفيذ.'), 'how')}
        ${sec('وفق الإجراء', guide ? `<div class="wsop"><a href="#/r/${guide.t.id}"><b>${h(guide.t.title)}</b></a><span class="tag ok">الإصدار ${guide.l.version}</span>${latest && latest.version > guide.l.version ? `<span class="tag warn">يوجد إصدار أحدث ${latest.version}</span>${canEdit ? '<button class="link sm" data-a="sopup">التحديث للإصدار الأحدث</button>' : ''}` : ''}</div>
            ${pinned?.data?.steps ? `<details class="wsteps" open><summary>الخطوات المعتمدة</summary><p>${nl(pinned.data.steps)}</p></details>` : ''}`
          : `<p class="muted sm">لا يوجد إجراء مرتبط.</p>${canEdit ? '<button class="btn sm ghost" data-a="sop">' + OS.icon('book') + 'ربط بإجراء</button>' : ''}`)}
        ${sec(`قائمة التحقق <small>${clDone}/${cl.length}</small>`, cl.length ? `<ul class="wcl">${cl.map((c, i) => `<li><label class="ck"><input type="checkbox" data-ck="${i}"${c.done ? ' checked' : ''}${canEdit ? '' : ' disabled'}><span class="${c.done ? 'done' : ''}">${h(c.text)}</span></label></li>`).join('')}</ul>` : '<p class="muted sm">لا توجد بنود. أضفها من صفحة المهمة.</p>')}
        ${sec('المصادر', `${out('source').length ? `<ul class="wlinks">${out('source').map(x => `<li><a href="#/r/${x.t.id}">${OS.icon(OS.type(x.t.type_key)?.icon || 'link', 'sm')}${h(x.t.title)}</a></li>`).join('')}</ul>` : '<p class="muted sm">لا توجد مصادر مرتبطة.</p>'}${canEdit ? '<button class="btn sm ghost" data-a="src">' + OS.icon('plus') + 'إضافة مصدر</button>' : ''}`)}
        ${sec('المخرجات', `${(r.data?.deliverables || '').trim() ? `<p class="muted sm">المطلوب:</p><p>${nl(r.data.deliverables)}</p>` : ''}
            ${out('delivers').length ? `<ul class="wlinks">${out('delivers').map(x => `<li><a href="#/r/${x.t.id}">${OS.icon(OS.type(x.t.type_key)?.icon || 'box', 'sm')}${h(x.t.title)}</a><span class="muted sm">${h(OS.type(x.t.type_key)?.name || '')}</span>${OS.pill(x.t.status_id)}</li>`).join('')}</ul>` : '<p class="muted sm">لم يُسلَّم مخرج بعد. المخرج سجل حقيقي في النظام (منتج، شركة، عرض سعر…) يُربط بالمهمة.</p>'}
            ${canEdit ? '<button class="btn sm ghost" data-a="dlv">' + OS.icon('plus') + 'إضافة مخرج</button>' : ''}`)}
        ${sec('معايير القبول', txt('acceptance', 'لم تُحدَّد معايير القبول. المراجع يعتمد عليها في قراره.'), 'acceptance')}
        <p class="wlink"><a href="#/r/${id}">فتح السجل الكامل ${OS.icon('chev', 'sm')}</a></p>`;
      // actions: what this person can do next, from the unified base status
      const A = [];
      const act = isOwner || OS.can('edit');
      if (act && ['draft', 'ready'].includes(base) && !deps.length) A.push(['start', 'بدء التنفيذ', 'pri']);
      if (act && ['ready', 'in_progress', 'revision'].includes(base) && !deps.length) A.push(hasReviewer ? ['submit', 'تسليم للمراجعة', base === 'in_progress' || base === 'revision' ? 'pri' : 'ghost'] : ['finish', 'إنهاء المهمة', base === 'in_progress' ? 'pri' : 'ghost']);
      if (act && ['ready', 'in_progress', 'revision'].includes(base)) A.push(['wait', 'منتظرة', 'ghost'], ['block', 'متوقفة', 'ghost']);
      if (act && ['waiting', 'blocked'].includes(base)) A.push(['resume', 'استئناف', 'pri']);
      if (isRev && base === 'in_review') A.push(['revise', 'طلب تعديل', 'ghost'], ['approve', 'اعتماد', 'pri']);
      foot.innerHTML = A.length ? A.map(([k, l, c]) => `<button class="btn ${c}" data-act="${k}">${l}</button>`).join('') : `<span class="muted sm">${base === 'completed' ? 'المهمة مكتملة.' : base === 'in_review' ? 'بانتظار المراجع.' : ''}</span>`;
    };
    box.onclick = async e => {
      const b = e.target.closest('[data-ed],[data-a]'); if (!b) return;
      const { r, canEdit, guide } = st; if (!canEdit) return;
      try {
        if (b.dataset.ed) {
          const k = b.dataset.ed, label = { why: 'لماذا هذه المهمة', description: 'المطلوب', how: 'طريقة التنفيذ', acceptance: 'معايير القبول' }[k];
          const v = await OS.ask(label, { label, value: r.data?.[k] || '', textarea: true }); if (v == null) return;
          await OS.patchData(r, { [k]: v }); changed = true;
        }
        if (b.dataset.a === 'sop') { const t = await OS.pickRecord({ type: 'sop', title: 'ربط بإجراء' }); if (!t) return; await OS.links.add(id, t.id, 'guided_by'); changed = true; }
        if (b.dataset.a === 'sopup') { await OS.links.remove(guide.l.id); await OS.links.add(id, guide.t.id, 'guided_by'); changed = true; OS.toast('تم التحديث للإصدار الأحدث'); }
        if (b.dataset.a === 'src') { const t = await OS.pickRecord({ exclude: [id], title: 'إضافة مصدر' }); if (!t) return; await OS.links.add(id, t.id, 'source'); changed = true; }
        if (b.dataset.a === 'dlv') {
          const types = OS.activeTypes().filter(t => !['task', 'plan', 'sop', 'objective', 'workstream', 'responsibility'].includes(t.key));
          return OS.menu(b, [{ label: 'ربط سجل موجود', icon: 'link', onClick: async () => { const t = await OS.pickRecord({ exclude: [id], title: 'ربط مخرج' }); if (t) { try { await OS.links.add(id, t.id, 'delivers'); changed = true; draw(); } catch (er) { OS.fail(er); } } } }, '-', { head: 'إنشاء مخرج جديد' },
            ...types.map(t => ({ label: t.name, icon: t.icon, onClick: async () => { const n = await OS.quickCreate(t.key, { depts: r._depts, noDraft: true, linkTo: { from: id, to: 'new', kind: 'delivers' } }); if (n) { changed = true; draw(); } } }))]);
        }
        draw();
      } catch (er) { OS.fail(er); }
    };
    box.onchange = async e => {
      const c = e.target.closest('[data-ck]'); if (!c) return;
      const list = (st.r.data?._checklist || []).map((x, i) => i === +c.dataset.ck ? { ...x, done: c.checked } : x);
      try { await OS.patchData(st.r, { _checklist: list }); changed = true; draw(); } catch (er) { OS.fail(er); }
    };
    foot.onclick = async e => {
      const k = e.target.closest('[data-act]')?.dataset.act; if (!k) return;
      const { cl, clDone } = st;
      try {
        if (k === 'start') await setBase('in_progress', '');
        if (k === 'submit' || k === 'finish') {
          const tgt = OS.statusByBase(st.r.type_key, k === 'submit' ? 'in_review' : 'completed');
          if (OS.meta.coord && tgt?.require_checklist && cl.length && clDone < cl.length) return OS.toast(`أكمل قائمة التحقق أولًا (${clDone} من ${cl.length}). هذه المرحلة تتطلب قائمة مكتملة.`, 'bad');
          if (cl.length && clDone < cl.length && !await OS.confirm(`قائمة التحقق غير مكتملة (${clDone} من ${cl.length}). ${k === 'submit' ? 'تسليم' : 'إنهاء'} رغم ذلك؟`, { ok: k === 'submit' ? 'تسليم' : 'إنهاء' })) return;
          await setBase(k === 'submit' ? 'in_review' : 'completed', '');
          OS.toast(k === 'submit' ? 'سُلّمت للمراجعة' : 'أُنجزت المهمة');
        }
        if (k === 'wait' || k === 'block') { const v = await OS.ask(k === 'wait' ? 'ماذا تنتظر؟' : 'ما الذي يوقف العمل؟', { label: 'السبب يظهر للمدير وللفريق', textarea: true }); if (v == null) return; await setBase(k === 'wait' ? 'waiting' : 'blocked', v); }
        if (k === 'resume') await setBase('in_progress', '');
        if (k === 'approve') {
          const tgt = OS.statusByBase(st.r.type_key, 'completed');
          if (OS.meta.coord && tgt?.require_checklist && cl.length && clDone < cl.length) return OS.toast(`قائمة التحقق غير مكتملة (${clDone} من ${cl.length}). اطلب تعديلًا بدل الاعتماد.`, 'bad');
          await setBase('completed', ''); OS.toast('تم الاعتماد');
        }
        if (k === 'revise') { const v = await OS.ask('ما المطلوب تعديله؟', { label: 'ملاحظات المراجعة', textarea: true }); if (v == null) return; await setBase('revision', v); }
        draw();
      } catch (er) { OS.fail(er); }
    };
    sh.el.addEventListener('click', e => { if (e.target.closest('.wc a[href^="#/"]')) sh.close(); });
    draw();
  };

  // ───────── timeline (RTL-aware: bars use logical inset) ─────────
  const DAY = 864e5;
  const RANGES = { month: ['شهر', -7, 35], quarter: ['ربع', -14, 90], year: ['سنة', null, null] };
  EX.range = k => {
    const t = OS.today();
    if (k === 'year') return { from: new Date(t.getFullYear(), 0, 1), to: new Date(t.getFullYear(), 11, 31) };
    const [, a, b] = RANGES[k] || RANGES.quarter;
    return { from: new Date(+t + a * DAY), to: new Date(+t + b * DAY) };
  };
  const toneOf = r => ({ draft: 'mute', ready: 'ready', in_progress: 'prog', waiting: 'warn', blocked: 'bad', in_review: 'rev', revision: 'warn', completed: 'done', cancelled: 'mute' })[OS.baseOf(r)] || 'prog';
  const spanOf = r => {
    const end = r.due_at ? new Date(r.due_at) : null, start = r.start_at ? new Date(r.start_at) : null;
    if (!end && !start) return null;
    const e = end || new Date(+start + DAY), s = start || new Date(+e - Math.max(1, Math.ceil((+r.estimate_hours || 8) / 8)) * DAY);
    return s <= e ? [s, e] : [e, s];
  };
  EX.timeline = (rows, { from, to }) => {
    const span = to - from, pct = d => Math.max(0, Math.min(100, (d - from) / span * 100));
    const ticks = [];
    const monthly = span > 50 * DAY;
    for (let d = new Date(from); d <= to; d = monthly ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : new Date(+d + 7 * DAY)) {
      const x = monthly ? new Date(d.getFullYear(), d.getMonth(), 1) : d;
      if (x >= from) ticks.push(`<span style="inset-inline-start:${pct(x)}%">${x.toLocaleDateString(OS.locale(), monthly ? { month: 'short' } : { day: 'numeric', month: 'short' })}</span>`);
    }
    const now = new Date(), showNow = now >= from && now <= to;
    const body = rows.map(x => {
      const sp = x.rec ? spanOf(x.rec) : x.span;
      let bar = '';
      if (sp && sp[1] >= from && sp[0] <= to) { const a = pct(sp[0]), b = pct(sp[1]); bar = `<span class="tlb ${x.group ? 'grp' : toneOf(x.rec)}${x.rec && OS.isOverdue(x.rec) ? ' late' : ''}" style="inset-inline-start:${a}%;width:${Math.max(b - a, .8)}%" title="${h((x.rec?.title || x.label) + (sp ? ' · ' + OS.fmt.date(sp[0]) + ' ← ' + OS.fmt.date(sp[1]) : ''))}"></span>`; }
      else if (!sp && !x.virtual) bar = '<span class="tln muted sm">بلا تواريخ</span>';
      return `<div class="tlr${x.group ? ' g' : ''}"${x.rec ? ` data-go="${x.rec.id}"${x.rec.type_key === 'task' ? ' data-card' : ''}` : ''}><div class="tll" style="padding-inline-start:${(x.depth || 0) * 14 + 8}px">${x.group ? OS.icon('calendar', 'sm') : ''}<span>${h(x.label || x.rec?.title)}</span>${x.sub ? `<small class="muted">${x.sub}</small>` : ''}</div><div class="tlt">${bar}</div></div>`;
    }).join('');
    return `<div class="tl2"><div class="tlr tlh"><div class="tll"></div><div class="tlt">${ticks.join('')}</div></div>${body || '<div class="empty sm"><p>لا شيء في هذه الفترة.</p></div>'}${showNow ? `<i class="tlnow" style="--p:${pct(now) / 100}"></i>` : ''}</div>`;
  };
  const rangeChips = cur => `<div class="chips">${Object.entries(RANGES).map(([k, [l]]) => `<button class="chipbtn${k === cur ? ' on' : ''}" data-rng="${k}">${l}</button>`).join('')}</div>`;

  // plan tree helpers
  const planChildren = (ls, id) => ls.filter(l => l.kind === 'part_of' && l.to_id === id).map(l => OS.store.get(l.from_id)).filter(r => r && !r.archived_at);
  const plannedIn = (ls, id) => ls.filter(l => l.kind === 'planned_in' && l.to_id === id).map(l => OS.store.get(l.from_id)).filter(r => r && !r.archived_at);
  const planRows = (ls, plans, depth = 0, seen = new Set()) => plans.flatMap(p => {
    if (seen.has(p.id)) return []; seen.add(p.id);
    const items = plannedIn(ls, p.id).sort(OS.by(r => r.due_at || '9'));
    const done = items.filter(r => OS.baseOf(r) === 'completed').length;
    return [{ group: true, label: p.title, sub: `${h(p.data?.period || '')}${items.length ? ` · ${done}/${items.length}` : ''}`, span: p.start_at || p.due_at ? [new Date(p.start_at || p.due_at), new Date(p.due_at || p.start_at)] : null, depth },
      ...items.map(rec => ({ rec, depth: depth + 1 })), ...planRows(ls, planChildren(ls, p.id), depth + 1, seen)];
  });

  // department: plans & timeline
  async function deptPlans(el, d, ctx) {
    el.onclick = null;
    const ls = await OS.ops.links(true);
    let rng = OS.local.get('tl-range', 'quarter'), per = OS.local.get('tl-period', '');
    const draw = () => {
      const plans = recs().filter(r => r.type_key === 'plan' && r._depts.includes(d.id));
      const shown = plans.filter(p => !per || p.data?.period === per);
      const roots = shown.filter(p => !ls.some(l => l.kind === 'part_of' && l.from_id === p.id && shown.some(x => x.id === l.to_id)));
      const planned = new Set(ls.filter(l => l.kind === 'planned_in').map(l => l.from_id));
      const loose = recs().filter(r => r.type_key === 'task' && open(r) && r._depts.includes(d.id) && !planned.has(r.id) && (r.due_at || r.start_at)).sort(OS.by(r => r.due_at || r.start_at));
      const rows = [...planRows(ls, roots.sort(OS.by(p => p.start_at || p.due_at || '9'))), ...(loose.length ? [{ group: true, virtual: true, label: 'مهام القسم خارج الخطط', sub: String(loose.length) }, ...loose.map(rec => ({ rec, depth: 1 }))] : [])];
      el.innerHTML = `<div class="ch tabhead"><div class="chips">${['', ...PERIODS].map(p => `<button class="chipbtn${p === per ? ' on' : ''}" data-per="${p}">${p || 'كل الخطط'}</button>`).join('')}</div>
          <div class="acts">${rangeChips(rng)}${OS.can('create') ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}خطة</button>` : ''}</div></div>
        ${plans.length ? '' : `<div class="infobox">${OS.icon('calendar')}<span>ابدأ بخطة سنوية أو ربعية للقسم، ثم أضف خطط الأشهر والأسابيع كأجزاء منها، واربط المهام بالخطة التي تنتمي إليها. المهمة تظهر في كل الخطط دون نسخ.</span></div>`}
        <section class="card tlcard">${EX.timeline(rows, EX.range(rng))}</section>
        <p class="muted sm">الأشرطة حسب الحالة: جاهز، قيد التنفيذ، منتظر أو متوقف، قيد المراجعة، مكتمل. الخط العمودي هو اليوم.</p>`;
    };
    draw(); goRows(el);
    el.onclick = async e => {
      const p = e.target.closest('[data-per]'), g = e.target.closest('[data-rng]'), a = e.target.closest('[data-a=new]');
      if (p) { per = p.dataset.per; OS.local.set('tl-period', per); draw(); }
      if (g) { rng = g.dataset.rng; OS.local.set('tl-range', rng); draw(); }
      if (a) { const n = await OS.quickCreate('plan', { depts: [d.id], noDraft: true }); if (n) ctx.show('plans'); }
    };
  }

  // ───────── record tabs: plan, SOP, responsibility ─────────
  OS.extraTabs = OS.extraTabs || {};
  OS.extraTab = OS.extraTab || {};
  const on = () => !!OS.meta.exec;
  OS.extraTabs.plan = [['pwork', 'المهام والجدول', on]];
  OS.extraTabs.sop = [['versions', 'الإصدارات', on], ['usage', 'مستخدم في', on]];
  OS.extraTabs.responsibility = [['runs', 'المهام المولّدة', on]];

  OS.extraTab.pwork = async (el, r, ctx) => {
    await OS.store.ensure(['task', 'request', 'sourcing', 'objective', 'workstream']);
    const ls = await OS.ops.links(true);
    const items = plannedIn(ls, r.id), subs = planChildren(ls, r.id);
    const done = items.filter(x => OS.baseOf(x) === 'completed').length;
    let rng = OS.local.get('tl-range', 'quarter');
    const draw = () => {
      el.innerHTML = `<div class="stats sm"><div class="stat">${OS.icon('check')}<b class="num">${done}/${items.length}</b><span>عناصر مكتملة</span></div><div class="stat">${OS.icon('calendar')}<b class="num">${subs.length}</b><span>خطط فرعية</span></div><div class="stat">${OS.icon('clock')}<b class="num">${items.filter(OS.isOverdue).length}</b><span>متأخرة</span></div></div>
        <div class="ch tabhead">${rangeChips(rng)}${ctx.canEdit ? `<div class="acts"><button class="btn sm ghost" data-a="link">${OS.icon('link')}ربط مهمة موجودة</button><button class="btn sm pri" data-a="new">${OS.icon('plus')}مهمة في هذه الخطة</button></div>` : ''}</div>
        <section class="card tlcard">${EX.timeline(planRows(ls, [r]).slice(1).map(x => ({ ...x, depth: Math.max(0, (x.depth || 1) - 1) })), EX.range(rng))}</section>`;
    };
    draw(); goRows(el);
    el.onclick = async e => {
      const g = e.target.closest('[data-rng]'), a = e.target.closest('[data-a]')?.dataset.a;
      if (g) { rng = g.dataset.rng; OS.local.set('tl-range', rng); draw(); }
      try {
        if (a === 'link') { const t = await OS.pickRecord({ type: 'task', exclude: items.map(x => x.id), title: 'ربط مهمة بالخطة' }); if (t) { await OS.links.add(t.id, r.id, 'planned_in'); ctx.refresh(); } }
        if (a === 'new') { const n = await OS.quickCreate('task', { depts: r._depts, noDraft: true, linkTo: { from: 'new', to: r.id, kind: 'planned_in' } }); if (n) ctx.refresh(); }
      } catch (er) { OS.fail(er); }
    };
  };

  const canPublish = r => OS.can('approve') || r._depts.some(d => OS.isDeptManager(d));
  OS.extraTab.versions = async (el, r, ctx) => {
    const vs = await versionsOf(r.id);
    const last = vs[0], dirty = !last || last.title !== r.title || JSON.stringify(last.data || {}) !== JSON.stringify(r.data || {});
    el.innerHTML = `<section class="card"><div class="ch"><h3>الإصدارات المعتمدة</h3>${canPublish(r) ? `<button class="btn sm ${dirty ? 'pri' : 'ghost'}" data-a="pub">${OS.icon('check')}اعتماد إصدار ${vs.length + 1}</button>` : ''}</div>
      ${dirty && last ? `<div class="wban warn">${OS.icon('edit')}<span>في الإجراء تعديلات بعد الإصدار ${last.version} لم تُعتمد بعد. الأعمال الجارية تبقى على إصدارها المثبّت.</span></div>` : ''}
      ${!last ? `<div class="wban info">${OS.icon('info')}<span>لم يُعتمد أي إصدار بعد. لا يمكن ربط المهام بالإجراء قبل اعتماد إصداره الأول${canPublish(r) ? '' : '، ويعتمده مدير القسم أو من يملك صلاحية الاعتماد'}.</span></div>` : ''}
      ${vs.length ? `<ul class="lst">${vs.map(v => `<li data-v="${v.version}"><div class="lm"><b>الإصدار ${v.version}${v === last ? ' <span class="tag ok">الأحدث</span>' : ''}</b><span class="sub">${OS.fmt.datetime(v.published_at)}${v.published_by ? ' · ' + h(OS.memberName(v.published_by)) : ''}${v.note ? ' · ' + h(v.note) : ''}</span></div><div class="lr"><button class="btn sm ghost" data-view="${v.version}">${OS.icon('eye')}عرض</button></div></li>`).join('')}</ul>` : ''}</section>`;
    el.onclick = async e => {
      const v = e.target.closest('[data-view]'), p = e.target.closest('[data-a=pub]');
      if (v) {
        const x = vs.find(y => y.version === +v.dataset.view), fs = OS.fieldsAllForType('sop');
        const d = OS.dialog({ title: `${x.title} · الإصدار ${x.version}`, body: `<dl class="kv one">${fs.filter(f => (x.data?.[f.key] || '').toString().trim()).map(f => `<div><dt>${h(f.label)}</dt><dd>${nl(x.data[f.key])}</dd></div>`).join('') || '<p class="muted">لا محتوى.</p>'}</dl>`, foot: '<button class="btn ghost" data-c>إغلاق</button>' });
        OS.$('[data-c]', d.el).onclick = () => d.close();
      }
      if (p) {
        const note = await OS.ask('اعتماد إصدار جديد', { label: 'ما الذي تغيّر في هذا الإصدار؟', textarea: true }); if (note == null) return;
        try { const { error } = await sb().rpc('os_publish_version', { rid: r.id, note }); if (error) throw error; await OS.store.fetch(r.id); OS.toast('تم اعتماد الإصدار'); ctx.refresh(); } catch (er) { OS.fail(er); }
      }
    };
  };
  OS.extraTab.usage = async (el, r) => {
    await OS.store.ensure(['task', 'responsibility', 'request', 'sourcing']);
    const ls = (await OS.links.of(r.id)).filter(l => l.kind === 'guided_by' && l.to_id === r.id);
    const rows = ls.map(l => ({ l, t: OS.store.get(l.from_id) })).filter(x => x.t);
    el.innerHTML = `<section class="card"><h3>الأعمال التي تتبع هذا الإجراء <small class="muted">${rows.length}</small></h3>${rows.length ? `<ul class="lst">${rows.map(({ l, t }) => row(t, ` · ${h(OS.type(t.type_key)?.name || '')} · <span class="tag">الإصدار ${l.version}</span>`)).join('')}</ul>` : '<p class="muted sm">لا توجد أعمال مرتبطة بعد.</p>'}</section>`;
    goRows(el);
  };
  OS.extraTab.runs = async (el, r) => {
    await OS.store.ensure('task');
    const runs = await q(sb().from('os_recurrence_runs').select('*').eq('responsibility_id', r.id).order('occurs_on', { ascending: false }).limit(60)).catch(() => []);
    const f = r.data?.frequency, auto = r.data?.auto_tasks === true || r.data?.auto_tasks === 'true';
    const sched = { 'يومية': 'كل يوم', 'أسبوعية': 'كل أسبوع' + (r.data?.weekday ? ' يوم ' + h(r.data.weekday) : ''), 'شهرية': 'كل شهر' + (r.data?.month_day ? ' يوم ' + h(r.data.month_day) : '') }[f];
    el.innerHTML = `<section class="card"><h3>التوليد التلقائي</h3>
      ${auto && sched ? `<div class="wban info">${OS.icon('calendar')}<span>تُنشأ مهمة ${sched} باسم المسؤول، ويُنسخ إليها الإجراء المرتبط بإصداره المثبّت ومجال العمل. لا تتكرر المهمة للموعد نفسه حتى لو فتح النظام أكثر من شخص.</span></div>`
        : `<p class="muted sm">${sched ? 'التوليد التلقائي غير مفعّل. فعّله من «تعديل» ← «توليد مهمة تلقائيًا لكل موعد».' : 'اختر نوع العمل «يومية» أو «أسبوعية» أو «شهرية» وفعّل التوليد التلقائي لتُنشأ المهام وحدها.'}</p>`}</section>
      <section class="card"><h3>المهام المولّدة <small class="muted">${runs.length}</small></h3>${runs.length ? `<ul class="lst">${runs.map(x => { const t = x.task_id && OS.store.get(x.task_id); return t ? row(t, ' · ' + OS.fmt.date(x.occurs_on)) : `<li><div class="lm"><b>${OS.fmt.date(x.occurs_on)}</b><span class="sub muted">المهمة غير متاحة</span></div></li>`; }).join('')}</ul>` : '<p class="muted sm">لم تُولَّد مهام بعد.</p>'}</section>`;
    goRows(el);
  };

  // ───────── SOP library ─────────
  R.sop = async page => {
    if (!OS.meta.exec) { page.innerHTML = `<div class="empty">${OS.icon('lock')}<h3>مكتبة الإجراءات غير مفعّلة بعد</h3></div>`; return; }
    page.innerHTML = `${OS.ph('مكتبة الإجراءات', 'طريقة العمل المعتمدة لكل نشاط متكرر. كل إصدار معتمد يُحفظ كما هو، والمهام تبقى على الإصدار الذي بدأت به.')}<div class="sop-host"></div>`;
    await OS.collection(OS.$('.sop-host', page), { type: 'sop', key: 'sop', layout: 'list' });
  };

  // ───────── member: my plan, my procedures ─────────
  async function myPlan(el, me) {
    await OS.store.ensure(['plan', 'task']);
    const ls = await OS.ops.links(true);
    const mine = recs().filter(r => ['task', 'request', 'sourcing'].includes(r.type_key) && r.owner_id === me.id && open(r));
    const myDepts = OS.activeDepts().filter(d => OS.deptMembersOf(d.id).some(m => m.id === me.id)).map(d => d.id);
    const planIds = new Set(ls.filter(l => l.kind === 'planned_in' && mine.some(t => t.id === l.from_id)).map(l => l.to_id));
    const now = new Date();
    const current = recs().filter(p => p.type_key === 'plan' && open(p) && (planIds.has(p.id) || p.owner_id === me.id || (p._depts.some(d => myDepts.includes(d)) && (!p.start_at || new Date(p.start_at) <= now) && (!p.due_at || new Date(p.due_at) >= OS.today()))));
    let rng = OS.local.get('my-range', 'month');
    const draw = () => {
      el.innerHTML = `<div class="grid2"><section class="card"><h3>الخطط الجارية <small class="muted">${current.length}</small></h3>${current.length ? `<ul class="lst">${current.sort(OS.by(p => PERIODS.indexOf(p.data?.period))).map(p => { const it = plannedIn(ls, p.id), mi = it.filter(t => t.owner_id === me.id); return row(p, ` · ${h(p.data?.period || '')}${p.due_at ? ' · حتى ' + OS.fmt.date(p.due_at) : ''} · لي ${mi.length} من ${it.length}`); }).join('')}</ul>` : '<p class="muted sm">لا توجد خطط جارية تخصك.</p>'}</section>
        <section class="card"><h3>بلا موعد <small class="muted">${mine.filter(t => !t.due_at && !t.start_at).length}</small></h3>${mine.filter(t => !t.due_at && !t.start_at).length ? `<ul class="lst">${mine.filter(t => !t.due_at && !t.start_at).map(t => row(t)).join('')}</ul>` : '<p class="muted sm">كل أعمالك لها مواعيد.</p>'}</section></div>
        <section class="card tlcard"><div class="ch"><h3>جدولي</h3>${rangeChips(rng)}</div>${EX.timeline(mine.filter(t => t.due_at || t.start_at).sort(OS.by(t => t.due_at || t.start_at)).map(rec => ({ rec })), EX.range(rng))}</section>`;
    };
    draw(); goRows(el);
    el.onclick = e => { const g = e.target.closest('[data-rng]'); if (g) { rng = g.dataset.rng; OS.local.set('my-range', rng); draw(); } };
  }
  async function mySops(el, me) {
    await OS.store.ensure(['sop', 'task', 'responsibility']);
    const ls = await OS.ops.links(true);
    const mine = new Set(recs().filter(r => r.owner_id === me.id && open(r)).map(r => r.id));
    const used = new Map(); ls.filter(l => l.kind === 'guided_by' && mine.has(l.from_id)).forEach(l => { const a = used.get(l.to_id) || []; a.push(l); used.set(l.to_id, a); });
    const myDepts = OS.activeDepts().filter(d => OS.deptMembersOf(d.id).some(m => m.id === me.id)).map(d => d.id);
    const sops = recs().filter(r => r.type_key === 'sop' && OS.baseOf(r) === 'ready');
    const linked = sops.filter(s => used.has(s.id)), dept = sops.filter(s => !used.has(s.id) && s._depts.some(d => myDepts.includes(d)));
    el.innerHTML = `<section class="card"><h3>إجراءات أعمالي <small class="muted">${linked.length}</small></h3>${linked.length ? `<ul class="lst">${linked.map(s => row(s, ` · ${used.get(s.id).length} عمل · الإصدار ${[...new Set(used.get(s.id).map(l => l.version))].join('، ')}`)).join('')}</ul>` : '<p class="muted sm">لا توجد أعمال لك مرتبطة بإجراء.</p>'}</section>
      <section class="card"><h3>إجراءات أقسامي <small class="muted">${dept.length}</small></h3>${dept.length ? `<ul class="lst">${dept.map(s => row(s)).join('')}</ul>` : '<p class="muted sm">لا توجد إجراءات معتمدة في أقسامك بعد.</p>'}</section>`;
    goRows(el);
  }
})();
