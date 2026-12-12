/* Coffee OS: results layer (Phase 4)
   daily / weekly / monthly summaries and department performance, both computed by the database (os_summary)
   from the records the viewer can see, plus due-date reminders and event notification labels.
   Active only once migration 010 has run (OS.meta.results). */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes;
  const sb = () => OS.sb;
  const RS = OS.results = {};
  const WORK = ['task', 'request', 'sourcing'];
  const on = () => !!OS.meta?.results;
  const empty = (t, sub = '') => `<div class="empty sm"><p>${t}</p>${sub ? `<p class="muted sm">${sub}</p>` : ''}</div>`;
  const pct = (a, b) => b ? Math.round(a / b * 100) : null;
  const key = d => OS.fmt.dayKey(d);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const row = (r, ex = '') => `<li data-go="${r.id}"${r.type_key === 'task' && OS.meta.exec ? ' data-card' : ''}><div class="lm"><b>${h(r.title)}</b><span class="sub"><span class="code">${h(r.code)}</span>${ex}</span></div><div class="lr">${r.owner_id ? OS.avatar(r.owner_id, 'xs') : ''}${OS.pill(r.status_id)}</div></li>`;
  const goRows = el => {
    if (el._rsGo) return; el._rsGo = true;
    el.addEventListener('click', e => {
      if (e.target.closest('a,button,input,select,label,textarea,summary')) return;
      const li = e.target.closest('[data-go]'); if (!li || !el.contains(li)) return;
      if (li.hasAttribute('data-card') && OS.exec?.card) OS.exec.card(li.dataset.go, () => OS.render()); else OS.go('#/r/' + li.dataset.go);
    });
  };

  RS.summary = async (from, to, dept) => {
    const { data, error } = await sb().rpc('os_summary', { p_from: key(from), p_to: key(to), p_dept: dept || null });
    if (error) throw error;
    return data;
  };

  // ───────── periods: day, week (Sunday → Saturday), month ─────────
  const PERIODS = [['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري']];
  RS.period = (kind, anchor) => {
    const a = new Date(anchor); a.setHours(0, 0, 0, 0);
    if (kind === 'day') return { from: a, to: a };
    if (kind === 'week') { const f = addDays(a, -a.getDay()); return { from: f, to: addDays(f, 6) }; }
    return { from: new Date(a.getFullYear(), a.getMonth(), 1), to: new Date(a.getFullYear(), a.getMonth() + 1, 0) };
  };
  const shift = (kind, anchor, n) => kind === 'day' ? addDays(anchor, n) : kind === 'week' ? addDays(anchor, 7 * n) : new Date(anchor.getFullYear(), anchor.getMonth() + n, 1);
  const label = (kind, p) => kind === 'day' ? p.from.toLocaleDateString(OS.locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : kind === 'week' ? `${OS.fmt.date(p.from)} – ${OS.fmt.date(p.to)}`
    : p.from.toLocaleDateString(OS.locale(), { month: 'long', year: 'numeric' });

  // the same filters the database uses, so lists and numbers agree
  const inScope = (r, dept) => WORK.includes(r.type_key) && !r.archived_at && (!dept || r._depts.includes(dept));
  const isOpen = r => !['completed', 'cancelled', 'draft'].includes(OS.baseOf(r));

  const tile = (n, l, icon, tone = '', sub = '') => `<div class="stat ${tone}">${OS.icon(icon)}<b class="num">${n}</b><span>${l}</span>${sub ? `<small class="muted">${sub}</small>` : ''}</div>`;

  function memberTable(s, dept, showLoad) {
    const rows = s.by_member.filter(m => OS.meta.members.some(x => x.id === m.member_id));
    if (!rows.length) return '<p class="muted sm">لا يوجد عمل مسند في هذه الفترة.</p>';
    return `<div class="tblw"><table class="tbl perf"><thead><tr><th>العضو</th><th>أنجز</th><th>في الموعد</th><th>متوسط الإنجاز</th><th>تعديلات مطلوبة</th><th>مفتوح</th><th>متأخر</th>${showLoad ? '<th>حِمل الأسبوع</th>' : ''}</tr></thead><tbody>
      ${rows.map(m => { const p = pct(m.on_time, m.with_due), l = showLoad && OS.ops?.load ? OS.ops.load(m.member_id, dept) : null;
        return `<tr data-go="#/p/${m.member_id}${dept ? '/' + dept : ''}"><td><span class="who">${OS.avatar(m.member_id, 'xs')}${h(OS.memberName(m.member_id))}</span></td>
          <td class="num">${m.completed}</td>
          <td class="num">${p == null ? '<span class="muted">—</span>' : `<span class="${p >= 80 ? 'ok' : p >= 50 ? 'warn' : 'bad'}t">${p}%</span> <small class="muted">${m.on_time}/${m.with_due}</small>`}</td>
          <td class="num">${m.avg_days == null ? '<span class="muted">—</span>' : OS.fmt.num(m.avg_days, 1) + ' يوم'}</td>
          <td class="num">${m.revisions}</td><td class="num">${m.open}</td><td class="num${m.overdue ? ' late' : ''}">${m.overdue}</td>
          ${l ? `<td class="num"><span class="${OS.ops.loadTone(l)}t">${l.pct}%</span> <small class="muted">${OS.fmt.num(l.hours, 1)}/${OS.fmt.num(l.cap, 1)} س</small></td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;
  }

  // ───────── summaries page ─────────
  R.summary = async (page, rt) => {
    if (!on()) return OS.go('#/overview');
    await OS.store.ensure([...WORK, 'objective']);
    let kind = PERIODS.some(p => p[0] === rt.args[0]) ? rt.args[0] : OS.local.get('sum-kind', 'week');
    let anchor = rt.args[1] && !isNaN(new Date(rt.args[1])) ? new Date(rt.args[1] + 'T00:00:00') : OS.today();
    let dept = OS.local.get('sum-dept', '');
    if (dept && !OS.dept(dept)) dept = '';
    const depts = OS.myDepts ? OS.myDepts() : OS.meta.departments.filter(d => !d.archived_at);
    page.innerHTML = `${OS.ph('الملخصات', 'ما أُنجز وما يحتاج انتباهًا، محسوبًا من السجلات نفسها', `<button class="btn ghost" data-a="copy">${OS.icon('copy')}نسخ كنص</button>`)}
      <div class="sumbar"><div class="chips">${PERIODS.map(([k, l]) => `<button class="chipbtn" data-k="${k}">${l}</button>`).join('')}</div>
        <div class="sumnav"><button class="btn icon sm ghost" data-a="prev" aria-label="الفترة السابقة">${OS.icon('chev', 'sm')}</button><b class="sumlbl"></b><button class="btn icon sm ghost" data-a="next" aria-label="الفترة التالية">${OS.icon('chev', 'sm flip')}</button><button class="link sm" data-a="now">الحالية</button></div>
        <select class="inp sel sm" id="sumdept" aria-label="القسم"><option value="">كل الأقسام</option>${depts.map(d => `<option value="${d.id}"${d.id === dept ? ' selected' : ''}>${h(d.name)}</option>`).join('')}</select></div>
      <div class="sumbody"><div class="loading"><span></span></div></div>`;
    const body = OS.$('.sumbody', page);
    let last = null;
    const draw = async () => {
      const p = RS.period(kind, anchor);
      OS.$$('[data-k]', page).forEach(b => b.classList.toggle('on', b.dataset.k === kind));
      OS.$('.sumlbl', page).textContent = label(kind, p);
      OS.$('[data-a=next]', page).disabled = p.to >= OS.today();
      history.replaceState(null, '', `#/summary/${kind}/${key(anchor)}`);
      body.innerHTML = '<div class="loading"><span></span></div>';
      let s;
      try { s = await RS.summary(p.from, p.to, dept); } catch (e) { body.innerHTML = empty('تعذّر حساب الملخص.', h(OS.errText(e))); return; }
      const recs = [...OS.store.recs.values()].filter(r => inScope(r, dept));
      const done = s.completed_ids.map(id => OS.store.get(id)).filter(Boolean);
      const late = recs.filter(r => isOpen(r) && r.due_at && new Date(r.due_at) < new Date()).sort(OS.by('due_at'));
      const stuck = recs.filter(r => ['blocked', 'waiting'].includes(OS.baseOf(r))).sort(OS.by('updated_at'));
      const review = recs.filter(r => OS.baseOf(r) === 'in_review').sort(OS.by('updated_at'));
      const onTime = pct(s.on_time, s.completed_with_due);
      const objs = [...OS.store.recs.values()].filter(r => r.type_key === 'objective' && !r.archived_at && !OS.isClosed(r) && (!dept || r._depts.includes(dept)));
      last = { s, p, done, late, stuck, review, objs, onTime };
      const isNow = p.to >= OS.today();
      body.innerHTML = `
        <h3 class="sumh">خلال الفترة</h3>
        <div class="stats sm">
          ${tile(s.completed, 'عمل أُنجز', 'check', s.completed ? 'ok' : '')}
          ${tile(onTime == null ? '—' : onTime + '%', 'أُنجز في موعده', 'clock', onTime == null ? '' : onTime >= 80 ? 'ok' : onTime >= 50 ? 'warn' : 'bad', s.completed_with_due ? `${s.on_time} من ${s.completed_with_due} لها موعد` : 'لا مواعيد')}
          ${tile(s.created, 'عمل جديد أُضيف', 'plus')}
          ${tile(s.avg_days == null ? '—' : OS.fmt.num(s.avg_days, 1), 'متوسط أيام الإنجاز', 'trend')}
          ${tile(s.revisions, 'تعديل طُلب', 'edit', s.revisions ? 'warn' : '')}
          ${tile(s.escalations, 'تصعيدات', 'flag', s.escalations ? 'bad' : '')}
          ${dept ? tile(s.requests_in, 'طلب وارد', 'swap') + tile(s.requests_out, 'طلب صادر', 'swap') : ''}
        </div>
        <h3 class="sumh">الوضع ${isNow ? 'الآن' : 'الآن (لا يتغيّر بتغيير الفترة)'}</h3>
        <div class="stats sm">
          ${tile(s.open, 'عمل مفتوح', 'list')}
          ${tile(s.overdue, 'متأخر', 'clock', s.overdue ? 'bad' : '')}
          ${tile(s.blocked, 'متوقف', 'alert', s.blocked ? 'bad' : '')}
          ${tile(s.waiting, 'منتظر', 'clock', s.waiting ? 'warn' : '')}
          ${tile(s.in_review, 'بانتظار المراجعة', 'eye')}
        </div>
        <div class="grid2"><div class="col">
          <section class="card"><div class="ch"><h3>ما أُنجز</h3><small class="muted">${s.completed}</small></div>${done.length ? `<ul class="lst">${done.slice(0, 30).map(r => row(r, ` · ${OS.fmt.date(r.completed_at)}${r.due_at ? (new Date(r.completed_at) <= new Date(r.due_at) ? ' · <span class="okt">في الموعد</span>' : ' · <span class="late">بعد الموعد</span>') : ''}`)).join('')}</ul>` : '<p class="muted sm">لم يُنجز شيء في هذه الفترة.</p>'}</section>
          <section class="card"><div class="ch"><h3>الفريق</h3></div>${memberTable(s, dept, false)}</section>
        </div><div class="col">
          <section class="card"><div class="ch"><h3>يحتاج انتباهًا</h3><small class="muted">${late.length + stuck.length}</small></div>
            ${late.length ? `<h4 class="muted sm">متأخر</h4><ul class="lst">${late.slice(0, 12).map(r => row(r, ` · <span class="late">${OS.fmt.date(r.due_at)}</span>`)).join('')}</ul>` : ''}
            ${stuck.length ? `<h4 class="muted sm">متوقف أو منتظر</h4><ul class="lst">${stuck.slice(0, 12).map(r => row(r, r.data?._reason ? ' · ' + h(r.data._reason) : '')).join('')}</ul>` : ''}
            ${!late.length && !stuck.length ? '<p class="muted sm">لا يوجد عمل متأخر أو متوقف.</p>' : ''}</section>
          ${review.length ? `<section class="card"><div class="ch"><h3>بانتظار المراجعة</h3><small class="muted">${review.length}</small></div><ul class="lst">${review.slice(0, 12).map(r => row(r, r.reviewer_id ? ' · المراجع ' + h(OS.memberName(r.reviewer_id)) : '')).join('')}</ul></section>` : ''}
          ${objs.length ? `<section class="card"><div class="ch"><h3>الأهداف</h3></div><ul class="olist">${objs.map(o => { const t = +o.data?.target_value, c = +o.data?.current_value || 0; return `<li data-go="${o.id}"><div class="ot"><b>${h(o.title)}</b>${OS.pill(o.status_id)}</div>${t ? `<small class="muted">${OS.fmt.num(c)} من ${OS.fmt.num(t)} ${h(o.data?.kpi_unit || '')} · ${Math.min(100, Math.round(c / t * 100))}%</small>` : '<small class="muted">بلا مستهدف رقمي</small>'}</li>`; }).join('')}</ul></section>` : ''}
        </div></div>
        <p class="muted sm">الأرقام محسوبة في قاعدة البيانات من السجلات التي تملك صلاحية رؤيتها: «أُنجز» حسب وقت الانتقال الفعلي إلى حالة مكتملة، و«في الموعد» إذا اكتمل قبل موعد التسليم أو عنده. المهام والطلبات وطلبات التوريد فقط، دون المسودات.</p>`;
      goRows(body);
    };
    page.onclick = async e => {
      const k = e.target.closest('[data-k]'); if (k) { kind = k.dataset.k; OS.local.set('sum-kind', kind); return draw(); }
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'prev' || a === 'next') { anchor = shift(kind, anchor, a === 'prev' ? -1 : 1); if (anchor > OS.today()) anchor = OS.today(); draw(); }
      if (a === 'now') { anchor = OS.today(); draw(); }
      if (a === 'copy' && last) {
        try { await navigator.clipboard.writeText(RS.text(last, kind, dept)); OS.toast('نُسخ الملخص. الصقه حيث تريد.'); } catch { OS.toast('تعذّر النسخ من المتصفح', 'bad'); }
      }
    };
    page.onchange = e => { if (e.target.id === 'sumdept') { dept = e.target.value; OS.local.set('sum-dept', dept); draw(); } };
    draw();
  };

  // plain text for pasting into an email or a chat by hand (nothing is sent automatically)
  RS.text = ({ s, p, done, late, stuck, onTime }, kind, dept) => {
    const L = [];
    L.push(`ملخص ${PERIODS.find(x => x[0] === kind)[1]} · ${label(kind, p)}${dept ? ' · ' + (OS.dept(dept)?.name || '') : ''}`);
    L.push('');
    L.push(`أُنجز: ${s.completed}${onTime != null ? ` (في الموعد ${onTime}%)` : ''} · جديد: ${s.created} · تعديلات مطلوبة: ${s.revisions} · تصعيدات: ${s.escalations}`);
    L.push(`الآن: مفتوح ${s.open} · متأخر ${s.overdue} · متوقف ${s.blocked} · منتظر ${s.waiting} · بانتظار المراجعة ${s.in_review}`);
    if (done.length) { L.push(''); L.push('ما أُنجز:'); done.slice(0, 20).forEach(r => L.push(`- ${r.title} (${r.code})${r.owner_id ? ' · ' + OS.memberName(r.owner_id) : ''}`)); }
    if (late.length) { L.push(''); L.push('متأخر:'); late.slice(0, 15).forEach(r => L.push(`- ${r.title} (${r.code}) · ${OS.fmt.date(r.due_at)}${r.owner_id ? ' · ' + OS.memberName(r.owner_id) : ''}`)); }
    if (stuck.length) { L.push(''); L.push('متوقف أو منتظر:'); stuck.slice(0, 15).forEach(r => L.push(`- ${r.title} (${r.code})${r.data?._reason ? ' · ' + r.data._reason : ''}`)); }
    return L.join('\n');
  };

  // ───────── department performance ─────────
  const RANGES = [[7, '7 أيام'], [30, '30 يومًا'], [90, '90 يومًا']];
  async function perf(el, d, ctx) {
    await OS.store.ensure(WORK);
    let days = OS.local.get('perf-days', 30);
    const mgr = ctx.canManage || OS.isDeptManager(d.id) || OS.can('manage_team');
    const draw = async () => {
      el.innerHTML = '<div class="loading"><span></span></div>';
      const to = OS.today(), from = addDays(to, -(days - 1));
      let s, prev;
      try { [s, prev] = await Promise.all([RS.summary(from, to, d.id), RS.summary(addDays(from, -days), addDays(from, -1), d.id)]); } catch (e) { el.innerHTML = empty('تعذّر حساب الأداء.', h(OS.errText(e))); return; }
      const ot = pct(s.on_time, s.completed_with_due), pot = pct(prev.on_time, prev.completed_with_due);
      const delta = (a, b, good = 1) => b == null || a == null || a === b ? '' : `<small class="${(a - b) * good > 0 ? 'okt' : 'badt'}">${a > b ? '▲' : '▼'} ${Math.abs(Math.round((a - b) * 10) / 10)}</small>`;
      el.innerHTML = `<div class="ch tabhead"><div class="chips">${RANGES.map(([n, l]) => `<button class="chipbtn${n === days ? ' on' : ''}" data-days="${n}">${l}</button>`).join('')}</div><a class="btn sm ghost" href="#/summary">${OS.icon('doc')}الملخصات</a></div>
        <div class="stats sm">
          <div class="stat">${OS.icon('check')}<b class="num">${s.completed}</b><span>أُنجز</span>${delta(s.completed, prev.completed)}</div>
          <div class="stat">${OS.icon('clock')}<b class="num">${ot == null ? '—' : ot + '%'}</b><span>في الموعد</span>${delta(ot, pot)}</div>
          <div class="stat">${OS.icon('trend')}<b class="num">${s.avg_days == null ? '—' : OS.fmt.num(s.avg_days, 1)}</b><span>متوسط أيام الإنجاز</span>${delta(s.avg_days, prev.avg_days, -1)}</div>
          <div class="stat">${OS.icon('edit')}<b class="num">${s.revisions}</b><span>تعديلات طُلبت</span>${delta(s.revisions, prev.revisions, -1)}</div>
          <div class="stat">${OS.icon('alert')}<b class="num">${s.overdue}</b><span>متأخر الآن</span></div>
        </div>
        <p class="muted sm">المقارنة مع الـ${days} يومًا السابقة.</p>
        ${mgr ? `<section class="card"><div class="ch"><h3>أداء الفريق</h3></div>${memberTable(s, d.id, true)}
          <p class="muted sm">الأرقام للتحسين وتوزيع العمل، لا للمحاسبة وحدها: «في الموعد» يحسب فقط ما كان له موعد، و«التعديلات» تعني أن المراجع أعاد العمل، وقد يكون السبب وضوح المطلوب لا المنفّذ.</p></section>`
          : '<p class="muted sm">تفاصيل أداء كل عضو تظهر لمدير القسم.</p>'}`;
      el.querySelectorAll('tr[data-go]').forEach(tr => tr.onclick = () => OS.go(tr.dataset.go));
    };
    el.onclick = e => { const b = e.target.closest('[data-days]'); if (b) { days = +b.dataset.days; OS.local.set('perf-days', days); draw(); } };
    draw();
  }

  // ───────── reminders + wiring ─────────
  RS.remind = async () => {
    try {
      const { data, error } = await sb().rpc('os_send_reminders', { p_today: key(OS.today()) });
      if (error) throw error;
      if (data > 0) OS.pollNotifs?.();
    } catch (e) { console.warn('reminders', e); }
  };
  function setup() {
    if (RS._setup || !on()) return; RS._setup = true;
    const ws = OS.NAV[0][1], at = ws.findIndex(x => x[0] === 'my');
    ws.splice(at + 1, 0, ['summary', 'الملخصات', 'trend']);
    if (OS.ops) {
      OS.ops.dept.tabs.push(['performance', 'الأداء']);
      OS.ops.dept.render.performance = async (el, d, ctx) => { el.onclick = null; return perf(el, d, ctx); };
    }
  }
  const buildShell = OS.buildShell;
  OS.buildShell = () => {
    setup(); buildShell();
    if (on() && !RS._reminded) { RS._reminded = true; setTimeout(RS.remind, 1500); }
  };
  RS.NOTIF = { done: 'اكتمل: ', unblocked: 'جاهز للبدء: ', blocked: 'متوقف: ', due_soon: 'موعد قريب: ', overdue: 'متأخر: ' };
})();
