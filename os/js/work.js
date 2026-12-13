/* Coffee OS · Tasks («المهام») and internal requests («العمليات»)
   Simple lists over the existing work layer. Nothing here changes the rules:
     the next action on a row mirrors the work card (start → submit for review / finish), and the
     work card stays the place for review, waiting, blocking and the checklist (OS.exec.card)
     assignment of requests goes through OS.coord (receiving department, workload warnings)
     the database still checks every status change and approval. */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const live = r => r && !r.archived_at;
  const W = OS.work = {};
  let LS = [];
  const load = async types => {
    await OS.store.ensure([...types, 'company', 'product', 'sourcing', 'market', 'request', 'task']);
    LS = await OS.q(OS.sb.from('os_links').select('*').in('kind', ['task', 'depends_on', 'serves', 'in_stream', 'related']));
  };
  const me = () => OS.meta.me.id;
  const myDepts = () => OS.coord?.deptsOf ? OS.coord.deptsOf(me()) : OS.meta.deptMembers.filter(x => x.member_id === me()).map(x => x.department_id);
  const canEdit = r => OS.can('edit') || r.owner_id === me() || r.created_by === me();
  const openDeps = r => LS.filter(l => l.kind === 'depends_on' && l.from_id === r.id).map(l => OS.store.get(l.to_id)).filter(x => live(x) && !OS.isClosed(x));
  const isRev = r => (r.reviewer_id === me() || (!r.reviewer_id && r.accountable_id === me())) && r.owner_id !== me();
  const hasReviewer = r => !!(r.reviewer_id || r.accountable_id) && (r.reviewer_id || r.accountable_id) !== r.owner_id;
  const dayStart = (n = 0) => { const d = OS.today(); d.setDate(d.getDate() + n); return d; };

  // what a task is for: the record it was created from, else its objective / workstream
  W.context = r => {
    const out = LS.filter(l => l.from_id === r.id && ['task', 'serves', 'in_stream'].includes(l.kind)).map(l => OS.store.get(l.to_id)).filter(live);
    return out.sort((a, b) => (a.type_key === 'objective' || a.type_key === 'workstream') - (b.type_key === 'objective' || b.type_key === 'workstream'))[0] || null;
  };
  const ctxChip = r => { const c = W.context(r); return c ? `<a class="nmk" href="#/r/${c.id}">${OS.icon(OS.type(c.type_key)?.icon || 'link', 'sm')}${h(c.title)}</a>` : ''; };

  // the one next step on a row, same rules as the work card
  W.next = r => {
    const b = OS.baseOf(r), act = r.owner_id === me() || OS.can('edit');
    if (b === 'in_review' && isRev(r)) return ['review', 'مراجعة', 'eye'];
    if (!act) return null;
    if (openDeps(r).length && ['draft', 'ready', 'in_progress'].includes(b)) return null;
    if (['draft', 'ready'].includes(b)) return ['start', 'ابدأ', 'swap'];
    if (['in_progress', 'revision'].includes(b)) return hasReviewer(r) ? ['submit', 'سلّم للمراجعة', 'up'] : ['finish', 'تم', 'check'];
    return null;
  };
  W.run = async (r, k, done) => {
    if (k === 'review') return OS.exec?.card ? OS.exec.card(r.id, done) : OS.go('#/r/' + r.id);
    const tgt = OS.statusByBase(r.type_key, k === 'start' ? 'in_progress' : k === 'submit' ? 'in_review' : 'completed');
    if (!tgt) return OS.toast('لا توجد حالة مناسبة لهذا الإجراء. اربطها من الإعدادات ← الحالات.', 'bad');
    const cl = r.data?._checklist || [], n = cl.filter(c => c.done).length;
    if (k !== 'start' && cl.length && n < cl.length && !await OS.confirm(`قائمة التحقق غير مكتملة (${n} من ${cl.length}). ${k === 'submit' ? 'تسليم' : 'إنهاء'} رغم ذلك؟`, { ok: k === 'submit' ? 'تسليم' : 'إنهاء' })) return;
    try { await OS.patch(r, { status_id: tgt.id }); OS.toast(k === 'start' ? 'بدأ التنفيذ' : k === 'submit' ? 'سُلّمت للمراجعة' : 'أُنجزت'); done?.(); } catch (er) { OS.fail(er); }
  };
  const statusMenu = (btn, r, after) => {
    const sts = OS.statusesOf(r.type_key), items = [];
    sts.forEach((s, i) => {
      if (i && s.is_closed && !sts[i - 1].is_closed) items.push('-');
      items.push({ label: s.name, dot: s.color, on: s.id === r.status_id, hint: s.needs_approval ? 'يحتاج اعتماد' : '', disabled: s.needs_approval && !OS.can('approve'), onClick: async () => { try { await OS.patch(r, { status_id: s.id }); OS.toast('الحالة: ' + s.name); after?.(); } catch (er) { OS.fail(er); } } });
    });
    items.push('-', { label: 'فتح بطاقة العمل', icon: 'doc', onClick: () => OS.exec?.card ? OS.exec.card(r.id, after) : OS.go('#/r/' + r.id) });
    OS.menu(btn, items, { align: 'end' });
  };
  const pill = (r, can) => { const s = OS.status(r.status_id); return `<button class="nstage" data-st="${r.id}" style="--c:${s?.color || '#9a8f7c'}" ${can ? '' : 'disabled'}><i class="dot"></i>${h(s?.name || '—')}</button>`; };
  const dueTxt = r => {
    if (!r.due_at) return '<span class="nil">بدون موعد</span>';
    const d = new Date(r.due_at), t = OS.today(), diff = Math.round((d - t) / 864e5);
    const txt = diff === 0 ? 'اليوم' : diff === 1 ? 'غدًا' : diff === -1 ? 'أمس' : OS.fmt.date(r.due_at);
    return `<span class="${OS.isOverdue(r) ? 'late' : ''}">${txt}</span>`;
  };
  const owner = r => r.owner_id ? `${OS.avatar(r.owner_id, 'xs')}<span>${h(OS.memberName(r.owner_id))}</span>` : '<span class="nil">بدون منفّذ</span>';
  const memberOpts = (sel, mine = true) => `${mine ? `<option value="${me()}"${sel === me() ? ' selected' : ''}>أنا</option>` : ''}${OS.meta.members.filter(m => m.active !== false && m.id !== me()).map(m => `<option value="${m.id}"${m.id === sel ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}`;

  // ───────── «المهام» ─────────
  const TT = [['mine', 'مهامي'], ['team', 'فريقي'], ['all', 'كل المهام'], ['done', 'المكتملة']];
  const BUCKETS = [['late', 'متأخرة', '#b84732'], ['today', 'اليوم', '#c0763e'], ['week', 'هذا الأسبوع', '#5a7fa8'], ['later', 'لاحقًا', '#6b8ca3'], ['none', 'بدون موعد', '#9a8f7c']];
  const bucketOf = r => {
    if (!r.due_at) return 'none';
    if (OS.isOverdue(r)) return 'late';
    const d = new Date(r.due_at);
    if (d < dayStart(1)) return 'today';
    if (d < dayStart(7)) return 'week';
    return 'later';
  };
  const TSTATS = [
    ['ready', 'جاهزة للعمل', '#3f7a52', r => ['draft', 'ready', 'in_progress', 'revision'].includes(OS.baseOf(r)) && !openDeps(r).length],
    ['late', 'متأخرة', '#b84732', r => OS.isOverdue(r)],
    ['review', 'بانتظار المراجعة', '#7a5fa8', r => OS.baseOf(r) === 'in_review'],
    ['stuck', 'منتظرة أو متوقفة', '#c08a3e', r => ['waiting', 'blocked'].includes(OS.baseOf(r)) || (openDeps(r).length > 0 && !OS.isClosed(r))]
  ];
  R.tasks = async (page, rt) => {
    const st = OS.local.get('wtasks', {}) || {};
    let tab = TT.some(t => t[0] === rt.args[0]) ? rt.args[0] : rt.args[0] === 'late' ? 'all' : (st.tab || 'mine'), q = '', stat = rt.args[0] === 'late' ? 'late' : '', who = '', dept = st.dept || '', mode = 'simple';
    const keep = () => OS.local.set('wtasks', { tab, dept });
    page.innerHTML = `<div class="nhead"><div><h1>المهام</h1><p class="muted">كل مهمة مع ما تخدمه، ومن ينفّذها، ومتى تُستحق. افتحها لبطاقة العمل الكاملة.</p></div><div class="nact"></div></div><div class="tabs ntabs" role="tablist"></div><div class="nbody"></div>`;
    const body = OS.$('.nbody', page);
    await load(['task']);
    const all = () => OS.store.list('task').filter(live);
    const scoped = () => {
      const ds = myDepts();
      return all().filter(r => tab === 'mine' ? r.owner_id === me() || (OS.baseOf(r) === 'in_review' && isRev(r)) : tab === 'team' ? r._depts.some(d => ds.includes(d)) || r.owner_id === me() : true)
        .filter(r => tab === 'done' ? OS.isClosed(r) : !OS.isClosed(r));
    };
    const head = () => {
      OS.$('.nact', page).innerHTML = `${OS.can('create') ? `<button class="btn pri" data-w="add">${OS.icon('plus')}مهمة</button>` : ''}<button class="btn ghost icon" data-w="more" aria-label="خيارات أخرى" data-tip="خيارات أخرى">${OS.icon('more')}</button>`;
      const ds = myDepts(), n = { mine: all().filter(r => !OS.isClosed(r) && (r.owner_id === me() || (OS.baseOf(r) === 'in_review' && isRev(r)))).length, team: all().filter(r => !OS.isClosed(r) && (r._depts.some(d => ds.includes(d)) || r.owner_id === me())).length, all: all().filter(r => !OS.isClosed(r)).length, done: all().filter(r => OS.isClosed(r)).length };
      OS.$('.ntabs', page).innerHTML = TT.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${l}<small class="num">${n[k]}</small></button>`).join('');
    };
    const match = r => {
      const nq = OS.norm(q);
      if (nq && !OS.norm([r.title, r.code, W.context(r)?.title, OS.memberName(r.owner_id)].join(' ')).includes(nq)) return false;
      if (who && r.owner_id !== (who === 'none' ? null : who)) return false;
      if (dept && !r._depts.includes(dept)) return false;
      if (stat && !TSTATS.find(s => s[0] === stat)[3](r)) return false;
      return true;
    };
    const row = r => {
      const nx = W.next(r), deps = openDeps(r), pr = r.priority === 1;
      return `<li data-go="${r.id}" class="${OS.isClosed(r) ? 'wdone' : ''}">
        <div class="wact">${nx ? `<button class="wbtn ${nx[0]}" data-nx="${nx[0]}" data-id="${r.id}" aria-label="${h(nx[1])}" data-tip="${h(nx[1])}">${OS.icon(nx[2], 'sm')}</button>` : `<span class="wbtn off">${OS.icon(OS.isClosed(r) ? 'done' : deps.length ? 'clock' : 'check', 'sm')}</span>`}</div>
        <div class="nc-name"><div><b>${pr ? `<span class="wpri" data-tip="عاجل">${OS.icon('flag', 'sm')}</span>` : ''}${h(r.title)}</b><small class="muted">${ctxChip(r) || `<span class="code">${h(r.code)}</span>`}${deps.length ? ` · <span class="wwait">تنتظر: ${deps.map(d => h(d.title)).join('، ')}</span>` : ''}</small></div></div>
        <div class="nc-own">${owner(r)}</div>
        <div class="wdue">${dueTxt(r)}</div>
        <div class="nc-st">${pill(r, canEdit(r))}</div></li>`;
    };
    const list = () => {
      const base = scoped(), rs = base.filter(match);
      if (!base.length) return tab === 'done' ? '<div class="empty sm"><p>لا توجد مهام مكتملة بعد.</p></div>' : `<div class="empty nempty">${OS.icon('check')}<h3>${tab === 'mine' ? 'لا توجد مهام عليك الآن' : 'لا توجد مهام مفتوحة'}</h3><p>اكتب مهمة في السطر أعلاه واضغط Enter، أو أضفها من ملف العميل أو المنتج أو طلب التوريد لتبقى مربوطة به.</p></div>`;
      if (!rs.length) return `<div class="empty sm"><p>لا نتائج مطابقة.</p><button class="link sm" data-w="clear">مسح البحث والتصفية</button></div>`;
      if (tab === 'done') return `<div class="card nlist wlist"><ul>${rs.sort(OS.by(r => r.updated_at, -1)).slice(0, 200).map(row).join('')}</ul></div>`;
      const pri = (a, b) => (a.priority || 2) - (b.priority || 2) || String(a.due_at || '9').localeCompare(String(b.due_at || '9'));
      return BUCKETS.map(([k, l, c]) => { const xs = rs.filter(r => bucketOf(r) === k).sort(pri); return xs.length ? `<section class="wgrp" style="--c:${c}"><h4><i class="dot"></i>${l}<small>${xs.length}</small></h4><div class="card nlist wlist"><ul>${xs.map(row).join('')}</ul></div></section>` : ''; }).join('');
    };
    const draw = async () => {
      head();
      if (mode === 'advanced') {
        body.innerHTML = `<div class="nmode"><button class="link sm" data-w="simple">${OS.icon('chev', 'sm')}العرض المبسط</button><p class="muted sm">العرض المتقدم: جدول وكانبان وتقويم وأعمدة وتجميع وتصدير.</p></div><div class="nadv"></div>`;
        return OS.collection(OS.$('.nadv', body), { type: 'task', key: 'tasks', layouts: ['table', 'kanban', 'calendar', 'list'] });
      }
      const sc = scoped(), ds = OS.activeDepts();
      body.innerHTML = `${tab !== 'done' ? `<div class="nstats">${TSTATS.map(([k, l, c, f]) => `<button class="nstat${stat === k ? ' on' : ''}" data-stat="${k}" style="--c:${c}"><b class="num">${sc.filter(f).length}</b><span>${l}</span></button>`).join('')}</div>` : ''}
        ${OS.can('create') && tab !== 'done' ? `<form class="wquick card"><span class="wbtn off">${OS.icon('plus', 'sm')}</span><input class="inp" id="wq-t" maxlength="300" placeholder="أضف مهمة سريعة واضغط Enter…" autocomplete="off"><input class="inp" type="date" id="wq-d" aria-label="الموعد"><select class="inp sel" id="wq-o" aria-label="المنفّذ">${memberOpts(who && who !== 'none' ? who : me())}</select></form>` : ''}
        <div class="nbar"><label class="nsearch">${OS.icon('search', 'sm')}<input class="inp" id="wq" type="search" placeholder="ابحث بالمهمة أو ما تخدمه أو المنفّذ…" value="${h(q)}" autocomplete="off"></label>
          ${tab !== 'mine' ? `<select class="inp sel" id="ww" aria-label="المنفّذ"><option value="">كل المنفّذين</option>${memberOpts(who)}<option value="none"${who === 'none' ? ' selected' : ''}>بدون منفّذ</option></select>` : ''}
          ${ds.length > 1 ? `<select class="inp sel" id="wd" aria-label="القسم"><option value="">كل الأقسام</option>${ds.map(d => `<option value="${d.id}"${d.id === dept ? ' selected' : ''}>${h(d.name)}</option>`).join('')}</select>` : ''}</div>
        <div class="nl">${list()}</div>`;
      const qi = OS.$('#wq', body); qi.oninput = OS.debounce(() => { q = qi.value.trim(); OS.$('.nl', body).innerHTML = list(); }, 150);
      const ww = OS.$('#ww', body); if (ww) ww.onchange = e => { who = e.target.value; draw(); };
      const wd = OS.$('#wd', body); if (wd) wd.onchange = e => { dept = e.target.value; keep(); draw(); };
      const f = OS.$('.wquick', body);
      if (f) f.onsubmit = async e => {
        e.preventDefault();
        const t = OS.$('#wq-t', f).value.trim(); if (!t) return;
        const dv = OS.$('#wq-d', f).value, ow = OS.$('#wq-o', f).value || me();
        const owD = OS.coord?.deptsOf ? OS.coord.deptsOf(ow) : [], mine = myDepts();
        const dep = dept || mine.find(d => owD.includes(d)) || mine[0] || owD[0];
        OS.$('#wq-t', f).disabled = true;
        try {
          const self = ow === me() || !OS.coord?.assign;
          const r = await OS.saveRecord({ type_key: 'task', title: t, owner_id: self ? ow : null, due_at: dv ? new Date(dv + 'T12:00:00').toISOString() : null }, { depts: dep ? [dep] : [] });
          if (self) OS.toast('أُضيفت المهمة'); else await OS.coord.assign(r, ow);
          await draw(); OS.$('#wq-t', body)?.focus();
        } catch (er) { OS.$('#wq-t', f).disabled = false; OS.fail(er); }
      };
    };
    page.onclick = async e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; stat = ''; keep(); history.replaceState(null, '', '#/tasks' + (tab === 'mine' ? '' : '/' + tab)); return draw(); }
      const s = e.target.closest('[data-stat]'); if (s) { stat = stat === s.dataset.stat ? '' : s.dataset.stat; return draw(); }
      const nx = e.target.closest('[data-nx]'); if (nx) { e.stopPropagation(); return W.run(OS.store.get(nx.dataset.id), nx.dataset.nx, draw); }
      const sp = e.target.closest('[data-st]'); if (sp) { e.stopPropagation(); return statusMenu(sp, OS.store.get(sp.dataset.st), draw); }
      const a = e.target.closest('[data-w]')?.dataset.w;
      if (a === 'add') { const n = await OS.quickCreate('task', { owner_id: tab === 'mine' ? me() : undefined, noDraft: true }); if (n) draw(); return; }
      if (a === 'clear') { q = ''; stat = ''; who = ''; dept = ''; keep(); return draw(); }
      if (a === 'simple') { mode = 'simple'; return draw(); }
      if (a === 'more') return OS.menu(e.target.closest('[data-w]'), [
        { label: mode === 'advanced' ? 'العرض المبسط' : 'عرض متقدم (جدول، كانبان، تقويم)', icon: 'kanban', onClick: () => { mode = mode === 'advanced' ? 'simple' : 'advanced'; draw(); } },
        { label: 'يومي في «عملي»', icon: 'me', onClick: () => OS.go('#/my') },
        ...(OS.can('create') && OS.importWizard ? [{ label: 'استيراد مهام من ملف', icon: 'upload', onClick: () => OS.importWizard('task') }] : [])
      ], { align: 'end' });
      if (e.target.closest('a,button,input,select,label,form')) return;
      const li = e.target.closest('li[data-go]'); if (li) return OS.exec?.card ? OS.exec.card(li.dataset.go, draw) : OS.go('#/r/' + li.dataset.go);
    };
    const off = OS.on('records', () => { if (!document.body.contains(page)) return off(); if (mode === 'simple' && !page.querySelector('input:focus,select:focus') && !document.querySelector('.ov.in')) draw(); });
    draw();
  };

  // ───────── «العمليات»: internal requests between departments ─────────
  const RP = [
    { k: 'new', n: 'جديد', c: '#9a8f7c', names: ['جديد'], bases: ['draft', 'ready'] },
    { k: 'work', n: 'قيد التنفيذ', c: '#5a7fa8', names: ['تم التعيين', 'قيد التنفيذ', 'يحتاج تعديل', 'متوقف'], bases: ['in_progress', 'revision', 'blocked', 'waiting'] },
    { k: 'review', n: 'المراجعة والتسليم', c: '#7a5fa8', names: ['قيد المراجعة', 'تم التسليم'], bases: ['in_review'] },
    { k: 'approve', n: 'الاعتماد', c: '#3f7a52', names: ['معتمد'], bases: [] }
  ];
  W.reqPhase = r => {
    if (OS.isClosed(r)) return { k: 'done', n: 'مغلق', c: '#3f7a52' };
    const s = OS.status(r.status_id);
    return RP.find(p => p.names.includes(s?.name)) || RP.find(p => p.bases.includes(OS.baseOf(r))) || RP[1];
  };
  const RT = [['in', 'واردة لقسمي'], ['out', 'أرسلتها'], ['all', 'كل الطلبات'], ['done', 'المغلقة']];
  const one = v => arr(v)[0] || null;
  const toD = r => one(r.data?.to_department), fromD = r => one(r.data?.from_department);
  const deptChip = id => { const d = OS.dept(id); return d ? `<span class="chip" style="--c:${h(d.color)}">${h(d.name)}</span>` : '<span class="nil">—</span>'; };
  const canAssign = r => OS.can('manage_team') || OS.isDeptManager(toD(r)) || OS.can('edit');
  R.operations = async (page, rt) => {
    let tab = RT.some(t => t[0] === rt.args[0]) ? rt.args[0] : 'in', q = '', phase = '', mode = 'simple';
    page.innerHTML = `<div class="nhead"><div><h1>العمليات</h1><p class="muted">طلبات العمل بين الأقسام: من طلب، ومن ينفّذ، وإلى أين وصل.</p></div><div class="nact"></div></div><div class="tabs ntabs" role="tablist"></div><div class="nbody"></div>`;
    const body = OS.$('.nbody', page);
    await load(['request']);
    const all = () => OS.store.list('request').filter(live);
    const inScope = (r, k) => { const ds = myDepts(); return k === 'in' ? ds.includes(toD(r)) || r.owner_id === me() : k === 'out' ? ds.includes(fromD(r)) || arr(r.data?.requester).includes(me()) || r.created_by === me() : true; };
    const scoped = () => all().filter(r => tab === 'done' ? OS.isClosed(r) : !OS.isClosed(r) && inScope(r, tab));
    const head = () => {
      OS.$('.nact', page).innerHTML = `${OS.can('create') ? `<button class="btn pri" data-o="add">${OS.icon('plus')}طلب لقسم آخر</button>` : ''}<button class="btn ghost icon" data-o="more" aria-label="خيارات أخرى" data-tip="خيارات أخرى">${OS.icon('more')}</button>`;
      const n = k => k === 'done' ? all().filter(r => OS.isClosed(r)).length : all().filter(r => !OS.isClosed(r) && inScope(r, k)).length;
      OS.$('.ntabs', page).innerHTML = RT.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${l}<small class="num">${n(k)}</small></button>`).join('');
    };
    const row = r => {
      const p = W.reqPhase(r), req = one(r.data?.requester) || r.created_by, can = canEdit(r) || OS.isDeptManager(toD(r));
      return `<li data-go="${r.id}">
        <div class="nc-name"><span class="nflag">${OS.icon('swap', 'sm')}</span><div><b>${r.priority === 1 ? `<span class="wpri" data-tip="عاجل">${OS.icon('flag', 'sm')}</span>` : ''}${h(r.title)}</b><small class="muted">${ctxChip(r) || `<span class="code">${h(r.code)}</span>`}</small></div></div>
        <div class="oroute">${deptChip(fromD(r))}${OS.icon('chev', 'sm')}${deptChip(toD(r))}</div>
        <div class="nc-st"><button class="nstage" data-rp="${r.id}" style="--c:${p.c}" ${can ? '' : 'disabled'}><i class="dot"></i>${h(OS.status(r.status_id)?.name || p.n)}</button></div>
        <div class="nc-own">${r.owner_id ? owner(r) : canAssign(r) && OS.coord?.pickOwner ? `<button class="btn sm ghost" data-asg="${r.id}">${OS.icon('user', 'sm')}إسناد</button>` : '<span class="late">بدون منفّذ</span>'}</div>
        <div class="nc-next"><small class="muted nlbl">من · الموعد</small><span>${req ? h(OS.memberName(req)) : '—'}</span><small class="muted">${dueTxt(r)}</small></div></li>`;
    };
    const list = () => {
      const base = scoped(), nq = OS.norm(q);
      const rs = base.filter(r => (!nq || OS.norm([r.title, r.code, OS.dept(toD(r))?.name, OS.dept(fromD(r))?.name, OS.memberName(r.owner_id)].join(' ')).includes(nq)) && (!phase || (phase === 'unassigned' ? !r.owner_id : phase === 'late' ? OS.isOverdue(r) : W.reqPhase(r).k === phase))).sort((a, b) => (a.priority || 2) - (b.priority || 2) || String(a.due_at || '9').localeCompare(String(b.due_at || '9')));
      if (!base.length) return tab === 'done' ? '<div class="empty sm"><p>لا توجد طلبات مغلقة بعد.</p></div>' : `<div class="empty nempty">${OS.icon('swap')}<h3>${tab === 'in' ? 'لا توجد طلبات واردة لقسمك' : tab === 'out' ? 'لم ترسل طلبات لأقسام أخرى' : 'لا توجد طلبات مفتوحة'}</h3><p>عندما يحتاج عملك شيئًا من قسم آخر، أرسل له طلبًا: يسنده مديره لعضو من فريقه ويصلك عند التسليم.</p>${OS.can('create') ? `<button class="btn pri" data-o="add">${OS.icon('plus')}طلب لقسم آخر</button>` : ''}</div>`;
      if (!rs.length) return `<div class="empty sm"><p>لا نتائج مطابقة.</p><button class="link sm" data-o="clear">مسح البحث والتصفية</button></div>`;
      return `<div class="card nlist rlist"><div class="nlh"><span>الطلب</span><span>من ← إلى</span><span>الحالة</span><span>المنفّذ</span><span>من طلبه · الموعد</span></div><ul>${rs.map(row).join('')}</ul></div>`;
    };
    const draw = async () => {
      head();
      if (mode === 'advanced') {
        body.innerHTML = `<div class="nmode"><button class="link sm" data-o="simple">${OS.icon('chev', 'sm')}العرض المبسط</button><p class="muted sm">العرض المتقدم: كانبان وجدول وأعمدة وتصدير.</p></div><div class="nadv"></div>`;
        return OS.collection(OS.$('.nadv', body), { type: 'request', key: 'ops', layout: 'kanban' });
      }
      const sc = scoped();
      const ST = [['unassigned', 'بدون منفّذ', '#b84732', sc.filter(r => !r.owner_id).length], ...RP.map(p => [p.k, p.n, p.c, sc.filter(r => W.reqPhase(r).k === p.k).length]), ['late', 'متأخرة', '#c0763e', sc.filter(OS.isOverdue).length]];
      body.innerHTML = `${tab !== 'done' ? `<div class="nstats">${ST.map(([k, l, c, n]) => `<button class="nstat${phase === k ? ' on' : ''}" data-ph="${k}" style="--c:${c}"><b class="num">${n}</b><span>${l}</span></button>`).join('')}</div>` : ''}
        <div class="nbar"><label class="nsearch">${OS.icon('search', 'sm')}<input class="inp" id="oq" type="search" placeholder="ابحث بالطلب أو القسم أو المنفّذ…" value="${h(q)}" autocomplete="off"></label></div>
        <div class="nl">${list()}</div>`;
      const qi = OS.$('#oq', body); qi.oninput = OS.debounce(() => { q = qi.value.trim(); OS.$('.nl', body).innerHTML = list(); }, 150);
    };
    page.onclick = async e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; phase = ''; history.replaceState(null, '', '#/operations' + (tab === 'in' ? '' : '/' + tab)); return draw(); }
      const p = e.target.closest('[data-ph]'); if (p) { phase = phase === p.dataset.ph ? '' : p.dataset.ph; return draw(); }
      const rp = e.target.closest('[data-rp]'); if (rp) { e.stopPropagation(); return statusMenu(rp, OS.store.get(rp.dataset.rp), draw); }
      const asg = e.target.closest('[data-asg]'); if (asg) { e.stopPropagation(); return OS.coord.pickOwner(asg, OS.store.get(asg.dataset.asg), draw); }
      const a = e.target.closest('[data-o]')?.dataset.o;
      if (a === 'add') { const n = await W.newRequest(); if (n) { tab = 'out'; draw(); } return; }
      if (a === 'clear') { q = ''; phase = ''; return draw(); }
      if (a === 'simple') { mode = 'simple'; return draw(); }
      if (a === 'more') return OS.menu(e.target.closest('[data-o]'), [{ label: mode === 'advanced' ? 'العرض المبسط' : 'عرض متقدم (كانبان، جدول، تصدير)', icon: 'kanban', onClick: () => { mode = mode === 'advanced' ? 'simple' : 'advanced'; draw(); } }], { align: 'end' });
      if (e.target.closest('a,button,input,select,label')) return;
      const li = e.target.closest('li[data-go]'); if (li) OS.go('#/r/' + li.dataset.go);
    };
    const off = OS.on('records', () => { if (!document.body.contains(page)) return off(); if (mode === 'simple' && !page.querySelector('input:focus') && !document.querySelector('.ov.in')) draw(); });
    draw();
  };

  // short form: what, to which department, by when (the receiving manager assigns it)
  W.newRequest = (preset = {}) => new Promise(res => {
    if (!OS.can('create')) { OS.toast('لا تملك صلاحية الإضافة', 'bad'); return res(null); }
    const mine = myDepts(), ds = OS.activeDepts();
    if (!ds.length) { OS.toast('لا توجد أقسام بعد', 'bad'); return res(null); }
    let saved = null;
    const d = OS.dialog({
      title: 'طلب لقسم آخر', wide: true,
      body: `<div class="nform">
        <label class="fld"><span>ما المطلوب؟ *</span><input class="inp" id="rq-t" maxlength="300" value="${h(preset.title || '')}" placeholder="مثال: تصميم بطاقة منتج للكوب الورقي"></label>
        <div class="sgrid">
          <label class="fld"><span>إلى قسم *</span><select class="inp sel" id="rq-to"><option value="">— اختر —</option>${ds.filter(x => !mine.includes(x.id) || ds.length === 1).map(x => `<option value="${x.id}"${x.id === preset.to ? ' selected' : ''}>${h(x.name)}</option>`).join('')}${ds.length > 1 ? `<optgroup label="أقسامي">${ds.filter(x => mine.includes(x.id)).map(x => `<option value="${x.id}">${h(x.name)}</option>`).join('')}</optgroup>` : ''}</select></label>
          <label class="fld"><span>من قسم</span><select class="inp sel" id="rq-from">${(mine.length ? ds.filter(x => mine.includes(x.id)) : ds).map(x => `<option value="${x.id}">${h(x.name)}</option>`).join('')}</select></label>
          <label class="fld"><span>الموعد المطلوب</span><input class="inp" type="date" id="rq-due"></label>
        </div>
        <label class="fld"><span>التفاصيل</span><textarea class="inp" id="rq-d" rows="3" maxlength="4000" placeholder="ما الذي تحتاجه بالضبط، ولماذا">${h(preset.description || '')}</textarea></label>
        <label class="fld"><span>ما الذي يجب تسليمه؟</span><input class="inp" id="rq-o" maxlength="1000" placeholder="مثال: ملف PDF بمقاس A4"></label>
        <label class="ck"><input type="checkbox" id="rq-u"><span>عاجل</span></label>
        <p class="muted sm">يصل الطلب لمدير القسم المستلم ليسنده لعضو من فريقه، ويصلك إشعار عند التسليم.</p></div>`,
      foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>إرسال الطلب</button>',
      onClose: () => res(saved)
    });
    const $ = s => OS.$(s, d.el);
    $('[data-c]').onclick = () => d.close();
    setTimeout(() => $('#rq-t').focus(), 50);
    $('[data-ok]').onclick = async e => {
      const title = $('#rq-t').value.trim(), to = $('#rq-to').value, from = $('#rq-from').value;
      if (!title) return $('#rq-t').focus();
      if (!to) return $('#rq-to').focus();
      const b = e.currentTarget; b.disabled = true;
      try {
        const data = { from_department: from, to_department: to, requester: me() };
        if ($('#rq-d').value.trim()) data.description = $('#rq-d').value.trim();
        if ($('#rq-o').value.trim()) data.deliverables = $('#rq-o').value.trim();
        const dv = $('#rq-due').value;
        saved = await OS.saveRecord({ type_key: 'request', title, priority: $('#rq-u').checked ? 1 : 2, due_at: dv ? new Date(dv + 'T12:00:00').toISOString() : null }, { data, depts: from ? [from] : [] });
        if (preset.linkTo) await OS.links.add(saved.id, preset.linkTo, 'task').catch(() => { });
        OS.toast('أُرسل الطلب إلى ' + (OS.dept(to)?.name || 'القسم')); d.close();
      } catch (er) { b.disabled = false; OS.fail(er); }
    };
  });
})();
