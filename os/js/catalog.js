/* Coffee OS · Catalog («الكتالوج»)
   The product is the centre: its suppliers and their prices, the supply requests and our offers for it,
   and the markets we sell it in. Nothing new is stored here; it reads what the other sections already keep:
     os_links supplier  (product → company)   the suppliers of a product
     quotation.product                          their offers
     os_links related   (market ↔ product)      the markets it belongs to
     sourcing.product / offer.product           the work on it */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const live = r => r && !r.archived_at;
  const refIs = (x, key, id) => arr(x.data?.[key]).includes(id);
  const C = OS.catalog = {};
  let LS = [];
  const load = async () => {
    await OS.store.ensure(['product', 'company', 'quotation', 'sourcing', 'market', 'task', ...(OS.type('offer') ? ['offer'] : [])]);
    LS = await OS.q(OS.sb.from('os_links').select('*').in('kind', ['supplier', 'related', 'task']));
  };
  const priceF = () => OS.meta.fields.find(f => f.type_key === 'quotation' && f.key === 'unit_price');
  const qPrice = q => { const f = priceF(); if (!f || !OS.can('view_costs')) return null; const p = OS.val(q, f); return p && p.amount != null && p.amount !== '' ? { amount: Number(p.amount), currency: p.currency || 'USD' } : null; };
  const money = p => p ? OS.fmt.money(p.amount, p.currency) : '';
  const canEdit = r => OS.can('edit') || r.owner_id === OS.meta.me.id || r.created_by === OS.meta.me.id;
  const flag = m => OS.marketFlag ? OS.marketFlag(m) : '';

  C.quotes = p => OS.store.list('quotation').filter(q => live(q) && refIs(q, 'product', p.id));
  C.supLinks = p => LS.filter(l => l.kind === 'supplier' && l.from_id === p.id).map(l => ({ link: l, rec: OS.store.get(l.to_id) })).filter(x => live(x.rec));
  C.suppliers = p => { const ids = new Set(C.supLinks(p).map(x => x.rec.id)); C.quotes(p).forEach(q => q.data?.supplier && ids.add(q.data.supplier)); return [...ids].map(id => OS.store.get(id)).filter(live); };
  C.best = p => C.quotes(p).filter(q => !OS.isClosed(q)).map(q => ({ q, p: qPrice(q) })).filter(x => x.p).sort((a, b) => a.p.amount - b.p.amount)[0] || null;
  C.markets = p => LS.filter(l => l.kind === 'related' && (l.from_id === p.id || l.to_id === p.id)).map(l => OS.store.get(l.from_id === p.id ? l.to_id : l.from_id)).filter(m => live(m) && m.type_key === 'market');
  C.sourcing = p => OS.store.list('sourcing').filter(s => live(s) && refIs(s, 'product', p.id));
  C.offers = p => OS.offers?.ready() ? OS.offers.of('product', p.id) : [];
  C.next = p => {
    const t = LS.filter(l => l.kind === 'task' && l.to_id === p.id).map(l => OS.store.get(l.from_id)).filter(x => live(x) && x.type_key === 'task' && !OS.isClosed(x)).sort(OS.by(x => x.due_at || '9999'))[0];
    return t ? { text: t.title, date: t.due_at, id: t.id } : null;
  };
  const statusMenu = (btn, r, after) => {
    const sts = OS.statusesOf('product'), items = [];
    sts.forEach((x, i) => {
      if (i && x.is_closed && !sts[i - 1].is_closed) items.push('-');
      items.push({ label: x.name, dot: x.color, on: x.id === r.status_id, hint: x.needs_approval ? 'يحتاج اعتماد' : '', disabled: x.needs_approval && !OS.can('approve'), onClick: async () => { try { await OS.patch(r, { status_id: x.id }); OS.toast('الحالة: ' + x.name); after?.(); } catch (er) { OS.fail(er); } } });
    });
    OS.menu(btn, items, { align: 'end' });
  };
  const statusBtn = (r, can) => { const s = OS.status(r.status_id); return `<button class="nstage" data-ps="${r.id}" style="--c:${s?.color || '#9a8f7c'}" ${can ? '' : 'disabled'}><i class="dot"></i>${h(s?.name || '—')}</button>`; };
  const catLabel = r => r.category_id ? OS.catPath(r.category_id).map(c => c.name).slice(-2).join(' › ') : '';
  const thumb = r => r.image_url ? `<img class="nthumb" src="${h(r.image_url)}" alt="">` : `<span class="nflag">${OS.icon('box', 'sm')}</span>`;

  // ───────── the catalog page ─────────
  const STATS = [
    ['all', 'كل المنتجات', '#6b8ca3', () => true],
    ['study', 'تحت الدراسة', '#c08a3e', p => !OS.isClosed(p) && OS.status(p.status_id)?.name !== 'معتمد'],
    ['ok', 'معتمدة', '#3f7a52', p => OS.status(p.status_id)?.name === 'معتمد'],
    ['nosup', 'بدون مورد', '#b84732', p => !C.suppliers(p).length],
    ['busy', 'عليها توريد مفتوح', '#8a6fb0', p => C.sourcing(p).some(s => !OS.isClosed(s))]
  ];
  R.catalog = async (page, rt) => {
    const st = OS.local.get('cat', {}) || {};
    let tab = rt.args[0] === 'explorer' ? 'explorer' : 'products', q = '', stat = 'all', cat = st.cat || '', kind = st.kind || '', market = st.market || '', mode = 'simple';
    const keep = () => OS.local.set('cat', { cat, kind, market });
    page.innerHTML = `<div class="nhead"><div><h1>الكتالوج</h1><p class="muted">كل منتج مع موردينه وأسعارهم، والأسواق التي نبيعه فيها، وما يجري عليه من توريد وعروض.</p></div><div class="nact"></div></div><div class="tabs ntabs" role="tablist"></div><div class="nbody"></div>`;
    const body = OS.$('.nbody', page);
    await load();
    const all = () => OS.store.list('product').filter(live);
    const kindF = OS.meta.fields.find(f => f.type_key === 'product' && f.key === 'record_kind' && !f.category_id);
    const head = () => {
      OS.$('.nact', page).innerHTML = `${OS.can('create') ? `<button class="btn pri" data-c="add">${OS.icon('plus')}منتج</button>` : ''}<button class="btn ghost icon" data-c="more" aria-label="خيارات أخرى" data-tip="خيارات أخرى">${OS.icon('more')}</button>`;
      OS.$('.ntabs', page).innerHTML = [['products', 'المنتجات', all().length], ['explorer', 'حسب التصنيف', OS.meta.categories.filter(c => !c.archived_at).length]].map(([k, l, n]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${l}<small class="num">${n}</small></button>`).join('');
    };
    const catOpts = () => { const out = []; OS.activeDepts().forEach(d => { const walk = (p, dep) => OS.catChildren(p, d.id).forEach(c => { out.push(`<option value="${c.id}"${c.id === cat ? ' selected' : ''}>${'  '.repeat(dep)}${h(c.name)}</option>`); walk(c.id, dep + 1); }); walk(null, 0); }); return out.join(''); };
    const match = p => {
      const nq = OS.norm(q);
      if (nq && !OS.norm([p.title, p.code, p.title_en, p.data?.brand, p.data?.model, catLabel(p), ...C.suppliers(p).map(s => s.title)].join(' ')).includes(nq)) return false;
      if (cat && !OS.catDescendants(cat).includes(p.category_id)) return false;
      if (kind && p.data?.record_kind !== kind) return false;
      if (market && !C.markets(p).some(m => m.id === market)) return false;
      return stat === 'all' || !OS.isClosed(p);
    };
    const row = p => {
      const sups = C.suppliers(p), b = C.best(p), ms = C.markets(p), src = C.sourcing(p).filter(s => !OS.isClosed(s)).length, of = C.offers(p).filter(o => !OS.isClosed(o)).length;
      return `<li data-go="${p.id}">
        <div class="nc-name">${thumb(p)}<div><b>${h(p.title)}</b><small class="muted">${h([catLabel(p), p.data?.brand, p.data?.model].filter(Boolean).join(' · ') || p.code)}</small></div></div>
        <div class="nc-st">${statusBtn(p, canEdit(p))}</div>
        <div class="sc-sup"><small class="muted nlbl">الموردون</small><span>${sups.length ? `${sups.length} ${sups.length === 1 ? 'مورد' : 'موردين'}` : '<span class="late">بدون مورد</span>'}</span>${b ? `<b class="num sbest">من ${h(money(b.p))}</b>` : ''}</div>
        <div class="nc-mk">${ms.map(m => `<span class="nmk">${flag(m) || OS.icon('globe', 'sm')}${h(m.title)}</span>`).join('') || '<span class="nil">—</span>'}</div>
        <div class="nc-own"><small class="muted nlbl">قيد العمل</small>${src || of ? `<span>${[src && `${src} توريد`, of && `${of} عرض للعميل`].filter(Boolean).join(' · ')}</span>` : '<span class="nil">—</span>'}</div>
      </li>`;
    };
    const list = () => {
      const base = all(), f = STATS.find(s => s[0] === stat)[3];
      if (!base.length) return `<div class="empty nempty">${OS.icon('box')}<h3>أضف أول منتج</h3><p>أضف المنتج مرة واحدة، ثم اربطه بموردين وأسواق، وابدأ طلبات التوريد والعروض عليه.</p>${OS.can('create') ? `<button class="btn pri" data-c="add">${OS.icon('plus')}منتج</button>` : ''}</div>`;
      const rs = base.filter(p => match(p) && f(p)).sort(OS.by(p => p.updated_at, -1));
      if (!rs.length) return `<div class="empty sm"><p>لا نتائج مطابقة.</p><button class="link sm" data-c="clear">مسح البحث والتصفية</button></div>`;
      return `<div class="card nlist clist"><div class="nlh"><span>المنتج</span><span>الحالة</span><span>الموردون وأفضل سعر</span><span>الأسواق</span><span>قيد العمل</span></div><ul>${rs.map(row).join('')}</ul></div><p class="muted sm ncount">${rs.length} من ${base.length}</p>`;
    };
    const draw = async () => {
      head();
      if (tab === 'explorer') { body.innerHTML = '<div class="cxh2"></div>'; return OS.categoryExplorer(OS.$('.cxh2', body), {}); }
      if (mode === 'advanced') {
        body.innerHTML = `<div class="nmode"><button class="link sm" data-c="simple">${OS.icon('chev', 'sm')}العرض المبسط</button><p class="muted sm">العرض المتقدم: جدول ومعرض وأعمدة وتجميع وتصدير.</p></div><div class="nadv"></div>`;
        return OS.collection(OS.$('.nadv', body), { type: 'product', key: 'catalog' });
      }
      const ms = OS.store.list('market').filter(live).sort(OS.by(m => m.title));
      body.innerHTML = `<div class="nstats">${STATS.map(([k, l, c, f]) => `<button class="nstat${stat === k ? ' on' : ''}" data-stat="${k}" style="--c:${c}"><b class="num">${all().filter(p => (k === 'all' || !OS.isClosed(p)) && f(p)).length}</b><span>${l}</span></button>`).join('')}</div>
        <div class="nbar"><label class="nsearch">${OS.icon('search', 'sm')}<input class="inp" id="cq" type="search" placeholder="ابحث بالاسم أو الموديل أو العلامة أو المورد…" value="${h(q)}" autocomplete="off"></label>
          <select class="inp sel" id="cc" aria-label="التصنيف"><option value="">كل التصنيفات</option>${catOpts()}</select>
          ${kindF ? `<select class="inp sel" id="ck" aria-label="النوع"><option value="">كل الأنواع</option>${OS.F.opts(kindF).map(o => `<option${o === kind ? ' selected' : ''}>${h(o)}</option>`).join('')}</select>` : ''}
          ${ms.length ? `<select class="inp sel" id="cm" aria-label="السوق"><option value="">كل الأسواق</option>${ms.map(m => `<option value="${m.id}"${m.id === market ? ' selected' : ''}>${h(m.title)}</option>`).join('')}</select>` : ''}</div>
        <div class="nl">${list()}</div>`;
      const qi = OS.$('#cq', body); qi.oninput = OS.debounce(() => { q = qi.value.trim(); OS.$('.nl', body).innerHTML = list(); }, 150);
      OS.$('#cc', body).onchange = e => { cat = e.target.value; keep(); draw(); };
      const ck = OS.$('#ck', body); if (ck) ck.onchange = e => { kind = e.target.value; keep(); draw(); };
      const cm = OS.$('#cm', body); if (cm) cm.onchange = e => { market = e.target.value; keep(); draw(); };
    };
    page.onclick = async e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; history.replaceState(null, '', '#/catalog' + (tab === 'products' ? '' : '/' + tab)); return draw(); }
      if (tab === 'explorer') return;
      const s = e.target.closest('[data-stat]'); if (s) { stat = stat === s.dataset.stat ? 'all' : s.dataset.stat; return draw(); }
      const ps = e.target.closest('[data-ps]'); if (ps) { e.stopPropagation(); return statusMenu(ps, OS.store.get(ps.dataset.ps), draw); }
      const a = e.target.closest('[data-c]')?.dataset.c;
      if (a === 'add') { const n = await OS.quickCreate('product', { category_id: cat || undefined, noDraft: true }); if (n) OS.go('#/r/' + n.id); return; }
      if (a === 'clear') { q = ''; stat = 'all'; cat = kind = market = ''; keep(); return draw(); }
      if (a === 'simple') { mode = 'simple'; return draw(); }
      if (a === 'more') return OS.menu(e.target.closest('[data-c]'), [
        { label: mode === 'advanced' ? 'العرض المبسط' : 'عرض متقدم (جدول، معرض، تصدير)', icon: 'table', onClick: () => { mode = mode === 'advanced' ? 'simple' : 'advanced'; tab = 'products'; draw(); } },
        { label: 'إدارة التصنيفات', icon: 'folder', onClick: () => { tab = 'explorer'; draw(); } },
        ...(OS.can('create') && OS.importWizard ? [{ label: 'استيراد منتجات من ملف', icon: 'upload', onClick: () => OS.importWizard('product') }] : [])
      ], { align: 'end' });
      if (e.target.closest('a,button,input,select,label')) return;
      const li = e.target.closest('li[data-go]'); if (li) OS.go('#/r/' + li.dataset.go);
    };
    const off = OS.on('records', () => { if (!document.body.contains(page)) return off(); if (tab === 'products' && mode === 'simple' && !page.querySelector('#cq:focus')) draw(); });
    draw();
  };

  // ───────── product file ─────────
  OS.typeTabs = OS.typeTabs || {};
  OS.typeTabs.product = [['overview', 'نظرة عامة'], ['specs', 'المواصفات'], ['psup', 'الموردون والأسعار'], ['pdeal', 'التوريد والعروض'], ['files', 'الملفات'], ['activity', 'النشاط']];
  OS.extraTab = OS.extraTab || {};
  OS.overviewTop = OS.overviewTop || {};

  OS.overviewTop.product = async (el, p, ctx) => {
    await load();
    const sts = OS.statusesOf('product'), open = sts.filter(s => !s.is_closed), cur = OS.status(p.status_id), i = open.findIndex(s => s.id === p.status_id);
    const sups = C.suppliers(p), b = C.best(p), ms = C.markets(p), src = C.sourcing(p), of = C.offers(p), nx = C.next(p), can = ctx.canEdit;
    el.innerHTML = `<section class="card ntop">
      <div class="nth">${p.image_url ? `<img class="nthumb lg" src="${h(p.image_url)}" alt="">` : `<span class="nflag lg">${OS.icon('box')}</span>`}<div><b>${h(p.title)}</b><span class="muted sm">${[catLabel(p), p.data?.record_kind, p.data?.origin_country && 'المنشأ: ' + p.data.origin_country].filter(Boolean).map(h).join(' · ') || 'حدّد التصنيف والنوع من «تعديل»'}</span></div></div>
      <div class="npaths"><div class="npath" style="--c:${cur?.color || '#6b8ca3'}"><span class="npk">${OS.icon('route', 'sm')}الحالة</span>
        <ol>${open.map((s, j) => `<li class="${i < 0 ? '' : j < i ? 'done' : j === i ? 'on' : ''}">${can ? `<button data-pst="${s.id}"${s.needs_approval && !OS.can('approve') ? ' disabled data-tip="يحتاج صلاحية الاعتماد"' : ''}>${h(s.name)}</button>` : `<span>${h(s.name)}</span>`}</li>`).join('')}</ol>
        ${i < 0 ? OS.pill(p.status_id) : ''}${can ? `<button class="btn icon sm ghost" data-pa="more" aria-label="حالات أخرى" data-tip="غير مناسب أو مؤرشف">${OS.icon('more')}</button>` : ''}</div></div>
      <dl class="nmeta">
        <div><dt>الموردون</dt><dd><a href="#/r/${p.id}/psup">${sups.length ? `${sups.length} ${sups.length === 1 ? 'مورد' : 'موردين'} · ${C.quotes(p).length} عرض` : '<span class="late">بدون مورد بعد</span>'}</a></dd></div>
        <div><dt>أفضل سعر مورد</dt><dd>${OS.can('view_costs') ? (b ? `<b class="num">${h(money(b.p))}</b> <small class="muted">${h(OS.store.get(b.q.data?.supplier)?.title || '')}</small>` : '<span class="nil">—</span>') : `<span class="nil">${OS.icon('lock', 'sm')} لمن يملك صلاحية الأسعار</span>`}</dd></div>
        <div><dt>الأسواق</dt><dd>${ms.map(m => `<a class="nmk" href="#/r/${m.id}">${flag(m) || OS.icon('globe', 'sm')}${h(m.title)}</a>`).join('') || '<span class="nil">—</span>'}${can ? `<button class="link sm" data-pa="mk">${OS.icon('link', 'sm')}ربط سوق</button>` : ''}</dd></div>
        <div><dt>قيد العمل</dt><dd><a href="#/r/${p.id}/pdeal">${src.filter(s => !OS.isClosed(s)).length} طلب توريد · ${of.filter(o => !OS.isClosed(o)).length} عرض للعميل</a></dd></div>
        <div><dt>المسؤول</dt><dd>${p.owner_id ? OS.avatar(p.owner_id, 'xs') + h(OS.memberName(p.owner_id)) : '<span class="nil">—</span>'}</dd></div>
        <div><dt>الخطوة القادمة</dt><dd>${nx ? `<a href="#/r/${nx.id}">${h(nx.text)}</a>${nx.date ? ` · ${OS.fmt.date(nx.date)}` : ''}` : '<span class="nil">—</span>'}</dd></div>
      </dl></section><div class="sw-t"></div>`;
    await OS.recTab.tasks(OS.$('.sw-t', el), p, ctx);
    OS.$('.ntop', el).onclick = async e => {
      const b = e.target.closest('[data-pst]'), a = e.target.closest('[data-pa]')?.dataset.pa;
      try {
        if (b) { await OS.patch(p, { status_id: b.dataset.pst }); OS.toast('الحالة: ' + OS.status(b.dataset.pst)?.name); return ctx.refresh(); }
        if (a === 'more') return OS.menu(e.target.closest('[data-pa]'), sts.filter(s => s.is_closed).map(s => ({ label: s.name, dot: s.color, on: s.id === p.status_id, onClick: async () => { try { await OS.patch(p, { status_id: s.id }); ctx.refresh(); } catch (er) { OS.fail(er); } } })), { align: 'end' });
        if (a === 'mk') { const m = await OS.pickRecord({ type: 'market', exclude: ms.map(x => x.id), title: 'ربط سوق' }); if (m) { await OS.links.add(m.id, p.id, 'related'); OS.toast('تم الربط'); ctx.refresh(); } }
      } catch (er) { OS.fail(er); }
    };
  };

  // every supplier with its offers for this product, side by side
  OS.extraTab.psup = async (el, p, ctx) => {
    await load();
    const links = C.supLinks(p), qs = C.quotes(p), sups = C.suppliers(p), N = OS.network, can = ctx.canEdit;
    const best = C.best(p)?.q.id, view = OS.can('view_costs');
    const qCell = x => { const pr = qPrice(x), rq = OS.store.get(arr(x.data?.sourcing)[0]); return `<div class="sq${x.id === best && qs.length > 1 ? ' best' : ''}" data-go="${x.id}">
        <div>${OS.pill(x.status_id)}${x.id === best && qs.length > 1 ? '<span class="tag ok">الأقل سعرًا</span>' : ''}</div>
        <div class="sqv">${view ? (pr ? `<b class="num">${h(money(pr))}</b><small class="muted">للوحدة</small>` : '<span class="nil">بدون سعر</span>') : `<span class="nil">${OS.icon('lock', 'sm')}</span>`}</div>
        <small class="muted">${[x.data?.moq ? 'MOQ ' + x.data.moq : '', x.data?.lead_time ? x.data.lead_time + ' يوم' : '', x.data?.incoterm || '', x.data?.valid_until ? 'حتى ' + OS.fmt.date(x.data.valid_until) : ''].filter(Boolean).map(h).join(' · ')}</small>
        ${rq ? `<small class="muted">ضمن <a href="#/r/${rq.id}">${h(rq.title)}</a></small>` : ''}</div>`; };
    el.innerHTML = `<div class="ch tabhead"><p class="muted sm">كل مورد لهذا المنتج مع عروضه. المورد سجل واحد في «العلاقات التجارية».</p><div class="acts">${qs.length > 1 ? `<button class="btn sm ghost" data-a="cmp">${OS.icon('compare')}مقارنة العروض</button>` : ''}${can ? `<button class="btn sm ghost" data-a="link">${OS.icon('link')}مورد موجود</button><button class="btn sm pri" data-a="new">${OS.icon('plus')}مورد جديد</button>` : ''}</div></div>
      ${sups.length ? `<div class="sdeal">${sups.map(c => { const q = qs.filter(x => x.data?.supplier === c.id).sort(OS.by(x => x.updated_at, -1)), ln = links.find(x => x.rec.id === c.id); return `<article class="card sdc">
        <header><a href="#/r/${c.id}" class="sdn"><span class="nflag">${flag({ data: { country: c.data?.country } }) || OS.icon('factory', 'sm')}</span><span><b>${h(c.title)}</b><small class="muted">${h(c.data?.country || '')}</small></span></a>${N && N.rels(c).includes('supplier') ? N.chip(c, 'supplier') : ''}${can && ln ? `<button class="btn icon sm ghost" data-un="${ln.link.id}" aria-label="إلغاء الربط" data-tip="إلغاء الربط بالمنتج">${OS.icon('x')}</button>` : ''}</header>
        <div class="sdq"><h5>العروض</h5>${q.length ? q.map(qCell).join('') : '<p class="muted sm">لا يوجد عرض بعد.</p>'}${OS.can('create') ? `<button class="link sm" data-nq="${c.id}">${OS.icon('plus', 'sm')}تسجيل عرض</button>` : ''}</div>
      </article>`; }).join('')}</div>` : `<div class="empty nempty">${OS.icon('factory')}<h3>لا يوجد مورد لهذا المنتج بعد</h3><p>اربط موردًا من «العلاقات التجارية» أو أضف موردًا جديدًا، ثم سجّل عرضه.</p></div>`}`;
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      try {
        if (a === 'cmp') return OS.compareQuotes(qs.map(x => x.id));
        if (a === 'link') { const c = await OS.pickRecord({ type: 'company', exclude: sups.map(x => x.id), title: 'ربط مورد' }); if (c) { await OS.links.add(p.id, c.id, 'supplier'); ctx.refresh(); } return; }
        if (a === 'new') { const c = await OS.quickCreate('company', { data: { roles: ['مورد'], relations: ['مورد'], supplier_stage: 'مكتشف' }, depts: p._depts, noDraft: true }); if (c) { await OS.links.add(p.id, c.id, 'supplier'); ctx.refresh(); } return; }
        const un = e.target.closest('[data-un]'); if (un) { e.stopPropagation(); if (await OS.confirm('إلغاء ربط هذا المورد بالمنتج؟ لن يُحذف المورد ولا عروضه.', { ok: 'إلغاء الربط' })) { await OS.links.remove(un.dataset.un); ctx.refresh(); } return; }
        const nq = e.target.closest('[data-nq]'); if (nq) { const s = OS.store.get(nq.dataset.nq); const n = await OS.quickCreate('quotation', { title: 'عرض · ' + (s?.title || '') + ' · ' + p.title, data: { product: p.id, supplier: nq.dataset.nq }, depts: p._depts, noDraft: true }); if (n) { if (!links.some(x => x.rec.id === nq.dataset.nq)) await OS.links.add(p.id, nq.dataset.nq, 'supplier').catch(() => { }); ctx.refresh(); } return; }
      } catch (er) { return OS.fail(er); }
      if (e.target.closest('a,button')) return;
      const go = e.target.closest('[data-go]'); if (go) OS.go('#/r/' + go.dataset.go);
    };
  };

  // supply requests and our offers for this product
  OS.extraTab.pdeal = async (el, p, ctx) => {
    await load();
    const src = C.sourcing(p).sort(OS.by(s => s.updated_at, -1)), S = OS.sourcingHub;
    el.innerHTML = `<section class="card"><div class="ch"><h3>طلبات التوريد <small>${src.length}</small></h3>${OS.can('create') ? `<button class="btn sm ghost" data-a="src">${OS.icon('plus')}طلب توريد</button>` : ''}</div>
      ${src.length ? `<ul class="lst">${src.map(s => { const ph = S?.phase(s), c = OS.store.get(arr(s.data?.customer)[0]); return `<li data-go="${s.id}"><div class="lm"><b>${h(s.title)}</b><span class="sub"><span class="code">${h(s.code)}</span>${c ? ' · لـ ' + h(c.title) : ''}${s.owner_id ? ' · ' + h(OS.memberName(s.owner_id)) : ''}</span></div><div class="lr">${ph ? `<span class="nstage" style="--c:${ph.c}"><i class="dot"></i>${h(ph.n)}</span>` : OS.pill(s.status_id)}</div></li>`; }).join('')}</ul>` : '<div class="empty sm"><p>لا توجد طلبات توريد على هذا المنتج.</p></div>'}</section>
      <div class="pd-o"></div>`;
    if (OS.offers) await OS.offers.section(OS.$('.pd-o', el), { list: C.offers(p), preset: { product: p.id }, empty: 'لم نقدّم عرضًا على هذا المنتج لأي عميل بعد.' });
    el.addEventListener('click', async e => {
      if (e.target.closest('[data-a=src]')) { const n = S ? await S.add({ product: p.id, title: p.title }) : await OS.quickCreate('sourcing', { data: { product: p.id }, depts: p._depts, noDraft: true }); if (n) ctx.refresh(); return; }
      const li = e.target.closest('li[data-go]'); if (li && !li.closest('.pd-o') && !e.target.closest('a,button')) OS.go('#/r/' + li.dataset.go);
    });
  };
})();
