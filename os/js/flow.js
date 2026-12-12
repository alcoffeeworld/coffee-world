/* Coffee OS: department path strip ("خط السير") on the overview
   a compact, collapsible sequence of the steps that lead a department to a complete operating plan.
   Each step is one word + icon, checked live against the department's real data, and links to where it is done.
   Each person sees only their own departments. It creates nothing by itself. */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h;
  const open = r => !OS.isClosed(r);
  const recs = () => [...OS.store.recs.values()].filter(r => !r.archived_at);
  const inDept = (d, t) => recs().filter(r => r.type_key === t && r._depts.includes(d.id));
  const num = v => v == null || v === '' || isNaN(v) ? null : Number(v);
  const CH = ['purpose', 'scope', 'resources', 'kpis', 'dependencies', 'cadence'];

  async function steps(d) {
    const ops = OS.meta.ops, exec = OS.meta.exec;
    const ls = ops && OS.ops?.links ? await OS.ops.links().catch(() => []) : [];
    const ch = d.charter || {}, chN = CH.filter(k => (ch[k] || '').trim()).length;
    const team = OS.deptMembersOf(d.id), others = team.filter(m => !OS.isDeptManager(d.id, m.id));
    const prof = team.filter(m => (OS.profileOf(m.id, d.id)?.purpose || '').trim()).length;
    const objs = ops ? inDept(d, 'objective').filter(open) : [];
    const objOk = objs.filter(o => num(o.data?.target_value) && o.owner_id && o.due_at).length;
    const wss = ops ? inDept(d, 'workstream').filter(open) : [];
    const wsOk = wss.filter(w => w.owner_id && ls.some(l => l.from_id === w.id && l.kind === 'serves')).length;
    const rsp = ops ? inDept(d, 'responsibility').filter(open) : [];
    const rspOk = rsp.filter(r => r.owner_id && r.data?.frequency).length;
    const sops = exec ? inDept(d, 'sop').filter(open).length : 0;
    const plans = exec ? inDept(d, 'plan').filter(open).length : 0;
    const tasks = inDept(d, 'task').filter(open).filter(t => OS.baseOf(t) !== 'draft');
    const linked = t => !ops || ls.some(l => l.from_id === t.id && ['serves', 'in_stream', 'for_duty', 'planned_in'].includes(l.kind));
    const tOk = tasks.filter(t => t.owner_id && t.due_at && linked(t)).length;
    const loads = ops && OS.ops?.load ? team.map(m => OS.ops.load(m.id)) : [];
    const over = loads.filter(l => l.pct > 100).length;
    const fresh = objs.filter(o => Date.now() - new Date(o.updated_at) < 30 * 864e5).length;
    const tab = k => `#/d/${d.id}/${k}`;
    const frac = (n, of) => of ? `${n} من ${of}` : 'لم يبدأ';
    return [
      { w: 'الميثاق', icon: 'target', t: 'ميثاق القسم', done: chN === 6, s: `${chN} من 6`, go: tab('plan') },
      { w: 'الفريق', icon: 'team', t: 'أعضاء القسم وأدوارهم', done: others.length > 0, s: others.length ? `${others.length} مع المدير` : 'المدير وحده', go: tab('team') },
      { w: 'الملفات', icon: 'user', t: 'ملف تشغيلي لكل عضو', done: team.length > 0 && prof === team.length, s: frac(prof, team.length), go: tab('team'), off: !ops },
      { w: 'الأهداف', icon: 'flag', t: 'أهداف بأرقام مستهدفة', done: objs.length > 0 && objOk === objs.length, s: frac(objOk, objs.length), go: tab('objectives'), off: !ops },
      { w: 'المجالات', icon: 'stream', t: 'مجالات عمل مربوطة بالأهداف', done: wss.length > 0 && wsOk === wss.length, s: frac(wsOk, wss.length), go: tab('workstreams'), off: !ops },
      { w: 'المسؤوليات', icon: 'duty', t: 'مسؤوليات متكررة لها مسؤول', done: rsp.length > 0 && rspOk === rsp.length, s: frac(rspOk, rsp.length), go: tab('plan'), off: !ops },
      { w: 'الإجراءات', icon: 'book', t: 'إجراءات مكتوبة', done: sops > 0, s: sops ? `${sops}` : 'لم يبدأ', go: '#/sop', off: !exec },
      { w: 'الخطة', icon: 'calendar', t: 'خطة الفترة', done: plans > 0, s: plans ? `${plans} مفتوحة` : 'لم يبدأ', go: tab('plan'), off: !exec },
      { w: 'المهام', icon: 'check', t: 'مهام لها منفّذ وموعد ومربوطة بالخطة', done: tasks.length > 0 && tOk === tasks.length, s: frac(tOk, tasks.length), go: tab('tasks') },
      { w: 'الحِمل', icon: 'clock', t: 'الحِمل ضمن طاقة الفريق', done: loads.length > 0 && !over, s: over ? `${over} فوق طاقته` : loads.length ? 'متوازن' : 'لا فريق', go: tab('team'), off: !ops },
      { w: 'المراجعة', icon: 'eye', t: 'إيقاع المراجعة محدد', done: !!(ch.cadence || '').trim(), s: (ch.cadence || '').trim() ? 'محدد' : 'غير محدد', go: tab('plan') },
      { w: 'المؤشرات', icon: 'trend', t: 'مؤشرات محدّثة خلال 30 يومًا', done: objs.length > 0 && fresh === objs.length, s: frac(fresh, objs.length), go: tab('objectives'), off: !ops }
    ].filter(s => !s.off);
  }

  // one department at a time (switcher when the person belongs to several); open/closed is remembered
  OS.flowStrip = async el => {
    const ds = OS.myDepts ? OS.myDepts() : OS.activeDepts();
    if (!el || !ds.length) { if (el) el.remove(); return; }
    await OS.store.ensure(['task', ...(OS.meta.ops ? ['objective', 'workstream', 'responsibility'] : []), ...(OS.meta.exec ? ['plan', 'sop'] : [])]);
    const pick = OS.local.get('flow-dept', null), shut = OS.local.get('flow-shut', false);
    const d = ds.find(x => x.id === pick) || ds.find(x => OS.isDeptManager(x.id)) || ds[0];
    const st = await steps(d), done = st.filter(s => s.done).length, next = st.find(s => !s.done);
    el.classList.toggle('shut', shut);
    el.innerHTML = `<div class="fsh">
        <button class="ftog" data-ftog aria-expanded="${!shut}" aria-controls="fbody"><h3>خط السير</h3>${OS.icon('chevd', 'sm')}</button>
        <span class="fcount" title="خطوات مكتملة"><i style="--w:${Math.round(done / st.length * 100)}%"></i><b class="num">${done}/${st.length}</b></span>
        ${ds.length > 1 ? `<div class="fdepts">${ds.map(x => `<button class="${x.id === d.id ? 'on' : ''}" data-fd="${x.id}" title="${h(x.name)}">${OS.deptMark(x)}<span class="fdn">${h(x.name)}</span></button>`).join('')}</div>` : `<span class="fone">${OS.deptMark(d)}${h(d.name)}</span>`}</div>
      <div class="fbody2" id="fbody"${shut ? ' hidden' : ''}>
        <ol class="fline">${st.map((s, i) => `<li class="${s.done ? 'ok' : s === next ? 'nx' : ''}${s.done && st[i + 1]?.done ? ' ln' : ''}"><a href="${s.go}" title="${h(s.t)} · ${h(s.done ? 'مكتمل' : s.s)}"><span class="fc">${OS.icon(s.done ? 'check' : s.icon)}</span><span class="fw">${s.w}</span></a></li>`).join('')}</ol>
        ${next ? `<a class="fnext" href="${next.go}"><span>التالي</span><b>${h(next.t)}</b><em>${h(next.s)}</em>${OS.icon('chev', 'sm flip')}</a>` : '<p class="fnext done">الخطة التشغيلية للقسم مكتملة</p>'}</div>`;
    el.onclick = e => {
      if (e.target.closest('[data-ftog]')) { OS.local.set('flow-shut', !shut); return OS.flowStrip(el); }
      const b = e.target.closest('[data-fd]'); if (b) { OS.local.set('flow-dept', b.dataset.fd); OS.flowStrip(el); }
    };
  };
})();
