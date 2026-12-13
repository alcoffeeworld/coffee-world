/* Coffee OS: coordination layer (Phase 3)
   approvals, internal requests routed through the receiving manager, cross-department assignment,
   workload / due-date warnings, priority conflicts and escalation.
   The rules themselves live in the database (migration 009); this file explains them and offers the right path.
   Active only once migration 009 has run (OS.meta.coord). */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes, q = OS.q;
  const sb = () => OS.sb;
  const CO = OS.coord = {};
  const WORK = ['task', 'request', 'sourcing'];
  const recs = () => [...OS.store.recs.values()].filter(r => !r.archived_at);
  const open = r => !OS.isClosed(r);
  const on = () => !!OS.meta?.coord;
  const empty = (t, sub = '') => `<div class="empty sm"><p>${t}</p>${sub ? `<p class="muted sm">${sub}</p>` : ''}</div>`;
  const dayKey = d => OS.fmt.dayKey(new Date(d));
  const one = v => Array.isArray(v) ? v[0] : v;
  const row = (r, ex = '', right = '') => `<li data-go="${r.id}"${r.type_key === 'task' && OS.meta.exec ? ' data-card' : ''}><div class="lm"><b>${h(r.title)}</b><span class="sub"><span class="code">${h(r.code)}</span>${ex}</span></div><div class="lr">${right}${OS.pill(r.status_id)}</div></li>`;
  const goRows = el => {
    if (el._coGo) return; el._coGo = true;
    el.addEventListener('click', e => {
      if (e.target.closest('a,button,input,select,label,textarea,summary')) return;
      const li = e.target.closest('[data-go]'); if (!li || !el.contains(li)) return;
      if (li.hasAttribute('data-card') && OS.exec?.card) OS.exec.card(li.dataset.go, () => OS.render()); else OS.go('#/r/' + li.dataset.go);
    });
  };

  // ───────── departments of a member (membership or lead), mirrors os_member_depts ─────────
  CO.deptsOf = mid => OS.meta.departments.filter(d => !d.archived_at && (d.lead_id === mid || OS.meta.deptMembers.some(x => x.department_id === d.id && x.member_id === mid))).map(d => d.id);
  CO.toDept = r => r.type_key === 'request' ? one(r.data?.to_department) || null : null;
  CO.fromDept = r => r.type_key === 'request' ? one(r.data?.from_department) || null : null;

  // who may be picked as the owner: a request goes to people of the receiving department
  CO.pool = r => {
    const act = OS.meta.members.filter(m => m.active);
    const to = on() && CO.toDept(r);
    return to && OS.dept(to) ? OS.deptMembersOf(to).filter(m => !OS.meta.deptMembers.some(x => x.department_id === to && x.member_id === m.id && x.role === 'viewer')) : act;
  };
  // mirrors the database rule: direct assignment across departments needs the target's manager
  CO.crossDept = (r, mid) => {
    if (!on() || !mid || OS.can('manage_team') || r.type_key === 'request' || mid === OS.meta.me.id) return false;
    const td = CO.deptsOf(mid);
    if (!r._depts.length || !td.length) return false;
    if (td.some(d => r._depts.includes(d))) return false;
    return !td.some(d => OS.isDeptManager(d));
  };
  // workload and due-date warnings shown before assigning (informative; the manager decides)
  CO.assignWarn = (r, mid) => {
    if (!mid || !OS.ops?.load) return [];
    const w = [], name = OS.memberName(mid);
    const l = OS.ops.load(mid), end = OS.today(); end.setDate(end.getDate() + 7);
    const add = r.owner_id !== mid && r.due_at && new Date(r.due_at) < end ? (+r.estimate_hours || 0) : 0;
    const after = Math.round((l.hours + add) * 10) / 10;
    if (after > l.cap) w.push(`حِمل ${name} هذا الأسبوع سيصبح ${OS.fmt.num(after, 1)} من ${OS.fmt.num(l.cap, 1)} ساعة.`);
    else if (l.late) w.push(`لدى ${name} ${l.late} ${l.late === 1 ? 'عمل متأخر' : 'أعمال متأخرة'}.`);
    if (r.due_at) {
      const k = dayKey(r.due_at);
      const same = recs().filter(x => x.id !== r.id && WORK.includes(x.type_key) && x.owner_id === mid && open(x) && x.due_at && dayKey(x.due_at) === k);
      if (same.length) w.push(`لديه ${same.length === 1 ? 'عمل آخر مستحق' : same.length + ' أعمال مستحقة'} في اليوم نفسه (${same.slice(0, 3).map(x => x.title).join('، ')}).`);
    }
    return w;
  };
  // assign an owner: warn, route across departments to an internal request, surface database rules
  CO.assign = async (r, mid) => {
    try {
      if (mid && CO.crossDept(r, mid)) return CO.offerRequest(r, mid);
      const w = CO.assignWarn(r, mid);
      if (w.length && !await OS.confirm(w.join(' ') + ' تعيينه رغم ذلك؟', { title: 'قبل التعيين', ok: 'تعيين' })) return false;
      await OS.patch(r, { owner_id: mid });
      OS.toast(mid ? 'تم تعيين المسؤول' : 'أُزيل المسؤول');
      return true;
    } catch (e) {
      if (mid && /طلبًا داخليًا/.test(e.message || '')) return CO.offerRequest(r, mid);
      OS.fail(e); return false;
    }
  };
  CO.offerRequest = async (r, mid) => {
    const td = CO.deptsOf(mid)[0], tname = OS.dept(td)?.name || 'قسمه';
    if (!await OS.confirm(`${OS.memberName(mid)} من ${tname}. العمل بين الأقسام يمر بطلب داخلي يسنده مدير القسم المستلم، حتى لا تتعارض الأولويات. إنشاء طلب داخلي الآن؟`, { title: 'إسناد عبر الأقسام', ok: 'إنشاء طلب داخلي' })) return false;
    const from = r._depts[0] || CO.deptsOf(OS.meta.me.id)[0] || '';
    const n = await OS.quickCreate('request', { noDraft: true, title: r.title, priority: r.priority, due_at: r.due_at, depts: from ? [from] : [], data: { from_department: from, to_department: td, description: `مطلوب لـ ${r.code}: ${r.title}` }, linkTo: { from: 'new', to: r.id, kind: 'related' } });
    if (n) OS.toast(`أُرسل الطلب إلى ${tname}`);
    return !!n;
  };

  // ───────── escalation ─────────
  CO.canEscalate = r => on() && (OS.can('approve') || r._depts.some(d => OS.isDeptManager(d)) || (!!r.owner_id && CO.deptsOf(r.owner_id).some(d => OS.isDeptManager(d))));
  CO.escalate = async (r, hint = '') => {
    const note = await OS.ask('تصعيد للإدارة', { label: 'ما التعارض أو القرار المطلوب؟ يصل للمالك وللمديرين ويُسجَّل في السجل.', value: hint, textarea: true, ok: 'تصعيد' });
    if (note == null) return false;
    if (!note.trim()) { OS.toast('اكتب سبب التصعيد', 'bad'); return false; }
    try {
      const { data, error } = await sb().rpc('os_escalate', { rid: r.id, note: note.trim() });
      if (error) throw error;
      OS.toast(data ? `صُعّد إلى ${data} ${data === 1 ? 'شخص' : data === 2 ? 'شخصين' : 'أشخاص'}` : 'سُجّل التصعيد');
      return true;
    } catch (e) { OS.fail(e); return false; }
  };

  // ───────── approvals: work in review, split into "mine to review" and the rest ─────────
  const reviewerOf = r => r.reviewer_id || (r.accountable_id !== r.owner_id ? r.accountable_id : null);
  CO.approvalsIn = deptId => recs().filter(r => WORK.includes(r.type_key) && OS.baseOf(r) === 'in_review' && (!deptId || r._depts.includes(deptId))).sort(OS.by('updated_at'));
  function approvals(el, d) {
    const me = OS.meta.me.id, all = CO.approvalsIn(d.id);
    const mine = all.filter(r => reviewerOf(r) === me), noRev = all.filter(r => !reviewerOf(r)), others = all.filter(r => reviewerOf(r) && reviewerOf(r) !== me);
    const ex = r => ` · ${r.owner_id ? 'المنفّذ ' + h(OS.memberName(r.owner_id)) : 'بدون منفّذ'} · ${OS.fmt.rel(r.updated_at)}`;
    const list = (rs, txt) => rs.length ? `<ul class="lst">${rs.map(r => row(r, ex(r), reviewerOf(r) ? OS.avatar(reviewerOf(r), 'xs') : '')).join('')}</ul>` : `<p class="muted sm">${txt}</p>`;
    el.innerHTML = `<div class="ch tabhead"><p class="muted">العمل المسلَّم للمراجعة. لا يعتمد أحد عمله بنفسه: يعتمده المراجع أو صاحب القرار، ويُفرض ذلك في قاعدة البيانات.</p></div>
      <div class="grid2"><div class="col">
        <section class="card"><div class="ch"><h3>بانتظار اعتمادي</h3><small class="muted">${mine.length}</small></div>${list(mine, 'لا يوجد عمل بانتظار اعتمادك.')}</section>
        ${noRev.length ? `<section class="card"><div class="ch"><h3>بلا مراجع محدد</h3><small class="muted">${noRev.length}</small></div><p class="muted sm">حدّد مراجعًا من صفحة السجل حتى لا يبقى العمل معلّقًا.</p>${list(noRev, '')}</section>` : ''}
      </div><div class="col">
        <section class="card"><div class="ch"><h3>عند مراجعين آخرين</h3><small class="muted">${others.length}</small></div>${list(others, 'لا شيء.')}</section>
      </div></div>`;
    goRows(el);
  }

  // ───────── decisions + priority conflicts on the department overview ─────────
  // conflict: a member of this department is over capacity this week while carrying urgent work for another department
  CO.conflicts = d => {
    const out = [];
    OS.deptMembersOf(d.id).forEach(m => {
      const l = OS.ops.load(m.id); if (l.pct <= 100) return;
      const foreign = recs().filter(r => WORK.includes(r.type_key) && r.owner_id === m.id && open(r) && r.priority === 1 && r._depts.length && !r._depts.includes(d.id));
      if (!foreign.length) return;
      out.push({ m, l, foreign: foreign.sort(OS.by('due_at')) });
    });
    return out;
  };
  function decisions(d, ctx) {
    const inbox = recs().filter(r => r.type_key === 'request' && open(r) && CO.toDept(r) === d.id && !r.owner_id).sort(OS.by('created_at'));
    const conf = CO.conflicts(d);
    if (!inbox.length && !conf.length) return '';
    const mgr = ctx.canManage || OS.isDeptManager(d.id) || OS.can('manage_team');
    return `<section class="card decide"><div class="ch"><h3>${OS.icon('alert')}قرارات مطلوبة</h3><small class="muted">${inbox.length + conf.length}</small></div>
      ${inbox.length ? `<h4 class="muted sm">طلبات واردة بلا مسؤول</h4><ul class="lst">${inbox.map(r => row(r, ` · من ${h(OS.dept(CO.fromDept(r))?.name || '—')} · ${OS.fmt.rel(r.created_at)}`, mgr ? `<button class="btn sm pri" data-asg="${r.id}">إسناد</button>` : '')).join('')}</ul>` : ''}
      ${conf.length ? `<h4 class="muted sm">تعارض أولويات بين الأقسام</h4><ul class="lst">${conf.map(c => `<li data-go="${c.foreign[0].id}"><div class="lm"><span class="who">${OS.avatar(c.m.id, 'sm')}<b>${h(c.m.name || c.m.email)}</b></span><span class="sub">حِمل ${c.l.pct}% هذا الأسبوع · ${c.foreign.length === 1 ? 'عمل عاجل' : c.foreign.length + ' أعمال عاجلة'} لقسم ${h(OS.dept(c.foreign[0]._depts[0])?.name || 'آخر')}: ${c.foreign.slice(0, 2).map(x => h(x.title)).join('، ')}</span></div><div class="lr">${CO.canEscalate(c.foreign[0]) ? `<button class="btn sm ghost" data-esc="${c.foreign[0].id}" data-hint="${h(`${c.m.name || c.m.email} فوق طاقته (${c.l.pct}%) ولديه عمل عاجل لقسمين. نحتاج قرارًا بالأولوية.`)}">${OS.icon('flag')}تصعيد</button>` : ''}</div></li>`).join('')}</ul>` : ''}
    </section>`;
  }
  CO.pickOwner = (btn, r, done) => {
    const pool = CO.pool(r);
    if (!pool.length) return OS.toast('لا يوجد أعضاء في القسم المستلم بعد', 'bad');
    OS.menu(btn, [{ head: 'إسناد إلى عضو من ' + (OS.dept(CO.toDept(r))?.name || 'القسم') }, ...pool.map(m => ({ label: m.name || m.email, icon: 'user', on: m.id === r.owner_id, hint: OS.ops?.loadHint ? OS.ops.loadHint(m.id) : '', onClick: async () => { if (await CO.assign(r, m.id)) done?.(); } }))], { align: 'end' });
  };

  // ───────── workstream: the work running inside it ─────────
  OS.extraTabs = OS.extraTabs || {};
  OS.extraTab = OS.extraTab || {};
  OS.extraTabs.workstream = [['wswork', 'الأعمال', on]];
  OS.extraTab.wswork = async (el, r, ctx) => {
    await OS.store.ensure(WORK);
    const ls = await OS.ops.links(true);
    const items = ls.filter(l => l.to_id === r.id && l.kind === 'in_stream').map(l => OS.store.get(l.from_id)).filter(x => x && !x.archived_at && WORK.includes(x.type_key));
    const act = items.filter(open), closed = items.filter(x => !open(x));
    const by = t => act.filter(x => x.type_key === t);
    const ex = x => `${x.owner_id ? ' · ' + h(OS.memberName(x.owner_id)) : ''}${x.due_at ? ` · <span class="${OS.isOverdue(x) ? 'late' : ''}">${OS.fmt.date(x.due_at)}</span>` : ''}`;
    el.innerHTML = `<div class="stats sm"><div class="stat">${OS.icon('check')}<b class="num">${act.length}</b><span>مفتوح</span></div><div class="stat">${OS.icon('clock')}<b class="num">${act.filter(OS.isOverdue).length}</b><span>متأخر</span></div><div class="stat">${OS.icon('eye')}<b class="num">${act.filter(x => OS.baseOf(x) === 'in_review').length}</b><span>بانتظار المراجعة</span></div><div class="stat">${OS.icon('check')}<b class="num">${closed.length}</b><span>مغلق</span></div></div>
      ${ctx.canEdit && OS.can('create') ? `<div class="ch tabhead"><span></span><div class="acts">${WORK.map(t => OS.type(t) ? `<button class="btn sm ghost" data-new="${t}">${OS.icon('plus')}${h(OS.type(t).name)}</button>` : '').join('')}</div></div>` : ''}
      ${act.length ? WORK.filter(t => by(t).length).map(t => `<section class="card"><div class="ch"><h3>${h(OS.type(t)?.name_plural || t)}</h3><small class="muted">${by(t).length}</small></div><ul class="lst">${by(t).sort(OS.by('due_at')).map(x => row(x, ex(x))).join('')}</ul></section>`).join('') : empty('لا يوجد عمل مفتوح ضمن هذا المجال.', 'اربط المهام والطلبات بالمجال من صفحاتها، أو أنشئها من هنا.')}
      ${closed.length ? `<details class="more"><summary>مغلقة (${closed.length})</summary><ul class="lst">${closed.map(x => row(x, ex(x))).join('')}</ul></details>` : ''}`;
    goRows(el);
    el.onclick = async e => {
      const b = e.target.closest('[data-new]'); if (!b) return;
      const n = await OS.quickCreate(b.dataset.new, { depts: r._depts, noDraft: true, linkTo: { from: 'new', to: r.id, kind: 'in_stream' } });
      if (n) ctx.refresh();
    };
  };

  // ───────── wiring ─────────
  function setup() {
    if (CO._setup || !on() || !OS.ops) return; CO._setup = true;
    const tabs = OS.ops.dept.tabs, at = tabs.findIndex(t => t[0] === 'tasks');
    tabs.splice(at + 1, 0, ['approvals', 'الاعتمادات']);
    OS.ops.dept.render.approvals = async (el, d) => { el.onclick = null; return approvals(el, d); };
    const ov = OS.ops.dept.render.overview;
    OS.ops.dept.render.overview = async (el, d, ctx) => {
      await ov(el, d, ctx);
      const html = decisions(d, ctx);
      if (html) { const box = document.createElement('div'); box.innerHTML = html; const sum = el.querySelector('.dsum'); sum ? sum.after(box.firstElementChild) : el.prepend(box.firstElementChild); }
      if (!el._coBound) { el._coBound = true; el.addEventListener('click', coClick); }
      el._coCtx = ctx;
    };
    // record side panel: escalate (managers) and request routing
    const side = OS.ops.side;
    OS.ops.side = async (aside, r, ctx) => {
      await side(aside, r, ctx);
      if (!aside) return;
      const parts = [];
      if (r.type_key === 'request' && CO.toDept(r)) {
        const to = OS.dept(CO.toDept(r)), canAsg = OS.isDeptManager(to?.id) || OS.can('manage_team');
        parts.push(`<p class="sm">${OS.icon('team', 'sm')}طلب داخلي إلى <b>${h(to?.name || '—')}</b>. ${r.owner_id ? '' : 'لم يُسند بعد.'} يسنده مدير القسم المستلم لأحد أعضائه.</p>${canAsg ? `<button class="btn sm ${r.owner_id ? 'ghost' : 'pri'}" data-co="asg">${OS.icon('user')}${r.owner_id ? 'تغيير المسؤول' : 'إسناد'}</button>` : ''}`);
      }
      if (WORK.includes(r.type_key) && open(r) && CO.canEscalate(r)) parts.push(`<button class="btn sm ghost" data-co="esc">${OS.icon('flag')}تصعيد للإدارة</button>`);
      if (!parts.length) return;
      const sec = document.createElement('div'); sec.className = 'raci cosec';
      sec.innerHTML = `<h3>التنسيق</h3>${parts.join('')}`;
      aside.append(sec);
      sec.onclick = async e => {
        const b = e.target.closest('[data-co]'); if (!b) return;
        if (b.dataset.co === 'esc') { if (await CO.escalate(r)) ctx.refresh(); }
        if (b.dataset.co === 'asg') CO.pickOwner(b, r, () => ctx.refresh());
      };
    };
  }
  function coClick(e) {
    const el = e.currentTarget, b = e.target.closest('[data-asg],[data-esc]'); if (!b) return;
    e.stopPropagation();
    const r = OS.store.get(b.dataset.asg || b.dataset.esc); if (!r) return;
    const again = () => el._coCtx?.show('overview');
    if (b.dataset.asg) CO.pickOwner(b, r, again);
    else CO.escalate(r, b.dataset.hint || '').then(ok => ok && again());
  }
  const buildShell = OS.buildShell;
  OS.buildShell = () => { setup(); buildShell(); };

  // notifications and activity wording
  CO.NOTIF = { request: 'طلب وارد: ', escalation: 'تصعيد: ' };
})();
