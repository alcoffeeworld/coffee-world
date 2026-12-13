/* Coffee OS · Markets hub
   Open any market and see at once what we do there, who is responsible, and how far the work got.
   Built on existing records only:
     market      → country, status, owner, departments, "why this market and our goals"
     workstream  → the work one department does in one or more markets (nature of work, owner, status, products)
     sourcing    → opportunities whose target market is this market (product, suppliers, quotations)
     os_links    → products / companies / tasks linked straight to the market; tasks inside its workstreams */
(() => {
  const OS = window.OS, h = OS.h;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const open = r => r && !r.archived_at && !OS.isClosed(r);
  const live = r => r && !r.archived_at;

  // country → flag (Arabic names used by the country field)
  const ISO = { 'الصين': 'CN', 'إثيوبيا': 'ET', 'كولومبيا': 'CO', 'البرازيل': 'BR', 'اليمن': 'YE', 'كينيا': 'KE', 'فيتنام': 'VN', 'إندونيسيا': 'ID', 'الهند': 'IN', 'بيرو': 'PE', 'هندوراس': 'HN', 'غواتيمالا': 'GT', 'كوستاريكا': 'CR', 'رواندا': 'RW', 'بوروندي': 'BI', 'أوغندا': 'UG', 'تنزانيا': 'TZ', 'بنما': 'PA', 'المكسيك': 'MX', 'السلفادور': 'SV', 'نيكاراغوا': 'NI', 'جامايكا': 'JM', 'إيطاليا': 'IT', 'ألمانيا': 'DE', 'إسبانيا': 'ES', 'فرنسا': 'FR', 'هولندا': 'NL', 'سويسرا': 'CH', 'المملكة المتحدة': 'GB', 'تركيا': 'TR', 'اليابان': 'JP', 'كوريا الجنوبية': 'KR', 'تايوان': 'TW', 'الولايات المتحدة': 'US', 'كندا': 'CA', 'أستراليا': 'AU', 'الأردن': 'JO', 'السعودية': 'SA', 'الإمارات': 'AE', 'الكويت': 'KW', 'قطر': 'QA', 'البحرين': 'BH', 'عُمان': 'OM', 'عمان': 'OM', 'مصر': 'EG', 'العراق': 'IQ', 'سوريا': 'SY', 'لبنان': 'LB', 'فلسطين': 'PS', 'المغرب': 'MA', 'الجزائر': 'DZ', 'تونس': 'TN', 'ليبيا': 'LY', 'السودان': 'SD' };
  const flagOf = m => { const c = ISO[(m?.data?.country || '').trim()]; return c ? String.fromCodePoint(...[...c].map(x => 0x1F1E6 + x.charCodeAt(0) - 65)) : ''; };
  const mark = (m, cls = '') => { const f = flagOf(m); return `<span class="mflag${cls ? ' ' + cls : ''}">${f || OS.icon('globe')}</span>`; };
  OS.marketFlag = flagOf;

  // ───────── what belongs to a market ─────────
  const M = OS.markets = {};
  // workstream links (ops) + direct links: market ↔ product/company ("related") and task → record ("task")
  M.load = async () => {
    await OS.store.ensure(['market', 'workstream', 'sourcing', 'quotation', 'product', 'company', 'task', 'request']);
    const [ops, direct] = await Promise.all([OS.ops?.links ? OS.ops.links(true) : [], OS.q(OS.sb.from('os_links').select('*').in('kind', ['related', 'task']))]);
    return [...ops, ...direct];
  };
  M.streams = m => OS.store.list('workstream').filter(w => live(w) && arr(w.data?.markets).includes(m.id));
  M.opps = m => OS.store.list('sourcing').filter(s => live(s) && arr(s.data?.target_market).includes(m.id));
  const other = (ls, id, type) => ls.filter(l => l.from_id === id || l.to_id === id).map(l => ({ l, r: OS.store.get(l.from_id === id ? l.to_id : l.from_id) })).filter(x => live(x.r) && x.r.type_key === type);
  M.products = (m, ls) => {
    const out = new Map(), add = (id, why, link) => { const r = OS.store.get(id); if (live(r) && r.type_key === 'product' && !out.has(id)) out.set(id, { r, why, link }); };
    other(ls, m.id, 'product').forEach(x => add(x.r.id, 'مرتبط بالسوق', x.l));
    M.streams(m).forEach(w => arr(w.data?.products).forEach(id => add(id, 'ضمن ' + w.title)));
    M.opps(m).forEach(s => arr(s.data?.product).forEach(id => add(id, 'فرصة: ' + s.title)));
    return [...out.values()];
  };
  M.companies = (m, ls) => {
    const out = new Map(), add = (id, why, link) => { const r = OS.store.get(id); if (live(r) && r.type_key === 'company' && !out.has(id)) out.set(id, { r, why, link }); };
    other(ls, m.id, 'company').forEach(x => add(x.r.id, 'مرتبطة بالسوق', x.l));
    M.opps(m).forEach(s => arr(s.data?.suppliers).forEach(id => add(id, 'مورد محتمل: ' + s.title)));
    return [...out.values()];
  };
  M.tasks = (m, ls) => {
    const ws = new Set(M.streams(m).map(w => w.id)), out = new Map();
    ls.forEach(l => {
      const t = OS.store.get(l.from_id);
      if (!live(t) || t.type_key !== 'task') return;
      if ((l.kind === 'in_stream' && ws.has(l.to_id)) || (l.to_id === m.id)) out.set(t.id, t);
    });
    return [...out.values()];
  };
  M.depts = m => [...new Set([...(m._depts || []), ...M.streams(m).flatMap(w => w._depts || [])])].filter(id => OS.dept(id));
  M.team = (m, ls) => [...new Set([m.owner_id, ...M.streams(m).map(w => w.owner_id), ...M.tasks(m, ls).filter(open).map(t => t.owner_id)].filter(Boolean))];

  const nature = w => w.data?.work_nature ? h(w.data.work_nature) : '<span class="nil">—</span>';
  const who = id => id ? `<span class="mwho">${OS.avatar(id, 'xs')}<span>${h(OS.memberName(id))}</span></span>` : '<span class="nil">لم يُحدد</span>';
  const deptTag = id => { const d = OS.dept(id); return d ? `<span class="mdep">${OS.deptMark(d)}<span>${h(d.name)}</span></span>` : ''; };
  const row = (r, ex = '', right = '') => `<li data-go="${r.id}"><div class="lm"><b>${h(r.title)}</b><span class="sub"><span class="code">${h(r.code)}</span>${ex}</span></div><div class="lr">${right}${OS.pill(r.status_id)}</div></li>`;
  const goRows = el => {
    if (el._mGo) return; el._mGo = true;
    el.addEventListener('click', e => {
      if (e.target.closest('a,button,input,select,label,textarea,summary')) return;
      const li = e.target.closest('[data-go]'); if (li && el.contains(li)) OS.go('#/r/' + li.dataset.go);
    });
  };
  const empty = (t, sub = '') => `<div class="empty sm"><p>${t}</p>${sub ? `<p class="muted sm">${sub}</p>` : ''}</div>`;
  const canEditRec = r => OS.can('edit') || r.owner_id === OS.meta.me.id || r.created_by === OS.meta.me.id;

  // ───────── market page: five sections ─────────
  OS.typeTabs = OS.typeTabs || {};
  OS.typeTabs.market = [['overview', 'نظرة عامة'], ['mproducts', 'المنتجات'], ['mcompanies', 'الشركات والعلاقات'], ['mopps', 'الفرص والأعمال'], ['mplan', 'خطة العمل والفريق'], ['files', 'المستندات'], ['activity', 'النشاط']];
  OS.extraTab = OS.extraTab || {};
  OS.overviewTop = OS.overviewTop || {};

  // overview: what we do here, who is on it, how far it got
  OS.overviewTop.market = async (el, m) => {
    const ls = await M.load(), ws = M.streams(m), opps = M.opps(m), ts = M.tasks(m, ls);
    const tOpen = ts.filter(open), late = tOpen.filter(OS.isOverdue), done = ts.length - tOpen.length;
    const pct = ts.length ? Math.round(done / ts.length * 100) : 0;
    el.innerHTML = `<section class="card mtop">
      <div class="mth">${mark(m, 'lg')}<div><b>${h(m.title)}</b><span class="muted sm">${[m.data?.country, m.data?.market_kind].filter(Boolean).map(h).join(' · ') || 'سوق'}</span></div>${OS.pill(m.status_id)}</div>
      ${m.data?.purpose ? `<p class="mwhy">${h(m.data.purpose)}</p>` : `<p class="mwhy muted">اكتب لماذا نعمل في هذا السوق وما أهدافنا من «تعديل».</p>`}
      <div class="mstats">
        <a href="#/r/${m.id}/mproducts"><b class="num">${M.products(m, ls).length}</b><span>منتجات</span></a>
        <a href="#/r/${m.id}/mcompanies"><b class="num">${M.companies(m, ls).length}</b><span>شركات</span></a>
        <a href="#/r/${m.id}/mopps"><b class="num">${opps.filter(open).length}</b><span>فرص مفتوحة</span></a>
        <a href="#/r/${m.id}/mplan"><b class="num">${tOpen.length}</b><span>مهام مفتوحة${late.length ? ` · <em class="late">${late.length} متأخرة</em>` : ''}</span></a>
      </div>
      ${ts.length ? `<div class="mprog"><span>إنجاز المهام</span><i><s style="width:${pct}%"></s></i><b class="num">${pct}%</b></div>` : ''}
      <h4>ماذا نعمل هنا</h4>
      ${ws.length ? `<ul class="mwork">${ws.map(w => `<li data-go="${w.id}">${deptTag((w._depts || [])[0])}<span class="mnat">${nature(w)}</span>${who(w.owner_id)}${OS.pill(w.status_id)}</li>`).join('')}</ul>` : `<p class="muted sm">لم يُوزَّع عمل على هذا السوق بعد. وزّعه من «خطة العمل والفريق».</p>`}
    </section>`;
    goRows(el);
  };

  // products we focus on
  OS.extraTab.mproducts = async (el, m, ctx) => {
    const ls = await M.load(), ps = M.products(m, ls), can = ctx.canEdit;
    el.innerHTML = `<div class="ch tabhead"><p class="muted sm">المنتجات التي نركز عليها في ${h(m.title)}: المرتبطة مباشرة، وضمن مجالات العمل، وفي الفرص.</p>${can ? `<div class="acts"><button class="btn sm ghost" data-a="link">${OS.icon('link')}ربط منتج</button></div>` : ''}</div>
      <section class="card">${ps.length ? `<ul class="lst">${ps.map(x => row(x.r, ` · ${h(x.why)}`, x.link && can ? `<button class="btn icon sm ghost" data-un="${x.link.id}" data-tip="فك الربط" aria-label="فك الربط">${OS.icon('x')}</button>` : '')).join('')}</ul>` : empty('لا توجد منتجات بعد.', 'اربط منتجًا موجودًا، أو دوّنه بسرعة من نافذة الربط.')}</section>`;
    goRows(el);
    el.onclick = async e => {
      if (e.target.closest('[data-a=link]')) { const p = await OS.pickRecord({ type: 'product', exclude: ps.map(x => x.r.id) }); if (p) { try { await OS.links.add(m.id, p.id, 'related'); OS.toast('تم الربط'); ctx.refresh(); } catch (er) { OS.fail(er); } } }
      const u = e.target.closest('[data-un]'); if (u) { try { await OS.links.remove(u.dataset.un); ctx.refresh(); } catch (er) { OS.fail(er); } }
    };
  };

  // companies and relations: clients, distributors, suppliers, competitors
  OS.extraTab.mcompanies = async (el, m, ctx) => {
    const ls = await M.load(), cs = M.companies(m, ls), can = ctx.canEdit, ids = new Set(cs.map(x => x.r.id));
    const country = (m.data?.country || '').trim();
    const near = country ? OS.store.list('company').filter(c => live(c) && !ids.has(c.id) && (c.data?.country || '').trim() === country).slice(0, 12) : [];
    const roles = c => OS.network && OS.network.rels(c).length ? OS.network.chips(c) : arr(c.data?.roles).map(x => `<span class="mrole">${h(x)}</span>`).join('');
    el.innerHTML = `<div class="ch tabhead"><p class="muted sm">العملاء والموردون والشركاء في ${h(m.title)}. نوع العلاقة ومرحلتها يُحددان من ملف الشركة.</p>${can ? `<div class="acts"><button class="btn sm ghost" data-a="link">${OS.icon('link')}ربط شركة</button></div>` : ''}</div>
      <section class="card">${cs.length ? `<ul class="lst">${cs.map(x => row(x.r, ` · ${h(x.why)} ${roles(x.r)}`, x.link && can ? `<button class="btn icon sm ghost" data-un="${x.link.id}" data-tip="فك الربط" aria-label="فك الربط">${OS.icon('x')}</button>` : '')).join('')}</ul>` : empty('لا توجد شركات مرتبطة بعد.')}</section>
      ${near.length ? `<section class="card"><div class="ch"><h3>شركات مسجلة من ${h(country)}</h3><small class="muted">غير مرتبطة بالسوق بعد</small></div><ul class="lst">${near.map(c => row(c, ' ' + roles(c), can ? `<button class="btn sm ghost" data-ln="${c.id}">${OS.icon('link', 'sm')}ربط</button>` : '')).join('')}</ul></section>` : ''}`;
    goRows(el);
    el.onclick = async e => {
      if (e.target.closest('[data-a=link]')) { const c = await OS.pickRecord({ type: 'company', exclude: [...ids] }); if (c) { try { await OS.links.add(m.id, c.id, 'related'); OS.toast('تم الربط'); ctx.refresh(); } catch (er) { OS.fail(er); } } }
      const ln = e.target.closest('[data-ln]'); if (ln) { try { await OS.links.add(m.id, ln.dataset.ln, 'related'); OS.toast('تم الربط'); ctx.refresh(); } catch (er) { OS.fail(er); } }
      const u = e.target.closest('[data-un]'); if (u) { try { await OS.links.remove(u.dataset.un); ctx.refresh(); } catch (er) { OS.fail(er); } }
    };
  };

  // opportunities: supply requests targeting this market, their quotations, and internal requests in its workstreams
  OS.extraTab.mopps = async (el, m, ctx) => {
    const ls = await M.load(), opps = M.opps(m), ws = new Set(M.streams(m).map(w => w.id));
    const reqs = ls.filter(l => l.kind === 'in_stream' && ws.has(l.to_id)).map(l => OS.store.get(l.from_id)).filter(r => live(r) && r.type_key === 'request');
    const quotes = s => OS.store.list('quotation').filter(q => live(q) && arr(q.data?.sourcing).includes(s.id)).length;
    const ex = s => { const p = arr(s.data?.product).map(id => OS.store.get(id)?.title).filter(Boolean)[0], n = arr(s.data?.suppliers).length, q = quotes(s); return [p && ' · ' + h(p), n && ` · ${n} مورد`, q && ` · ${q} عرض سعر`, s.owner_id && ' · ' + h(OS.memberName(s.owner_id))].filter(Boolean).join(''); };
    const oo = opps.filter(open), oc = opps.filter(x => !open(x));
    el.innerHTML = `<div class="ch tabhead"><p class="muted sm">كل فرصة تجمع: المنتج + المورد + العميل + السعر. المورد قد يكون من سوق آخر (مثلًا مصنع في الصين لعميل في قطر).</p>${OS.can('create') ? `<div class="acts"><button class="btn sm pri" data-a="opp">${OS.icon('plus')}فرصة جديدة</button></div>` : ''}</div>
      <section class="card"><div class="ch"><h3>الفرص وطلبات التوريد</h3><small class="muted">${oo.length} مفتوحة</small></div>${oo.length ? `<ul class="lst">${oo.map(s => row(s, ex(s))).join('')}</ul>` : empty('لا توجد فرص مفتوحة لهذا السوق.')}
      ${oc.length ? `<details class="more"><summary>مغلقة (${oc.length})</summary><ul class="lst">${oc.map(s => row(s, ex(s))).join('')}</ul></details>` : ''}</section>
      ${reqs.length ? `<section class="card"><div class="ch"><h3>طلبات داخلية ضمن أعمال السوق</h3><small class="muted">${reqs.filter(open).length} مفتوحة</small></div><ul class="lst">${reqs.map(r => row(r, r.owner_id ? ' · ' + h(OS.memberName(r.owner_id)) : '')).join('')}</ul></section>` : ''}`;
    goRows(el);
    el.onclick = async e => {
      if (e.target.closest('[data-a=opp]')) { const n = await OS.quickCreate('sourcing', { data: { target_market: [m.id] }, depts: m._depts, noDraft: true }); if (n) ctx.refresh(); }
    };
  };

  // plan and team: who does what here, the tasks, the people
  OS.extraTab.mplan = async (el, m, ctx) => {
    const ls = await M.load(), ws = M.streams(m), ts = M.tasks(m, ls), team = M.team(m, ls);
    const tOpen = ts.filter(open).sort(OS.by('due_at')), tDone = ts.filter(t => !open(t));
    const load = id => tOpen.filter(t => t.owner_id === id).length;
    el.innerHTML = `<div class="ch tabhead"><p class="muted sm">كل قسم يعمل في السوق له «مجال عمل»: طبيعة العمل، والمسؤول، والحالة. المهام داخله تظهر هنا.</p><div class="acts">${OS.can('create') ? `<button class="btn sm pri" data-a="ws">${OS.icon('plus')}توزيع عمل في السوق</button><button class="btn sm ghost" data-a="task">${OS.icon('plus')}مهمة</button>` : ''}</div></div>
      <section class="card"><div class="ch"><h3>توزيع العمل</h3><small class="muted">${ws.filter(open).length} نشط</small></div>
        ${ws.length ? `<div class="tblw"><table class="tbl mdist"><thead><tr><th>القسم</th><th>طبيعة العمل</th><th>المسؤول</th><th>الحالة</th></tr></thead><tbody>${ws.map(w => `<tr data-go="${w.id}"><td>${(w._depts || []).map(deptTag).join('') || '<span class="nil">—</span>'}</td><td>${nature(w)}</td><td>${who(w.owner_id)}</td><td>${OS.pill(w.status_id)}</td></tr>`).join('')}</tbody></table></div>` : empty('لم يُوزَّع عمل بعد.', 'وزّع العمل: اختر القسم وطبيعة العمل والمسؤول.')}
      </section>
      <section class="card"><div class="ch"><h3>المهام</h3><small class="muted">${tOpen.length} مفتوحة${tOpen.filter(OS.isOverdue).length ? ` · <span class="late">${tOpen.filter(OS.isOverdue).length} متأخرة</span>` : ''}</small></div>
        ${tOpen.length ? `<ul class="lst">${tOpen.map(t => row(t, `${t.owner_id ? ' · ' + h(OS.memberName(t.owner_id)) : ''}${t.due_at ? ` · <span class="${OS.isOverdue(t) ? 'late' : ''}">${OS.fmt.date(t.due_at)}</span>` : ''}`)).join('')}</ul>` : empty('لا توجد مهام مفتوحة.')}
        ${tDone.length ? `<details class="more"><summary>منجزة (${tDone.length})</summary><ul class="lst">${tDone.map(t => row(t)).join('')}</ul></details>` : ''}
      </section>
      <section class="card"><div class="ch"><h3>الفريق</h3><small class="muted">${team.length}</small></div>
        ${team.length ? `<ul class="mteam">${team.map(id => `<li>${OS.avatar(id, 'sm')}<span><b>${h(OS.memberName(id))}</b><small>${[id === m.owner_id && 'مسؤول السوق', ws.some(w => w.owner_id === id) && 'مسؤول عمل', load(id) && load(id) + ' مهمة مفتوحة'].filter(Boolean).join(' · ')}</small></span></li>`).join('')}</ul>` : empty('لم يُحدَّد فريق بعد.')}
      </section>`;
    goRows(el);
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'ws') { const n = await OS.quickCreate('workstream', { title: m.title + ' · ', data: { markets: [m.id] }, depts: m._depts?.length ? [m._depts[0]] : undefined, noDraft: true }); if (n) ctx.refresh(); }
      if (a === 'task') { const n = await OS.quickCreate('task', { depts: m._depts, linkTo: { from: 'new', to: m.id, kind: 'task' }, noDraft: true }); if (n) ctx.refresh(); }
    };
  };

  // ───────── map: markets by country; click to zoom in and see the details ─────────
  const loadWorld = () => window.OS_WORLD ? Promise.resolve(window.OS_WORLD) : (M._world = M._world || new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = 'js/worldmap.js?v=1'; sc.onload = () => res(window.OS_WORLD); sc.onerror = () => { M._world = null; rej(new Error('map')); }; document.head.appendChild(sc);
  }));
  // country name (any common Arabic spelling) → ISO code; the official names come from the browser
  const norm = s => (s || '').trim().replace(/[أإآ]/g, 'ا').replace(/ة$/,'ه').replace(/ى$/,'ي').replace(/\s+/g, ' ');
  let byName = null, arName = null;
  const names = W => {
    if (byName) return;
    byName = {}; arName = {};
    let dn = null; try { dn = new Intl.DisplayNames(['ar'], { type: 'region' }); } catch { }
    Object.keys(W.geo).forEach(c => { const n = dn?.of(c); if (n && n !== c) { arName[c] = n; byName[norm(n)] = c; } });
    Object.entries(ISO).forEach(([n, c]) => { byName[norm(n)] = c; });
    Object.entries(ISO).forEach(([n, c]) => { if (!arName[c]) arName[c] = n; });
  };
  const isoOf = m => { const n = (m?.data?.country || '').trim(); return ISO[n] || byName?.[norm(n)] || ''; };
  const flagC = c => c && /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map(x => 0x1F1E6 + x.charCodeAt(0) - 65)) : '';
  M.map = async (box, ms, ls, state) => {
    let W;
    try { W = await loadWorld(); } catch { box.innerHTML = empty('تعذّر تحميل الخريطة. أعد تحميل الصفحة.'); return; }
    names(W);
    const by = {}; ms.forEach(m => { const c = isoOf(m); if (c && W.geo[c]) (by[c] = by[c] || []).push(m); });
    const noC = ms.filter(m => !isoOf(m) || !W.geo[isoOf(m)]);
    const cs = Object.keys(by).sort((a, b) => by[b].length - by[a].length);
    const colorOf = c => { const act = by[c].find(open) || by[c][0]; return OS.status(act.status_id)?.color || '#7aa7ad'; };
    box.innerHTML = `<div class="mmw"><svg class="msvg" viewBox="0 0 ${W.w} ${W.h}" role="img" aria-label="خريطة الأسواق">
        <rect class="msea" x="-2000" y="-2000" width="${W.w + 4000}" height="${W.h + 4000}"></rect>
        <g class="mland">${W.paths.map(p => `<path d="${p.d}"${p.a && by[p.a] ? ` class="on" data-c="${p.a}" style="--mc:${h(colorOf(p.a))}"` : p.a && W.geo[p.a] ? ` class="ct" data-c="${p.a}"` : ''}></path>`).join('')}</g>
        <g class="mpins">${cs.map(c => `<g class="mpin" data-c="${c}" tabindex="0" role="button" aria-label="${h(by[c].map(m => m.title).join('، '))}"><circle r="11" style="--mc:${h(colorOf(c))}"></circle><text dy="4">${by[c].length}</text></g>`).join('')}</g>
      </svg>
      <div class="mzoom"><button data-z="in" aria-label="تكبير">${OS.icon('plus')}</button><button data-z="out" aria-label="تصغير"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg></button><button data-z="home" aria-label="العالم">${OS.icon('globe')}</button></div>
      <p class="mhint">${cs.length ? 'اضغط على دولة لفتح سوقها، أو لإضافة سوق جديد فيها' : 'اضغط على أي دولة لإضافة سوق فيها'}</p></div>
      <aside class="mpanel" aria-live="polite"></aside>`;
    const svg = OS.$('svg', box), panel = OS.$('.mpanel', box), pins = OS.$$('.mpin', box);
    const full = [0, 0, W.w, W.h]; let vb = state.vb || full.slice(), anim = 0;
    const apply = () => {
      svg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
      const k = vb[2] / W.w;
      pins.forEach(g => { const [x, y] = W.geo[g.dataset.c].c; g.setAttribute('transform', `translate(${x},${y}) scale(${Math.max(k, .08)})`); });
      svg.style.setProperty('--k', k);
      state.vb = vb;
    };
    const fit = b => { // a box → viewBox with the map's aspect, padded, clamped
      let [x0, y0, x1, y1] = b, w = Math.max(x1 - x0, 40), hh = Math.max(y1 - y0, 40);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; w *= 1.9; hh *= 1.9;
      if (w / hh > W.w / W.h) hh = w * W.h / W.w; else w = hh * W.w / W.h;
      w = Math.min(w, W.w); hh = Math.min(hh, W.h);
      return [Math.min(Math.max(cx - w / 2, 0), W.w - w), Math.min(Math.max(cy - hh / 2, 0), W.h - hh), w, hh];
    };
    const go = (to, ms2 = 650) => {
      cancelAnimationFrame(anim); const from = vb.slice(), t0 = performance.now();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { vb = to; return apply(); }
      const step = t => { const p = Math.min(1, (t - t0) / ms2), e = 1 - Math.pow(1 - p, 3); vb = from.map((v, i) => v + (to[i] - v) * e); apply(); if (p < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    };
    const zoomBy = f => { const w = Math.min(W.w, Math.max(60, vb[2] * f)), hh = w * W.h / W.w, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2; go([Math.min(Math.max(cx - w / 2, 0), W.w - w), Math.min(Math.max(cy - hh / 2, 0), W.h - hh), w, hh], 350); };

    const list = () => {
      state.sel = '';
      OS.$$('.mland [data-c], .mpin', box).forEach(x => x.classList.remove('sel'));
      panel.innerHTML = `<h3>${OS.icon('globe')}الأسواق على الخريطة</h3>
        ${cs.length ? `<ul class="mplist">${cs.map(c => `<li><button data-c="${c}"><span class="mfl">${flagOf(by[c][0])}</span><b>${h(by[c][0].data.country)}</b><small>${by[c].length === 1 ? h(by[c][0].title) : by[c].length + ' أسواق'}</small>${OS.pill((by[c].find(open) || by[c][0]).status_id)}</button></li>`).join('')}</ul>` : `<p class="muted sm">لا توجد أسواق بدولة محددة بعد.</p>`}
        ${noC.length ? `<p class="muted sm mnoc">بدون دولة: ${noC.map(m => `<a href="#/r/${m.id}">${h(m.title)}</a>`).join('، ')}</p>` : ''}`;
    };
    const newIn = async c => {
      const n = arName[c] || c, dep = OS.local.get('mk-dept', '');
      const r = await OS.quickCreate('market', { title: 'السوق ' + n, data: { country: n }, depts: dep ? [dep] : undefined, noDraft: true });
      if (r) { state.sel = ''; OS.go('#/r/' + r.id); }
    };
    const open1 = c => {
      if (!W.geo[c]) return;
      if (by[c]?.length === 1) { state.sel = ''; return OS.go('#/r/' + by[c][0].id); }
      pick(c);
      if (!by[c] && OS.can('create')) newIn(c);
    };
    const pick = c => {
      if (!W.geo[c]) return;
      state.sel = c;
      OS.$$('.mland [data-c], .mpin', box).forEach(x => x.classList.toggle('sel', x.dataset.c === c));
      go(fit(W.geo[c].b));
      if (!by[c]) {
        const n = arName[c] || c;
        panel.innerHTML = `<button class="mback" data-back>${OS.icon('chev', 'sm')}كل الأسواق</button>
          <div class="mph"><span class="mfl lg">${flagC(c)}</span><div><b>${h(n)}</b><small>لا يوجد لنا سوق هنا بعد</small></div></div>
          <p class="muted sm">إذا كنا نعمل أو ندرس العمل في ${h(n)}، أضفه كسوق ليظهر هنا بكل تفاصيله.</p>
          ${!OS.can('create') ? '' : `<button class="btn sm pri" data-newc="${c}">${OS.icon('plus', 'sm')}سوق جديد في ${h(n)}</button>`}`;
        return;
      }
      panel.innerHTML = `<button class="mback" data-back>${OS.icon('chev', 'sm')}كل الأسواق</button>
        <div class="mph"><span class="mfl lg">${flagOf(by[c][0])}</span><div><b>${h(by[c][0].data.country)}</b><small>${by[c].length === 1 ? 'سوق واحد' : by[c].length + ' أسواق'}</small></div></div>
        ${by[c].map(m => {
          const ws = M.streams(m), ts = M.tasks(m, ls).filter(open), late = ts.filter(OS.isOverdue).length;
          return `<article class="mpm">
            <div class="mpt"><a href="#/r/${m.id}"><b>${h(m.title)}</b></a>${OS.pill(m.status_id)}</div>
            ${m.data?.purpose ? `<p class="mwhy sm">${h(m.data.purpose)}</p>` : ''}
            <div class="mpr">${m.owner_id ? `<span>${OS.icon('user', 'sm')}مسؤول السوق: ${h(OS.memberName(m.owner_id))}</span>` : ''}${M.depts(m).length ? `<span>${OS.icon('grid', 'sm')}${M.depts(m).map(id => h(OS.dept(id).name)).join('، ')}</span>` : ''}</div>
            ${ws.length ? `<ul class="mpw">${ws.map(w => `<li><a href="#/r/${w.id}">${h(w.data?.work_nature || w.title)}</a><span class="mpd">${(w._depts || []).map(id => h(OS.dept(id)?.name || '')).join('، ')}</span>${w.owner_id ? OS.avatar(w.owner_id, 'xs') : ''}${OS.pill(w.status_id)}</li>`).join('')}</ul>` : `<p class="muted sm">لم يُوزَّع عمل بعد.</p>`}
            <div class="mcs"><a href="#/r/${m.id}/mproducts" data-tip="منتجات">${OS.icon('box', 'sm')}${M.products(m, ls).length}</a><a href="#/r/${m.id}/mcompanies" data-tip="شركات">${OS.icon('building', 'sm')}${M.companies(m, ls).length}</a><a href="#/r/${m.id}/mopps" data-tip="فرص مفتوحة">${OS.icon('swap', 'sm')}${M.opps(m).filter(open).length}</a><a href="#/r/${m.id}/mplan" data-tip="مهام مفتوحة">${OS.icon('check', 'sm')}${ts.length}${late ? ` <em class="late">· ${late} متأخرة</em>` : ''}</a></div>
            <a class="btn sm ghost mopen" href="#/r/${m.id}">فتح السوق${OS.icon('chev', 'sm flip')}</a>
          </article>`;
        }).join('')}`;
    };
    box.onclick = e => {
      const z = e.target.closest('[data-z]'); if (z) { if (z.dataset.z === 'home') { go(full); return list(); } return zoomBy(z.dataset.z === 'in' ? .6 : 1.6); }
      if (e.target.closest('[data-back]')) { go(full); return list(); }
      const nc = e.target.closest('[data-newc]');
      if (nc) return newIn(nc.dataset.newc);
      const c = e.target.closest('[data-c]'); if (c && !svg.classList.contains('drag')) return open1(c.dataset.c);
    };
    box.onkeydown = e => { const c = e.target.closest?.('.mpin'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open1(c.dataset.c); } };
    // drag to move, wheel / pinch-free zoom with the buttons
    let drag = null;
    svg.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, vb: vb.slice(), moved: false }; };
    svg.onpointermove = e => {
      if (!drag) return; const r = svg.getBoundingClientRect(), dx = (e.clientX - drag.x) * vb[2] / r.width, dy = (e.clientY - drag.y) * vb[3] / r.height;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
      if (!drag.moved) { drag.moved = true; svg.classList.add('drag'); try { svg.setPointerCapture(e.pointerId); } catch { } }
      vb = [Math.min(Math.max(drag.vb[0] - dx, 0), W.w - vb[2]), Math.min(Math.max(drag.vb[1] - dy, 0), W.h - vb[3]), vb[2], vb[3]]; apply();
    };
    svg.onpointerup = svg.onpointercancel = () => { drag = null; setTimeout(() => svg.classList.remove('drag'), 0); };
    svg.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && vb[2] >= W.w && e.deltaY > 0) return; e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.25 : .8); }, { passive: false });
    apply();
    if (state.sel && by[state.sel]) pick(state.sel); else list();
  };

  // ───────── hub: every market at a glance + who does what where ─────────
  OS.marketsHub = async el => {
    const ls = await M.load();
    let dep = OS.local.get('mk-dept', '');
    const mapState = {};
    const draw = () => {
      const all = OS.store.list('market').filter(live);
      const inDep = m => !dep || M.depts(m).includes(dep);
      const ms = all.filter(inDep).sort((a, b) => (OS.isClosed(a) - OS.isClosed(b)) || a.title.localeCompare(b.title, 'ar'));
      const rows = OS.store.list('workstream').filter(live).flatMap(w => arr(w.data?.markets).map(id => ({ w, m: OS.store.get(id) }))).filter(x => live(x.m) && (!dep || (x.w._depts || []).includes(dep)))
        .sort((a, b) => a.m.title.localeCompare(b.m.title, 'ar'));
      const depIds = [...new Set(all.flatMap(M.depts))];
      const opps = OS.store.list('sourcing').filter(s => open(s) && arr(s.data?.target_market).some(id => ms.some(m => m.id === id)));
      const card = m => {
        const ws = M.streams(m).filter(open), ts = M.tasks(m, ls).filter(open);
        return `<a class="mcard" href="#/r/${m.id}">
          <div class="mch">${mark(m, 'lg')}<div><b>${h(m.title)}</b><small>${h([m.data?.country, m.data?.market_kind].filter(Boolean).join(' · ') || 'سوق')}</small></div>${OS.pill(m.status_id)}</div>
          <div class="mcd">${M.depts(m).map(id => OS.deptMark(OS.dept(id))).join('') || '<span class="nil sm">بلا قسم</span>'}<span class="sp"></span>${m.owner_id ? OS.avatar(m.owner_id, 'xs') : ''}</div>
          <div class="mcw">${ws.length ? ws.slice(0, 3).map(w => `<span>${h(w.data?.work_nature || w.title)}</span>`).join('') + (ws.length > 3 ? `<span>+${ws.length - 3}</span>` : '') : '<span class="muted">لم يُوزَّع عمل بعد</span>'}</div>
          <div class="mcs"><span data-tip="منتجات">${OS.icon('box', 'sm')}${M.products(m, ls).length}</span><span data-tip="شركات">${OS.icon('building', 'sm')}${M.companies(m, ls).length}</span><span data-tip="فرص مفتوحة">${OS.icon('swap', 'sm')}${M.opps(m).filter(open).length}</span><span data-tip="مهام مفتوحة">${OS.icon('check', 'sm')}${ts.length}</span></div>
        </a>`;
      };
      el.innerHTML = `<div class="mbar"><div class="fchips">${[['', 'كل الأقسام'], ...depIds.map(id => [id, OS.dept(id).name])].map(([id, n]) => `<button data-dep="${id}" class="${id === dep ? 'on' : ''}">${h(n)}</button>`).join('')}</div>
          <div class="acts">${OS.can('create') ? `<button class="btn sm ghost" data-a="ws">${OS.icon('stream')}توزيع عمل</button><button class="btn sm pri" data-a="new">${OS.icon('plus')}سوق جديد</button>` : ''}</div></div>
        <section class="card mmap"></section>
        ${ms.length ? `<div class="mgrid">${ms.map(card).join('')}</div>` : `<section class="card">${empty(dep ? 'لا توجد أسواق لهذا القسم.' : 'لم تُضف أسواق بعد.', 'أضف سوقًا، ثم وزّع العمل فيه على الأقسام.')}</section>`}
        <section class="card"><div class="ch"><h3>توزيع الأسواق والأعمال</h3><small class="muted">${rows.length}</small></div>
          ${rows.length ? `<div class="tblw"><table class="tbl mdist"><thead><tr><th>السوق</th><th>القسم</th><th>طبيعة العمل</th><th>المسؤول</th><th>الحالة</th></tr></thead><tbody>${rows.map(({ w, m }) => `<tr data-go="${w.id}"><td><span class="mmk">${mark(m)}<b>${h(m.title)}</b></span></td><td>${(w._depts || []).map(deptTag).join('') || '<span class="nil">—</span>'}</td><td>${nature(w)}</td><td>${who(w.owner_id)}</td><td>${OS.pill(w.status_id)}</td></tr>`).join('')}</tbody></table></div>`
            : empty('لم يُوزَّع عمل على الأسواق بعد.', 'كل سطر هنا «مجال عمل»: سوق + قسم + طبيعة العمل + مسؤول + حالة.')}
        </section>
        ${opps.length ? `<section class="card"><div class="ch"><h3>الفرص المفتوحة</h3><small class="muted">المنتج + المورد + العميل + السعر</small></div><ul class="lst">${opps.slice(0, 12).map(s => { const tm = arr(s.data?.target_market).map(id => OS.store.get(id)).filter(Boolean)[0]; const p = arr(s.data?.product).map(id => OS.store.get(id)?.title).filter(Boolean)[0]; return row(s, `${tm ? ' · ' + (flagOf(tm) || '') + ' ' + h(tm.title) : ''}${p ? ' · ' + h(p) : ''}${arr(s.data?.suppliers).length ? ` · ${arr(s.data.suppliers).length} مورد` : ''}`); }).join('')}</ul></section>` : ''}`;
    };
    const drawAll = () => { draw(); M.map(OS.$('.mmap', el), OS.store.list('market').filter(live).filter(m => !dep || M.depts(m).includes(dep)), ls, mapState); };
    drawAll(); goRows(el);
    el.onclick = async e => {
      const d = e.target.closest('[data-dep]'); if (d) { dep = d.dataset.dep; OS.local.set('mk-dept', dep); return drawAll(); }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'new') { const n = await OS.quickCreate('market', { depts: dep ? [dep] : undefined, noDraft: true }); if (n) OS.go('#/r/' + n.id); }
      if (a === 'ws') { const n = await OS.quickCreate('workstream', { depts: dep ? [dep] : undefined, noDraft: true }); if (n) drawAll(); }
    };
  };
})();
