/* Coffee OS · Sourcing hub («مركز التوريد»)
   Same records as before (sourcing / quotation / sample); the twelve statuses stay, read as five phases.
     sourcing.customer  → who the request is for (a customer in «العلاقات التجارية»)
     sourcing.suppliers → candidate suppliers; quotation.supplier / sample.supplier tie offers to them
     choosing an offer  → suggests approving the supplier in the business network */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const live = r => r && !r.archived_at;
  const refIs = (x, key, id) => arr(x.data?.[key]).includes(id);

  // ───────── five phases over the existing statuses ─────────
  const PH = [
    { k: 'new', n: 'جديد', c: '#9a8f7c', names: ['طلب جديد'], sorts: [0, 0] },
    { k: 'search', n: 'البحث عن موردين', c: '#5a7fa8', names: ['البحث عن الموردين', 'التواصل', 'طلب عروض الأسعار'], sorts: [1, 3] },
    { k: 'offers', n: 'العروض والمقارنة', c: '#8a6fb0', names: ['استلام العروض', 'المقارنة والتفاوض'], sorts: [4, 5] },
    { k: 'samples', n: 'العينات والتقييم', c: '#c08a3e', names: ['طلب العينات', 'التقييم الفني والتجاري'], sorts: [6, 7] },
    { k: 'exec', n: 'الاعتماد والتنفيذ', c: '#3f7a52', names: ['الاعتماد', 'الشراء أو التعاقد', 'الفحص والشحن'], sorts: [8, 10] }
  ];
  const S = OS.sourcingHub = { PH };
  S.phase = r => {
    if (OS.isClosed(r)) return { k: 'done', n: 'مكتمل', c: '#3f7a52' };
    const st = OS.status(r.status_id);
    return PH.find(p => p.names.includes(st?.name)) || PH.find(p => st && st.sort >= p.sorts[0] && st.sort <= p.sorts[1]) || PH[0];
  };
  const quotesOf = r => OS.store.list('quotation').filter(q => live(q) && refIs(q, 'sourcing', r.id));
  const samplesOf = r => OS.store.list('sample').filter(q => live(q) && refIs(q, 'sourcing', r.id));
  const priceF = () => OS.meta.fields.find(f => f.type_key === 'quotation' && f.key === 'unit_price');
  const price = q => { const f = priceF(); if (!f || !OS.can('view_costs')) return null; const p = OS.val(q, f); return p && p.amount != null ? p : null; };
  const money = p => p ? OS.fmt.money(p.amount, p.currency) : '';
  const best = r => quotesOf(r).map(q => price(q)).filter(Boolean).sort((a, b) => a.amount - b.amount)[0] || null;
  const flag = m => OS.marketFlag ? OS.marketFlag(m) : '';
  const late = d => d && new Date(d) < OS.today();
  let LS = [];
  const load = async () => { await OS.store.ensure(['sourcing', 'quotation', 'sample', 'company', 'product', 'market', 'task', 'contact']); LS = await OS.q(OS.sb.from('os_links').select('*').eq('kind', 'task')); };
  S.next = r => {
    const t = LS.filter(l => l.to_id === r.id).map(l => OS.store.get(l.from_id)).filter(x => live(x) && x.type_key === 'task' && !OS.isClosed(x)).sort(OS.by(x => x.due_at || '9999'))[0];
    if (t) return { text: t.title, date: t.due_at, id: t.id };
    if (r.due_at) return { text: 'الموعد المطلوب', date: r.due_at };
    return null;
  };
  const forWhom = r => {
    const c = OS.store.get(arr(r.data?.customer)[0]), m = OS.store.get(arr(r.data?.target_market)[0]);
    if (c) return `<a class="nmk" href="#/r/${c.id}">${OS.icon('store', 'sm')}${h(c.title)}</a>`;
    if (m) return `<a class="nmk" href="#/r/${m.id}">${flag(m) || OS.icon('globe', 'sm')}${h(m.title)}</a>`;
    return '<span class="nil">—</span>';
  };
  const phasePill = (r, can) => { const p = S.phase(r); return `<button class="nstage" data-ph="${r.id}" style="--c:${p.c}" ${can ? '' : 'disabled'}><i class="dot"></i>${h(p.n)}</button>`; };
  const canEdit = r => OS.can('edit') || r.owner_id === OS.meta.me.id || r.created_by === OS.meta.me.id;

  // status menu, grouped by phase (the database still checks approvals)
  S.statusMenu = (btn, r, after) => {
    const sts = OS.statusesOf('sourcing'), items = [];
    [...PH, { k: 'done', n: 'مكتمل' }].forEach((p, i) => {
      const own = sts.filter(s => p.k === 'done' ? s.is_closed : !s.is_closed && (p.names.includes(s.name) || (!PH.some(x => x.names.includes(s.name)) && s.sort >= p.sorts[0] && s.sort <= p.sorts[1])));
      if (!own.length) return;
      if (items.length) items.push('-');
      own.forEach(s => items.push({ label: s.name, dot: s.color, on: s.id === r.status_id, hint: s.needs_approval ? 'يحتاج اعتماد' : p.n, disabled: s.needs_approval && !OS.can('approve'), onClick: async () => { try { await OS.patch(r, { status_id: s.id }); OS.toast('المرحلة: ' + s.name); after?.(); } catch (er) { OS.fail(er); } } }));
    });
    OS.menu(btn, items, { align: 'end' });
  };

  // ───────── the hub ─────────
  const TABS = [['requests', 'طلبات التوريد'], ['quotes', 'عروض الأسعار'], ['samples', 'العينات'], ['offers', 'عروضنا للعملاء'], ['done', 'المكتملة']];
  R.sourcing = async (page, rt) => {
    const st = OS.local.get('src', {}) || {};
    let tab = TABS.some(t => t[0] === rt.args[0]) ? rt.args[0] : 'requests';
    let q = '', phase = '', who = st.who || '', market = st.market || '', qst = '', mode = 'simple';
    const keep = () => OS.local.set('src', { who, market });
    page.innerHTML = `<div class="nhead"><div><h1>مركز التوريد</h1><p class="muted">من الاحتياج إلى الاستلام: الموردون، عروض الأسعار، العينات.</p></div><div class="nact"></div></div><div class="tabs ntabs" role="tablist"></div><div class="nbody"></div>`;
    const body = OS.$('.nbody', page);
    await load();
    const reqs = () => OS.store.list('sourcing').filter(live);
    const head = () => {
      const add = { requests: 'طلب توريد', quotes: 'عرض سعر', samples: 'عينة', offers: 'عرض للعميل', done: 'طلب توريد' }[tab];
      OS.$('.nact', page).innerHTML = `${OS.can('create') ? `<button class="btn pri" data-s="add">${OS.icon('plus')}${add}</button>` : ''}<button class="btn ghost icon" data-s="more" aria-label="خيارات أخرى" data-tip="خيارات أخرى">${OS.icon('more')}</button>`;
      const n = { requests: reqs().filter(r => !OS.isClosed(r)).length, quotes: OS.store.list('quotation').filter(live).length, samples: OS.store.list('sample').filter(live).length, done: reqs().filter(r => OS.isClosed(r)).length, offers: OS.offers?.all().length || 0 };
      OS.$('.ntabs', page).innerHTML = TABS.filter(t => t[0] !== 'offers' || OS.offers?.ready()).map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${l}<small class="num">${n[k]}</small></button>`).join('');
    };
    const match = r => {
      const nq = OS.norm(q); if (!nq) return true;
      const p = OS.store.get(arr(r.data?.product)[0]), c = OS.store.get(arr(r.data?.customer)[0]);
      return OS.norm([r.title, r.code, p?.title, c?.title, ...arr(r.data?.suppliers).map(id => OS.store.get(id)?.title)].join(' ')).includes(nq);
    };
    const bar = () => {
      const ms = OS.store.list('market').filter(live).sort(OS.by(m => m.title)), mem = OS.meta.members.filter(m => m.active !== false);
      return `<div class="nbar"><label class="nsearch">${OS.icon('search', 'sm')}<input class="inp" id="sq" type="search" placeholder="${tab === 'requests' || tab === 'done' ? 'ابحث بالطلب أو المنتج أو العميل أو المورد…' : 'ابحث بالمورد أو المنتج أو الطلب…'}" value="${h(q)}" autocomplete="off"></label>
        ${tab === 'requests' || tab === 'done' ? `<select class="inp sel" id="sm" aria-label="السوق"><option value="">كل الأسواق</option>${ms.map(m => `<option value="${m.id}"${m.id === market ? ' selected' : ''}>${h(m.title)}</option>`).join('')}</select>
        <select class="inp sel" id="so" aria-label="المسؤول"><option value="">كل المسؤولين</option><option value="${OS.meta.me.id}"${who === OS.meta.me.id ? ' selected' : ''}>أنا</option>${mem.filter(m => m.id !== OS.meta.me.id).map(m => `<option value="${m.id}"${m.id === who ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select>` : ''}</div>`;
    };
    const reqRow = r => {
      const p = OS.store.get(arr(r.data?.product)[0]), qs = quotesOf(r), ss = samplesOf(r), sup = arr(r.data?.suppliers).length, b = best(r), nx = S.next(r);
      return `<li data-go="${r.id}">
        <div class="nc-name"><span class="nflag">${OS.icon(p ? 'box' : 'route', 'sm')}</span><div><b>${h(r.title)}</b><small class="muted">${p ? h(p.title) : `<span class="code">${h(r.code)}</span>`}</small></div></div>
        <div class="nc-st">${phasePill(r, canEdit(r))}</div>
        <div class="nc-mk">${forWhom(r)}</div>
        <div class="sc-sup"><small class="muted nlbl">الموردون والعروض</small><span>${sup} ${sup === 1 ? 'مورد' : 'موردين'} · ${qs.length} ${qs.length === 1 ? 'عرض' : 'عروض'}${ss.length ? ` · ${ss.length} عينة` : ''}</span>${b ? `<b class="num sbest">أفضل: ${h(money(b))}</b>` : ''}</div>
        <div class="nc-own">${r.owner_id ? `${OS.avatar(r.owner_id, 'xs')}<span>${h(OS.memberName(r.owner_id))}</span>` : '<span class="nil">—</span>'}</div>
        <div class="nc-next"><small class="muted nlbl">الخطوة القادمة</small>${nx ? `<span class="${late(nx.date) ? 'late' : ''}">${h(nx.text)}${nx.date ? ` · ${OS.fmt.date(nx.date)}` : ''}</span>` : '<span class="nil">—</span>'}</div>
      </li>`;
    };
    const reqList = closed => {
      const base = reqs().filter(r => OS.isClosed(r) === closed);
      const rs = base.filter(r => match(r) && (!who || r.owner_id === who) && (!market || refIs(r, 'target_market', market) || OS.store.get(arr(r.data?.customer)[0]) && OS.network?.markets(OS.store.get(arr(r.data.customer)[0])).some(m => m.id === market)) && (closed || !phase || S.phase(r).k === phase)).sort(OS.by(r => r.updated_at, -1));
      if (!base.length) return closed ? '<div class="empty sm"><p>لا توجد طلبات مكتملة بعد.</p></div>' : `<div class="empty nempty">${OS.icon('route')}<h3>ابدأ أول طلب توريد</h3><p>اكتب ما تحتاجه ولمن، ثم أضف الموردين واجمع العروض والعينات في مكان واحد.</p>${OS.can('create') ? `<button class="btn pri" data-s="add">${OS.icon('plus')}طلب توريد</button>` : ''}</div>`;
      if (!rs.length) return `<div class="empty sm"><p>لا نتائج مطابقة.</p><button class="link sm" data-s="clear">مسح البحث والتصفية</button></div>`;
      return `<div class="card nlist slist"><div class="nlh"><span>الطلب</span><span>المرحلة</span><span>لمن</span><span>الموردون والعروض</span><span>المسؤول</span><span>الخطوة القادمة</span></div><ul>${rs.map(reqRow).join('')}</ul></div><p class="muted sm ncount">${rs.length} من ${base.length}</p>`;
    };
    const stats = () => {
      const open = reqs().filter(r => !OS.isClosed(r));
      return `<div class="nstats">${PH.map(p => `<button class="nstat${phase === p.k ? ' on' : ''}" data-phase="${p.k}" style="--c:${p.c}"><b class="num">${open.filter(r => S.phase(r).k === p.k).length}</b><span>${p.n}</span></button>`).join('')}</div>`;
    };
    // quotations and samples: light lists
    const QST = ['مستلم', 'قيد المراجعة', 'مختار', 'مرفوض'];
    const quoteList = () => {
      const all = OS.store.list('quotation').filter(live), nq = OS.norm(q);
      const rs = all.filter(x => (!qst || OS.status(x.status_id)?.name === qst) && (!nq || OS.norm([x.title, OS.store.get(x.data?.supplier)?.title, OS.store.get(arr(x.data?.product)[0])?.title, OS.store.get(arr(x.data?.sourcing)[0])?.title].join(' ')).includes(nq))).sort(OS.by(x => x.updated_at, -1));
      const chips = `<div class="schips">${['', ...QST].map(s => `<button class="chipbtn${qst === s ? ' on' : ''}" data-qst="${h(s)}">${s || 'الكل'}<small class="num">${s ? all.filter(x => OS.status(x.status_id)?.name === s).length : all.length}</small></button>`).join('')}</div>`;
      if (!all.length) return `<div class="empty nempty">${OS.icon('receipt')}<h3>لا توجد عروض أسعار بعد</h3><p>سجّل عرض كل مورد داخل طلب التوريد لتقارن بينها.</p></div>`;
      return chips + (rs.length ? `<div class="card nlist qlist"><div class="nlh"><span>المورد</span><span>الطلب</span><span>سعر الوحدة</span><span>MOQ</span><span>مدة التصنيع</span><span>الحالة</span></div><ul>${rs.map(x => { const s = OS.store.get(x.data?.supplier), rq = OS.store.get(arr(x.data?.sourcing)[0]), p = price(x); return `<li data-go="${x.id}">
          <div class="nc-name"><span class="nflag">${s ? (flag({ data: { country: s.data?.country } }) || OS.icon('factory', 'sm')) : OS.icon('receipt', 'sm')}</span><div><b>${h(s?.title || x.title)}</b><small class="muted">${h(OS.store.get(arr(x.data?.product)[0])?.title || x.code)}</small></div></div>
          <div>${rq ? `<a href="#/r/${rq.id}">${h(rq.title)}</a>` : '<span class="nil">—</span>'}</div>
          <div><small class="muted nlbl">سعر الوحدة</small>${OS.can('view_costs') ? (p ? `<b class="num">${h(money(p))}</b>` : '<span class="nil">—</span>') : `<span class="nil">${OS.icon('lock', 'sm')}</span>`}</div>
          <div><small class="muted nlbl">MOQ</small>${x.data?.moq != null && x.data.moq !== '' ? `<span class="num">${h(String(x.data.moq))}</span>` : '<span class="nil">—</span>'}</div>
          <div><small class="muted nlbl">مدة التصنيع</small>${x.data?.lead_time ? `${h(String(x.data.lead_time))} يوم` : '<span class="nil">—</span>'}${x.data?.valid_until ? `<small class="muted ${late(x.data.valid_until) ? 'late' : ''}">صالح حتى ${OS.fmt.date(x.data.valid_until)}</small>` : ''}</div>
          <div>${OS.pill(x.status_id)}</div></li>`; }).join('')}</ul></div>` : '<div class="empty sm"><p>لا نتائج مطابقة.</p></div>');
    };
    const sampleList = () => {
      const all = OS.store.list('sample').filter(live), nq = OS.norm(q);
      const rs = all.filter(x => !nq || OS.norm([x.title, OS.store.get(x.data?.supplier)?.title, OS.store.get(arr(x.data?.sourcing)[0])?.title].join(' ')).includes(nq)).sort(OS.by(x => x.updated_at, -1));
      if (!all.length) return `<div class="empty nempty">${OS.icon('flask')}<h3>لا توجد عينات بعد</h3><p>اطلب عينة من مورد داخل طلب التوريد وتابع وصولها وتقييمها.</p></div>`;
      return rs.length ? `<div class="card nlist smpl"><div class="nlh"><span>العينة</span><span>المورد</span><span>الطلب</span><span>طُلبت</span><span>استُلمت</span><span>الحالة</span></div><ul>${rs.map(x => { const s = OS.store.get(x.data?.supplier), rq = OS.store.get(arr(x.data?.sourcing)[0]); return `<li data-go="${x.id}">
          <div class="nc-name"><span class="nflag">${OS.icon('flask', 'sm')}</span><div><b>${h(x.title)}</b><small class="muted">${h(OS.store.get(arr(x.data?.product)[0])?.title || x.code)}</small></div></div>
          <div>${s ? `<a href="#/r/${s.id}">${h(s.title)}</a>` : '<span class="nil">—</span>'}</div>
          <div>${rq ? `<a href="#/r/${rq.id}">${h(rq.title)}</a>` : '<span class="nil">—</span>'}</div>
          <div><small class="muted nlbl">طُلبت</small>${x.data?.requested_on ? OS.fmt.date(x.data.requested_on) : '<span class="nil">—</span>'}</div>
          <div><small class="muted nlbl">استُلمت</small>${x.data?.received_on ? OS.fmt.date(x.data.received_on) : '<span class="nil">—</span>'}</div>
          <div>${OS.pill(x.status_id)}</div></li>`; }).join('')}</ul></div>` : '<div class="empty sm"><p>لا نتائج مطابقة.</p></div>';
    };
    const offerList = () => {
      const all = OS.offers.all(), nq = OS.norm(q);
      const rs = all.filter(x => !nq || OS.norm([x.title, x.code, OS.store.get(arr(x.data?.customer)[0])?.title, OS.store.get(arr(x.data?.product)[0])?.title].join(' ')).includes(nq)).sort(OS.by(x => x.updated_at, -1));
      if (!all.length) return `<div class="empty nempty">${OS.icon('doc')}<h3>لا توجد عروض للعملاء بعد</h3><p>بعد اختيار المورد وحساب التكلفة الواصلة، أنشئ عرضك للعميل من ملف طلب التوريد.</p></div>`;
      return rs.length ? OS.offers.listHtml(rs) : '<div class="empty sm"><p>لا نتائج مطابقة.</p></div>';
    };
    const draw = async () => {
      head();
      if (mode === 'advanced') {
        body.innerHTML = `<div class="nmode"><button class="link sm" data-s="simple">${OS.icon('chev', 'sm')}العرض المبسط</button><p class="muted sm">العرض المتقدم: كانبان وجداول وأعمدة وتجميع وتصدير ومقارنة.</p></div><div class="nadv"></div>`;
        const cfg = { requests: { type: 'sourcing', key: 'sourcing', layout: 'kanban' }, done: { type: 'sourcing', key: 'sourcing-done', base: r => OS.isClosed(r) }, quotes: { type: 'quotation', key: 'quotes' }, offers: { type: 'offer', key: 'offers' }, samples: { type: 'sample', key: 'samples', layout: 'kanban' } }[tab];
        return OS.collection(OS.$('.nadv', body), cfg);
      }
      const list = { requests: () => reqList(false), done: () => reqList(true), quotes: quoteList, samples: sampleList, offers: offerList }[tab];
      body.innerHTML = `${tab === 'requests' ? stats() : ''}${bar()}<div class="nl">${list()}</div>`;
      const qi = OS.$('#sq', body); qi.oninput = OS.debounce(() => { q = qi.value.trim(); OS.$('.nl', body).innerHTML = list(); }, 150);
      const sm = OS.$('#sm', body); if (sm) sm.onchange = e => { market = e.target.value; keep(); draw(); };
      const so = OS.$('#so', body); if (so) so.onchange = e => { who = e.target.value; keep(); draw(); };
    };
    page.onclick = async e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; phase = qst = ''; history.replaceState(null, '', '#/sourcing' + (tab === 'requests' ? '' : '/' + tab)); return draw(); }
      const p = e.target.closest('[data-phase]'); if (p) { phase = phase === p.dataset.phase ? '' : p.dataset.phase; return draw(); }
      const qs = e.target.closest('[data-qst]'); if (qs) { qst = qs.dataset.qst; return draw(); }
      const ph = e.target.closest('[data-ph]'); if (ph) { e.stopPropagation(); return S.statusMenu(ph, OS.store.get(ph.dataset.ph), draw); }
      const a = e.target.closest('[data-s]')?.dataset.s;
      if (a === 'add') {
        if (tab === 'offers') { const n = await OS.offers.add(); if (n) OS.go('#/r/' + n.id); return; }
        if (tab === 'quotes' || tab === 'samples') { const n = await OS.quickCreate(tab === 'quotes' ? 'quotation' : 'sample', { noDraft: true }); if (n) draw(); return; }
        const r = await S.add(); if (r) { await load(); draw(); } return;
      }
      if (a === 'clear') { q = ''; phase = who = market = ''; keep(); return draw(); }
      if (a === 'simple') { mode = 'simple'; return draw(); }
      if (a === 'more') return OS.menu(e.target.closest('[data-s]'), [
        { label: mode === 'advanced' ? 'العرض المبسط' : 'عرض متقدم (كانبان، أعمدة، تصدير)', icon: tab === 'requests' ? 'kanban' : 'table', onClick: () => { mode = mode === 'advanced' ? 'simple' : 'advanced'; draw(); } },
        ...(OS.can('create') && OS.importWizard ? [{ label: 'استيراد من ملف', icon: 'upload', onClick: () => OS.importWizard({ requests: 'sourcing', done: 'sourcing', quotes: 'quotation', samples: 'sample', offers: 'offer' }[tab]) }] : [])
      ], { align: 'end' });
      if (e.target.closest('a,button,input,select,label,summary,details')) return;
      const li = e.target.closest('li[data-go]'); if (li) OS.go('#/r/' + li.dataset.go);
    };
    const off = OS.on('records', () => { if (!document.body.contains(page)) return off(); if (mode === 'simple' && !page.querySelector('#sq:focus')) draw(); });
    draw();
  };

  // ───────── short form: what, for whom, how much, when ─────────
  S.add = (preset = {}) => new Promise(async res => {
    if (!OS.can('create')) { OS.toast('لا تملك صلاحية الإضافة', 'bad'); return res(null); }
    await load();
    if (OS.type('offer')) await OS.store.ensure('offer');
    const N = OS.network, me = OS.meta.me.id;
    const custs = OS.store.list('company').filter(c => live(c) && (!N || N.rels(c).includes('customer'))).sort(OS.by(c => c.title));
    const prods = OS.store.list('product').filter(live).sort(OS.by(p => p.title));
    const ms = OS.store.list('market').filter(live).sort(OS.by(m => m.title));
    const ds = OS.meta.departments.filter(d => !d.archived_at), myD = OS.meta.deptMembers.filter(x => x.member_id === me).map(x => x.department_id);
    const kindF = OS.meta.fields.find(f => f.type_key === 'sourcing' && f.key === 'sourcing_kind');
    let saved = null;
    const d = OS.dialog({
      title: 'طلب توريد جديد', wide: true,
      body: `<div class="nform">
        <label class="fld"><span>ما المطلوب؟ *</span><input class="inp" id="sa-t" maxlength="300" placeholder="مثال: أكواب ورقية مطبوعة 8oz" value="${h(preset.title || '')}"></label>
        <div class="sgrid">
          <label class="fld"><span>المنتج من الكتالوج</span><select class="inp sel" id="sa-p"><option value="">— غير محدد —</option>${prods.map(p => `<option value="${p.id}"${p.id === preset.product ? ' selected' : ''}>${h(p.title)}</option>`).join('')}</select></label>
          <label class="fld"><span>نوع التوريد</span><select class="inp sel" id="sa-k"><option value="">—</option>${(kindF ? OS.F.opts(kindF) : []).map(o => `<option>${h(o)}</option>`).join('')}</select></label>
          <label class="fld"><span>لمن؟ (العميل)</span><select class="inp sel" id="sa-c"><option value="">— لنا / بدون عميل —</option>${custs.map(c => `<option value="${c.id}"${c.id === preset.customer ? ' selected' : ''}>${h(c.title)}${c.data?.country ? ' · ' + h(c.data.country) : ''}</option>`).join('')}</select></label>
          <label class="fld"><span>السوق</span><select class="inp sel" id="sa-m"><option value="">—</option>${ms.map(m => `<option value="${m.id}">${h(m.title)}</option>`).join('')}</select></label>
          <label class="fld"><span>الكمية</span><input class="inp" id="sa-q" inputmode="decimal" placeholder="مثال: 20000"></label>
          <label class="fld"><span>الوحدة</span><input class="inp" id="sa-u" placeholder="قطعة، كغ، طن…" list="sa-units"><datalist id="sa-units"><option>قطعة</option><option>كغ</option><option>طن</option><option>كرتونة</option><option>حاوية</option></datalist></label>
          <label class="fld"><span>الموعد المطلوب</span><input class="inp" type="date" id="sa-due"></label>
          <label class="fld"><span>المسؤول</span><select class="inp sel" id="sa-o">${OS.meta.members.filter(m => m.active !== false).map(m => `<option value="${m.id}"${m.id === me ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select></label>
          <label class="fld"><span>القسم</span><select class="inp sel" id="sa-d"><option value="">—</option>${ds.map(x => `<option value="${x.id}"${x.id === myD[0] ? ' selected' : ''}>${h(x.name)}</option>`).join('')}</select></label>
        </div>
        <label class="fld"><span>وصف الاحتياج والمواصفات</span><textarea class="inp" id="sa-n" rows="3" maxlength="4000"></textarea></label>
        <p class="muted sm">الموردون والعروض والعينات تضيفها من ملف الطلب بعد الحفظ.</p></div>`,
      foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn ghost" data-ok="save">حفظ</button><button class="btn pri" data-ok="open">حفظ وفتح</button>',
      onClose: () => res(saved)
    });
    const $ = s => OS.$(s, d.el);
    const syncMk = () => { const c = OS.store.get($('#sa-c').value); if (!c || $('#sa-m').value) return; const m = (N ? N.markets(c) : [])[0] || ms.find(x => OS.norm(x.data?.country || '') && OS.norm(x.data.country) === OS.norm(c.data?.country || '')); if (m) $('#sa-m').value = m.id; };
    $('#sa-c').onchange = syncMk; syncMk();
    $('#sa-p').onchange = () => { const p = OS.store.get($('#sa-p').value); if (p && !$('#sa-t').value.trim()) $('#sa-t').value = p.title; };
    $('[data-c]').onclick = () => d.close();
    setTimeout(() => $('#sa-t').focus(), 50);
    d.el.addEventListener('click', async e => {
      const ok = e.target.closest('[data-ok]'); if (!ok) return;
      const title = $('#sa-t').value.trim(); if (!title) return $('#sa-t').focus();
      ok.disabled = true;
      try {
        const qv = $('#sa-q').value.trim(), data = {};
        if ($('#sa-p').value) data.product = $('#sa-p').value;
        if ($('#sa-k').value) data.sourcing_kind = $('#sa-k').value;
        if ($('#sa-c').value) data.customer = $('#sa-c').value;
        if ($('#sa-m').value) data.target_market = [$('#sa-m').value];
        if (qv && !isNaN(Number(qv))) data.quantity = { value: Number(qv), unit: $('#sa-u').value.trim() };
        if ($('#sa-n').value.trim()) data.need = $('#sa-n').value.trim();
        const dv = $('#sa-due').value, dep = $('#sa-d').value;
        const r = await OS.saveRecord({ type_key: 'sourcing', title, owner_id: $('#sa-o').value || null, due_at: dv ? new Date(dv + 'T12:00:00').toISOString() : null }, { data, depts: dep ? [dep] : [] });
        if (data.customer) await OS.links.add(r.id, data.customer, 'related').catch(() => { });
        saved = r; OS.toast('أُضيف طلب التوريد'); d.close();
        if (ok.dataset.ok === 'open') OS.go('#/r/' + r.id);
      } catch (er) { ok.disabled = false; OS.fail(er); }
    });
  });

  // ───────── request file: five tabs ─────────
  OS.typeTabs = OS.typeTabs || {};
  OS.typeTabs.sourcing = [['overview', 'نظرة عامة'], ['sdeal', 'الموردون والعروض'], ['landed', 'التكلفة الواصلة'], ['files', 'الملفات'], ['activity', 'النشاط']];
  OS.extraTab = OS.extraTab || {};
  OS.overviewTop = OS.overviewTop || {};

  OS.overviewTop.sourcing = async (el, r, ctx) => {
    await load();
    const cur = S.phase(r), idx = PH.findIndex(p => p.k === cur.k), qs = quotesOf(r), ss = samplesOf(r), b = best(r), nx = S.next(r);
    const p = OS.store.get(arr(r.data?.product)[0]), qty = r.data?.quantity;
    el.innerHTML = `<section class="card ntop">
      <div class="nth"><span class="nflag lg">${OS.icon(p ? 'box' : 'route')}</span><div><b>${h(r.title)}</b><span class="muted sm">${[p?.title, r.data?.sourcing_kind, qty?.value != null ? `${OS.fmt.num(qty.value)} ${qty.unit || ''}` : ''].filter(Boolean).map(h).join(' · ') || 'حدّد المنتج والكمية من «تعديل»'}</span></div></div>
      <div class="npaths"><div class="npath" style="--c:${cur.c}"><span class="npk">${OS.icon('route', 'sm')}المرحلة</span>
        <ol>${PH.map((x, j) => `<li class="${cur.k === 'done' || j < idx ? 'done' : j === idx ? 'on' : ''}"><span>${h(x.n)}</span></li>`).join('')}</ol>
        ${ctx.canEdit ? `<button class="btn sm ghost" data-a="st">${h(OS.status(r.status_id)?.name || 'الحالة')}${OS.icon('chevd', 'sm')}</button>` : `<span class="tag">${h(OS.status(r.status_id)?.name || '')}</span>`}</div></div>
      <dl class="nmeta">
        <div><dt>لمن</dt><dd>${forWhom(r)}${ctx.canEdit ? ` <button class="link sm" data-a="cust">${arr(r.data?.customer).length ? 'تغيير' : 'تحديد العميل'}</button>` : ''}</dd></div>
        <div><dt>الموردون والعروض</dt><dd><a href="#/r/${r.id}/sdeal">${arr(r.data?.suppliers).length} مورد · ${qs.length} عرض${ss.length ? ` · ${ss.length} عينة` : ''}</a></dd></div>
        <div><dt>أفضل سعر</dt><dd>${OS.can('view_costs') ? (b ? `<b class="num">${h(money(b))}</b>` : '<span class="nil">—</span>') : `<span class="nil">${OS.icon('lock', 'sm')} لمن يملك صلاحية الأسعار</span>`}</dd></div>
        <div><dt>المسؤول</dt><dd>${r.owner_id ? OS.avatar(r.owner_id, 'xs') + h(OS.memberName(r.owner_id)) : '<span class="nil">—</span>'}</dd></div>
        <div><dt>الموعد المطلوب</dt><dd>${r.due_at ? `<span class="${late(r.due_at) && !OS.isClosed(r) ? 'late' : ''}">${OS.fmt.date(r.due_at)}</span>` : '<span class="nil">—</span>'}</dd></div>
        <div><dt>الخطوة القادمة</dt><dd>${nx ? `${nx.id ? `<a href="#/r/${nx.id}">${h(nx.text)}</a>` : h(nx.text)}${nx.date ? ` · <span class="${late(nx.date) ? 'late' : ''}">${OS.fmt.date(nx.date)}</span>` : ''}` : '<span class="nil">—</span>'}</dd></div>
      </dl></section><div class="sw-o"></div><div class="sw-t"></div>`;
    if (OS.offers?.ready()) { await OS.store.ensure('offer'); await OS.offers.section(OS.$('.sw-o', el), { list: OS.offers.of('sourcing', r.id), preset: { sourcing: r.id, customer: arr(r.data?.customer)[0] }, title: 'عرضنا للعميل', empty: arr(r.data?.customer).length ? 'بعد اختيار المورد وحساب التكلفة الواصلة، أنشئ عرضك للعميل من هنا.' : 'حدّد العميل أولًا، ثم أنشئ عرضك له من هنا.' }); }
    await OS.recTab.tasks(OS.$('.sw-t', el), r, ctx);
    OS.$('.ntop', el).onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'st') S.statusMenu(e.target.closest('[data-a]'), r, () => ctx.refresh());
      if (a === 'cust') {
        const c = await OS.pickRecord({ type: 'company', exclude: arr(r.data?.customer), title: 'لمن هذا الطلب؟' }); if (!c) return;
        try {
          await OS.patchData(r, { customer: c.id }); await OS.links.add(r.id, c.id, 'related').catch(() => { });
          if (OS.network && !OS.network.rels(c).includes('customer') && await OS.confirm(`«${c.title}» ليست مصنفة كعميل. إضافة صفة «عميل» لها في العلاقات التجارية؟`, { ok: 'إضافة كعميل' })) await OS.patchData(c, { relations: [...OS.network.rels(c), 'customer'].map(k => OS.network.REL[k].key), customer_stage: c.data?.customer_stage || 'تواصل' });
          ctx.refresh();
        } catch (er) { OS.fail(er); }
      }
    };
  };

  // suppliers side by side: each one with its offer(s) and sample(s)
  OS.extraTab.sdeal = async (el, r, ctx) => {
    await load();
    const ids = arr(r.data?.suppliers), qs = quotesOf(r), ss = samplesOf(r), N = OS.network, can = ctx.canEdit;
    const extra = [...new Set([...qs, ...ss].map(x => x.data?.supplier).filter(id => id && !ids.includes(id)))];
    const sups = [...ids, ...extra].map(id => OS.store.get(id)).filter(live);
    const loose = qs.filter(x => !x.data?.supplier);
    const cheapest = OS.can('view_costs') ? qs.map(x => ({ x, p: price(x) })).filter(o => o.p).sort((a, b) => a.p.amount - b.p.amount)[0]?.x.id : null;
    const qCell = x => { const p = price(x); return `<div class="sq${x.id === cheapest && qs.length > 1 ? ' best' : ''}" data-go="${x.id}">
        <div>${OS.pill(x.status_id)}${x.id === cheapest && qs.length > 1 ? '<span class="tag ok">الأقل سعرًا</span>' : ''}</div>
        <div class="sqv">${OS.can('view_costs') ? (p ? `<b class="num">${h(money(p))}</b><small class="muted">للوحدة</small>` : '<span class="nil">بدون سعر</span>') : `<span class="nil">${OS.icon('lock', 'sm')}</span>`}</div>
        <small class="muted">${[x.data?.moq ? 'MOQ ' + x.data.moq : '', x.data?.lead_time ? x.data.lead_time + ' يوم' : '', x.data?.incoterm || '', x.data?.valid_until ? 'حتى ' + OS.fmt.date(x.data.valid_until) : ''].filter(Boolean).map(h).join(' · ')}</small>
        ${can && OS.status(x.status_id)?.name !== 'مختار' ? `<button class="btn sm ghost" data-pick="${x.id}"${OS.statusesOf('quotation').find(s => s.name === 'مختار')?.needs_approval && !OS.can('approve') ? ' disabled data-tip="يحتاج صلاحية الاعتماد"' : ''}>${OS.icon('check', 'sm')}اختيار هذا العرض</button>` : ''}</div>`; };
    el.innerHTML = `<div class="ch tabhead"><p class="muted sm">كل مورد مع عرضه وعينته. المورد سجل واحد في «العلاقات التجارية».</p><div class="acts">${qs.length > 1 ? `<button class="btn sm ghost" data-a="cmp">${OS.icon('compare')}مقارنة العروض</button>` : ''}${can ? `<button class="btn sm ghost" data-a="link">${OS.icon('link')}مورد موجود</button><button class="btn sm pri" data-a="new">${OS.icon('plus')}مورد جديد</button>` : ''}</div></div>
      ${sups.length ? `<div class="sdeal">${sups.map(c => { const q = qs.filter(x => x.data?.supplier === c.id), s = ss.filter(x => x.data?.supplier === c.id); return `<article class="card sdc">
        <header><a href="#/r/${c.id}" class="sdn"><span class="nflag">${flag({ data: { country: c.data?.country } }) || OS.icon('factory', 'sm')}</span><span><b>${h(c.title)}</b><small class="muted">${h(c.data?.country || '')}</small></span></a>${N && N.rels(c).includes('supplier') ? N.chip(c, 'supplier') : ''}${can && ids.includes(c.id) ? `<button class="btn icon sm ghost" data-un="${c.id}" aria-label="إزالة من الطلب" data-tip="إزالة من الطلب">${OS.icon('x')}</button>` : ''}</header>
        <div class="sdq"><h5>العرض</h5>${q.length ? q.map(qCell).join('') : `<p class="muted sm">لا يوجد عرض بعد.</p>`}${OS.can('create') ? `<button class="link sm" data-nq="${c.id}">${OS.icon('plus', 'sm')}تسجيل عرض</button>` : ''}</div>
        <div class="sds"><h5>العينة</h5>${s.length ? s.map(x => `<div class="sq" data-go="${x.id}">${OS.pill(x.status_id)}<small class="muted">${x.data?.received_on ? 'استُلمت ' + OS.fmt.date(x.data.received_on) : x.data?.requested_on ? 'طُلبت ' + OS.fmt.date(x.data.requested_on) : ''}</small></div>`).join('') : '<p class="muted sm">—</p>'}${OS.can('create') ? `<button class="link sm" data-ns="${c.id}">${OS.icon('plus', 'sm')}طلب عينة</button>` : ''}</div>
      </article>`; }).join('')}</div>` : `<div class="empty nempty">${OS.icon('factory')}<h3>أضف الموردين المرشحين</h3><p>اختر موردين من «العلاقات التجارية» أو أضف موردًا جديدًا، ثم سجّل عرض كل واحد.</p></div>`}
      ${loose.length ? `<section class="card"><h3>عروض بدون مورد محدد</h3><div class="sdloose">${loose.map(qCell).join('')}</div></section>` : ''}`;
    const setS = async list => { await OS.patchData(r, { suppliers: list }).catch(OS.fail); ctx.refresh(); };
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'cmp') return OS.compareQuotes(qs.map(x => x.id));
      if (a === 'link') { const c = await OS.pickRecord({ type: 'company', exclude: ids, title: 'إضافة مورد' }); if (c) setS([...ids, c.id]); return; }
      if (a === 'new') { const c = await OS.quickCreate('company', { data: { roles: ['مورد'], relations: ['مورد'], supplier_stage: 'مكتشف' }, depts: r._depts, noDraft: true }); if (c) setS([...ids, c.id]); return; }
      const un = e.target.closest('[data-un]'); if (un) { e.stopPropagation(); return setS(ids.filter(x => x !== un.dataset.un)); }
      const nq = e.target.closest('[data-nq]'); if (nq) { const data = { sourcing: r.id, supplier: nq.dataset.nq }; if (r.data?.product) data.product = r.data.product; const n = await OS.quickCreate('quotation', { title: 'عرض · ' + (OS.store.get(nq.dataset.nq)?.title || '') + ' · ' + r.title, data, depts: r._depts, noDraft: true }); if (n) ctx.refresh(); return; }
      const ns = e.target.closest('[data-ns]'); if (ns) { const data = { sourcing: r.id, supplier: ns.dataset.ns, requested_on: new Date().toISOString().slice(0, 10) }; if (r.data?.product) data.product = r.data.product; const n = await OS.quickCreate('sample', { title: 'عينة · ' + (OS.store.get(ns.dataset.ns)?.title || '') + ' · ' + r.title, data, depts: r._depts, noDraft: true }); if (n) ctx.refresh(); return; }
      const pk = e.target.closest('[data-pick]');
      if (pk) {
        e.stopPropagation();
        const x = OS.store.get(pk.dataset.pick), chosen = OS.statusesOf('quotation').find(s => s.name === 'مختار'), sup = OS.store.get(x.data?.supplier);
        try {
          await OS.patch(x, { status_id: chosen.id }); OS.toast('اختير العرض');
          if (sup && N && N.stage(sup, 'supplier') !== 'معتمد' && canEdit(sup) && await OS.confirm(`اعتماد «${sup.title}» كمورد في العلاقات التجارية؟`, { ok: 'اعتماد المورد' })) await N.setStage(sup, 'supplier', 'معتمد');
          ctx.refresh();
        } catch (er) { OS.fail(er); }
        return;
      }
      if (e.target.closest('a,button')) return;
      const go = e.target.closest('[data-go]'); if (go) OS.go('#/r/' + go.dataset.go);
    };
  };
})();
