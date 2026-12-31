/* Coffee OS: operational layer (Phase 1)
   department operating plan, objectives, workstreams, team load,
   individual operating profiles, RACI on records, and the member "Today" view.
   Active only once migration 007 has run (OS.meta.ops). */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes, q = OS.q;
  const sb = () => OS.sb;
  const OPS = OS.ops = {};

  // objective ← serves; workstream ← in_stream
  Object.assign(OS.LINK_KINDS, { serves: 'يخدم الهدف', in_stream: 'ضمن مجال العمل' });
  const OP_KINDS = OPS.OP_KINDS = ['serves', 'in_stream', 'depends_on'];
  const WORK_TYPES = ['task', 'request', 'sourcing'];

  // ───────── shared helpers ─────────
  const recs = () => [...OS.store.recs.values()].filter(r => !r.archived_at);
  const open = r => !OS.isClosed(r);
  const num = v => v == null || v === '' || isNaN(v) ? null : Number(v);
  const days = v => Math.max(0, Math.floor((Date.now() - new Date(v)) / 864e5));
  const since = v => { const n = days(v); return n === 0 ? 'منذ اليوم' : n === 1 ? 'منذ يوم' : n === 2 ? 'منذ يومين' : `منذ ${n} ${n <= 10 ? 'أيام' : 'يومًا'}`; };
  const stat = (n, l, href, icon, tone = '') => `<a class="stat ${tone}" href="${href}">${OS.icon(icon)}<b class="num">${n}</b><span>${l}</span></a>`;
  const empty = (t, sub = '') => `<div class="empty sm"><p>${t}</p>${sub ? `<p class="muted sm">${sub}</p>` : ''}</div>`;
  // one delegated handler per container (tab panels are reused between tabs)
  const goRows = (el, ctx) => {
    el._opsCtx = ctx; if (el._opsGo) return; el._opsGo = true;
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-go-tab]'); if (t && el._opsCtx) return el._opsCtx.show(t.dataset.goTab);
      if (e.target.closest('a,button,input,select,label,textarea')) return;
      const li = e.target.closest('[data-go]'); if (li && el.contains(li) && li.hasAttribute('data-card') && OS.exec?.card) return OS.exec.card(li.dataset.go);
      if (li && el.contains(li)) OS.go(li.dataset.go.startsWith('#') ? li.dataset.go : '#/r/' + li.dataset.go);
    });
  };
  const bar = (v, max, tone = '') => { const p = max > 0 ? Math.min(100, Math.round(v / max * 100)) : 0; return `<span class="obar ${tone}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></span>`; };
  const row = (r, ex = '', right = '') => `<li data-go="${r.id}"${r.type_key === 'task' && OS.meta.exec ? ' data-card' : ''}><div class="lm"><b>${h(r.title)}</b><span class="sub"><span class="code">${h(r.code)}</span>${ex}</span></div><div class="lr">${right}${OS.pill(r.status_id)}</div></li>`;
  const due = r => r.due_at ? ` · <span class="${OS.isOverdue(r) ? 'late' : ''}">${OS.fmt.date(r.due_at)}</span>` : '';

  let linkCache = null, linkAt = 0;
  OPS.links = async (force) => {
    if (!force && linkCache && Date.now() - linkAt < 15e3) return linkCache;
    linkCache = await q(sb().from('os_links').select('*').in('kind', OP_KINDS)); linkAt = Date.now();
    return linkCache;
  };
  OS.on('records', () => { linkCache = null; });
  const parentsOf = (ls, id, kind) => ls.filter(l => l.from_id === id && l.kind === kind).map(l => OS.store.get(l.to_id)).filter(Boolean);
  const childrenOf = (ls, id, kind) => ls.filter(l => l.to_id === id && l.kind === kind).map(l => OS.store.get(l.from_id)).filter(r => r && !r.archived_at);
  const openDeps = (ls, r) => parentsOf(ls, r.id, 'depends_on').filter(open);

  // ───────── workload: estimated hours due within 7 days (incl. overdue) vs weekly capacity ─────────
  OPS.capacity = mid => num(OS.profileOf(mid)?.capacity_hours) ?? num(OS.meta.profiles.find(p => p.member_id === mid && p.department_id)?.capacity_hours) ?? 40;
  OPS.load = (mid, deptId) => {
    const end = OS.today(); end.setDate(end.getDate() + 7);
    const mine = recs().filter(r => WORK_TYPES.includes(r.type_key) && r.owner_id === mid && open(r) && OS.baseOf(r) !== 'draft' && (!deptId || r._depts.includes(deptId)));
    const week = mine.filter(r => r.due_at && new Date(r.due_at) < end);
    const hours = week.reduce((a, r) => a + (num(r.estimate_hours) || 0), 0);
    const cap = OPS.capacity(mid);
    return { hours: Math.round(hours * 10) / 10, cap, unest: week.filter(r => num(r.estimate_hours) == null).length, week: week.length, open: mine.length, late: mine.filter(OS.isOverdue).length, pct: cap ? Math.round(hours / cap * 100) : 0 };
  };
  OPS.loadTone = l => l.pct > 100 ? 'bad' : l.pct >= 85 ? 'warn' : 'ok';
  OPS.loadHint = mid => { const l = OPS.load(mid); return `${OS.fmt.num(l.hours, 1)}/${OS.fmt.num(l.cap, 1)} س هذا الأسبوع`; };
  const loadCell = l => `<div class="load ${OPS.loadTone(l)}"><div class="loadt"><b>${OS.fmt.num(l.hours, 1)}</b><span>/ ${OS.fmt.num(l.cap, 1)} ساعة</span></div>${bar(l.hours, l.cap, OPS.loadTone(l))}<small class="muted">${l.week} مستحقة خلال 7 أيام${l.unest ? ` · ${l.unest} بلا تقدير` : ''}${l.late ? ` · <span class="late">${l.late} متأخرة</span>` : ''}</small></div>`;

  // ───────── classification for "Today" and manager views ─────────
  OPS.classify = (r, ls) => {
    const b = OS.baseOf(r);
    if (b === 'completed' || b === 'cancelled') return 'done';
    if (b === 'blocked') return 'blocked';
    if (b === 'revision') return 'revision';
    if (b === 'in_review') return 'review';
    if (b === 'draft') return 'draft';
    if (b === 'waiting' || openDeps(ls, r).length) return 'waiting';
    if (r.start_at && new Date(r.start_at) > new Date()) return 'later';
    if (OS.isOverdue(r)) return 'late';
    return 'ready';
  };
  const reason = (r, ls) => {
    const d = openDeps(ls, r);
    const st = OS.status(r.status_id)?.name || '';
    return (d.length ? 'ينتظر: ' + d.map(x => `<a href="#/r/${x.id}">${h(x.title)}</a>`).join('، ') : h(r.data?._reason || st)) + ` · ${since(r.updated_at)}`;
  };

  // ───────── department workspace ─────────
  const inDept = (d, t) => recs().filter(r => r.type_key === t && r._depts.includes(d.id));
  const CHARTER = [
    ['purpose', 'غاية القسم', 'لماذا يوجد هذا القسم؟ وما القيمة التي يضيفها للشركة؟'],
    ['scope', 'النطاق', 'ما الذي يدخل في مسؤولية القسم وما الذي لا يدخل.'],
    ['resources', 'الموارد', 'الأشخاص والأدوات والميزانية والأنظمة المتاحة.'],
    ['kpis', 'مؤشرات الأداء', 'كيف نعرف أن القسم يؤدي عمله جيدًا.'],
    ['dependencies', 'الاعتماديات', 'ما يحتاجه القسم من الأقسام الأخرى وما تحتاجه منه.'],
    ['cadence', 'إيقاع العمل', 'الاجتماعات والمراجعات الدورية وتوقيتها.']
  ];
  const objProgress = o => { const t = num(o.data?.target_value), c = num(o.data?.current_value); return t ? { t, c: c || 0, p: Math.min(100, Math.round((c || 0) / t * 100)) } : null; };

  OPS.dept = {
    tabs: [['overview', 'نظرة عامة'], ['plan', 'الخطة التشغيلية'], ['objectives', 'الأهداف'], ['workstreams', 'مجالات العمل'], ['team', 'الفريق'], ['tasks', 'المهام'], ['operations', 'الطلبات الداخلية'], ['sourcing', 'التوريد']],
    more: [['products', 'المنتجات'], ['companies', 'الشركات'], ['categories', 'التصنيفات'], ['files', 'الملفات'], ['activity', 'النشاط']],
    render: {}
  };
  const DR = new Proxy(OPS.dept.render, { set(t, k, fn) { t[k] = async (el, ...a) => { el.onclick = null; return fn(el, ...a); }; return true; } });

  DR.overview = async (el, d, ctx) => {
    const ls = await OPS.links();
    const work = recs().filter(r => WORK_TYPES.includes(r.type_key) && r._depts.includes(d.id) && open(r));
    const tasks = work.filter(r => r.type_key === 'task');
    const cls = new Map(work.map(r => [r.id, OPS.classify(r, ls)]));
    const stuck = work.filter(r => ['blocked', 'waiting'].includes(cls.get(r.id))).sort(OS.by('updated_at'));
    const review = work.filter(r => cls.get(r.id) === 'review').sort(OS.by('updated_at'));
    const late = work.filter(OS.isOverdue);
    const linked = r => ls.some(l => l.from_id === r.id && (l.kind === 'serves' || l.kind === 'in_stream'));
    const unlinked = tasks.filter(r => !linked(r));
    const objs = inDept(d, 'objective').filter(open);
    const team = OS.deptMembersOf(d.id);
    const loads = team.map(m => ({ m, l: OPS.load(m.id) })).sort((a, b) => b.l.pct - a.l.pct);
    const charter = d.charter || {};
    const who = r => r.owner_id ? OS.memberName(r.owner_id) : 'بدون منفّذ';
    // with coordination on, unassigned incoming requests sit in «قرارات مطلوبة» (with the assign button)
    const reqIn = OS.meta?.coord ? [] : recs().filter(r => r.type_key === 'request' && r.data?.to_department === d.id && open(r) && !r.owner_id);
    const dfiles = await (OS.files?.forDept ? OS.files.forDept(d.id).catch(() => []) : []);
    const seen = new Set(), att = [], add = (r, ...x) => { if (seen.has(r.id)) return; seen.add(r.id); att.push(['#/r/' + r.id, r.title, ...x]); };
    late.forEach(r => add(r, `${who(r)} · ${OS.fmt.date(r.due_at)}`, 'متأخرة', 'bad'));
    stuck.forEach(r => add(r, `${openDeps(ls, r).length ? 'ينتظر: ' + openDeps(ls, r).map(x => x.title).join('، ') : (r.data?._reason || OS.status(r.status_id)?.name || '')} · ${since(r.updated_at)}`, 'متوقفة', 'warn'));
    review.forEach(r => add(r, `${who(r)} · ${since(r.updated_at)}`, 'مراجعة', 'warn'));
    reqIn.forEach(r => add(r, `${OS.dept(r.data?.from_department)?.name ? 'من ' + OS.dept(r.data.from_department).name : 'طلب وارد'} · ${since(r.created_at)}`, 'بدون منفّذ', 'warn'));
    dfiles.filter(f => !f.archived_at && OS.files.expiry?.(f)).forEach(f => att.push(['#/documents/attn', f.name, f.expires_at ? 'ينتهي في ' + OS.fmt.date(f.expires_at) : '', OS.files.expiry(f) === 'expired' ? 'منتهٍ' : 'ينتهي قريبًا', OS.files.expiry(f) === 'expired' ? 'bad' : 'warn']));
    const planEmpty = !CHARTER.some(([k]) => (charter[k] || '').trim()) && !objs.length && !inDept(d, 'workstream').length;
    el.innerHTML = `
      ${planEmpty && ctx.canManage ? `<div class="infobox">${OS.icon('target')}<span><b>ابدأ بخطة القسم التشغيلية.</b> اكتب غاية القسم ونطاقه، ثم أضف أهدافه ومجالات عمله، وبعدها اربط المهام بها.</span><button class="btn sm pri" data-go-tab="plan">فتح الخطة</button></div>` : ''}
      <div class="card dsum">${[[tasks.length, 'مهمة مفتوحة', ''], [late.length, 'متأخرة', 'bad'], [stuck.length, 'متوقفة أو منتظرة', 'warn'], [review.length, 'بانتظار المراجعة', ''], [unlinked.length, 'غير مرتبطة بهدف', 'warn']]
        .filter(([n], i) => n || !i).map(([n, l, t]) => `<a href="#/d/${d.id}/tasks" class="${n ? t : ''}"><b class="num">${n}</b> ${l}</a>`).join('<i></i>')}</div>
      <div class="grid2">
        <div class="col">
          <section class="card hcard datt"><div class="ch"><h3>يحتاج انتباه القسم${att.length ? ` <span class="hsum num">${att.length}</span>` : ''}</h3></div>
            ${att.length ? `<ul class="hatt">${att.map(([href, t, hint, tag, tone], i) => `<li${i >= 6 ? ' class="more" hidden' : ''}><a href="${href}" class="${tone}"><i class="hd"></i><span class="htx"><b>${h(t)}</b>${hint ? `<small>${h(hint)}</small>` : ''}</span><span class="hn">${tag}</span></a></li>`).join('')}</ul>${att.length > 6 ? `<button class="hmore" type="button">عرض ${att.length - 6} أخرى</button>` : ''}`
              : `<div class="hok">${OS.icon('check')}<span><b>لا شيء ينتظر القسم الآن</b> <small>لا تأخير ولا توقف ولا مراجعات معلّقة</small></span></div>`}</section>
        </div>
        <div class="col">
          <section class="card"><div class="ch"><h3>تقدّم الخطة</h3><button class="link sm" data-go-tab="objectives">كل الأهداف</button></div>
            ${objs.length ? `<ul class="olist">${objs.map(o => { const p = objProgress(o); return `<li data-go="${o.id}"><div class="ot"><b>${h(o.title)}</b>${OS.pill(o.status_id)}</div>${p ? `${bar(p.c, p.t)}<small class="muted">${OS.fmt.num(p.c)} من ${OS.fmt.num(p.t)} ${h(o.data?.kpi_unit || '')}${o.due_at ? ' · ' + OS.fmt.date(o.due_at) : ''}</small>` : `<small class="muted">${o.data?.kpi ? h(o.data.kpi) : 'لم يُحدَّد مؤشر قياس بعد'}</small>`}</li>`; }).join('')}</ul>` : `<p class="muted sm">لا توجد أهداف لهذا القسم بعد.</p>`}</section>
          <section class="card"><div class="ch"><h3>حِمل الفريق هذا الأسبوع</h3><button class="link sm" data-go-tab="team">الفريق</button></div>
            ${loads.length ? `<ul class="lst loads">${loads.map(({ m, l }) => `<li data-go="#/p/${m.id}/${d.id}"><div class="lm"><span class="who">${OS.avatar(m.id, 'sm')}<b>${h(m.name || m.email)}</b></span></div><div class="lr">${loadCell(l)}</div></li>`).join('')}</ul>
              <p class="muted sm">الحِمل = مجموع الساعات التقديرية للأعمال المستحقة خلال 7 أيام (ومنها المتأخرة) مقابل الطاقة الأسبوعية في الملف التشغيلي.</p>` : '<p class="muted sm">لم يُضف أعضاء لهذا القسم بعد.</p>'}</section>
        </div>
      </div>`;
    el.querySelector('.hmore')?.addEventListener('click', e => { el.querySelectorAll('.datt .more').forEach(x => x.hidden = false); e.currentTarget.remove(); });
    goRows(el, ctx);
  };

  DR.plan = async (el, d, ctx) => {
    const ch = d.charter || {};
    const objs = inDept(d, 'objective').filter(open), wss = inDept(d, 'workstream').filter(open), rsp = inDept(d, 'responsibility').filter(open);
    const byOwner = {}; rsp.forEach(r => { (byOwner[r.owner_id || ''] = byOwner[r.owner_id || ''] || []).push(r); });
    el.innerHTML = `
      <section class="card"><div class="ch"><h3>ميثاق القسم</h3>${ctx.canManage ? `<button class="btn sm ghost" data-a="charter">${OS.icon('edit')}تعديل</button>` : ''}</div>
        <div class="charter">${CHARTER.map(([k, l, hint]) => `<div class="chs"><h4>${l}</h4>${(ch[k] || '').trim() ? `<p>${h(ch[k]).replace(/\n/g, '<br>')}</p>` : `<p class="muted sm">${hint}</p>`}</div>`).join('')}</div></section>
      <div class="grid2">
        <section class="card"><div class="ch"><h3>الأهداف</h3><small class="muted">${objs.length}</small></div>
          ${objs.length ? `<ul class="lst">${objs.map(o => { const p = objProgress(o); return row(o, p ? ` · ${p.p}%` : (o.data?.kpi ? ' · ' + h(o.data.kpi) : '')); }).join('')}</ul>` : '<p class="muted sm">أضف الأهداف من تبويب «الأهداف».</p>'}</section>
        <section class="card"><div class="ch"><h3>مجالات العمل</h3><small class="muted">${wss.length}</small></div>
          ${wss.length ? `<ul class="lst">${wss.map(w => row(w, w.owner_id ? ' · ' + h(OS.memberName(w.owner_id)) : ' · بدون مسؤول')).join('')}</ul>` : '<p class="muted sm">أضف مجالات العمل من تبويبها.</p>'}</section>
      </div>
      <div class="grid2">
        <section class="card"><h3>مسؤوليات الفريق</h3>
          ${rsp.length ? Object.entries(byOwner).map(([mid, rs]) => `<h4 class="gh2">${mid ? OS.avatar(mid, 'xs') + h(OS.memberName(mid)) : 'بدون مسؤول'} <small>${rs.length}</small></h4><ul class="lst">${rs.map(r => row(r, r.data?.frequency ? ' · ' + h(r.data.frequency) : '')).join('')}</ul>`).join('') : `<p class="muted sm">لا توجد مسؤوليات مسجّلة. المسؤولية عمل مستمر أو دوري يملكه شخص محدد.</p>`}
          ${OS.can('create') ? `<button class="btn sm ghost" data-a="rsp">${OS.icon('plus')}مسؤولية</button>` : ''}</section>
        <section class="card"><h3>المخرجات المتوقعة</h3>
          ${wss.filter(w => (w.data?.deliverables || '').trim()).length ? `<dl class="kv one">${wss.filter(w => (w.data?.deliverables || '').trim()).map(w => `<div><dt><a href="#/r/${w.id}">${h(w.title)}</a></dt><dd>${h(w.data.deliverables).replace(/\n/g, '<br>')}</dd></div>`).join('')}</dl>` : '<p class="muted sm">تُعرض هنا مخرجات كل مجال عمل عند تعبئتها.</p>'}</section>
      </div>`;
    goRows(el, ctx);
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'charter') charterDialog(d, () => ctx.show('plan'));
      if (a === 'rsp') { const n = await OS.quickCreate('responsibility', { depts: [d.id], noDraft: true }); if (n) ctx.show('plan'); }
    };
  };
  function charterDialog(d, done) {
    const ch = d.charter || {};
    const dl = OS.sheet({ title: 'ميثاق القسم · ' + d.name, body: CHARTER.map(([k, l, hint]) => `<label class="fld"><span>${l}</span><textarea class="inp" rows="3" data-k="${k}" placeholder="${h(hint)}">${h(ch[k] || '')}</textarea></label>`).join(''), foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>' });
    OS.$('[data-c]', dl.el).onclick = () => dl.close();
    OS.$('[data-ok]', dl.el).onclick = async e => {
      const next = { ...ch }; OS.$$('[data-k]', dl.el).forEach(t => { next[t.dataset.k] = t.value.trim(); });
      e.target.disabled = true;
      try {
        const rows = await q(sb().from('os_departments').update({ charter: next }).eq('id', d.id).select());
        if (!rows.length) throw new Error('لا تملك صلاحية تعديل هذا القسم');
        Object.assign(d, rows[0]); const m = OS.dept(d.id); if (m) m.charter = rows[0].charter;
        OS.toast('تم حفظ الميثاق'); dl.close(); done();
      } catch (er) { OS.fail(er); e.target.disabled = false; }
    };
  }

  const recCards = (rs, ls, kind) => `<div class="ocards">${rs.map(r => {
    const kids = childrenOf(ls, r.id, kind).filter(x => WORK_TYPES.includes(x.type_key));
    const op = kids.filter(open), late = op.filter(OS.isOverdue).length;
    const p = r.type_key === 'objective' ? objProgress(r) : null;
    const serves = r.type_key === 'workstream' ? parentsOf(ls, r.id, 'serves') : [];
    return `<article class="ocard" data-go="${r.id}"><header><span class="code">${h(r.code)}</span>${OS.pill(r.status_id)}</header><h3>${h(r.title)}</h3>
      ${p ? `${bar(p.c, p.t)}<p class="muted sm">${OS.fmt.num(p.c)} من ${OS.fmt.num(p.t)} ${h(r.data?.kpi_unit || '')}</p>` : r.type_key === 'objective' ? `<p class="muted sm">${h(r.data?.kpi || 'لا يوجد مؤشر قياس')}</p>` : `<p class="muted sm">${h((r.data?.purpose || '').slice(0, 120) || 'لم يُكتب الغرض بعد')}</p>`}
      ${serves.length ? `<p class="sm">${OS.icon('target', 'sm')}${serves.map(s => h(s.title)).join('، ')}</p>` : ''}
      <footer>${r.owner_id ? `<span class="who">${OS.avatar(r.owner_id, 'xs')}${h(OS.memberName(r.owner_id))}</span>` : '<span class="muted sm">بدون مسؤول</span>'}<span class="muted sm">${op.length} مفتوح${late ? ` · <span class="late">${late} متأخر</span>` : ''}${r.due_at ? ' · ' + OS.fmt.date(r.due_at) : ''}</span></footer></article>`;
  }).join('')}</div>`;
  const cardsTab = (type, kind, intro) => async (el, d, ctx) => {
    const ls = await OPS.links();
    const all = inDept(d, type), act = all.filter(open), closed = all.filter(r => !open(r));
    const T = OS.type(type);
    el.innerHTML = `<div class="ch tabhead"><p class="muted">${intro}</p>${OS.can('create') ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}${h(T?.name || '')}</button>` : ''}</div>
      ${act.length ? recCards(act, ls, kind) : empty(`لا يوجد ${h(T?.name_plural || '')} نشطة لهذا القسم.`)}
      ${closed.length ? `<details class="more"><summary>مغلقة (${closed.length})</summary>${recCards(closed, ls, kind)}</details>` : ''}`;
    goRows(el, ctx);
    const nb = OS.$('[data-a=new]', el); if (nb) nb.onclick = async () => { const n = await OS.quickCreate(type, { depts: [d.id], noDraft: true }); if (n) ctx.show(type === 'objective' ? 'objectives' : 'workstreams'); };
  };
  DR.objectives = cardsTab('objective', 'serves', 'أهداف القسم القابلة للقياس. كل مهمة ومجال عمل يمكن ربطه بالهدف الذي يخدمه.');
  DR.workstreams = cardsTab('workstream', 'in_stream', 'مجالات العمل المستمرة للقسم: غرضها، نطاقها، مسؤولها، ومخرجاتها.');

  DR.team = async (el, d, ctx) => {
    const team = OS.deptMembersOf(d.id), rsp = inDept(d, 'responsibility').filter(open);
    const roleOf = mid => OS.meta.deptMembers.find(x => x.department_id === d.id && x.member_id === mid)?.role || (d.lead_id === mid ? 'manager' : 'member');
    const canEd = OS.canEditProfile(d.id);
    el.innerHTML = team.length ? `<div class="pcards">${team.map(m => {
      const pf = OS.profileOf(m.id, d.id), l = OPS.load(m.id), mine = rsp.filter(r => r.owner_id === m.id);
      return `<article class="pcard" data-go="#/p/${m.id}/${d.id}"><header>${OS.avatar(m.id)}<div><h3>${h(m.name || m.email)}</h3><p class="muted sm">${h(pf?.role_title || m.title || '')}${pf?.role_title || m.title ? ' · ' : ''}${{ manager: 'مدير القسم', member: 'عضو', viewer: 'مشاهد' }[roleOf(m.id)]}</p></div></header>
        <p class="sm ${pf?.purpose ? '' : 'muted'}">${h((pf?.purpose || 'لا يوجد ملف تشغيلي لهذا القسم بعد.').slice(0, 140))}</p>
        ${loadCell(l)}
        <footer><span class="muted sm">${mine.length} مسؤولية · ${l.open} عمل مفتوح</span>${canEd ? `<button class="btn sm ghost" data-ep="${m.id}">${OS.icon('edit')}${pf ? 'تعديل الملف' : 'إنشاء ملف'}</button>` : ''}</footer></article>`;
    }).join('')}</div>` : empty('لم يُضف أعضاء لهذا القسم بعد.', OS.can('manage_team') ? 'أضفهم من «تعديل القسم» أو من صفحة الفريق.' : '');
    goRows(el, ctx);
    el.onclick = e => { const b = e.target.closest('[data-ep]'); if (b) profileDialog(b.dataset.ep, d.id, () => ctx.show('team')); };
  };

  // ───────── individual operating profile ─────────
  const PF = [
    ['role_title', 'المسمى في هذا السياق', 'input'], ['manager_id', 'المدير المباشر', 'member'],
    ['purpose', 'الغاية من الدور', 'text', 'لماذا يوجد هذا الدور؟'], ['scope', 'النطاق', 'text', 'ما الذي يملكه وما الذي لا يملكه.'],
    ['specialties', 'التخصصات', 'tags', 'افصل بينها بفاصلة'], ['duties', 'المهام الأساسية', 'text'], ['tools', 'الأدوات والأنظمة', 'text'],
    ['authority', 'الصلاحيات والقرارات', 'text', 'ما يقرره بنفسه دون الرجوع لأحد.'], ['limits', 'الحدود', 'text', 'ما يحتاج موافقة أو ليس من مسؤوليته.'],
    ['deliverables', 'المخرجات المتوقعة', 'text'], ['standards', 'معايير الجودة', 'text'], ['capacity_hours', 'الطاقة الأسبوعية (ساعة)', 'number']
  ];
  async function reloadProfiles() { OS.meta.profiles = await q(sb().from('os_member_profiles').select('*')); }
  function profileDialog(mid, deptId, done) {
    const pf = OS.profileOf(mid, deptId) || {};
    const d = deptId ? OS.dept(deptId) : null;
    const fld = ([k, l, kind, ph]) => {
      const v = pf[k];
      if (kind === 'member') return `<label class="fld"><span>${l}</span><select class="inp" data-k="${k}"><option value="">—</option>${OS.meta.members.filter(m => m.active && m.id !== mid).map(m => `<option value="${m.id}"${v === m.id ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select></label>`;
      if (kind === 'text') return `<label class="fld"><span>${l}</span><textarea class="inp" rows="2" data-k="${k}" placeholder="${h(ph || '')}">${h(v || '')}</textarea></label>`;
      if (kind === 'tags') return `<label class="fld"><span>${l}</span><input class="inp" data-k="${k}" value="${h((v || []).join('، '))}" placeholder="${h(ph || '')}"></label>`;
      if (kind === 'number') return `<label class="fld"><span>${l}</span><input class="inp" type="number" min="0" max="100" step="0.5" data-k="${k}" value="${h(v ?? 40)}"></label>`;
      return `<label class="fld"><span>${l}</span><input class="inp" data-k="${k}" value="${h(v || '')}"></label>`;
    };
    const dl = OS.sheet({ title: `الملف التشغيلي · ${OS.memberName(mid)}${d ? ' · ' + d.name : ' · عام'}`, body: `<p class="muted sm">يصف ما يملكه هذا الشخص فعليًا في ${d ? 'هذا القسم' : 'الشركة'}، حتى يعرف كل فرد ما المطلوب منه وما حدوده.</p>${PF.map(fld).join('')}`, foot: `${pf.id ? '<button class="btn ghost danger" data-del>حذف الملف</button>' : ''}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>` });
    OS.$('[data-c]', dl.el).onclick = () => dl.close();
    const del = OS.$('[data-del]', dl.el);
    if (del) del.onclick = async () => { if (!await OS.confirm('حذف هذا الملف التشغيلي؟', { danger: true, ok: 'حذف' })) return; try { await q(sb().from('os_member_profiles').delete().eq('id', pf.id)); await reloadProfiles(); dl.close(); OS.toast('تم الحذف'); done(); } catch (er) { OS.fail(er); } };
    OS.$('[data-ok]', dl.el).onclick = async e => {
      const row = {};
      OS.$$('[data-k]', dl.el).forEach(x => {
        const k = x.dataset.k, kind = PF.find(f => f[0] === k)[2], v = x.value.trim();
        row[k] = kind === 'tags' ? v.split(/[,،\n]/).map(s => s.trim()).filter(Boolean) : kind === 'number' ? (v === '' ? 40 : Number(v)) : kind === 'member' ? (v || null) : v;
      });
      if (row.capacity_hours < 0 || row.capacity_hours > 100) return OS.toast('الطاقة الأسبوعية بين 0 و100 ساعة', 'bad');
      e.target.disabled = true;
      try {
        if (pf.id) { const r = await q(sb().from('os_member_profiles').update(row).eq('id', pf.id).select()); if (!r.length) throw new Error('لا تملك صلاحية تعديل هذا الملف'); }
        else await q(sb().from('os_member_profiles').insert({ ...row, member_id: mid, department_id: deptId || null }).select());
        await reloadProfiles(); OS.toast('تم حفظ الملف التشغيلي'); dl.close(); done();
      } catch (er) { OS.fail(er); e.target.disabled = false; }
    };
  }
  OPS.profileDialog = profileDialog;

  R.p = async (page, rt) => {
    if (!OS.meta.ops) { page.innerHTML = `<div class="empty">${OS.icon('lock')}<h3>الطبقة التشغيلية غير مفعّلة بعد</h3></div>`; return; }
    const m = OS.member(rt.args[0]);
    if (!m) { page.innerHTML = `<div class="empty">${OS.icon('user')}<h3>العضو غير موجود</h3></div>`; return; }
    await OS.store.ensure(['task', 'request', 'sourcing', 'objective', 'workstream', 'responsibility']);
    const depts = OS.activeDepts().filter(d => OS.deptMembersOf(d.id).some(x => x.id === m.id));
    const tabs = [['', 'عام'], ...depts.map(d => [d.id, d.name])];
    let cur = rt.args[1] === 'general' ? '' : rt.args[1] && tabs.some(t => t[0] === rt.args[1]) ? rt.args[1] : (depts[0]?.id || '');
    const l = OPS.load(m.id);
    const draw = () => {
      const pf = OS.profileOf(m.id, cur || null), canEd = cur ? OS.canEditProfile(cur) : OS.meta.ops && OS.can('manage_team');
      const mine = recs().filter(r => r.owner_id === m.id && (!cur || r._depts.includes(cur)));
      const rsp = mine.filter(r => r.type_key === 'responsibility' && open(r)), wss = mine.filter(r => r.type_key === 'workstream' && open(r));
      const work = mine.filter(r => WORK_TYPES.includes(r.type_key) && open(r)).sort(OS.by(r => r.due_at || '9'));
      const txt = k => (pf?.[k] || '').trim() ? `<p>${h(pf[k]).replace(/\n/g, '<br>')}</p>` : '<p class="muted sm">—</p>';
      OS.$('.pbody', page).innerHTML = `
        <div class="grid2">
          <section class="card"><div class="ch"><h3>الملف التشغيلي${cur ? ' · ' + h(OS.dept(cur)?.name || '') : ' العام'}</h3>${canEd ? `<button class="btn sm ${pf ? 'ghost' : 'pri'}" data-a="edit">${OS.icon(pf ? 'edit' : 'plus')}${pf ? 'تعديل' : 'إنشاء الملف'}</button>` : ''}</div>
            ${pf ? `<dl class="kv one">
              <div><dt>المسمى</dt><dd>${h(pf.role_title || '—')}</dd></div>
              <div><dt>المدير المباشر</dt><dd>${pf.manager_id ? OS.avatar(pf.manager_id, 'xs') + h(OS.memberName(pf.manager_id)) : '—'}</dd></div>
              <div><dt>الغاية</dt><dd>${txt('purpose')}</dd></div><div><dt>النطاق</dt><dd>${txt('scope')}</dd></div>
              <div><dt>التخصصات</dt><dd>${(pf.specialties || []).map(s => `<span class="tag">${h(s)}</span>`).join(' ') || '—'}</dd></div>
              <div><dt>المهام الأساسية</dt><dd>${txt('duties')}</dd></div><div><dt>الأدوات</dt><dd>${txt('tools')}</dd></div>
              <div><dt>الصلاحيات</dt><dd>${txt('authority')}</dd></div><div><dt>الحدود</dt><dd>${txt('limits')}</dd></div>
              <div><dt>المخرجات</dt><dd>${txt('deliverables')}</dd></div><div><dt>معايير الجودة</dt><dd>${txt('standards')}</dd></div>
              <div><dt>الطاقة الأسبوعية</dt><dd>${OS.fmt.num(pf.capacity_hours, 1)} ساعة</dd></div>
              <div><dt>آخر تحديث</dt><dd class="muted sm">${OS.fmt.datetime(pf.updated_at)}${pf.updated_by ? ' · ' + h(OS.memberName(pf.updated_by)) : ''}</dd></div></dl>`
            : empty('لا يوجد ملف تشغيلي هنا بعد.', canEd ? 'أنشئه لتوضيح غاية الدور ونطاقه وحدوده.' : 'يُنشئه مدير القسم.')}</section>
          <div class="col">
            <section class="card"><h3>الحِمل هذا الأسبوع</h3>${loadCell(l)}</section>
            <section class="card"><h3>المسؤوليات</h3>${rsp.length ? `<ul class="lst">${rsp.map(r => row(r, r.data?.frequency ? ' · ' + h(r.data.frequency) : '')).join('')}</ul>` : '<p class="muted sm">لا توجد مسؤوليات مسجّلة.</p>'}</section>
            <section class="card"><h3>مجالات العمل</h3>${wss.length ? `<ul class="lst">${wss.map(r => row(r)).join('')}</ul>` : '<p class="muted sm">لا يقود مجال عمل حاليًا.</p>'}</section>
            <section class="card"><h3>الأعمال المفتوحة</h3>${work.length ? `<ul class="lst">${work.slice(0, 15).map(r => row(r, due(r))).join('')}</ul>` : '<p class="muted sm">لا توجد أعمال مفتوحة.</p>'}</section>
          </div>
        </div>`;
      OS.$$('[data-tab]', page).forEach(b => { const on = b.dataset.tab === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      const ed = OS.$('[data-a=edit]', page); if (ed) ed.onclick = () => profileDialog(m.id, cur || null, draw);
    };
    page.innerHTML = `<header class="phd">${OS.avatar(m.id, 'lg')}<div><nav class="crumbs"><a href="#/team">الفريق</a></nav><h1>${h(m.name || m.email)}</h1><p class="muted">${h(m.title || '')}${m.title ? ' · ' : ''}${h(OS.meta.roles.find(r => r.key === m.role)?.name || m.role)}</p>
      <div class="rmeta">${depts.map(d => `<a class="chip" href="#/d/${d.id}" style="--c:${h(d.color)}">${h(d.name)}</a>`).join('')}</div></div></header>
      ${OS.tabsHtml(tabs.map(([k, l]) => [k, l]), cur)}<div class="pbody"></div>`;
    OS.$('.tabs', page).onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; cur = b.dataset.tab; history.replaceState(null, '', '#/p/' + m.id + '/' + (cur || 'general')); draw(); };
    goRows(OS.$('.pbody', page));
    draw();
  };

  // ───────── RACI + plan links on the record page ─────────
  const RACI_TYPES = OPS.RACI_TYPES = ['task', 'request', 'sourcing', 'objective', 'workstream', 'responsibility'];
  const LINKABLE = OPS.LINKABLE = { task: ['serves', 'in_stream'], request: ['serves', 'in_stream'], sourcing: ['serves', 'in_stream'], workstream: ['serves'], responsibility: ['in_stream'] };
  // kind → [target type, add-button label, icon]
  const LK = OPS.LINK_TARGET = { serves: ['objective', 'ربط بهدف', 'target'], in_stream: ['workstream', 'ربط بمجال عمل', 'stream'] };
  OPS.side = async (aside, r, ctx) => {
    if (!aside || !RACI_TYPES.includes(r.type_key)) return;
    const [people, ls] = await Promise.all([q(sb().from('os_record_people').select('*').eq('record_id', r.id)), OS.links.of(r.id)]);
    const kinds = LINKABLE[r.type_key] || [];
    if (kinds.length) await OS.store.ensure([...new Set(kinds.map(k => LK[k][0]))]);
    const who = id => id ? OS.avatar(id, 'xs') + h(OS.memberName(id)) : '<span class="muted">—</span>';
    const ppl = role => people.filter(p => p.role === role);
    const ed = ctx.canEdit;
    const sec = document.createElement('div');
    sec.className = 'raci';
    sec.innerHTML = `<h3>الأدوار</h3><dl class="kv one">
        <div><dt title="ينفّذ العمل">المنفّذ</dt><dd>${who(r.owner_id)}</dd></div>
        <div><dt title="يملك النتيجة ويتخذ القرار">صاحب القرار</dt><dd>${ed ? `<button class="metabtn sm" data-r="accountable_id">${who(r.accountable_id)}</button>` : who(r.accountable_id)}</dd></div>
        <div><dt title="يراجع العمل قبل إغلاقه">المراجع</dt><dd>${ed ? `<button class="metabtn sm" data-r="reviewer_id">${who(r.reviewer_id)}</button>` : who(r.reviewer_id)}</dd></div>
        ${WORK_TYPES.includes(r.type_key) ? `<div><dt>ساعات تقديرية</dt><dd>${ed ? `<button class="metabtn sm" data-a="est">${r.estimate_hours != null ? OS.fmt.num(r.estimate_hours, 1) + ' ساعة' : '<span class="muted">أضف تقديرًا</span>'}</button>` : (r.estimate_hours != null ? OS.fmt.num(r.estimate_hours, 1) + ' ساعة' : '—')}</dd></div>` : ''}
        ${[['contributor', 'المساهمون'], ['informed', 'للاطلاع']].map(([k, l]) => `<div><dt>${l}</dt><dd class="ppl">${ppl(k).map(p => `<span class="pchip">${OS.avatar(p.member_id, 'xs')}${h(OS.memberName(p.member_id))}${ed || p.member_id === OS.meta.me.id ? `<button data-rm="${k}:${p.member_id}" aria-label="إزالة">${OS.icon('x', 'sm')}</button>` : ''}</span>`).join('')}${ed ? `<button class="btn icon sm ghost" data-add="${k}" aria-label="إضافة">${OS.icon('plus')}</button>` : ppl(k).length ? '' : '<span class="muted">—</span>'}</dd></div>`).join('')}
      </dl>
      ${kinds.length ? `<h3>ضمن الخطة</h3><ul class="plinks">${ls.filter(l => l.from_id === r.id && kinds.includes(l.kind)).map(l => { const t = OS.store.get(l.to_id); return t ? `<li>${OS.icon(LK[l.kind][2], 'sm')}<a href="#/r/${t.id}">${h(t.title)}</a>${l.version ? `<span class="tag">إ${l.version}</span>` : ''}${ed ? `<button class="btn icon sm ghost" data-unl="${l.id}" aria-label="إلغاء الربط">${OS.icon('x', 'sm')}</button>` : ''}</li>` : ''; }).join('') || '<li class="muted sm">غير مرتبط بالخطة بعد.</li>'}</ul>
        ${ed ? `<div class="acts">${kinds.map(k => `<button class="btn sm ghost" data-lk="${k}">${OS.icon('plus')}${LK[k][1]}</button>`).join('')}</div>` : ''}` : ''}
      ${r.type_key === 'task' && OS.exec?.card ? `<button class="btn sm pri wcard" data-a="card">${OS.icon('check')}بطاقة العمل</button>` : ''}`;
    aside.append(sec);
    const memberMenu = (btn, cur, pick, excl = []) => OS.menu(btn, [{ label: 'لا أحد', icon: 'x', onClick: () => pick(null) }, ...OS.meta.members.filter(m => m.active && !excl.includes(m.id)).map(m => ({ label: m.name || m.email, icon: 'user', on: m.id === cur, hint: OPS.loadHint(m.id), onClick: () => pick(m.id) }))], { align: 'end' });
    sec.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      try {
        if (b.dataset.r) memberMenu(b, r[b.dataset.r], async id => { if (id && b.dataset.r === 'reviewer_id' && id === r.owner_id) return OS.toast('المراجع يجب أن يكون شخصًا غير المنفّذ', 'bad'); try { await OS.patch(r, { [b.dataset.r]: id }); OS.toast('تم التحديث'); ctx.refresh(); } catch (er) { OS.fail(er); } });
        if (b.dataset.a === 'est') { const v = await OS.ask('الساعات التقديرية', { label: 'كم ساعة عمل يحتاج هذا؟ (0 لإزالة التقدير)', value: r.estimate_hours ?? '' }); if (v == null) return; const n = Number(v.replace(',', '.')); if (isNaN(n) || n < 0 || n > 2000) return OS.toast('أدخل رقمًا بين 0 و2000', 'bad'); await OS.patch(r, { estimate_hours: n || null }); ctx.refresh(); }
        if (b.dataset.add) { const role = b.dataset.add; memberMenu(b, null, async id => { if (!id) return; try { await q(sb().from('os_record_people').insert({ record_id: r.id, member_id: id, role })); ctx.refresh(); } catch (er) { OS.fail(er); } }, ppl(role).map(p => p.member_id)); }
        if (b.dataset.rm) { const [role, id] = b.dataset.rm.split(':'); await q(sb().from('os_record_people').delete().eq('record_id', r.id).eq('member_id', id).eq('role', role)); ctx.refresh(); }
        if (b.dataset.a === 'card') return OS.exec.card(r.id, () => ctx.refresh());
        if (b.dataset.lk) { const t = await OS.pickRecord({ type: LK[b.dataset.lk][0], exclude: [r.id], title: LK[b.dataset.lk][1] }); if (t) { await OS.links.add(r.id, t.id, b.dataset.lk); linkCache = null; ctx.refresh(); } }
        if (b.dataset.unl) { await OS.links.remove(b.dataset.unl); linkCache = null; ctx.refresh(); }
      } catch (er) { OS.fail(er); }
    };
  };

  // ───────── member workspace ─────────
  const legacyMy = R.my;
  const MY_TABS = OPS.MY_TABS = [['today', 'اليوم'], ['duties', 'مسؤولياتي'], ['tasks', 'مهامي'], ['follow', 'متابعات'], ['sent', 'أعمال سلّمتها'], ['records', 'سجلاتي']];
  R.my = async (page, rt) => {
    if (!OS.meta.ops) return legacyMy(page, rt);
    await OS.store.ensure(OS.activeTypes().map(t => t.key));
    const me = OS.meta.me;
    let tab = MY_TABS.some(t => t[0] === rt.args[0]) ? rt.args[0] : 'today';
    page.innerHTML = `${OS.ph('عملي', new Date().toLocaleDateString(OS.locale(), { weekday: 'long', day: 'numeric', month: 'long' }), `<a class="btn ghost" href="#/p/${me.id}">${OS.icon('user')}ملفي التشغيلي</a>${OS.can('create') ? `<button class="btn pri" data-new="task">${OS.icon('plus')}مهمة</button>` : ''}`)}${OS.tabsHtml(MY_TABS, tab)}<div class="tabc"></div>`;
    const tc = OS.$('.tabc', page);
    const show = async k => {
      tab = k; history.replaceState(null, '', '#/my' + (k === 'today' ? '' : '/' + k));
      OS.$$('[data-tab]', page).forEach(b => { b.classList.toggle('on', b.dataset.tab === k); b.setAttribute('aria-selected', b.dataset.tab === k); });
      tc.innerHTML = '<div class="loading"><span></span></div>';
      try { await MY[k](tc, me); OS.F.hydrate(tc); } catch (e) { console.error(e); tc.innerHTML = `<div class="empty bad"><p>${h(OS.errText(e))}</p></div>`; }
    };
    OS.$('.tabs', page).onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };
    const nb = OS.$('[data-new]', page); if (nb) nb.onclick = async () => { if (await OS.quickCreate('task', { owner_id: me.id })) show(tab); };
    goRows(tc);
    show(tab);
  };
  const MY = OPS.MY = {};
  const prio = (a, b) => (a.priority || 2) - (b.priority || 2) || String(a.due_at || '9').localeCompare(String(b.due_at || '9'));
  MY.today = async (el, me) => {
    const ls = await OPS.links();
    const work = recs().filter(r => WORK_TYPES.includes(r.type_key) && open(r));
    const mine = work.filter(r => r.owner_id === me.id);
    const B = { late: [], revision: [], ready: [], review: [], waiting: [], blocked: [], later: [], draft: [] };
    mine.forEach(r => { const c = OPS.classify(r, ls); if (c === 'review') return; (B[c] || B.ready).push(r); });
    const toReview = work.filter(r => OS.baseOf(r) === 'in_review' && (r.reviewer_id === me.id || (!r.reviewer_id && r.accountable_id === me.id)));
    const daily = recs().filter(r => r.type_key === 'responsibility' && r.owner_id === me.id && open(r) && ['يومية', 'مستمرة'].includes(r.data?.frequency));
    const l = OPS.load(me.id);
    B.ready.sort(prio); B.late.sort(OS.by('due_at'));
    const sec = (title, rs, tone, ex, note = '') => rs.length ? `<section class="card tsec ${tone || ''}"><div class="ch"><h3>${title} <small>${rs.length}</small></h3>${note ? `<small class="muted">${note}</small>` : ''}</div><ul class="lst">${rs.map(r => row(r, ex(r), r.priority === 1 ? `<span class="pri" style="--c:${OS.PRI[1][1]}">${OS.icon('flag')}</span>` : '')).join('')}</ul></section>` : '';
    const nothing = !mine.length && !toReview.length && !daily.length;
    el.innerHTML = `
      <div class="stats sm">
        ${stat(B.ready.length + B.late.length, 'جاهزة للعمل', '#/my/tasks', 'check')}
        ${stat(B.late.length, 'متأخرة', '#/my/tasks', 'clock', B.late.length ? 'bad' : '')}
        ${stat(toReview.length, 'بانتظار مراجعتي', '#/my', 'eye')}
        ${stat(B.waiting.length + B.blocked.length, 'منتظرة أو متوقفة', '#/my/tasks', 'alert', B.blocked.length ? 'warn' : '')}
      </div>
      <div class="grid2 today">
        <div class="col">
          ${sec('متأخرة', B.late, 'bad', r => due(r))}
          ${sec('مطلوب تعديلها', B.revision, 'warn', r => r.reviewer_id ? ' · المراجع: ' + h(OS.memberName(r.reviewer_id)) : '')}
          ${sec('جاهزة للعمل', B.ready, '', r => due(r) + (r.estimate_hours != null ? ` · ${OS.fmt.num(r.estimate_hours, 1)} س` : ''), 'مرتبة حسب الأولوية ثم الموعد')}
          ${nothing ? `<section class="card">${empty('لا يوجد عمل مسند إليك الآن.', 'عندما يُسند إليك عمل جاهز سيظهر هنا.')}</section>` : (!B.ready.length && !B.late.length && !B.revision.length ? `<section class="card">${empty('لا يوجد عمل جاهز للتنفيذ الآن.', 'كل أعمالك المفتوحة إما منتظرة أو متوقفة أو قيد المراجعة.')}</section>` : '')}
        </div>
        <div class="col">
          <section class="card"><h3>حِملي هذا الأسبوع</h3>${loadCell(l)}</section>
          ${sec('بانتظار مراجعتي', toReview, '', r => ' · ' + (r.owner_id ? h(OS.memberName(r.owner_id)) : '') + ` · ${since(r.updated_at)}`)}
          ${daily.length ? `<section class="card"><h3>مسؤوليات مستمرة</h3><ul class="lst">${daily.map(r => row(r, ' · ' + h(r.data.frequency))).join('')}</ul></section>` : ''}
          ${sec('منتظرة', B.waiting, '', r => ' · ' + reason(r, ls), 'لا تبدأ حتى يكتمل ما تنتظره')}
          ${sec('متوقفة', B.blocked, 'warn', r => ' · ' + reason(r, ls))}
          ${sec('تبدأ لاحقًا', B.later, '', r => ' · تبدأ ' + OS.fmt.date(r.start_at))}
          ${sec('مسودات', B.draft, '', r => due(r))}
        </div>
      </div>`;
  };
  MY.duties = async (el, me) => {
    const rs = recs().filter(r => r.type_key === 'responsibility' && r.owner_id === me.id);
    const act = rs.filter(open);
    const byF = {}; act.forEach(r => { const f = r.data?.frequency || 'غير محددة'; (byF[f] = byF[f] || []).push(r); });
    el.innerHTML = act.length ? Object.entries(byF).map(([f, xs]) => `<section class="card"><h3>${h(f)} <small class="muted">${xs.length}</small></h3><ul class="lst">${xs.map(r => row(r, r._depts.map(d => ' · ' + h(OS.dept(d)?.name || '')).join(''))).join('')}</ul></section>`).join('')
      : `<section class="card">${empty('لا توجد مسؤوليات مسجّلة باسمك.', 'المسؤوليات أعمال مستمرة أو دورية تملكها، ويضيفها مدير القسم من الخطة التشغيلية.')}</section>`;
  };
  MY.tasks = async (el, me) => OS.collection(el, { type: 'task', key: 'my:task', base: r => r.owner_id === me.id, defaults: { owner_id: me.id }, layout: 'list' });
  MY.follow = async (el, me) => {
    const all = recs().filter(open);
    const people = await q(sb().from('os_record_people').select('*').eq('member_id', me.id)).catch(() => []);
    const pIds = new Set(people.map(p => p.record_id));
    const acc = all.filter(r => r.accountable_id === me.id && r.owner_id !== me.id && r.type_key !== 'objective');
    const rev = all.filter(r => r.reviewer_id === me.id && OS.baseOf(r) !== 'in_review');
    const inv = all.filter(r => pIds.has(r.id));
    const t7 = OS.today(); t7.setDate(t7.getDate() + 7);
    const fol = all.filter(r => r.type_key === 'company' && r.owner_id === me.id && r.data?.next_followup && new Date(r.data.next_followup) < t7).sort(OS.by(r => r.data.next_followup));
    const card = (t, rs, ex, e) => `<section class="card"><h3>${t} <small class="muted">${rs.length}</small></h3>${rs.length ? `<ul class="lst">${rs.map(r => row(r, ex(r), r.owner_id ? OS.avatar(r.owner_id, 'xs') : '')).join('')}</ul>` : `<p class="muted sm">${e}</p>`}</section>`;
    el.innerHTML = `<div class="grid2"><div class="col">
      ${card('أنا صاحب القرار فيها', acc, r => due(r), 'لا توجد أعمال يملك قرارها غيرك.')}
      ${card('سأراجعها عند التسليم', rev, r => due(r), 'لا شيء.')}</div><div class="col">
      ${card('أساهم فيها أو للاطلاع', inv, r => ' · ' + (people.find(p => p.record_id === r.id)?.role === 'contributor' ? 'مساهم' : 'للاطلاع'), 'لا شيء.')}
      ${card('متابعات الشركات', fol, r => ' · <span class="' + (new Date(r.data.next_followup) < OS.today() ? 'late' : '') + '">' + OS.fmt.date(r.data.next_followup) + '</span>', 'لا توجد متابعات خلال الأسبوع.')}</div></div>`;
  };
  MY.sent = async (el, me) => {
    const rs = recs().filter(r => r.owner_id === me.id && OS.baseOf(r) === 'in_review').sort(OS.by('updated_at'));
    const done = recs().filter(r => r.owner_id === me.id && WORK_TYPES.includes(r.type_key) && OS.baseOf(r) === 'completed').sort(OS.by('updated_at', -1)).slice(0, 15);
    el.innerHTML = `<section class="card"><h3>بانتظار المراجعة <small class="muted">${rs.length}</small></h3>${rs.length ? `<ul class="lst">${rs.map(r => row(r, ` · المراجع: ${r.reviewer_id ? h(OS.memberName(r.reviewer_id)) : (r.accountable_id ? h(OS.memberName(r.accountable_id)) : 'غير محدد')} · ${since(r.updated_at)}`)).join('')}</ul>` : '<p class="muted sm">لا يوجد عمل سلّمته بانتظار المراجعة.</p>'}</section>
      <section class="card"><h3>أُنجزت مؤخرًا</h3>${done.length ? `<ul class="lst">${done.map(r => row(r, ' · ' + OS.fmt.rel(r.updated_at))).join('')}</ul>` : '<p class="muted sm">لا شيء بعد.</p>'}</section>`;
  };
  MY.records = async (el, me) => {
    const rs = recs().filter(r => !WORK_TYPES.includes(r.type_key) && r.type_key !== 'responsibility' && r.owner_id === me.id && open(r)).sort(OS.by('updated_at', -1));
    el.innerHTML = `<section class="card"><h3>سجلات أنا مسؤول عنها <small class="muted">${rs.length}</small></h3>${rs.length ? `<ul class="lst">${rs.slice(0, 60).map(r => row(r, ' · ' + h(OS.type(r.type_key)?.name || ''))).join('')}</ul>` : '<p class="muted sm">لا شيء بعد.</p>'}</section>`;
  };
})();
