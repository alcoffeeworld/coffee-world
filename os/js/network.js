/* Coffee OS · Business Network («العلاقات التجارية»)
   One company table stays the single source. What changes is how we read it:
     relations        → customer / supplier / partner (a company can be more than one)
     <rel>_stage      → one short stage path per relationship
     os_links related → the markets a company belongs to (same links the market page uses)
     task links       → the next step; comms log → last contact (kept up to date automatically) */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const live = r => r && !r.archived_at;

  // ───────── the three relationships ─────────
  const REL = {
    customer: { key: 'عميل', tab: 'العملاء', one: 'عميل', add: 'إضافة عميل', icon: 'store', color: '#2f7f86', field: 'customer_stage',
      stages: ['محتمل', 'تواصل', 'تفاوض', 'عميل حالي'], stats: ['عملاء محتملون', 'قيد التواصل', 'قيد التفاوض', 'عملاء حاليون'],
      about: 'الشركات التي نستهدفها أو نتواصل معها أو نقدم لها منتجاتنا وخدماتنا: المقاهي، الفنادق، المطاعم، المستوردون والموزعون المشترون منا.',
      empty: ['ابدأ ببناء قاعدة عملائك', 'أضف أول عميل وابدأ بتنظيم علاقاتك التجارية.'] },
    supplier: { key: 'مورد', tab: 'الموردون', one: 'مورد', add: 'إضافة مورد', icon: 'factory', color: '#a0603f', field: 'supplier_stage',
      stages: ['مكتشف', 'تواصل', 'تقييم', 'معتمد'], stats: ['مكتشفون', 'قيد التواصل', 'قيد التقييم', 'معتمدون'],
      about: 'الشركات التي نعتمد عليها في توفير المنتجات والتصنيع والتوريد: المصانع، المزارع، المصدرون وتجار الجملة.',
      empty: ['ابدأ ببناء شبكة مورديك', 'أضف أول مورد، ثم قيّمه واعتمده عندما يثبت جدارته.'] },
    partner: { key: 'شريك', tab: 'الشركاء', one: 'شريك', add: 'إضافة شريك', icon: 'team', color: '#6b5ca5', field: 'partner_stage',
      stages: ['محتمل', 'تواصل', 'اتفاق', 'شريك نشط'], stats: ['شركاء محتملون', 'قيد التواصل', 'قيد الاتفاق', 'شركاء نشطون'],
      about: 'الجهات التي تساعدنا على تنفيذ الأعمال والتوسع: شركات الشحن، الوكلاء، شركاء التوزيع والفحص والشركاء التجاريون.',
      empty: ['أضف شركاءك', 'شركات الشحن والفحص والوكلاء وشركاء التوزيع في مكان واحد.'] }
  };
  const KEYS = Object.keys(REL), STOP = 'متوقف';
  const BY_AR = Object.fromEntries(KEYS.map(k => [REL[k].key, k]));
  // a first guess for companies saved before relationships existed (clear roles only)
  const ROLE_REL = { 'عميل محتمل': 'customer', 'مقهى': 'customer', 'مصنع': 'supplier', 'مورد': 'supplier', 'مصدر': 'supplier', 'مزرعة': 'supplier', 'شركة شحن': 'partner', 'شركة فحص': 'partner', 'شريك تجاري': 'partner', 'وكيل': 'partner' };
  const STATUS_STAGE = { customer: { 'تم التواصل': 'تواصل', 'شريك معتمد': 'عميل حالي' }, supplier: { 'مكتشف': 'مكتشف', 'تم التواصل': 'تواصل', 'قيد التحقق': 'تقييم', 'مؤهل': 'تقييم', 'شريك معتمد': 'معتمد' }, partner: { 'تم التواصل': 'تواصل', 'شريك معتمد': 'شريك نشط' } };

  const N = OS.network = { REL };
  N.rels = c => {
    const set = arr(c?.data?.relations).map(x => BY_AR[x]).filter(Boolean);
    if (c?.data?.relations != null) return [...new Set(set)];
    return [...new Set(arr(c?.data?.roles).map(x => ROLE_REL[x]).filter(Boolean))];
  };
  N.stage = (c, k) => { const v = c?.data?.[REL[k].field]; if (v) return v; const s = OS.status(c?.status_id)?.name; return STATUS_STAGE[k][s] || REL[k].stages[0]; };
  const stIdx = (c, k) => REL[k].stages.indexOf(N.stage(c, k));
  const stColor = (k, s) => s === STOP ? '#9a8f7c' : REL[k].stages.indexOf(s) === REL[k].stages.length - 1 ? '#3f7a52' : REL[k].color;
  N.chip = (c, k) => `<span class="nrel" style="--c:${stColor(k, N.stage(c, k))}">${OS.icon(REL[k].icon, 'sm')}${REL[k].one}<i>${h(N.stage(c, k))}</i></span>`;
  N.chips = c => N.rels(c).map(k => N.chip(c, k)).join('') || '<span class="nil">بدون تصنيف</span>';
  const flag = c => OS.marketFlag ? OS.marketFlag({ data: { country: c?.data?.country } }) : '';

  // markets, next step and contacts, computed once per draw
  let LS = [];
  const load = async () => { await OS.store.ensure(['company', 'contact', 'market', 'task', 'sourcing']); LS = OS.markets?.load ? await OS.markets.load() : []; return LS; };
  N.markets = c => {
    const ids = new Set();
    LS.forEach(l => { const o = l.from_id === c.id ? l.to_id : l.to_id === c.id ? l.from_id : null; const m = o && OS.store.get(o); if (live(m) && m.type_key === 'market') ids.add(m.id); });
    return [...ids].map(id => OS.store.get(id));
  };
  const marketByCountry = c => { const n = OS.norm(c?.data?.country || ''); return n ? OS.store.list('market').filter(m => live(m) && OS.norm(m.data?.country || '') === n) : []; };
  N.tasks = c => LS.filter(l => l.kind === 'task' && l.to_id === c.id).map(l => OS.store.get(l.from_id)).filter(t => live(t) && t.type_key === 'task' && !OS.isClosed(t));
  N.next = c => {
    const t = N.tasks(c).sort(OS.by(x => x.due_at || '9999'))[0], f = c.data?.next_followup;
    if (t && (!f || !t.due_at || t.due_at <= f)) return { text: t.title, date: t.due_at, id: t.id };
    if (f) return { text: 'متابعة', date: f };
    return null;
  };
  const late = d => d && new Date(d) < OS.today();
  // dates without time (last contact): «اليوم» / «أمس» rather than hours
  const ago = d => { const n = Math.round((OS.today() - new Date(String(d).slice(0, 10) + 'T00:00')) / 864e5); return n === 0 ? 'اليوم' : n === 1 ? 'أمس' : n > 1 && n < 30 ? `منذ ${n} يومًا` : OS.fmt.rel(d); };
  N.contacts = c => OS.store.list('contact').filter(x => live(x) && arr(x.data?.company).includes(c.id));

  // ───────── the page ─────────
  const TABS = [['customer', 'العملاء'], ['supplier', 'الموردون'], ['partner', 'الشركاء'], ['all', 'جميع الشركات']];
  const ADD = { customer: 'إضافة عميل', supplier: 'إضافة مورد', partner: 'إضافة شريك', all: 'إضافة شركة' };
  R.companies = async (page, rt) => {
    const st = OS.local.get('net', {}) || {};
    let tab = TABS.some(t => t[0] === rt.args[0]) ? rt.args[0] : (TABS.some(t => t[0] === st.tab) ? st.tab : 'customer');
    let q = '', market = st.market || '', dept = st.dept || '', owner = st.owner || '', stage = '', mode = 'simple';
    if (rt.args[0] === 'contacts') { tab = 'all'; mode = 'contacts'; }
    const keep = () => OS.local.set('net', { tab, market, dept, owner });
    page.innerHTML = `<div class="nhead"><div><h1>العلاقات التجارية</h1><p class="muted">إدارة شبكة أعمالك وعلاقاتك التجارية.</p></div><div class="nact"></div></div>
      <div class="tabs ntabs" role="tablist"></div><div class="nbody"></div>`;
    const body = OS.$('.nbody', page);
    await load();
    const all = () => OS.store.list('company').filter(live);
    const inTab = c => tab === 'all' || N.rels(c).includes(tab);
    const filtered = () => {
      const nq = OS.norm(q);
      return all().filter(c => inTab(c)
        && (!market || N.markets(c).some(m => m.id === market) || marketByCountry(c).some(m => m.id === market))
        && (!dept || (c._depts || []).includes(dept))
        && (!owner || c.owner_id === owner)
        && (!stage || (tab !== 'all' && N.stage(c, tab) === stage) || (tab === 'all' && (stage === 'none' ? !N.rels(c).length : N.rels(c).includes(stage))))
        && (!nq || OS.norm([c.title, c.title_en, c.code, c.data?.country, c.data?.city, c.data?.sector, ...N.contacts(c).map(x => x.title + ' ' + (x.data?.email || ''))].join(' ')).includes(nq)));
    };

    const head = () => {
      OS.$('.nact', page).innerHTML = `${OS.can('create') ? `<button class="btn pri" data-n="add">${OS.icon('plus')}${ADD[tab]}</button>` : ''}<button class="btn ghost icon" data-n="more" aria-label="خيارات أخرى" data-tip="خيارات أخرى">${OS.icon('more')}</button>`;
      const n = k => k === 'all' ? all().length : all().filter(c => N.rels(c).includes(k)).length;
      OS.$('.ntabs', page).innerHTML = TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab && mode !== 'contacts' ? 'on' : ''}" aria-selected="${k === tab}">${l}<small class="num">${n(k)}</small></button>`).join('');
    };
    const stats = () => {
      const base = all().filter(inTab);
      const items = tab === 'all'
        ? [...KEYS.map(k => [k, REL[k].tab, base.filter(c => N.rels(c).includes(k)).length, REL[k].color]), ['none', 'بدون تصنيف', base.filter(c => !N.rels(c).length).length, '#9a8f7c']]
        : REL[tab].stages.map((s, i) => [s, REL[tab].stats[i], base.filter(c => N.stage(c, tab) === s).length, stColor(tab, s)]);
      return `<div class="nstats">${items.map(([k, l, n, c]) => `<button class="nstat${stage === k ? ' on' : ''}" data-stage="${h(k)}" style="--c:${c}"><b class="num">${n}</b><span>${h(l)}</span></button>`).join('')}</div>`;
    };
    const bar = () => {
      const ms = OS.store.list('market').filter(live).sort(OS.by(m => m.title));
      const ds = OS.meta.departments.filter(d => !d.archived_at);
      const mem = OS.meta.members.filter(m => m.active !== false);
      const on = [market, dept, owner].filter(Boolean).length;
      return `<div class="nbar">
        <label class="nsearch">${OS.icon('search', 'sm')}<input class="inp" id="nq" type="search" placeholder="البحث عن شركة أو جهة اتصال…" value="${h(q)}" autocomplete="off"></label>
        <select class="inp sel" id="nm" aria-label="السوق"><option value="">كل الأسواق</option>${ms.map(m => `<option value="${m.id}"${m.id === market ? ' selected' : ''}>${flag(m) ? flag(m) + ' ' : ''}${h(m.title)}</option>`).join('')}</select>
        <details class="nfilt"${dept || owner ? ' open' : ''}><summary class="btn ghost sm">${OS.icon('filter', 'sm')}تصفية${on ? `<span class="nbadge">${on}</span>` : ''}</summary>
          <div class="nfp"><select class="inp sel" id="nd" aria-label="القسم"><option value="">كل الأقسام</option>${ds.map(d => `<option value="${d.id}"${d.id === dept ? ' selected' : ''}>${h(d.name)}</option>`).join('')}</select>
          <select class="inp sel" id="no" aria-label="المسؤول"><option value="">كل المسؤولين</option><option value="${OS.meta.me.id}"${owner === OS.meta.me.id ? ' selected' : ''}>أنا</option>${mem.filter(m => m.id !== OS.meta.me.id).map(m => `<option value="${m.id}"${m.id === owner ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select>
          ${on || stage ? '<button class="link sm" data-n="clear">مسح التصفية</button>' : ''}</div></details>
      </div>`;
    };
    const row = c => {
      const ms = N.markets(c), mm = ms.length ? ms : marketByCountry(c), nx = N.next(c), last = c.data?.last_contact;
      const place = [c.data?.country, c.data?.sector].filter(Boolean).map(h).join(' · ');
      return `<li data-go="${c.id}">
        <div class="nc-name"><span class="nflag">${flag(c) || OS.icon('building', 'sm')}</span><div><b>${h(c.title)}</b><small class="muted">${place || '<span class="nil">—</span>'}</small></div></div>
        <div class="nc-st">${tab === 'all' ? N.chips(c) : `<button class="nstage" data-stg="${c.id}" style="--c:${stColor(tab, N.stage(c, tab))}" ${canEdit(c) ? '' : 'disabled'}><i class="dot"></i>${h(N.stage(c, tab))}</button>`}</div>
        <div class="nc-mk">${mm.length ? mm.slice(0, 2).map(m => `<a href="#/r/${m.id}" class="nmk${ms.length ? '' : ' soft'}">${flag(m) || OS.icon('globe', 'sm')}${h(m.title)}</a>`).join('') : '<span class="nil">—</span>'}</div>
        <div class="nc-own">${c.owner_id ? `${OS.avatar(c.owner_id, 'xs')}<span>${h(OS.memberName(c.owner_id))}</span>` : '<span class="nil">—</span>'}</div>
        <div class="nc-last"><small class="muted nlbl">آخر تواصل</small>${last ? `<span title="${h(OS.fmt.date(last))}">${ago(last)}</span>` : '<span class="nil">—</span>'}</div>
        <div class="nc-next"><small class="muted nlbl">الخطوة القادمة</small>${nx ? `<span class="${late(nx.date) ? 'late' : ''}">${h(nx.text)}${nx.date ? ` · ${OS.fmt.date(nx.date)}` : ''}</span>` : '<span class="nil">—</span>'}</div>
      </li>`;
    };
    const canEdit = c => OS.can('edit') || c.owner_id === OS.meta.me.id || c.created_by === OS.meta.me.id;
    const list = () => {
      const rs = filtered().sort(OS.by(c => c.data?.last_contact || c.updated_at, true));
      const any = all().some(inTab);
      if (!any) { const e = tab === 'all' ? ['لا توجد شركات بعد', 'أضف أول شركة وحدد نوع علاقتك بها.'] : REL[tab].empty; return `<div class="empty nempty">${OS.icon(tab === 'all' ? 'building' : REL[tab].icon)}<h3>${e[0]}</h3><p>${e[1]}</p>${OS.can('create') ? `<button class="btn pri" data-n="add">${OS.icon('plus')}${ADD[tab]}</button>` : ''}</div>`; }
      if (!rs.length) return `<div class="empty sm"><p>لا نتائج مطابقة.</p><button class="link sm" data-n="clear">مسح البحث والتصفية</button></div>`;
      return `<div class="card nlist"><div class="nlh"><span>الشركة</span><span>${tab === 'all' ? 'نوع العلاقة' : 'المرحلة'}</span><span>السوق</span><span>المسؤول</span><span>آخر تواصل</span><span>الخطوة القادمة</span></div><ul>${rs.map(row).join('')}</ul></div><p class="muted sm ncount">${rs.length} من ${all().filter(inTab).length}</p>`;
    };
    const draw = async () => {
      head();
      if (mode === 'contacts') {
        body.innerHTML = `<div class="nmode"><button class="link sm" data-n="simple">${OS.icon('chev', 'sm')}العودة للعلاقات</button><h3>جهات الاتصال</h3><p class="muted sm">كل جهات الاتصال في مكان واحد للبحث. كل جهة اتصال تظهر أيضًا داخل ملف شركتها ← التواصل.</p></div><div class="nadv"></div>`;
        return OS.collection(OS.$('.nadv', body), { type: 'contact', key: 'contacts' });
      }
      if (mode === 'advanced') {
        body.innerHTML = `<div class="nmode"><button class="link sm" data-n="simple">${OS.icon('chev', 'sm')}العرض المبسط</button><p class="muted sm">العرض المتقدم: تجميع وأعمدة وطرق عرض وتصدير وتعديل جماعي.</p></div><div class="nadv"></div>`;
        return OS.collection(OS.$('.nadv', body), { type: 'company', key: 'net-' + tab, base: c => inTab(c) });
      }
      const nl = OS.leads?.loaded && OS.leads.visible?.() ? OS.leads.rows.filter(x => x.lead_status === 'new' && !x.converted_record && (tab === 'all' || (tab === 'supplier' ? x.purpose === 'export' : tab === 'customer' && x.purpose !== 'export'))).length : 0;
      body.innerHTML = `${nl ? `<a class="nleads" href="#/inbox">${OS.icon('mail', 'sm')}<span><b>${nl}</b> ${nl === 1 ? 'طلب جديد' : 'طلبات جديدة'} من المواقع بانتظار الإضافة</span>${OS.icon('chev', 'sm')}</a>` : ''}${tab !== 'all' ? `<p class="nabout muted sm">${h(REL[tab].about)}</p>` : ''}${stats()}${bar()}<div class="nl">${list()}</div>`;
      const qi = OS.$('#nq', body);
      qi.oninput = OS.debounce(() => { q = qi.value.trim(); OS.$('.nl', body).innerHTML = list(); }, 150);
      OS.$('#nm', body).onchange = e => { market = e.target.value; keep(); draw(); };
      OS.$('#nd', body).onchange = e => { dept = e.target.value; keep(); draw(); };
      OS.$('#no', body).onchange = e => { owner = e.target.value; keep(); draw(); };
    };
    const show = k => { tab = k; stage = ''; mode = mode === 'advanced' ? 'advanced' : 'simple'; keep(); history.replaceState(null, '', '#/companies' + (k === 'customer' ? '' : '/' + k)); draw(); };

    page.onclick = async e => {
      const t = e.target.closest('[data-tab]'); if (t) { if (mode === 'contacts') mode = 'simple'; return show(t.dataset.tab); }
      const s = e.target.closest('[data-stage]'); if (s) { stage = stage === s.dataset.stage ? '' : s.dataset.stage; return draw(); }
      const g = e.target.closest('[data-stg]');
      if (g) { e.stopPropagation(); const c = OS.store.get(g.dataset.stg); return N.stageMenu(g, c, tab, draw); }
      const a = e.target.closest('[data-n]')?.dataset.n;
      if (a === 'add') { const c = await N.add(tab === 'all' ? null : tab); if (c) { await load(); draw(); } return; }
      if (a === 'clear') { q = ''; market = dept = owner = stage = ''; keep(); return draw(); }
      if (a === 'simple') { mode = 'simple'; return draw(); }
      if (a === 'more') return OS.menu(e.target.closest('[data-n]'), [
        { label: mode === 'advanced' ? 'العرض المبسط' : 'عرض متقدم (أعمدة، تجميع، تصدير)', icon: 'table', onClick: () => { mode = mode === 'advanced' ? 'simple' : 'advanced'; draw(); } },
        { label: 'جهات الاتصال', icon: 'user', onClick: () => { mode = 'contacts'; draw(); } },
        ...(OS.can('create') && OS.importWizard ? [{ label: 'استيراد شركات من ملف', icon: 'upload', onClick: () => OS.importWizard('company') }] : [])
      ], { align: 'end' });
      if (e.target.closest('a,button,input,select,label,summary,details')) return;
      const li = e.target.closest('li[data-go]'); if (li) OS.go('#/r/' + li.dataset.go);
    };
    const off = OS.on('records', () => { if (!document.body.contains(page)) return off(); if (mode === 'simple' && !page.querySelector('#nq:focus')) draw(); });
    draw();
  };

  // one place to change a stage: at the last stage, the website requests that became this company are closed
  N.setStage = async (c, k, s) => {
    const r = await OS.patchData(c, { [REL[k].field]: s });
    if (s === REL[k].stages[REL[k].stages.length - 1]) {
      try {
        const { data } = await OS.sb.from('messages').update({ lead_status: 'done' }).eq('converted_record', c.id).in('lead_status', ['new', 'working']).select('id');
        if (data?.length) { if (OS.leads?.loaded) await OS.leads.load(); OS.toast(data.length === 1 ? 'أُغلق طلب الموقع المرتبط' : `أُغلقت ${data.length} طلبات مرتبطة`); }
      } catch (e) { console.warn(e); }
    }
    return r;
  };
  // stage picker, used on the list and in the company file
  N.stageMenu = (btn, c, k, after) => {
    const cur = N.stage(c, k);
    OS.menu(btn, [...REL[k].stages, '-', STOP].map(s => s === '-' ? '-' : { label: s, dot: stColor(k, s), on: s === cur, onClick: async () => { try { await N.setStage(c, k, s); OS.toast(`${REL[k].one}: ${s}`); after?.(); } catch (er) { OS.fail(er); } } }), { align: 'end' });
  };

  // ───────── short add form: the essentials first, the rest on demand ─────────
  N.add = (rel, preset = {}) => new Promise(res => {
    if (!OS.can('create')) { OS.toast('لا تملك صلاحية الإضافة', 'bad'); return res(null); }
    OS.F.lists?.();
    const ms = OS.store.list('market').filter(live).sort(OS.by(m => m.title));
    const me = OS.meta.me.id, ds = OS.meta.departments.filter(d => !d.archived_at);
    const myD = OS.meta.deptMembers.filter(x => x.member_id === me).map(x => x.department_id);
    let saved = null;
    const d = OS.dialog({
      title: rel ? REL[rel].add : 'إضافة شركة', wide: true,
      body: `<div class="nform">
        <label class="fld"><span>اسم الشركة *</span><input class="inp" id="na-t" maxlength="300" value="${h(preset.title || '')}" autocomplete="off"></label>
        <div class="fld"><span class="lbl">نوع العلاقة</span><div class="nrels">${KEYS.map(k => `<label class="nrelck" style="--c:${REL[k].color}"><input type="checkbox" value="${k}"${k === rel ? ' checked' : ''}><span>${OS.icon(REL[k].icon, 'sm')}${REL[k].one}</span></label>`).join('')}</div></div>
        <div class="lgrid"><label class="fld"><span>الدولة</span><input class="inp" id="na-c" list="countries-dl" value="${h(preset.country || '')}"></label>
        <label class="fld"><span>القطاع</span><input class="inp" id="na-s" placeholder="مثال: فنادق، مقاهي، تغليف" maxlength="120"></label></div>
        <div class="lgrid"><label class="fld"><span>السوق</span><select class="inp sel" id="na-m"><option value="">— بدون —</option>${ms.map(m => `<option value="${m.id}" data-c="${h(OS.norm(m.data?.country || ''))}">${h(m.title)}</option>`).join('')}</select></label>
        <label class="fld"><span>القسم</span><select class="inp sel" id="na-d"><option value="">— بدون —</option>${ds.map(x => `<option value="${x.id}"${x.id === (preset.dept || myD[0]) ? ' selected' : ''}>${h(x.name)}</option>`).join('')}</select></label></div>
        <label class="fld"><span>المسؤول</span><select class="inp sel" id="na-o"><option value="">— بدون —</option>${OS.meta.members.filter(m => m.active !== false).map(m => `<option value="${m.id}"${m.id === me ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select></label>
        <details class="nmore"><summary>${OS.icon('user', 'sm')}جهة اتصال (اختياري)</summary><div class="lgrid">
          <label class="fld"><span>الاسم</span><input class="inp" id="na-pn" maxlength="200"></label>
          <label class="fld"><span>المسمى الوظيفي</span><input class="inp" id="na-pj" maxlength="120"></label>
          <label class="fld"><span>البريد</span><input class="inp" id="na-pe" type="email" dir="ltr"></label>
          <label class="fld"><span>الهاتف أو واتساب</span><input class="inp" id="na-pp" type="tel" dir="ltr" placeholder="+966"></label></div></details>
        <p class="muted sm">باقي التفاصيل (الموقع، التحقق، التقييم…) تضيفها من ملف الشركة بعد الحفظ.</p></div>`,
      foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn ghost" data-ok="open">حفظ وفتح</button><button class="btn pri" data-ok="save">حفظ</button>',
      onClose: () => res(saved)
    });
    const $ = s => OS.$(s, d.el);
    $('#na-c').addEventListener('change', () => { const n = OS.norm($('#na-c').value); const o = [...$('#na-m').options].find(x => x.dataset.c && x.dataset.c === n); if (o && !$('#na-m').value) $('#na-m').value = o.value; });
    $('[data-c]').onclick = () => d.close();
    setTimeout(() => $('#na-t').focus(), 50);
    d.el.addEventListener('click', async e => {
      const ok = e.target.closest('[data-ok]'); if (!ok) return;
      const title = $('#na-t').value.trim(); if (!title) return $('#na-t').focus();
      const rels = OS.$$('.nrels input:checked', d.el).map(x => x.value);
      const dup = OS.store.list('company').find(c => OS.norm(c.title) === OS.norm(title));
      if (dup && !await OS.confirm(`توجد شركة باسم «${dup.title}» (${dup.code}). هل تريد إنشاء سجل جديد رغم ذلك؟`, { ok: 'إنشاء سجل جديد' })) return;
      ok.disabled = true;
      try {
        const data = { relations: rels.map(k => REL[k].key), country: $('#na-c').value.trim(), sector: $('#na-s').value.trim() };
        rels.forEach(k => { data[REL[k].field] = REL[k].stages[0]; });
        if (rels.includes('supplier')) data.roles = ['مورد']; else if (rels.includes('customer')) data.roles = ['عميل محتمل']; else if (rels.includes('partner')) data.roles = ['شريك تجاري'];
        const dep = $('#na-d').value;
        const c = await OS.saveRecord({ type_key: 'company', title, owner_id: $('#na-o').value || null }, { data, depts: dep ? [dep] : [] });
        const m = $('#na-m').value; if (m) await OS.links.add(m, c.id, 'related');
        const pn = $('#na-pn').value.trim(), pe = $('#na-pe').value.trim(), pp = $('#na-pp').value.trim();
        if (pn || pe || pp) await OS.saveRecord({ type_key: 'contact', title: pn || pe || pp }, { data: { company: c.id, job_title: $('#na-pj').value.trim(), email: pe, phone: pp, whatsapp: pp }, depts: dep ? [dep] : [] });
        saved = c; OS.toast('تمت إضافة «' + title + '»'); d.close();
        if (ok.dataset.ok === 'open') OS.go('#/r/' + c.id);
      } catch (er) { ok.disabled = false; OS.fail(er); }
    });
  });

  // ───────── company file: five tabs ─────────
  OS.typeTabs = OS.typeTabs || {};
  OS.typeTabs.company = [['overview', 'نظرة عامة'], ['ncomm', 'التواصل'], ['nwork', 'الأعمال'], ['files', 'الملفات'], ['activity', 'النشاط']];
  OS.extraTab = OS.extraTab || {};
  OS.overviewTop = OS.overviewTop || {};
  const canEditRec = r => OS.can('edit') || r.owner_id === OS.meta.me.id || r.created_by === OS.meta.me.id;

  OS.overviewTop.company = async (el, c, ctx) => {
    await load();
    const rels = N.rels(c), can = ctx.canEdit, ms = N.markets(c), sug = ms.length ? [] : marketByCountry(c), nx = N.next(c), last = c.data?.last_contact;
    const missing = KEYS.filter(k => !rels.includes(k));
    const unverified = rels.includes('supplier') && c.data?.verification !== 'متحقق';
    el.innerHTML = `<section class="card ntop">
      <div class="nth"><span class="nflag lg">${flag(c) || OS.icon('building')}</span><div><b>${h(c.title)}</b><span class="muted sm">${[c.data?.country, c.data?.city, c.data?.sector].filter(Boolean).map(h).join(' · ') || 'أضف الدولة والقطاع من «تعديل»'}</span></div></div>
      <div class="npaths">${rels.length ? rels.map(k => { const i = stIdx(c, k), s = N.stage(c, k); return `<div class="npath" style="--c:${REL[k].color}">
          <span class="npk">${OS.icon(REL[k].icon, 'sm')}${REL[k].one}</span>
          <ol>${REL[k].stages.map((x, j) => `<li class="${s === STOP ? '' : j < i ? 'done' : j === i ? 'on' : ''}">${can ? `<button data-set="${k}" data-v="${h(x)}">${h(x)}</button>` : `<span>${h(x)}</span>`}</li>`).join('')}</ol>
          ${s === STOP ? `<span class="tag">${STOP}</span>` : ''}${can ? `<button class="btn icon sm ghost" data-rm="${k}" aria-label="خيارات ${REL[k].one}" data-tip="خيارات">${OS.icon('more')}</button>` : ''}</div>`; }).join('')
        : `<p class="muted sm">لم يُحدد نوع العلاقة بعد. هل هذه الشركة عميل أم مورد أم شريك؟</p>`}
        ${can && missing.length ? `<div class="naddrel">${missing.map(k => `<button class="btn sm ghost" data-addrel="${k}">${OS.icon('plus', 'sm')}${REL[k].one}</button>`).join('')}</div>` : ''}</div>
      <dl class="nmeta">
        <div><dt>السوق</dt><dd>${ms.map(m => `<a class="nmk" href="#/r/${m.id}">${flag(m) || OS.icon('globe', 'sm')}${h(m.title)}</a>`).join('')}${sug.map(m => `<span class="nmk soft">${flag(m) || ''}${h(m.title)}${can ? `<button class="link sm" data-mk="${m.id}">ربط</button>` : ''}</span>`).join('')}${!ms.length && !sug.length ? '<span class="nil">—</span>' : ''}${can ? `<button class="link sm" data-a="mk">${OS.icon('link', 'sm')}ربط سوق</button>` : ''}</dd></div>
        <div><dt>القسم</dt><dd>${(c._depts || []).map(id => { const x = OS.dept(id); return x ? `<a class="chip" href="#/d/${x.id}" style="--c:${h(x.color)}">${h(x.name)}</a>` : ''; }).join('') || '<span class="nil">—</span>'}</dd></div>
        <div><dt>المسؤول</dt><dd>${c.owner_id ? OS.avatar(c.owner_id, 'xs') + h(OS.memberName(c.owner_id)) : '<span class="nil">—</span>'}</dd></div>
        <div><dt>آخر تواصل</dt><dd>${last ? `${OS.fmt.date(last)} <small class="muted">(${ago(last)})</small>` : '<span class="nil">—</span>'} <a class="link sm" href="#/r/${c.id}/ncomm">سجّل تواصلًا</a></dd></div>
        <div><dt>الخطوة القادمة</dt><dd>${nx ? `${nx.id ? `<a href="#/r/${nx.id}">${h(nx.text)}</a>` : h(nx.text)}${nx.date ? ` · <span class="${late(nx.date) ? 'late' : ''}">${OS.fmt.date(nx.date)}</span>` : ''}` : '<span class="nil">—</span>'} ${OS.can('create') ? `<button class="link sm" data-a="task">${OS.icon('plus', 'sm')}مهمة متابعة</button>` : ''}</dd></div>
        <div><dt>الموقع الإلكتروني</dt><dd>${c.data?.website ? `<a href="${h(OS.F.href ? OS.F.href(c.data.website) : c.data.website)}" target="_blank" rel="noopener noreferrer" dir="ltr">${h(String(c.data.website).replace(/^https?:\/\//, ''))}</a>` : '<span class="nil">—</span>'}</dd></div>
      </dl>
      ${unverified ? `<div class="note">${OS.icon('alert')}<span>مورد ${c.data?.verification ? `«${h(c.data.verification)}»` : 'غير متحقق منه'}. وجود الشركة على منصة تجارية ليس دليلًا كافيًا على موثوقيتها. وثّق مصادر التحقق في بياناتها.</span></div>` : ''}
    </section>`;
    const re = () => ctx.refresh();
    el.onclick = async e => {
      const s = e.target.closest('[data-set]');
      if (s) { try { await N.setStage(c, s.dataset.set, s.dataset.v); OS.toast(`${REL[s.dataset.set].one}: ${s.dataset.v}`); re(); } catch (er) { OS.fail(er); } return; }
      const ad = e.target.closest('[data-addrel]');
      if (ad) { const k = ad.dataset.addrel; try { await OS.patchData(c, { relations: [...N.rels(c), k].map(x => REL[x].key), [REL[k].field]: c.data?.[REL[k].field] || REL[k].stages[0] }); OS.toast(`أُضيفت كـ${REL[k].one}`); re(); } catch (er) { OS.fail(er); } return; }
      const rm = e.target.closest('[data-rm]');
      if (rm) { const k = rm.dataset.rm; return OS.menu(rm, [
        { label: N.stage(c, k) === STOP ? 'استئناف العلاقة' : 'إيقاف العلاقة (' + STOP + ')', icon: N.stage(c, k) === STOP ? 'restore' : 'archive', onClick: async () => { try { await OS.patchData(c, { [REL[k].field]: N.stage(c, k) === STOP ? REL[k].stages[0] : STOP }); re(); } catch (er) { OS.fail(er); } } },
        { label: 'إزالة صفة ' + REL[k].one, icon: 'x', danger: true, onClick: async () => { try { await OS.patchData(c, { relations: N.rels(c).filter(x => x !== k).map(x => REL[x].key) }); re(); } catch (er) { OS.fail(er); } } }
      ], { align: 'end' }); }
      const mk = e.target.closest('[data-mk]');
      if (mk) { try { await OS.links.add(mk.dataset.mk, c.id, 'related'); OS.toast('تم الربط بالسوق'); re(); } catch (er) { OS.fail(er); } return; }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'mk') { const m = await OS.pickRecord({ type: 'market', exclude: ms.map(x => x.id), title: 'ربط سوق' }); if (m) { try { await OS.links.add(m.id, c.id, 'related'); OS.toast('تم الربط بالسوق'); re(); } catch (er) { OS.fail(er); } } }
      if (a === 'task') { const due = new Date(Date.now() + 2 * 864e5).toISOString(); const n = await OS.quickCreate('task', { title: 'متابعة ' + c.title, due_at: due, depts: c._depts, linkTo: { from: 'new', to: c.id, kind: 'task' }, noDraft: true }); if (n) re(); }
    };
  };

  // contacts + communication log, together
  OS.extraTab.ncomm = async (el, c, ctx) => {
    el.innerHTML = '<div class="ncon"></div><div class="nlog"></div>';
    await OS.recTab.contacts(OS.$('.ncon', el), c, ctx);
    await OS.recTab.comms(OS.$('.nlog', el), c, ctx);
  };
  // the work with this company: tasks, opportunities, quotations, samples, products, links
  OS.extraTab.nwork = async (el, c, ctx) => {
    await load();
    const rels = N.rels(c);
    const opps = OS.store.list('sourcing').filter(s => live(s) && arr(s.data?.suppliers).includes(c.id));
    const sup = rels.includes('supplier') || opps.length;
    const forC = OS.store.list('sourcing').filter(s => live(s) && arr(s.data?.customer).includes(c.id));
    const cus = rels.includes('customer') || forC.length;
    el.innerHTML = `<div class="nw-t"></div>
      ${cus ? `<section class="card nw-c"><div class="ch"><h3>طلبات التوريد لهذا العميل <small>${forC.length}</small></h3>${OS.can('create') ? `<button class="btn sm ghost" data-a="forc">${OS.icon('plus')}طلب توريد</button>` : ''}</div>${forC.length ? `<ul class="lst">${forC.map(s => { const p = OS.sourcingHub?.phase(s); return `<li data-go="${s.id}"><div class="lm"><b>${h(s.title)}</b><span class="sub"><span class="code">${h(s.code)}</span>${s.owner_id ? ' · ' + h(OS.memberName(s.owner_id)) : ''}</span></div><div class="lr">${p ? `<span class="nstage" style="--c:${p.c}"><i class="dot"></i>${h(p.n)}</span>` : OS.pill(s.status_id)}</div></li>`; }).join('')}</ul>` : '<div class="empty sm"><p>لا توجد طلبات توريد لهذا العميل بعد.</p></div>'}</section>` : ''}
      ${sup ? `<section class="card"><div class="ch"><h3>فرص التوريد <small>${opps.length}</small></h3>${OS.can('create') ? `<button class="btn sm ghost" data-a="opp">${OS.icon('plus')}فرصة</button>` : ''}</div>${opps.length ? `<ul class="lst">${opps.map(s => `<li data-go="${s.id}"><div class="lm"><b>${h(s.title)}</b><span class="sub"><span class="code">${h(s.code)}</span>${s.owner_id ? ' · ' + h(OS.memberName(s.owner_id)) : ''}</span></div><div class="lr">${OS.pill(s.status_id)}</div></li>`).join('')}</ul>` : '<div class="empty sm"><p>لم تُضف هذه الشركة كمورد في أي فرصة توريد بعد.</p></div>'}</section>` : ''}
      <div class="nw-q"></div><div class="nw-s"></div>${sup ? '<div class="nw-p"></div>' : ''}<div class="nw-l"></div>`;
    if (cus && OS.offers?.ready()) { await OS.store.ensure('offer'); const box = document.createElement('div'); box.className = 'nw-o'; OS.$('.nw-c', el).after(box); await OS.offers.section(box, { list: OS.offers.of('customer', c.id), preset: { customer: c.id }, title: 'عروضنا لهذا العميل', empty: 'لم نقدّم عرض سعر لهذا العميل بعد.' }); }
    await OS.recTab.tasks(OS.$('.nw-t', el), c, ctx);
    await OS.recTab.quotes(OS.$('.nw-q', el), c, ctx);
    await OS.recTab.samples(OS.$('.nw-s', el), c, ctx);
    if (sup) await OS.recTab.cproducts(OS.$('.nw-p', el), c, ctx);
    await OS.recTab.links(OS.$('.nw-l', el), c, ctx);
    el.addEventListener('click', async e => {
      const li = e.target.closest('[data-go]'); if (li && !e.target.closest('a,button') && li.closest('section') && !li.closest('.nw-t,.nw-q,.nw-s,.nw-p,.nw-l')) OS.go('#/r/' + li.dataset.go);
      if (e.target.closest('[data-a=forc]')) { const n = OS.sourcingHub ? await OS.sourcingHub.add({ customer: c.id }) : await OS.quickCreate('sourcing', { data: { customer: c.id }, depts: c._depts, noDraft: true }); if (n) ctx.refresh(); }
      if (e.target.closest('[data-a=opp]')) { const n = await OS.quickCreate('sourcing', { data: { suppliers: [c.id] }, depts: c._depts, noDraft: true }); if (n) ctx.refresh(); }
    });
  };

  // ───────── keep «آخر تواصل» current: logging a call/message/meeting updates the company ─────────
  const add0 = OS.comments.add;
  OS.comments.add = async (id, body, kind = 'comment', at) => {
    const row = await add0(id, body, kind, at);
    if (kind !== 'comment') {
      try {
        const r = OS.store.get(id), day = (at ? new Date(at) : new Date()).toISOString().slice(0, 10);
        const co = r?.type_key === 'company' ? r : r?.type_key === 'contact' ? OS.store.get(arr(r.data?.company)[0]) : null;
        if (co && canEditRec(co) && (!co.data?.last_contact || co.data.last_contact < day)) await OS.patchData(co, { last_contact: day });
      } catch (e) { console.warn(e); }
    }
    return row;
  };
})();
