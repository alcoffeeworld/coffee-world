/* Coffee OS · overview additions («نظرة عامة»)
   1) «يحتاج انتباهك»: one short list, gathered from every section, of what is waiting on this person now.
      Each line says how many, what, and opens the exact place where it is handled. Nothing is shown at 0.
   2) «من الطلب إلى الصفقة»: the business path in one line, with live counts:
      incoming requests → prospects → supply requests → supplier quotes → our offers → accepted.
   Everything is computed from what the viewer can already see (RLS); prices only with view_costs. */
(() => {
  const OS = window.OS, h = OS.h;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const live = r => r && !r.archived_at;
  const H = OS.home = {};
  const L = t => (OS.type(t) ? OS.store.list(t).filter(live) : []);
  const stName = r => OS.status(r.status_id)?.name || '';
  const dayStart = () => OS.today().getTime(), dayEnd = () => dayStart() + 864e5;
  const myDepts = () => { const me = OS.meta.me.id; return [...new Set([...OS.meta.deptMembers.filter(x => x.member_id === me).map(x => x.department_id), ...OS.meta.departments.filter(d => d.lead_id === me).map(d => d.id)])]; };
  const manages = () => myDepts().filter(d => OS.isDeptManager(d));

  H.ensure = () => OS.store.ensure(['task', 'request', 'company', 'sourcing', 'quotation', 'offer'].filter(t => OS.type(t)));
  const leads = async () => { if (!OS.leads?.load) return null; try { const rows = OS.leads.loaded ? OS.leads.rows : await OS.leads.load(); return rows; } catch { return null; } };
  const files = async () => { if (!OS.files?.all) return []; try { return OS.files.latest ? OS.files.latest(await OS.files.all()) : await OS.files.all(); } catch { return []; } };

  // what is waiting on me: [count, text, hint, href, icon, tone]
  H.items = async () => {
    await H.ensure();
    const me = OS.meta.me.id, t0 = dayStart(), t1 = dayEnd(), out = [];
    const tasks = L('task').filter(t => !OS.isClosed(t));
    const mine = tasks.filter(t => t.owner_id === me);
    const late = mine.filter(OS.isOverdue), today = mine.filter(t => t.due_at && +new Date(t.due_at) >= t0 && +new Date(t.due_at) < t1);
    if (late.length) out.push([late.length, late.length === 1 ? 'مهمة متأخرة لك' : 'مهام متأخرة لك', late.length === 1 ? late[0].title : 'ابدأ بالأقدم', '#/tasks/mine', 'clock', 'bad']);
    if (today.length) out.push([today.length, today.length === 1 ? 'مهمة مستحقة اليوم' : 'مهام مستحقة اليوم', today.length === 1 ? today[0].title : '', '#/tasks/mine', 'check', 'warn']);
    const review = tasks.filter(t => (t.reviewer_id === me || arr(t.data?.reviewer).includes(me)) && OS.baseOf(t) === 'in_review');
    if (review.length) out.push([review.length, 'بانتظار مراجعتك', review.length === 1 ? review[0].title : '', '#/my', 'eye', 'warn']);
    const md = manages();
    if (md.length) {
      const reqs = L('request').filter(r => !OS.isClosed(r) && !r.owner_id && md.includes(r.data?.to_department));
      if (reqs.length) out.push([reqs.length, reqs.length === 1 ? 'طلب وارد لقسمك بدون منفّذ' : 'طلبات واردة لقسمك بدون منفّذ', 'أسندها لعضو من فريقك', '#/operations/in', 'swap', 'warn']);
    }
    const fol = L('company').filter(c => c.owner_id === me && c.data?.next_followup && +new Date(c.data.next_followup) < t1);
    if (fol.length) out.push([fol.length, fol.length === 1 ? 'متابعة مستحقة مع شركة' : 'متابعات مستحقة مع شركات', fol.length === 1 ? fol[0].title : fol.slice(0, 2).map(c => c.title).join('، ') + (fol.length > 2 ? '…' : ''), '#/companies', 'phone', '']);
    const ld = await leads();
    if (ld) { const n = ld.filter(x => x.lead_status === 'new').length; if (n) out.push([n, n === 1 ? 'طلب جديد من المواقع' : 'طلبات جديدة من المواقع', 'وزّعها أو حوّلها لعملاء', '#/inbox', 'mail', 'warn']); }
    if (OS.type('offer')) {
      const offs = L('offer').filter(o => !OS.isClosed(o));
      const mine = o => o.owner_id === me || o.created_by === me || OS.can('view_all_departments');
      const exp = offs.filter(o => mine(o) && ['مُرسل', 'قيد التفاوض'].includes(stName(o)) && o.data?.valid_until && +new Date(o.data.valid_until) < t0 + 7 * 864e5);
      if (exp.length) out.push([exp.length, exp.length === 1 ? 'عرض للعميل تنتهي صلاحيته قريبًا' : 'عروض للعملاء تنتهي صلاحيتها قريبًا', 'تابع العميل أو مدّد الصلاحية', '#/sourcing/offers', 'doc', 'warn']);
      const draft = offs.filter(o => stName(o) === 'مسودة' && (o.owner_id === me || o.created_by === me) && +new Date(o.created_at) < t0 - 2 * 864e5);
      if (draft.length) out.push([draft.length, draft.length === 1 ? 'عرض للعميل ما زال مسودة' : 'عروض للعملاء ما زالت مسودة', 'أكملها وأرسلها', '#/sourcing/offers', 'edit', '']);
    }
    const fs = (await files()).filter(f => !f.archived_at && OS.files.expiry?.(f));
    if (fs.length) { const ex = fs.filter(f => OS.files.expiry(f) === 'expired').length; out.push([fs.length, fs.length === 1 ? 'مستند منتهٍ أو قريب الانتهاء' : 'مستندات منتهية أو قريبة الانتهاء', ex ? `${ex} منتهية` : 'خلال 30 يومًا', '#/documents/attn', 'star', ex ? 'bad' : 'warn']); }
    return out;
  };

  H.attention = async el => {
    if (!el) return;
    const items = await H.items().catch(() => []);
    const MAX = 5, total = items.reduce((a, x) => a + x[0], 0);
    const row = ([n, t, hint, href, ic, tone], i) => `<li${i >= MAX ? ' class="more" hidden' : ''}><a href="${href}" class="${tone || ''}"><i class="hd"></i><span class="htx"><b>${h(t)}</b>${hint ? `<small>${h(hint)}</small>` : ''}</span><span class="hn num">${n}</span></a></li>`;
    el.innerHTML = `<div class="ch"><h3>يحتاج انتباهك</h3>${total ? `<span class="hsum num">${total}</span>` : ''}</div>
      ${items.length ? `<ul class="hatt">${items.map(row).join('')}</ul>${items.length > MAX ? `<button class="hmore" type="button">عرض ${items.length - MAX} أخرى</button>` : ''}`
        : `<div class="hok">${OS.icon('check')}<span><b>لا شيء ينتظرك الآن</b> <small>كل شيء تحت السيطرة</small></span></div>`}`;
    el.querySelector('.hmore')?.addEventListener('click', e => { el.querySelectorAll('.hatt .more').forEach(x => x.hidden = false); e.currentTarget.remove(); });
  };

  // the business path, left to right in reading order
  H.path = async () => {
    await H.ensure();
    const N = OS.network, out = [];
    const ld = await leads();
    if (ld) out.push({ n: ld.filter(x => x.lead_status === 'new').length, t: 'طلبات واردة جديدة', href: '#/inbox', icon: 'mail' });
    const cs = L('company');
    if (N?.rels) out.push({ n: cs.filter(c => N.rels(c).includes('customer') && N.stage(c, 'customer') !== 'عميل حالي').length, t: 'عملاء محتملون', href: '#/companies/customer', icon: 'store', sub: `${cs.filter(c => N.rels(c).includes('customer') && N.stage(c, 'customer') === 'عميل حالي').length} عميل حالي` });
    out.push({ n: L('sourcing').filter(r => !OS.isClosed(r)).length, t: 'طلبات توريد مفتوحة', href: '#/sourcing', icon: 'route' });
    out.push({ n: L('quotation').filter(r => !OS.isClosed(r)).length, t: 'عروض موردين قيد المراجعة', href: '#/sourcing/quotes', icon: 'note' });
    if (OS.type('offer')) {
      const offs = L('offer'), open = offs.filter(o => ['مُرسل', 'قيد التفاوض'].includes(stName(o))), won = offs.filter(o => stName(o) === 'مقبول');
      const val = list => { if (!OS.can('view_costs') || !OS.offers?.total) return ''; const by = {}; list.forEach(o => { const t = OS.offers.total(o); if (t) by[t.currency] = (by[t.currency] || 0) + t.amount; }); return Object.entries(by).map(([c, a]) => OS.fmt.money(a, c)).join(' + '); };
      out.push({ n: open.length, t: 'عروضنا عند العملاء', href: '#/sourcing/offers', icon: 'doc', sub: val(open) });
      out.push({ n: won.length, t: 'صفقات مقبولة', href: '#/sourcing/offers', icon: 'check', sub: val(won), ok: true });
    }
    return out;
  };
  H.pathCard = async el => {
    if (!el) return;
    const st = await H.path().catch(() => []);
    if (!st.length) { el.remove(); return; }
    el.innerHTML = `<div class="ch"><h3>من الطلب إلى الصفقة</h3><a class="link sm" href="#/sourcing">التوريد</a></div>
      <ol class="hpath">${st.map(s => `<li class="${s.ok ? 'ok' : ''}${s.n ? '' : ' zero'}"><a href="${s.href}"><span class="hpi">${OS.icon(s.icon)}</span><b class="num">${s.n}</b><span>${h(s.t)}</span>${s.sub ? `<small class="num">${h(s.sub)}</small>` : ''}</a></li>`).join('')}</ol>`;
  };
})();
