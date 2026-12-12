/* Coffee OS: workflow guide ("خط السير")
   one page that shows the correct path through the system, built on what already exists:
   1) the department manager's path to a complete operating plan, checked live against the department's real data,
   2) the life cycle of each record type, drawn from its live statuses,
   3) the whole picture: how charter, objectives, workstreams, duties, procedures, plans and tasks connect,
   4) who does what, from the live role permissions.
   It creates nothing by itself: every action opens the existing screen or dialog. */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes;
  const open = r => !OS.isClosed(r);
  const recs = () => [...OS.store.recs.values()].filter(r => !r.archived_at);
  const inDept = (d, t) => recs().filter(r => r.type_key === t && r._depts.includes(d.id));
  const num = v => v == null || v === '' || isNaN(v) ? null : Number(v);
  const DAY = 864e5;
  const CH_KEYS = [['purpose', 'الغاية'], ['scope', 'النطاق'], ['resources', 'الموارد'], ['kpis', 'مؤشرات الأداء'], ['dependencies', 'الاعتماديات'], ['cadence', 'إيقاع العمل']];

  // ───────── 1. the department manager's path: every check reads real data ─────────
  async function steps(d) {
    const ops = OS.meta.ops, exec = OS.meta.exec;
    const ls = ops && OS.ops?.links ? await OS.ops.links().catch(() => []) : [];
    const ch = d.charter || {}, chDone = CH_KEYS.filter(([k]) => (ch[k] || '').trim());
    const team = OS.deptMembersOf(d.id), others = team.filter(m => m.id !== d.lead_id && !OS.isDeptManager(d.id, m.id));
    const noProfile = team.filter(m => { const p = OS.profileOf(m.id, d.id); return !p || !(p.purpose || '').trim(); });
    const objs = ops ? inDept(d, 'objective').filter(open) : [];
    const objGap = objs.filter(o => !num(o.data?.target_value) || !o.owner_id || !o.due_at);
    const wss = ops ? inDept(d, 'workstream').filter(open) : [];
    const serves = id => ls.some(l => l.from_id === id && l.kind === 'serves');
    const wsGap = wss.filter(w => !w.owner_id || !serves(w.id));
    const rsp = ops ? inDept(d, 'responsibility').filter(open) : [];
    const rspGap = rsp.filter(r => !r.owner_id || !r.data?.frequency);
    const sops = exec ? inDept(d, 'sop').filter(open) : [];
    const plans = exec ? inDept(d, 'plan').filter(open) : [];
    const tasks = inDept(d, 'task').filter(open).filter(t => OS.baseOf(t) !== 'draft');
    const linked = t => ls.some(l => l.from_id === t.id && ['serves', 'in_stream', 'for_duty', 'planned_in'].includes(l.kind));
    const tUnlinked = ops ? tasks.filter(t => !linked(t)) : [], tNoOwner = tasks.filter(t => !t.owner_id), tNoDue = tasks.filter(t => !t.due_at);
    const loads = ops && OS.ops?.load ? team.map(m => ({ m, l: OS.ops.load(m.id) })) : [];
    const over = loads.filter(x => x.l.pct > 100), unest = loads.reduce((a, x) => a + x.l.unest, 0);
    const stale = objs.filter(o => Date.now() - new Date(o.updated_at) > 30 * DAY);
    const mgr = OS.can('manage_settings') || OS.isDeptManager(d.id), create = OS.can('create');
    const tab = k => `#/d/${d.id}/${k}`;
    const list = (rs, why) => rs.slice(0, 3).map(r => ({ id: r.id, t: r.title, why }));
    return [
      { ph: 0, k: 'charter', icon: 'target', t: 'اكتب ميثاق القسم', why: 'يحدد لماذا يوجد القسم، وما الذي يملكه، وكيف يقاس نجاحه. كل ما بعده يُبنى عليه.',
        how: 'الخطة التشغيلية ← ميثاق القسم ← تعديل: الغاية، النطاق، الموارد، مؤشرات الأداء، الاعتماديات، إيقاع العمل.',
        n: chDone.length, of: 6, done: chDone.length === 6, gaps: CH_KEYS.filter(([k]) => !(ch[k] || '').trim()).map(([, l]) => ({ t: l + ' غير مكتوب' })),
        act: mgr && ops ? { label: 'فتح الميثاق', go: tab('plan') } : null },
      { ph: 0, k: 'team', icon: 'team', t: 'ثبّت فريق القسم وأدوارهم', why: 'كل عضو يرى قسمه فقط. الدور داخل القسم (مدير، عضو، مشاهد) يحدد ما يفعله.',
        how: 'تعديل القسم ← أعضاء القسم: أضف الأعضاء واختر دور كل واحد. دعوة شخص جديد للنظام تتم من صفحة الفريق.',
        n: others.length, done: others.length > 0, state: others.length ? `${others.length} ${others.length === 1 ? 'عضو' : 'أعضاء'} مع المدير` : 'المدير وحده',
        act: mgr ? { label: 'تعديل القسم', fn: () => OS.deptDialog(d).then(x => x && OS.render()) } : null },
      { ph: 0, k: 'profiles', icon: 'user', t: 'ملف تشغيلي لكل عضو', why: 'الغاية من الدور، نطاقه، صلاحياته وحدوده، ومخرجاته، وطاقته الأسبوعية بالساعات التي يُحسب منها الحِمل.',
        how: 'تبويب الفريق ← إنشاء ملف لكل عضو.', n: team.length - noProfile.length, of: team.length, done: team.length > 0 && !noProfile.length,
        gaps: noProfile.slice(0, 3).map(m => ({ t: (m.name || m.email) + ' بلا ملف تشغيلي' })), act: ops && OS.canEditProfile(d.id) ? { label: 'تبويب الفريق', go: tab('team') } : null, off: !ops },
      { ph: 1, k: 'objectives', icon: 'flag', t: 'حدد أهدافًا قابلة للقياس', why: 'الهدف بلا رقم مستهدف لا يمكن الحكم عليه. اكتب المؤشر والقيمة المستهدفة والوحدة والمسؤول والموعد.',
        how: 'تبويب الأهداف ← هدف جديد: مؤشر القياس، القيمة المستهدفة، وحدة القياس، المسؤول، الموعد.',
        n: objs.length - objGap.length, of: objs.length || null, done: objs.length > 0 && !objGap.length, state: objs.length ? null : 'لا أهداف بعد',
        gaps: list(objGap, 'ينقصه رقم مستهدف أو مسؤول أو موعد'), act: ops && create ? { label: 'هدف جديد', create: 'objective', back: tab('objectives') } : null, off: !ops },
      { ph: 1, k: 'workstreams', icon: 'stream', t: 'قسّم العمل إلى مجالات', why: 'مجال العمل هو العمل المستمر للقسم (مثل: موردو إثيوبيا). له مسؤول ومخرجات، ويُربط بالهدف الذي يخدمه.',
        how: 'تبويب مجالات العمل ← مجال جديد، ثم من صفحته اربطه بهدف (يخدم الهدف).',
        n: wss.length - wsGap.length, of: wss.length || null, done: wss.length > 0 && !wsGap.length, state: wss.length ? null : 'لا مجالات بعد',
        gaps: list(wsGap, 'بلا مسؤول أو غير مربوط بهدف'), act: ops && create ? { label: 'مجال جديد', create: 'workstream', back: tab('workstreams') } : null, off: !ops },
      { ph: 1, k: 'duties', icon: 'duty', t: 'وزّع المسؤوليات المتكررة', why: 'العمل الذي يتكرر (يومي، أسبوعي، شهري) يصبح مسؤولية باسم شخص، ويمكنها توليد مهمة تلقائيًا في كل موعد.',
        how: 'الخطة التشغيلية ← مسؤولية: المسؤول، نوع العمل، المخرجات، معايير الأداء، وفعّل «توليد مهمة تلقائيًا» إن لزم.',
        n: rsp.length - rspGap.length, of: rsp.length || null, done: rsp.length > 0 && !rspGap.length, state: rsp.length ? null : 'لا مسؤوليات بعد',
        gaps: list(rspGap, 'بلا مسؤول أو نوع عمل'), act: ops && create ? { label: 'مسؤولية جديدة', create: 'responsibility', back: tab('plan') } : null, off: !ops },
      { ph: 1, k: 'sop', icon: 'book', t: 'وثّق الإجراءات', why: 'الإجراء (SOP) يشرح كيف يُنجز العمل المتكرر خطوة بخطوة، وتُربط به المهام فينفذها الجميع بالطريقة نفسها.',
        how: 'الإجراءات ← إجراء جديد: الغرض، متى يُستخدم، الخطوات، المدخلات، المخرجات، معايير الجودة. اختر القسم.',
        n: sops.length, done: sops.length > 0, state: sops.length ? `${sops.length} إجراء` : 'لا إجراءات للقسم', act: exec && create ? { label: 'إجراء جديد', create: 'sop', back: '#/sop' } : null, off: !exec },
      { ph: 1, k: 'plan', icon: 'calendar', t: 'ضع خطة الفترة', why: 'خطة شهرية أو ربعية: محاور التركيز والنتائج المتوقعة، وتُربط بها مهام الفترة لتظهر على الخط الزمني.',
        how: 'خطة جديدة للقسم: الفترة، محاور التركيز، النتائج المتوقعة. وفي نهايتها اكتب «مراجعة نهاية الفترة».',
        n: plans.length, done: plans.length > 0, state: plans.length ? `${plans.length} خطة مفتوحة` : 'لا خطة مفتوحة', act: exec && create ? { label: 'خطة جديدة', create: 'plan', back: tab('plan') } : null, off: !exec },
      { ph: 2, k: 'tasks', icon: 'check', t: 'حوّل الخطة إلى مهام واضحة', why: 'كل مهمة لها منفّذ وموعد وتقدير ساعات، ومربوطة بهدف أو مجال عمل أو مسؤولية أو خطة، حتى يُعرف لماذا تُنجز.',
        how: 'مهمة جديدة: لماذا، طريقة التنفيذ، معايير القبول، المنفّذ، المراجع، الموعد، الساعات. ثم اربطها من تبويب الخطة في المهمة.',
        n: tasks.length - new Set([...tUnlinked, ...tNoOwner, ...tNoDue]).size, of: tasks.length || null, done: tasks.length > 0 && !tUnlinked.length && !tNoOwner.length && !tNoDue.length, state: tasks.length ? null : 'لا مهام مفتوحة',
        gaps: [...list(tNoOwner, 'بلا منفّذ'), ...list(tNoDue, 'بلا موعد'), ...list(tUnlinked, 'غير مربوطة بالخطة')].slice(0, 4),
        act: create ? { label: 'مهمة جديدة', create: 'task', back: tab('tasks') } : null },
      { ph: 2, k: 'load', icon: 'clock', t: 'وازن الحِمل', why: 'الحِمل = ساعات العمل المستحق خلال 7 أيام مقابل الطاقة الأسبوعية. النظام ينبّه قبل التعيين إذا تجاوزها الشخص.',
        how: 'تبويب الفريق: راقب الحِمل، وانقل العمل أو أجّله قبل أن يتجاوز 100%. أضف تقدير الساعات للمهام الناقصة.',
        done: loads.length > 0 && !over.length && !unest, state: !loads.length ? 'لا فريق بعد' : over.length ? `${over.length} فوق طاقته` : unest ? `${unest} مهمة بلا تقدير ساعات` : 'الحِمل ضمن الطاقة',
        gaps: over.slice(0, 3).map(x => ({ t: `${x.m.name || x.m.email}: ${x.l.pct}% من طاقته` })), act: ops ? { label: 'تبويب الفريق', go: tab('team') } : null, off: !ops },
      { ph: 3, k: 'review', icon: 'eye', t: 'اعتمد العمل وراجعه دوريًا', why: 'العمل المنجز يمر بالمراجعة: يُعتمد أو يُطلب تعديله. وإيقاع العمل في الميثاق يحدد متى تجتمعون وتراجعون.',
        how: 'نظرة عامة القسم ← «تحتاج قرارًا أو مراجعة». والملخصات: يومي، أسبوعي، شهري.',
        done: !!(ch.cadence || '').trim(), state: (ch.cadence || '').trim() ? 'إيقاع العمل محدد' : 'إيقاع العمل غير مكتوب', act: OS.meta.results ? { label: 'الملخصات', go: '#/summary' } : null },
      { ph: 3, k: 'kpi', icon: 'trend', t: 'حدّث المؤشرات', why: 'القيمة الحالية لكل هدف تُحدَّث بانتظام حتى يعكس التقدم الواقع. هنا يظهر ما لم يُحدَّث منذ أكثر من 30 يومًا.',
        how: 'افتح الهدف ← القيمة الحالية.', n: objs.length - stale.length, of: objs.length || null, done: objs.length > 0 && !stale.length, state: objs.length ? null : 'لا أهداف لتُحدَّث',
        gaps: list(stale, 'لم يُحدَّث منذ أكثر من 30 يومًا'), act: ops ? { label: 'الأهداف', go: tab('objectives') } : null, off: !ops }
    ].filter(s => !s.off);
  }
  const PHASES = [['التأسيس', 'من يعمل وعلى ماذا'], ['التخطيط', 'ماذا نريد أن نحقق وكيف'], ['التنفيذ', 'العمل اليومي'], ['المتابعة', 'هل نحقق ما خططنا له']];

  function ring(p) {
    const c = 2 * Math.PI * 26;
    return `<span class="fring"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle class="v" cx="30" cy="30" r="26" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p / 100)).toFixed(1)}"/></svg><b class="num">${p}%</b></span>`;
  }
  async function deptPath(el, deptId) {
    const ds = OS.myDepts ? OS.myDepts() : OS.activeDepts();
    if (!ds.length) { el.innerHTML = '<div class="empty"><p>لم تُضف إلى أي قسم بعد.</p></div>'; return; }
    const mine = ds.find(d => OS.isDeptManager(d.id));
    const d = ds.find(x => x.id === deptId) || mine || ds[0];
    await OS.store.ensure(['task', 'request', 'sourcing', ...(OS.meta.ops ? ['objective', 'workstream', 'responsibility'] : []), ...(OS.meta.exec ? ['plan', 'sop'] : [])]);
    const st = await steps(d), done = st.filter(s => s.done).length, pct = Math.round(done / st.length * 100);
    const next = st.find(s => !s.done);
    const stateOf = s => s.done ? 'مكتمل' : s.state || (s.of ? `${s.n} من ${s.of}` : 'لم يبدأ');
    el.innerHTML = `
      <section class="fhero">
        <div class="fhl">${OS.deptMark(d, 'lg')}<div><label class="fsel"><select id="fdept" aria-label="القسم">${ds.map(x => `<option value="${x.id}"${x.id === d.id ? ' selected' : ''}>${h(x.name)}</option>`).join('')}</select>${OS.icon('chevd', 'sm')}</label>
          <p>${done === st.length ? 'الخطة التشغيلية مكتملة. استمر في المتابعة الدورية.' : `الخطوة التالية: <b>${h(next.t)}</b>`}</p></div></div>
        <div class="fhr">${ring(pct)}<span><b class="num">${done}</b> من ${st.length} خطوات<br><small>نحو خطة تشغيلية كاملة</small></span></div>
      </section>
      ${PHASES.map(([pt, ps], pi) => { const ss = st.filter(s => s.ph === pi); if (!ss.length) return ''; const pd = ss.filter(s => s.done).length; return `
      <section class="fphase"><header><span class="fpn">${pi + 1}</span><div><h3>${pt}</h3><p>${ps}</p></div><small class="${pd === ss.length ? 'ok' : ''}">${pd}/${ss.length}</small></header>
        <ol class="fsteps">${ss.map(s => `<li class="fstep ${s.done ? 'is-done' : s === next ? 'is-next' : ''}">
          <span class="fdot">${s.done ? OS.icon('check') : OS.icon(s.icon)}</span>
          <div class="fbody"><div class="fth"><h4>${s.t}</h4><span class="fst">${h(stateOf(s))}</span></div>
            <p>${s.why}</p><p class="fhow">${OS.icon('info', 'sm')}<span>${s.how}</span></p>
            ${!s.done && s.gaps?.length ? `<ul class="fgaps">${s.gaps.map(g => `<li>${g.id ? `<a href="#/r/${g.id}">${h(g.t)}</a>` : h(g.t)}${g.why ? ` <span>· ${g.why}</span>` : ''}</li>`).join('')}</ul>` : ''}
            ${s.act ? `<button class="btn sm ${s === next ? 'pri' : 'ghost'}" data-step="${s.k}">${s.act.label}${OS.icon('chev', 'sm flip')}</button>` : ''}</div></li>`).join('')}</ol></section>`; }).join('')}`;
    OS.$('#fdept', el).onchange = e => { history.replaceState(null, '', '#/flow/plan/' + e.target.value); deptPath(el, e.target.value); };
    el.onclick = async e => {
      const b = e.target.closest('[data-step]'); if (!b) return;
      const a = st.find(s => s.k === b.dataset.step)?.act; if (!a) return;
      if (a.go) return OS.go(a.go);
      if (a.fn) return a.fn();
      if (a.create) { const n = await OS.quickCreate(a.create, { depts: [d.id], noDraft: true }); if (n) deptPath(el, d.id); }
    };
  }

  // ───────── 2. record life cycles: steps to add, live status pipeline, connections ─────────
  const CYCLES = [
    { t: 'product', go: '#/catalog', steps: ['أنشئه داخل القسم واختر تصنيفه من شجرة التصنيفات.', 'املأ الحقول: العلامة التجارية، الموديل، بلد المنشأ، الوصف، الصور.', 'أضف روابط المصادر التي وجدته فيها.', 'اربط الشركات التي تصنعه أو تورّده من تبويب «الموردون».', 'إذا احتجت شراءه: افتح طلب توريد له، ومنه تأتي عروض الأسعار والعينات.', 'انقله بين المراحل كلما تقدم البحث والتحقق.'], links: ['company', 'sourcing', 'quotation', 'sample'] },
    { t: 'company', go: '#/companies', steps: ['أنشئ الشركة: الاسم القانوني، الدولة والمدينة، وأدوارها (مصنع، مورد، ...).', 'أضف جهات الاتصال: البريد، الهاتف، واتساب، WeChat.', 'سجّل كل تواصل في «سجل التواصل»: مكالمة، بريد، اجتماع.', 'تحقق منها: رقم التسجيل التجاري، سنة التأسيس، مصادر التحقق، حالة التحقق.', 'اربط منتجاتها، وستظهر عروضها وعيناتها في تبويباتها.', 'انقلها بين المراحل حتى تصبح مؤهلة أو مستبعدة.'], links: ['contact', 'product', 'quotation', 'sample'] },
    { t: 'sourcing', go: '#/sourcing', steps: ['اكتب الاحتياج: المنتج، المواصفات المطلوبة، الكمية، الميزانية التقديرية، السوق المستهدف.', 'أضف الموردين المحتملين.', 'سجّل عرض سعر من كل مورد في تبويب «عروض الأسعار».', 'قارن العروض جنبًا إلى جنب.', 'اطلب عينات وقيّمها في تبويب «العينات».', 'احسب التكلفة الواصلة (لمن يملك صلاحية رؤية التكاليف).', 'اختر العرض وأغلق الطلب.'], links: ['product', 'company', 'quotation', 'sample', 'task'] },
    { t: 'quotation', go: '#/sourcing', steps: ['يُنشأ من داخل طلب التوريد أو المنتج أو الشركة، فيرتبط بها تلقائيًا.', 'سجّل: المورد، سعر الوحدة، الإجمالي، MOQ، شروط الدفع، Incoterms، مدة التصنيع، صلاحية العرض.', 'راجعه وقارنه بالعروض الأخرى.', 'اختره أو ارفضه.'], links: ['sourcing', 'company', 'product'] },
    { t: 'sample', go: '#/sourcing', steps: ['اطلبها من تبويب «العينات» في المنتج أو الشركة أو طلب التوريد.', 'تابع وصولها.', 'قيّمها عند الاستلام.', 'اقبلها أو ارفضها، ويظهر ذلك عند المقارنة.'], links: ['sourcing', 'company', 'product'] },
    { t: 'task', go: '#/tasks', steps: ['اكتب العنوان، ولماذا هذه المهمة، وطريقة التنفيذ، ومعايير القبول.', 'حدد المنفّذ والمراجع والموعد وتقدير الساعات. ينبّهك النظام إن تجاوز المنفّذ طاقته.', 'اربطها بهدف أو مجال عمل أو مسؤولية أو خطة، وبالإجراء الذي تُنفَّذ وفقه.', 'قسّمها: قائمة تحقق، مهام فرعية، واعتماديات (ينتظر مهمة أخرى).', 'المنفّذ يعمل عليها من «عملي» ثم يرسلها للمراجعة.', 'المراجع يعتمدها أو يطلب تعديلًا. عند تعارض الأولويات: تصعيد للإدارة.'], links: ['objective', 'workstream', 'responsibility', 'plan', 'sop'] },
    { t: 'request', go: '#/operations', steps: ['تُنشئه حين تحتاج عملًا من قسم آخر: من قسمك، إلى القسم المطلوب.', 'يصل إلى مدير القسم المستلم، وهو وحده من يعيّن المنفّذ من فريقه.', 'العمل بين الأقسام يمر دائمًا بطلب داخلي، فلا يُسنَد شخص من قسم آخر مباشرة.', 'يُنفَّذ ثم يُراجع.', 'عند تعارض الأولويات يمكن تصعيده للإدارة.'], links: ['task'] }
  ];
  async function cycles(el, key) {
    const avail = CYCLES.filter(c => OS.type(c.t));
    const c = avail.find(x => x.t === key) || avail[0];
    await OS.store.ensure([c.t]);
    const T = OS.type(c.t), sts = OS.statusesOf(c.t), list = OS.store.list(c.t).filter(r => !r.archived_at);
    const cnt = s => list.filter(r => r.status_id === s.id).length;
    el.innerHTML = `
      <div class="fchips" role="tablist">${avail.map(x => `<button role="tab" class="${x === c ? 'on' : ''}" data-cy="${x.t}">${OS.icon(OS.type(x.t).icon, 'sm')}${h(OS.type(x.t).name)}</button>`).join('')}</div>
      <section class="card fcycle">
        <div class="ch"><h3>${OS.icon(T.icon)}${h(T.name)}</h3><div class="row">${OS.can('create') ? `<button class="btn sm pri" data-add>${OS.icon('plus')}إضافة ${h(T.name)}</button>` : ''}<a class="link sm" href="${c.go}">عرض الكل</a></div></div>
        <h4 class="fsub">مراحل الحالة</h4>
        <ol class="fpipe">${sts.map(s => `<li class="${s.is_closed ? 'end' : ''}" style="--c:${h(s.color)}"><i></i><b>${h(s.name)}</b><small><span class="num">${cnt(s)}</span> ${s.is_closed ? 'مغلقة' : 'حاليًا'}</small></li>`).join('')}</ol>
        <p class="muted sm">المراحل من إعدادات نظامك، ويمكن تعديلها من الإعدادات. المراحل المغلقة تُنهي العمل على السجل.</p>
        <div class="grid2 fcols">
          <div><h4 class="fsub">الخطوات الصحيحة</h4><ol class="fnum">${c.steps.map(s => `<li>${s}</li>`).join('')}</ol></div>
          <div><h4 class="fsub">يرتبط بـ</h4><div class="flinks">${c.links.filter(t => OS.type(t)).map(t => `<span>${OS.icon(OS.type(t).icon, 'sm')}${h(OS.type(t).name_plural)}</span>`).join('')}</div></div>
        </div>
      </section>`;
    el.onclick = async e => {
      const b = e.target.closest('[data-cy]'); if (b) { history.replaceState(null, '', '#/flow/records/' + b.dataset.cy); return cycles(el, b.dataset.cy); }
      if (e.target.closest('[data-add]')) { const n = await OS.quickCreate(c.t); if (n) cycles(el, c.t); }
    };
  }

  // ───────── 3. the whole picture ─────────
  const node = (t, icon, sub = '') => { const T = OS.type(t); return `<span class="fn">${OS.icon(T?.icon || icon)}<b>${h(T?.name_plural || t)}</b>${sub ? `<small>${sub}</small>` : ''}</span>`; };
  const raw = (l, icon, sub = '') => `<span class="fn">${OS.icon(icon)}<b>${l}</b>${sub ? `<small>${sub}</small>` : ''}</span>`;
  const arr = l => `<span class="fa"><i></i>${l ? `<small>${l}</small>` : ''}</span>`;
  function picture(el) {
    el.innerHTML = `
      <section class="card flane"><div class="ch"><h3>سلسلة الخطة التشغيلية</h3><small class="muted">داخل كل قسم</small></div>
        <div class="fchain">${raw('ميثاق القسم', 'target', 'الغاية والنطاق والمؤشرات')}${arr('يوجّه')}${node('objective', 'flag', 'رقم مستهدف')}${arr('يخدم الهدف')}${node('workstream', 'stream', 'عمل مستمر')}${arr('ضمن مجال العمل')}${node('task', 'check', 'منفّذ وموعد')}${arr('مراجعة')}${raw('الاعتماد', 'eye', 'أو طلب تعديل')}${arr('تُحتسب في')}${raw('الملخصات والأداء', 'trend', 'يومي، أسبوعي، شهري')}</div>
        <div class="ffeed"><span class="fl">تغذّي المهام أيضًا:</span>${node('responsibility', 'duty', 'تولّد مهمة كل موعد')}${node('sop', 'book', 'وفق الإجراء')}${node('plan', 'calendar', 'ضمن الخطة')}</div></section>
      <section class="card flane"><div class="ch"><h3>سلسلة التوريد</h3><small class="muted">من الاحتياج إلى الاختيار</small></div>
        <div class="fchain">${node('product', 'box', 'ما نحتاجه')}${arr('')}${node('sourcing', 'route', 'الاحتياج والكمية')}${arr('من الموردين')}${node('company', 'building', 'مصنع أو مورد')}${arr('')}${node('quotation', 'receipt', 'مقارنة')}${arr('')}${node('sample', 'flask', 'تقييم')}${arr('')}${raw('التكلفة الواصلة', 'calc', 'لمن يملك الصلاحية')}${arr('')}${raw('اختيار العرض', 'check', 'وإغلاق الطلب')}</div></section>
      <section class="card flane"><div class="ch"><h3>العمل بين الأقسام</h3><small class="muted">حتى لا تتعارض الأولويات</small></div>
        <div class="fchain">${raw('قسم يحتاج عملًا', 'grid')}${arr('طلب داخلي')}${raw('مدير القسم المستلم', 'user', 'يقرر ويعيّن')}${arr('تعيين')}${raw('منفّذ من فريقه', 'team')}${arr('تنفيذ ومراجعة')}${raw('إغلاق الطلب', 'check')}</div>
        <p class="muted sm">${OS.icon('alert', 'sm')} عند تعارض الأولويات أو الحاجة لقرار أعلى: «تصعيد للإدارة» يصل للمالك والمديرين ويُسجَّل.</p></section>`;
  }

  // ───────── 4. who does what (permissions read live from the roles) ─────────
  const DUTIES = {
    owner: ['ينشئ الأقسام ويعيّن مدير كل قسم.', 'يدعو الفريق ويحدد دور كل شخص.', 'يضبط الحقول والمراحل والصلاحيات.', 'يتابع كل الأقسام ويحسم التصعيدات.'],
    admin: ['يدير الفريق والإعدادات نيابة عن المالك.', 'يرى كل الأقسام.'],
    manager: ['يبني الخطة التشغيلية لقسمه خطوة بخطوة (تبويب «خطة القسم» هنا).', 'يوزّع العمل ويوازن الحِمل.', 'يستقبل الطلبات الداخلية ويعيّن منفّذيها.', 'يعتمد العمل أو يطلب تعديله، ويصعّد عند التعارض.'],
    member: ['ينفّذ عمله من صفحة «عملي».', 'يحدّث الحالة، ويسجل التواصل، ويرفع المستندات.', 'يرسل العمل للمراجعة عند الانتهاء.'],
    viewer: ['يطّلع على قسمه دون تعديل.']
  };
  function roles(el) {
    const P = OS.PERMS || [];
    el.innerHTML = `<div class="froles">${OS.meta.roles.map(r => { const on = P.filter(([k]) => r.key === 'owner' || r.perms?.[k]); return `
      <article class="card frole"><header><h3>${h(r.name)}</h3>${OS.meta.me.role === r.key ? '<span class="tag">دورك</span>' : ''}</header>
        ${DUTIES[r.key] ? `<ul class="fnum fdots">${DUTIES[r.key].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
        <div class="fperm">${on.length ? on.map(([, l]) => `<span>${h(l)}</span>`).join('') : '<span class="none">اطلاع فقط</span>'}</div></article>`; }).join('')}</div>
      <p class="muted sm">${OS.icon('lock', 'sm')} الصلاحيات تُفرض في قاعدة البيانات نفسها، لا بإخفاء الأزرار فقط. وتُعدَّل من الإعدادات ← الأدوار والصلاحيات.</p>`;
  }

  // ───────── page ─────────
  const TABS = [['plan', 'خطة القسم', 'target'], ['records', 'دورة السجلات', 'swap'], ['map', 'الصورة الكاملة', 'stream'], ['roles', 'الأدوار', 'team']];
  R.flow = async (page, rt) => {
    let tab = TABS.some(t => t[0] === rt.args[0]) ? rt.args[0] : 'plan';
    page.innerHTML = `<header class="ph"><div><h1>خط السير</h1><p>الطريق الصحيح داخل Coffee OS: من تعيين مدير القسم حتى خطة تشغيلية كاملة، ومن إضافة السجل حتى إغلاقه.</p></div></header>
      <div class="fseg" role="tablist">${TABS.map(([k, l, ic]) => `<button role="tab" data-ft="${k}">${OS.icon(ic, 'sm')}${l}</button>`).join('')}</div><div class="fpanel"></div>`;
    const pn = OS.$('.fpanel', page);
    const show = async k => {
      tab = k; OS.$$('[data-ft]', page).forEach(b => { b.classList.toggle('on', b.dataset.ft === k); b.setAttribute('aria-selected', b.dataset.ft === k); });
      if (rt.args[0] !== k) history.replaceState(null, '', '#/flow/' + k);
      pn.onclick = null; pn.innerHTML = '<div class="loading"></div>';
      if (k === 'plan') await deptPath(pn, rt.args[1]);
      else if (k === 'records') await cycles(pn, rt.args[1]);
      else if (k === 'map') picture(pn);
      else roles(pn);
      rt.args = [k];
    };
    OS.$('.fseg', page).onclick = e => { const b = e.target.closest('[data-ft]'); if (b) show(b.dataset.ft); };
    await show(tab);
  };
})();
