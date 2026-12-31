/* Coffee OS · Our offers to customers («عرضنا للعميل»)
   The last link of the chain: customer → supply request → supplier offer + landed cost → our offer → accepted.
     offer.customer / offer.sourcing / offer.product  → where it came from
     unit_price, cost_unit                             → protected (view_costs), margin is computed, never stored
   The system never sends anything: «نسخ نص العرض» copies a clean text, «مُرسل» logs it in the customer's file. */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const live = r => r && !r.archived_at;
  const O = OS.offers = {};
  const FLOW = ['مسودة', 'مُرسل', 'قيد التفاوض', 'مقبول'];
  const st = name => OS.statusesOf('offer').find(s => s.name === name);
  const sec = (r, k) => { const v = r?._secure?.[k]; return v && v.amount != null && v.amount !== '' ? { amount: Number(v.amount), currency: v.currency || 'USD' } : null; };
  const money = p => p ? OS.fmt.money(p.amount, p.currency) : '';
  const canEdit = r => OS.can('edit') || r.owner_id === OS.meta.me.id || r.created_by === OS.meta.me.id;
  // items: secure.lines [{desc, note, product, qty, unit, price, cost}] in secure.currency.
  // Older offers have one product + quantity + unit_price/cost_unit: shown as a single item.
  const n = v => v === '' || v == null || isNaN(Number(v)) ? null : Number(v);
  O.lines = r => {
    if (!OS.can('view_costs')) return [];
    const s = r?._secure || {};
    const p = OS.store.get(arr(r.data?.product)[0]), q = r.data?.quantity, pr = sec(r, 'unit_price'), co = sec(r, 'cost_unit');
    if (Array.isArray(s.lines) && s.lines.length > 1) return s.lines.map(l => ({ ...l }));
    // one item: the offer's own fields stay the source, so «تعديل الشروط» and the items editor never disagree
    if (Array.isArray(s.lines) && s.lines.length === 1) { const l = s.lines[0]; return [{ ...l, qty: q?.value != null ? n(q.value) : null, unit: q?.unit || '', price: pr?.amount ?? null, cost: co?.amount ?? null }]; }
    if (!p && !pr && q?.value == null) return [];
    return [{ desc: p?.title || '', note: [p?.data?.brand, p?.data?.model].filter(Boolean).join(' · '), product: p?.id || null, qty: n(q?.value), unit: q?.unit || '', price: pr?.amount ?? null, cost: co?.amount ?? null }];
  };
  O.cur = r => { const s = r?._secure || {}, many = Array.isArray(s.lines) && s.lines.length > 1; return (many ? s.currency : s.unit_price?.amount != null && s.unit_price.currency) || s.currency || s.unit_price?.currency || s.cost_unit?.currency || 'USD'; };
  O.sum = r => {
    const ls = O.lines(r), cu = O.cur(r);
    const priced = ls.filter(l => n(l.price) != null && n(l.qty) != null);
    const total = priced.length ? priced.reduce((a, l) => a + n(l.price) * n(l.qty), 0) : null;
    const costed = ls.every(l => n(l.cost) != null && n(l.qty) != null) && ls.length;
    const cost = costed ? ls.reduce((a, l) => a + n(l.cost) * n(l.qty), 0) : null;
    return { lines: ls, cu, total, cost, margin: total > 0 && cost != null && priced.length === ls.length ? Math.round((total - cost) / total * 1000) / 10 : null };
  };
  O.price = r => { const ls = O.lines(r); return ls.length === 1 && n(ls[0].price) != null ? { amount: n(ls[0].price), currency: O.cur(r) } : null; };
  O.cost = r => { const ls = O.lines(r); return ls.length === 1 && n(ls[0].cost) != null ? { amount: n(ls[0].cost), currency: O.cur(r) } : null; };
  O.margin = r => { const ls = O.lines(r); if (ls.length === 1 && n(ls[0].price) > 0 && n(ls[0].cost) != null) return Math.round((n(ls[0].price) - n(ls[0].cost)) / n(ls[0].price) * 1000) / 10; return O.sum(r).margin; };
  O.total = r => { const s = O.sum(r); return s.total != null ? { amount: s.total, currency: s.cu } : null; };
  // what a list shows: unit price for one item, the total for several
  O.priceLabel = r => { const ls = O.lines(r); if (ls.length > 1) { const t = O.total(r); return t ? `${money(t)} · ${ls.length} بنود` : `${ls.length} بنود`; } const p = O.price(r); return p ? money(p) : ''; };
  O.all = () => (OS.type('offer') ? OS.store.list('offer').filter(live) : []);
  O.of = (key, id) => O.all().filter(x => arr(x.data?.[key]).includes(id)).sort(OS.by(x => x.updated_at, -1));
  O.ready = () => !!OS.type('offer');
  const ensure = () => OS.store.ensure(['offer', 'company', 'product', 'sourcing', 'quotation'].filter(t => OS.type(t)));

  // compact list for the product, request and customer files
  O.section = async (el, { list, preset = {}, title = 'عروضنا للعملاء', empty = 'لا توجد عروض بعد.' }) => {
    if (!O.ready()) { el.innerHTML = ''; return; }
    el.innerHTML = `<section class="card"><div class="ch"><h3>${h(title)} <small>${list.length}</small></h3>${OS.can('create') ? `<button class="btn sm ghost" data-oa="new">${OS.icon('plus')}عرض للعميل</button>` : ''}</div>
      ${list.length ? `<ul class="lst">${list.map(x => { const c = OS.store.get(arr(x.data?.customer)[0]), p = O.priceLabel(x), m = O.margin(x); return `<li data-go="${x.id}"><div class="lm"><b>${h(x.title)}</b><span class="sub"><span class="code">${h(x.code)}</span>${c ? ' · ' + h(c.title) : ''}${p ? ` · <b class="num">${h(p)}</b>` : ''}${m != null ? ` <span class="muted">(هامش ${m}%)</span>` : ''}</span></div><div class="lr">${OS.pill(x.status_id)}</div></li>`; }).join('')}</ul>` : `<div class="empty sm"><p>${h(empty)}</p></div>`}</section>`;
    el.onclick = async e => {
      if (e.target.closest('[data-oa=new]')) { const n = await O.add(preset); if (n) OS.go('#/r/' + n.id); return; }
      const li = e.target.closest('li[data-go]'); if (li && !e.target.closest('a,button')) OS.go('#/r/' + li.dataset.go);
    };
  };

  // light list for the sourcing hub tab
  O.listHtml = list => `<div class="card nlist olist"><div class="nlh"><span>العرض</span><span>الحالة</span><span>العميل</span><span>السعر والهامش</span><span>المسؤول</span><span>صالح حتى</span></div><ul>${list.map(x => {
    const c = OS.store.get(arr(x.data?.customer)[0]), p = O.priceLabel(x), m = O.margin(x), pr = OS.store.get(arr(x.data?.product)[0]), v = x.data?.valid_until;
    return `<li data-go="${x.id}">
      <div class="nc-name"><span class="nflag">${OS.icon('doc', 'sm')}</span><div><b>${h(pr?.title || x.title)}</b><small class="muted"><span class="code">${h(x.code)}</span></small></div></div>
      <div class="nc-st">${OS.pill(x.status_id)}</div>
      <div class="nc-mk">${c ? `<a class="nmk" href="#/r/${c.id}">${OS.icon('store', 'sm')}${h(c.title)}</a>` : '<span class="nil">—</span>'}</div>
      <div class="sc-sup"><small class="muted nlbl">السعر والهامش</small>${OS.can('view_costs') ? (p ? `<b class="num">${h(p)}</b>${m != null ? `<small class="muted">هامش ${m}%</small>` : ''}` : '<span class="nil">—</span>') : `<span class="nil">${OS.icon('lock', 'sm')}</span>`}</div>
      <div class="nc-own">${x.owner_id ? `${OS.avatar(x.owner_id, 'xs')}<span>${h(OS.memberName(x.owner_id))}</span>` : '<span class="nil">—</span>'}</div>
      <div class="nc-next"><small class="muted nlbl">صالح حتى</small>${v ? `<span class="${new Date(v) < OS.today() && !OS.isClosed(x) ? 'late' : ''}">${OS.fmt.date(v)}</span>` : '<span class="nil">—</span>'}</div></li>`;
  }).join('')}</ul></div>`;

  // ───────── new offer: from a request, a product or a customer ─────────
  O.add = (preset = {}) => new Promise(async res => {
    if (!O.ready()) { OS.toast('شغّل ملف 019 في Supabase أولًا', 'bad'); return res(null); }
    if (!OS.can('create')) { OS.toast('لا تملك صلاحية الإضافة', 'bad'); return res(null); }
    await ensure();
    const N = OS.network, me = OS.meta.me.id, costs = OS.can('view_costs');
    const custs = OS.store.list('company').filter(c => live(c) && (!N || N.rels(c).includes('customer') || c.id === preset.customer)).sort(OS.by(c => c.title));
    const prods = OS.store.list('product').filter(live).sort(OS.by(p => p.title));
    const srcs = OS.store.list('sourcing').filter(live).sort(OS.by(s => s.updated_at, -1));
    const curs = OS.F.CURRENCIES || ['USD'];
    let saved = null, costFrom = '';
    const d = OS.dialog({
      title: 'عرض جديد للعميل', wide: true,
      body: `<div class="nform">
        <div class="sgrid">
          <label class="fld"><span>العميل *</span><select class="inp sel" id="of-c"><option value="">— اختر —</option>${custs.map(c => `<option value="${c.id}">${h(c.title)}${c.data?.country ? ' · ' + h(c.data.country) : ''}</option>`).join('')}</select></label>
          <label class="fld"><span>من طلب توريد</span><select class="inp sel" id="of-s"></select></label>
          <label class="fld"><span>المنتج</span><select class="inp sel" id="of-p"><option value="">—</option>${prods.map(p => `<option value="${p.id}">${h(p.title)}</option>`).join('')}</select></label>
          <label class="fld"><span>الكمية</span><input class="inp" id="of-q" inputmode="decimal"></label>
          <label class="fld"><span>الوحدة</span><input class="inp" id="of-u" list="units-dl" placeholder="قطعة، كغ…"></label>
          <label class="fld"><span>المسؤول</span><select class="inp sel" id="of-o">${OS.meta.members.filter(m => m.active !== false).map(m => `<option value="${m.id}"${m.id === me ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select></label>
        </div>
        ${costs ? `<section class="ofbox"><div class="sgrid">
          <label class="fld"><span>العملة</span><select class="inp sel" id="of-cur">${curs.map(x => `<option${x === 'USD' ? ' selected' : ''}>${h(x)}</option>`).join('')}</select></label>
          <label class="fld"><span>التكلفة للوحدة</span><input class="inp" id="of-cost" inputmode="decimal"><small class="muted" id="of-cf"></small></label>
          <label class="fld"><span>سعر البيع للوحدة</span><input class="inp" id="of-price" inputmode="decimal"></label>
        </div><p class="ofm" id="of-m"></p></section>` : `<p class="note sm">${OS.icon('lock')}<span>الأسعار يضيفها من يملك صلاحية «رؤية الأسعار والتكاليف».</span></p>`}
        <div class="sgrid">
          <label class="fld"><span>Incoterms</span><select class="inp sel" id="of-i"><option value="">—</option>${['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].map(x => `<option>${x}</option>`).join('')}</select></label>
          <label class="fld"><span>مكان التسليم</span><input class="inp" id="of-pl"></label>
          <label class="fld"><span>مدة التسليم (يوم)</span><input class="inp" id="of-lt" inputmode="numeric"></label>
          <label class="fld"><span>شروط الدفع</span><input class="inp" id="of-pt" placeholder="مثال: 30% مقدمًا والباقي قبل الشحن"></label>
          <label class="fld"><span>صالح حتى</span><input class="inp" type="date" id="of-v"></label>
        </div>
        <p class="muted sm">يُحفظ كمسودة. من ملف العرض تنسخ نصه للعميل وتسجّل إرساله.</p></div>`,
      foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>إنشاء العرض</button>',
      onClose: () => res(saved)
    });
    const $ = s => OS.$(s, d.el), num = s => { const v = $(s)?.value.trim(); return v === '' || v == null || isNaN(Number(v)) ? null : Number(v); };
    const fillSrc = () => {
      const c = $('#of-c').value, cur = $('#of-s').value;
      const list = srcs.filter(s => !c || arr(s.data?.customer).includes(c) || s.id === cur);
      $('#of-s').innerHTML = `<option value="">— بدون —</option>${list.map(s => `<option value="${s.id}"${s.id === cur ? ' selected' : ''}>${h(s.title)} · ${h(s.code)}</option>`).join('')}`;
    };
    const margin = () => {
      if (!costs) return;
      const c = num('#of-cost'), p = num('#of-price'), cu = $('#of-cur').value, q = num('#of-q');
      $('#of-m').innerHTML = p ? [c != null && p > 0 ? `الهامش: <b class="num ${p - c < 0 ? 'late' : ''}">${Math.round((p - c) / p * 1000) / 10}%</b> (${OS.fmt.money(p - c, cu)} للوحدة)` : '', q ? `الإجمالي للعميل: <b class="num">${OS.fmt.money(p * q, cu)}</b>` : ''].filter(Boolean).join(' · ') : '';
    };
    const fromSrc = () => {
      const s = OS.store.get($('#of-s').value); if (!s) return;
      if (arr(s.data?.customer)[0] && !$('#of-c').value) { $('#of-c').value = arr(s.data.customer)[0]; }
      if (s.data?.product && !$('#of-p').value) $('#of-p').value = arr(s.data.product)[0];
      if (s.data?.quantity?.value != null && !$('#of-q').value) { $('#of-q').value = s.data.quantity.value; $('#of-u').value = s.data.quantity.unit || ''; }
      if (!costs) return;
      const L = OS.landedUnit?.(s);
      const chosen = OS.store.list('quotation').find(q => live(q) && arr(q.data?.sourcing).includes(s.id) && OS.status(q.status_id)?.name === 'مختار');
      const qp = chosen && sec(chosen, 'unit_price');
      const pick = L || qp;
      if (pick) { $('#of-cost').value = pick.amount; $('#of-cur').value = pick.currency; costFrom = L ? 'landed' : 'quote'; $('#of-cf').textContent = L ? 'من التكلفة الواصلة لطلب التوريد' : 'سعر المورد المختار فقط (بدون الشحن والرسوم)'; }
      margin();
    };
    $('#of-c').onchange = () => { fillSrc(); };
    $('#of-s').onchange = () => { fromSrc(); fillSrc(); };
    d.el.addEventListener('input', e => { if (e.target.closest('#of-cost,#of-price,#of-q,#of-cur')) { if (e.target.id === 'of-cost') { costFrom = 'manual'; $('#of-cf').textContent = ''; } margin(); } });
    d.el.addEventListener('change', e => { if (e.target.id === 'of-cur') margin(); });
    if (preset.customer) $('#of-c').value = preset.customer;
    fillSrc();
    if (preset.sourcing) { $('#of-s').value = preset.sourcing; fromSrc(); fillSrc(); }
    if (preset.product && !$('#of-p').value) $('#of-p').value = preset.product;
    $('[data-c]').onclick = () => d.close();
    $('[data-ok]').onclick = async e => {
      const cid = $('#of-c').value; if (!cid) return $('#of-c').focus();
      const ok = e.currentTarget; ok.disabled = true;
      try {
        const c = OS.store.get(cid), s = OS.store.get($('#of-s').value), p = OS.store.get($('#of-p').value), data = { customer: cid }, secure = {};
        if (s) data.sourcing = s.id;
        if (p) data.product = p.id;
        const q = num('#of-q'); if (q != null) data.quantity = { value: q, unit: $('#of-u').value.trim() };
        if ($('#of-i').value) data.incoterm = $('#of-i').value;
        [['#of-pl', 'incoterm_place'], ['#of-pt', 'payment_terms'], ['#of-v', 'valid_until']].forEach(([id, k]) => { const v = $(id).value.trim(); if (v) data[k] = v; });
        const lt = num('#of-lt'); if (lt != null) data.lead_time = lt;
        if (costs) { const cu = $('#of-cur').value, pr = num('#of-price'), co = num('#of-cost'); if (pr != null) secure.unit_price = { amount: pr, currency: cu }; if (co != null) secure.cost_unit = { amount: co, currency: cu }; }
        const myD = OS.meta.deptMembers.filter(x => x.member_id === me).map(x => x.department_id);
        const depts = s?._depts?.length ? s._depts : p?._depts?.length ? p._depts : c?._depts?.length ? c._depts : myD.slice(0, 1);
        const title = ['عرض', c.title, p?.title || s?.title].filter(Boolean).join(' · ');
        saved = await OS.saveRecord({ type_key: 'offer', title, owner_id: $('#of-o').value || null, status_id: st('مسودة')?.id }, { data, secure, depts });
        if (costFrom) await OS.comments.add(saved.id, costFrom === 'landed' ? 'التكلفة للوحدة مأخوذة من التكلفة الواصلة لطلب التوريد.' : costFrom === 'quote' ? 'التكلفة للوحدة هي سعر المورد المختار فقط، بدون الشحن والرسوم.' : 'التكلفة للوحدة أُدخلت يدويًا.', 'note').catch(() => { });
        OS.toast('أُنشئ العرض كمسودة'); d.close();
      } catch (er) { ok.disabled = false; OS.fail(er); }
    };
  });

  // plain text for the customer: no cost, no margin, nothing internal
  O.text = r => {
    const c = OS.store.get(arr(r.data?.customer)[0]), S = O.sum(r), cu = S.cu, inc = r.data?.incoterm ? ` (${r.data.incoterm}${r.data?.incoterm_place ? ' ' + r.data.incoterm_place : ''})` : '';
    const items = S.lines.map((l, i) => [`${S.lines.length > 1 ? i + 1 + '. ' : 'المنتج: '}${l.desc || '—'}${l.note ? ' (' + l.note + ')' : ''}`,
      l.qty != null && `   الكمية: ${OS.fmt.num(l.qty)} ${l.unit || ''}`.trimEnd(), n(l.price) != null && `   السعر للوحدة: ${OS.fmt.money(l.price, cu)}${S.lines.length === 1 ? inc : ''}`].filter(Boolean).join('\n'));
    return [`عرض سعر ${r.code}`, c && `إلى: ${c.title}`, ...items, S.lines.length > 1 && inc && `الأسعار بشروط${inc.replace(/[()]/g, ' ').trimEnd()}`, S.total != null && `الإجمالي: ${OS.fmt.money(S.total, cu)}`,
      r.data?.lead_time && `مدة التسليم: ${r.data.lead_time} يوم`, r.data?.payment_terms && `شروط الدفع: ${r.data.payment_terms}`,
      r.data?.valid_until && `العرض صالح حتى: ${OS.fmt.date(r.data.valid_until)}`, r.data?.notes && `\n${r.data.notes}`].filter(Boolean).join('\n');
  };

  // ───────── items editor (prices are protected: view_costs only) ─────────
  O.editLines = r => new Promise(async res => {
    if (!OS.can('view_costs')) { OS.toast('تعديل البنود والأسعار لمن يملك صلاحية الأسعار والتكاليف', 'bad'); return res(false); }
    await ensure();
    const prods = OS.store.list('product').filter(live).sort(OS.by(p => p.title));
    let rows = O.lines(r); if (!rows.length) rows = [{ desc: '', qty: null, unit: '', price: null, cost: null }];
    const curs = OS.F.CURRENCIES || ['USD'], cu0 = O.cur(r);
    let done = false;
    const rowHtml = (l, i) => `<tr data-i="${i}">
      <td class="ql-n">${i + 1}</td>
      <td><input class="inp" data-k="desc" value="${h(l.desc || '')}" list="ql-prods" placeholder="المنتج أو الخدمة" aria-label="الوصف"><input class="inp sm" data-k="note" value="${h(l.note || '')}" placeholder="مواصفات مختصرة (اختياري)" aria-label="المواصفات"></td>
      <td><input class="inp" data-k="qty" inputmode="decimal" value="${l.qty ?? ''}" aria-label="الكمية"></td>
      <td><input class="inp" data-k="unit" list="units-dl" value="${h(l.unit || '')}" aria-label="الوحدة"></td>
      <td><input class="inp" data-k="price" inputmode="decimal" value="${l.price ?? ''}" aria-label="سعر الوحدة"></td>
      <td class="ql-in"><input class="inp" data-k="cost" inputmode="decimal" value="${l.cost ?? ''}" aria-label="التكلفة للوحدة"></td>
      <td class="ql-amt num"></td>
      <td><button class="btn icon sm ghost" data-del="${i}" aria-label="حذف البند" data-tip="حذف البند">${OS.icon('trash')}</button></td></tr>`;
    const d = OS.dialog({
      title: 'بنود العرض', wide: true,
      body: `<div class="qlines">
        <div class="ql-top"><label class="fld"><span>العملة</span><select class="inp sel" id="ql-cur">${curs.map(x => `<option${x === cu0 ? ' selected' : ''}>${h(x)}</option>`).join('')}</select></label>
          <p class="muted sm">${OS.icon('lock', 'sm')} عمود «التكلفة» داخلي: لا يظهر في عرض السعر ولا في الفاتورة المبدئية.</p></div>
        <div class="ql-wrap"><table class="ql-t"><thead><tr><th>#</th><th>الوصف</th><th>الكمية</th><th>الوحدة</th><th>سعر الوحدة</th><th class="ql-in">التكلفة</th><th>المبلغ</th><th></th></tr></thead><tbody></tbody></table></div>
        <datalist id="ql-prods">${prods.map(p => `<option value="${h(p.title)}">`).join('')}</datalist>
        <button class="btn sm ghost" data-add>${OS.icon('plus')}بند جديد</button>
        <p class="ql-sum" id="ql-sum"></p></div>`,
      foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ البنود</button>',
      onClose: () => res(done)
    });
    const $ = q => OS.$(q, d.el), tb = $('tbody');
    const read = () => [...tb.querySelectorAll('tr')].map(tr => { const v = k => tr.querySelector(`[data-k=${k}]`).value.trim(); return { desc: v('desc'), note: v('note'), qty: n(v('qty')), unit: v('unit'), price: n(v('price')), cost: n(v('cost')) }; });
    const sum = () => {
      const ls = read(), cu = $('#ql-cur').value;
      tb.querySelectorAll('tr').forEach((tr, i) => { const l = ls[i]; tr.querySelector('.ql-amt').textContent = l.qty != null && l.price != null ? OS.fmt.money(l.qty * l.price) : '—'; });
      const t = ls.filter(l => l.qty != null && l.price != null).reduce((a, l) => a + l.qty * l.price, 0);
      const c = ls.every(l => l.qty != null && l.cost != null) ? ls.reduce((a, l) => a + l.qty * l.cost, 0) : null;
      $('#ql-sum').innerHTML = t ? `الإجمالي للعميل: <b class="num">${OS.fmt.money(t, cu)}</b>${c != null ? ` · التكلفة: <span class="num">${OS.fmt.money(c, cu)}</span> · الهامش: <b class="num ${t - c < 0 ? 'late' : ''}">${Math.round((t - c) / t * 1000) / 10}%</b>` : ''}` : '';
    };
    const draw = () => { tb.innerHTML = rows.map(rowHtml).join(''); sum(); };
    draw();
    d.el.addEventListener('input', e => {
      if (e.target.dataset.k === 'desc') { const p = prods.find(x => x.title === e.target.value); const tr = e.target.closest('tr'); if (p && !tr.querySelector('[data-k=note]').value) tr.querySelector('[data-k=note]').value = [p.data?.brand, p.data?.model].filter(Boolean).join(' · '); }
      sum();
    });
    $('#ql-cur').onchange = sum;
    $('[data-add]').onclick = () => { rows = read(); rows.push({ desc: '', qty: null, unit: rows[rows.length - 1]?.unit || '', price: null, cost: null }); draw(); tb.querySelector('tr:last-child [data-k=desc]').focus(); };
    tb.onclick = e => { const b = e.target.closest('[data-del]'); if (!b) return; rows = read(); rows.splice(Number(b.dataset.del), 1); if (!rows.length) rows = [{ desc: '', qty: null, unit: '', price: null, cost: null }]; draw(); };
    $('[data-c]').onclick = () => d.close();
    $('[data-ok]').onclick = async e => {
      const ls = read().filter(l => l.desc || l.qty != null || l.price != null);
      if (!ls.length) return tb.querySelector('[data-k=desc]').focus();
      const bad = ls.findIndex(l => !l.desc); if (bad >= 0) { OS.toast('اكتب وصف كل بند', 'bad'); return tb.querySelectorAll('[data-k=desc]')[bad].focus(); }
      const ok = e.currentTarget; ok.disabled = true;
      try {
        const cu = $('#ql-cur').value;
        ls.forEach(l => { const p = prods.find(x => x.title === l.desc); l.product = p ? p.id : null; });
        const one = ls.length === 1 ? ls[0] : null;
        const secure = { lines: ls, currency: cu, unit_price: { amount: one?.price ?? null, currency: cu }, cost_unit: { amount: one?.cost ?? null, currency: cu } };
        const data = one ? { quantity: one.qty != null ? { value: one.qty, unit: one.unit } : null } : {};
        if (one?.product) data.product = one.product;
        await OS.saveRecord({ id: r.id }, { data, secure });
        done = true; OS.toast('حُفظت البنود'); d.close();
      } catch (er) { ok.disabled = false; OS.fail(er); }
    };
  });

  // ───────── offer file ─────────
  OS.typeTabs = OS.typeTabs || {};
  OS.typeTabs.offer = [['overview', 'نظرة عامة'], ['files', 'الملفات'], ['activity', 'النشاط']];
  // the top card already shows every field of an offer: no second «البيانات» card
  OS.noDataCard = { ...(OS.noDataCard || {}), offer: true };
  OS.overviewTop = OS.overviewTop || {};
  OS.overviewTop.offer = async (el, r, ctx) => {
    await ensure();
    const c = OS.store.get(arr(r.data?.customer)[0]), s = OS.store.get(arr(r.data?.sourcing)[0]), p = OS.store.get(arr(r.data?.product)[0]);
    const cur = OS.status(r.status_id)?.name, i = FLOW.indexOf(cur), off = i < 0, can = ctx.canEdit;
    const S = O.sum(r), cu = S.cu, q = r.data?.quantity, costs = OS.can('view_costs'), fx = v => v == null ? '—' : OS.fmt.money(v, cu);
    const one = S.lines.length === 1 ? S.lines[0] : null;
    el.innerHTML = `<section class="card ntop">
      <div class="nth"><span class="nflag lg">${OS.icon('doc')}</span><div><b>${h(p?.title || r.title)}</b><span class="muted sm">${[c && 'إلى ' + c.title, S.lines.length > 1 ? S.lines.length + ' بنود' : q?.value != null && `${OS.fmt.num(q.value)} ${q.unit || ''}`].filter(Boolean).map(h).join(' · ')}</span></div>
        ${costs ? `<a class="btn pri sm ofdoc" href="#/quote/${r.id}">${OS.icon('doc')}عرض السعر PDF</a>` : ''}</div>
      <div class="npaths"><div class="npath" style="--c:#5a7fa8"><span class="npk">${OS.icon('route', 'sm')}الحالة</span>
        <ol>${FLOW.map((x, j) => `<li class="${!off && j < i ? 'done' : j === i ? 'on' : ''}">${can ? `<button data-ost="${h(x)}">${h(x)}</button>` : `<span>${h(x)}</span>`}</li>`).join('')}</ol>
        ${off ? OS.pill(r.status_id) : ''}${can ? `<button class="btn icon sm ghost" data-oa="more" aria-label="حالات أخرى" data-tip="مرفوض أو منتهي">${OS.icon('more')}</button>` : ''}</div></div>
      ${costs ? `<div class="ofprice">
        ${one ? `<div><span>سعر البيع للوحدة</span><b class="num">${fx(n(one.price))}</b></div>` : `<div><span>البنود</span><b class="num">${S.lines.length}</b></div>`}
        <div><span>الإجمالي للعميل</span><b class="num">${fx(S.total)}</b></div>
        <div><span>${one ? 'التكلفة للوحدة' : 'التكلفة الإجمالية'}</span><b class="num">${one ? fx(n(one.cost)) : fx(S.cost)}</b></div>
        <div><span>الهامش</span><b class="num ${O.margin(r) != null && O.margin(r) < 0 ? 'late' : ''}">${O.margin(r) != null ? O.margin(r) + '%' : '—'}</b></div></div>
        <div class="oflines">
          ${S.lines.length ? `<table class="oft"><thead><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة</th><th>المبلغ</th></tr></thead><tbody>${S.lines.map(l => `<tr><td><b>${h(l.desc || '—')}</b>${l.note ? `<small class="muted">${h(l.note)}</small>` : ''}</td><td class="num">${l.qty != null ? OS.fmt.num(l.qty) + ' ' + h(l.unit || '') : '—'}</td><td class="num">${n(l.price) != null ? OS.fmt.money(l.price) : '—'}</td><td class="num">${n(l.price) != null && l.qty != null ? OS.fmt.money(l.price * l.qty) : '—'}</td></tr>`).join('')}</tbody>${S.total != null ? `<tfoot><tr><td colspan="3">الإجمالي (${h(cu)})</td><td class="num"><b>${OS.fmt.money(S.total)}</b></td></tr></tfoot>` : ''}</table>` : '<p class="muted sm">لا توجد بنود بعد.</p>'}
          ${can ? `<button class="btn sm ghost" data-oa="lines">${OS.icon('edit')}${S.lines.length ? 'تعديل البنود والأسعار' : 'إضافة البنود والأسعار'}</button>` : ''}</div>`
        : `<p class="muted sm">${OS.icon('lock', 'sm')} الأسعار لمن يملك صلاحية الأسعار والتكاليف.</p>`}
      <dl class="nmeta">
        <div><dt>العميل</dt><dd>${c ? `<a class="nmk" href="#/r/${c.id}">${OS.icon('store', 'sm')}${h(c.title)}</a>` : '<span class="nil">—</span>'}</dd></div>
        <div><dt>طلب التوريد</dt><dd>${s ? `<a href="#/r/${s.id}">${h(s.title)}</a>` : '<span class="nil">—</span>'}</dd></div>
        <div><dt>المنتج</dt><dd>${p ? `<a href="#/r/${p.id}">${h(p.title)}</a>` : '<span class="nil">—</span>'}</dd></div>
        <div><dt>التسليم</dt><dd>${[r.data?.incoterm, r.data?.incoterm_place, r.data?.lead_time && r.data.lead_time + ' يوم'].filter(Boolean).map(h).join(' · ') || '<span class="nil">—</span>'}</dd></div>
        <div><dt>صالح حتى</dt><dd>${r.data?.valid_until ? `<span class="${new Date(r.data.valid_until) < OS.today() && !OS.isClosed(r) ? 'late' : ''}">${OS.fmt.date(r.data.valid_until)}</span>` : '<span class="nil">—</span>'}</dd></div>
        <div><dt>أُرسل</dt><dd>${r.data?.sent_on ? OS.fmt.date(r.data.sent_on) : '<span class="nil">لم يُرسل بعد</span>'}</dd></div>
      </dl>
      ${r.data?.notes ? `<div class="ofnotes"><span class="muted sm">ملاحظات للعميل</span><p>${h(r.data.notes)}</p></div>` : ''}
      <div class="acts"><button class="btn sm ghost" data-oa="copy">${OS.icon('copy')}نسخ نص العرض للعميل</button>${can ? `<button class="btn sm ghost" data-oa="edit">${OS.icon('edit')}تعديل الشروط</button>` : ''}</div>
    </section>`;
    const setSt = async name => { const x = st(name); if (!x) return; await OS.patch(r, { status_id: x.id }); };
    OS.$('.ntop', el).onclick = async e => {
      const b = e.target.closest('[data-ost]'), a = e.target.closest('[data-oa]')?.dataset.oa;
      try {
        if (a === 'copy') { const txt = O.text(r); try { await navigator.clipboard.writeText(txt); OS.toast('نُسخ نص العرض'); } catch { OS.dialog({ title: 'نص العرض', body: `<textarea class="inp" rows="12" readonly>${h(txt)}</textarea>` }); } return; }
        if (a === 'edit') { if (await OS.editRecord?.(r)) ctx.refresh(); return; }
        if (a === 'lines') { if (await O.editLines(r)) ctx.refresh(); return; }
        if (a === 'more') return OS.menu(e.target.closest('[data-oa]'), ['مرفوض', 'منتهي الصلاحية'].map(n => ({ label: n, dot: st(n)?.color, on: cur === n, onClick: async () => { try { await setSt(n); ctx.refresh(); } catch (er) { OS.fail(er); } } })), { align: 'end' });
        if (!b) return;
        const name = b.dataset.ost;
        if (name === 'مُرسل' && cur !== 'مُرسل') {
          return OS.menu(b, [{ head: 'كيف أُرسل للعميل؟' }, ...[['email', 'بالبريد'], ['whatsapp', 'بواتساب'], ['wechat', 'بويتشات'], ['note', 'بطريقة أخرى']].map(([k, l]) => ({ label: l, onClick: async () => {
            try {
              await OS.saveRecord({ id: r.id, status_id: st('مُرسل').id }, { data: r.data?.sent_on ? {} : { sent_on: new Date().toISOString().slice(0, 10) } });
              if (c) await OS.comments.add(c.id, `أُرسل عرض السعر ${r.code}${p ? ' · ' + p.title : ''} ${l}.`, k).catch(() => { });
              OS.toast('سُجّل الإرسال في ملف العميل'); ctx.refresh();
            } catch (er) { OS.fail(er); }
          } }))], { align: 'end' });
        }
        await setSt(name);
        if (name === 'مقبول' && c && OS.network && OS.network.stage(c, 'customer') !== 'عميل حالي' && canEdit(c) && await OS.confirm(`قبل «${c.title}» العرض. نقله إلى «عميل حالي» في العلاقات التجارية؟`, { ok: 'نقل إلى عميل حالي' })) {
          if (!OS.network.rels(c).includes('customer')) await OS.patchData(c, { relations: [...OS.network.rels(c), 'customer'].map(k => OS.network.REL[k].key) });
          await OS.network.setStage(OS.store.get(c.id), 'customer', 'عميل حالي');
        }
        ctx.refresh();
      } catch (er) { OS.fail(er); }
    };
  };
})();
