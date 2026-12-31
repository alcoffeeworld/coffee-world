/* Coffee OS: «الطلبات الواردة» — one inbox for the request forms of the coffee, packaging
   and hospitality sites. Every form writes into public.messages; here the team sorts the
   requests by site and status, gives each an owner and a note, and turns a request into a
   prospect (company + contact), linked to its market, with an opportunity and a follow-up task.
   Access is enforced in the database (permission view_leads, or the request is assigned to you). */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes;
  const sb = () => OS.sb;

  const SITES = { coffee: ['عالم القهوة', 'bean', '#7a5536'], packaging: ['التغليف', 'box', '#2f7f86'], hospitality: ['الضيافة', 'building', '#a0603f'] };
  const STATUS = { new: ['جديد', '#f2541b'], working: ['قيد المتابعة', '#c08a3e'], done: ['تم', '#3f7a52'], rejected: ['غير مناسب', '#8a8273'] };
  const PURPOSE = { supply: 'طلب توريد', export: 'عرض للتصدير', content: 'طلب محتوى' };
  const KIND = { crops: 'محاصيل البن', products: 'منتجات المقاهي', packaging: 'تغليف', hospitality: 'ضيافة' };
  const VIA = { email: 'البريد', phone: 'اتصال', whatsapp: 'واتساب' };
  // the customer's answers, in reading order (keys as each form sends them)
  const FIELDS = [['company', 'الشركة أو المنشأة'], ['kind', 'النوع'], ['item', 'المطلوب'], ['qty', 'الكمية'], ['avail', 'الكمية المتاحة'], ['dest', 'البلد والمدينة'], ['market', 'السوق المستهدف'],
    ['business', 'نوع النشاط'], ['facility_type', 'نوع المنشأة'], ['rooms', 'عدد الغرف'], ['supply_type', 'نوع التوريد'], ['target_date', 'الموعد المستهدف'], ['customization', 'التخصيص'],
    ['branding', 'طباعة الهوية'], ['goal', 'الهدف'], ['cafe', 'اسم المقهى'], ['city', 'المدينة'], ['url', 'الرابط'], ['phone', 'الهاتف'], ['files', 'ملفات ذكرها العميل (الأسماء فقط)'], ['simulation', 'نتائج المحاكاة']];

  const L = OS.leads = { rows: [], loaded: false };
  L.visible = () => OS.can('view_leads') || L.mine > 0;
  L.load = async () => {
    const { data, error } = await sb().from('messages').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) throw error;
    L.rows = data || []; L.loaded = true; L.badge();
    return L.rows;
  };
  L.save = async (id, patch) => {
    const { data, error } = await sb().from('messages').update(patch).eq('id', id).select().single();
    if (error) throw error;
    const i = L.rows.findIndex(x => x.id === id); if (i > -1) L.rows[i] = data;
    L.badge(); return data;
  };
  // nav item: shown to permission holders and to members with requests assigned to them; badge = new requests
  L.badge = () => {
    const a = OS.$('.snav a[data-r=inbox]'); if (!a) return;
    a.hidden = !L.visible();
    const n = L.rows.filter(x => x.lead_status === 'new').length;
    let b = OS.$('.nbadge', a); if (!b) { b = document.createElement('b'); b.className = 'nbadge'; a.append(b); }
    b.textContent = n > 99 ? '99+' : n; b.hidden = !n;
  };
  const boot = async () => {
    L.mine = 0; L.badge();
    try {
      if (!OS.can('view_leads')) { const { data } = await sb().from('messages').select('id').eq('assigned_to', OS.meta.me.id).limit(1); L.mine = data?.length || 0; }
      if (L.visible()) await L.load(); else L.badge();
    } catch { L.badge(); }
  };
  const shell = OS.buildShell;
  OS.buildShell = (...a) => { const r = shell(...a); boot(); return r; };

  // ───────── helpers ─────────
  const siteTag = s => { const [n, ic, c] = SITES[s] || SITES.coffee; return `<span class="lsite" style="--c:${c}">${OS.icon(ic, 'sm')}${h(n)}</span>`; };
  const stPill = s => { const [n, c] = STATUS[s] || STATUS.new; return `<span class="pill" style="--c:${c}">${h(n)}</span>`; };
  const D = m => m.details || {};
  const qty = (m, k = 'qty') => { const d = D(m); return d[k] ? d[k] + (d.unit ? ' ' + d.unit : '') : ''; };
  const summary = m => { const d = D(m); return [d.item, qty(m), d.dest || d.city].filter(Boolean).join(' · '); };
  const country = m => { const d = D(m); const t = (d.dest || d.country || '').split(/[،,\-–]/).map(s => s.trim()).filter(Boolean); return t.length ? t[t.length - 1] : ''; };
  const norm = s => (s || '').trim().replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ه').replace(/ى$/, 'ي').replace(/^ال/, '');
  const marketsFor = c => { if (!c) return []; const n = norm(c); return OS.store.list('market').filter(m => !m.archived_at && m.data?.country && (norm(m.data.country) === n || norm(m.data.country).includes(n) || n.includes(norm(m.data.country)))); };
  const phoneOf = m => m.via !== 'email' ? m.contact : (D(m).phone || '');
  const emailOf = m => m.via === 'email' ? m.contact : '';
  const digits = s => (s || '').replace(/[^\d]/g, '');
  const myDepts = () => OS.can('view_all_departments') ? OS.meta.departments.filter(d => !d.archived_at).map(d => d.id)
    : OS.meta.deptMembers.filter(x => x.member_id === OS.meta.me.id && x.role !== 'viewer').map(x => x.department_id);
  // the request, grouped for reading: what is asked, who asks, attachments
  const GROUPS = [
    ['المطلوب', 'box', ['kind', 'item', 'qty', 'avail', 'supply_type', 'customization', 'branding', 'target_date']],
    ['الوجهة', 'globe', ['dest', 'market']],
    ['المنشأة أو النشاط', 'building', ['company', 'facility_type', 'rooms', 'business', 'cafe', 'city', 'url', 'goal']],
  ];
  const LABEL = Object.fromEntries(FIELDS);
  const val = (m, k) => { const d = D(m); return k === 'kind' ? (KIND[d[k]] || d[k]) : k === 'qty' || k === 'avail' ? qty(m, k) : d[k]; };
  const cell = (m, k) => `<div${k === 'customization' || k === 'goal' || k === 'item' ? ' class="w"' : ''}><dt>${LABEL[k]}</dt><dd${k === 'url' ? ' dir="ltr"' : ''}>${k === 'url' ? `<a href="${h(/^https?:\/\//.test(D(m)[k]) ? D(m)[k] : '#')}" target="_blank" rel="noopener noreferrer" dir="ltr">${h(D(m)[k])}</a>` : h(val(m, k))}</dd></div>`;
  const ownNotes = m => {
    if (!m.notes) return '';
    if (D(m).source !== 'hospitality-landing') return m.notes;
    const i = m.notes.indexOf('ملاحظات العميل:\n'); if (i < 0) return '';
    const rest = m.notes.slice(i + 'ملاحظات العميل:\n'.length), j = rest.indexOf('\n\nنتائج المحاكاة');
    return (j < 0 ? rest : rest.slice(0, j)).trim();
  };
  const grouped = m => {
    const d = D(m);
    const blocks = GROUPS.map(([t, ic, ks]) => { const has = ks.filter(k => d[k]); return has.length ? `<div class="lgrp"><h5>${OS.icon(ic, 'sm')}${t}</h5><dl class="ldl">${has.map(k => cell(m, k)).join('')}</dl></div>` : ''; }).join('');
    const own = ownNotes(m);
    return (blocks || '<p class="muted sm">لا تفاصيل إضافية.</p>')
      + (own ? `<div class="lnotes"><b>ملاحظات العميل</b><p>${h(own)}</p></div>` : '')
      + (d.simulation ? `<div class="lnotes"><b>نتائج المحاكاة المرفقة</b><p>${h(d.simulation)}</p></div>` : '')
      + (d.files ? `<div class="lfiles"><b>${OS.icon('file', 'sm')}ملفات ذكرها العميل</b><ul>${d.files.split(/,\s*/).filter(Boolean).map(f => `<li dir="ltr">${h(f)}</li>`).join('')}</ul><small class="muted">وصلت أسماء الملفات فقط، اطلب الملفات من العميل عند الرد.</small></div>` : '')
      + (m.notes && own !== m.notes ? `<details class="lraw"><summary>النص الكامل كما وصل من الموقع</summary><p>${h(m.notes)}</p></details>` : '');
  };
  const text = m => {
    const d = D(m);
    return [`${PURPOSE[m.purpose] || 'طلب'} من موقع ${SITES[m.site]?.[0] || ''} (${OS.fmt.date(m.created_at)})`,
      ...FIELDS.filter(([k]) => d[k]).map(([k, l]) => `${l}: ${k === 'kind' ? (KIND[d[k]] || d[k]) : k === 'qty' || k === 'avail' ? qty(m, k) : d[k]}`),
      m.notes ? `ملاحظات العميل:\n${m.notes}` : ''].filter(Boolean).join('\n');
  };

  // ───────── page ─────────
  R.inbox = async page => {
    const sub = 'كل طلبات نماذج مواقع القهوة والتغليف والضيافة في مكان واحد: وزّعها، تابعها، وحوّلها لعملاء.';
    page.innerHTML = `<header class="ph"><div><h1>الطلبات الواردة</h1><p>${sub}</p></div></header><div class="ldbox"><div class="loading"><span></span></div></div>`;
    const box = OS.$('.ldbox', page);
    try { await Promise.all([L.load(), OS.store.ensure(['market', 'company'])]); }
    catch (e) { box.innerHTML = `<div class="empty bad"><p>${h(OS.errText(e))}</p></div>`; return; }
    let site = OS.local.get('ld-site', ''), st = OS.local.get('ld-st', 'open'), q = '';
    const draw = () => {
      const rows = L.rows;
      const bySite = s => rows.filter(x => !s || x.site === s);
      const inSt = x => st === 'all' || (st === 'open' ? ['new', 'working'].includes(x.lead_status) : x.lead_status === st);
      const ql = q.toLowerCase();
      const list = bySite(site).filter(inSt).filter(x => !ql || [x.name, x.contact, x.notes, ...Object.values(D(x))].join(' ').toLowerCase().includes(ql));
      const cnt = s => bySite(s).filter(x => x.lead_status === 'new').length;
      const stc = k => bySite(site).filter(x => k === 'all' || (k === 'open' ? ['new', 'working'].includes(x.lead_status) : x.lead_status === k)).length;
      box.innerHTML = `<div class="lbar">
          <div class="fchips lsites">${[['', 'كل المواقع', 'grid'], ...Object.entries(SITES).map(([k, [n, ic]]) => [k, n, ic])].map(([k, n, ic]) => `<button data-site="${k}" class="${k === site ? 'on' : ''}">${OS.icon(ic, 'sm')}${h(n)}${cnt(k) ? `<em>${cnt(k)}</em>` : ''}</button>`).join('')}</div>
          <label class="lsearch">${OS.icon('search', 'sm')}<input class="inp" id="ld-q" placeholder="ابحث بالاسم أو الشركة أو المنتج" value="${h(q)}"></label>
        </div>
        <div class="tabs lst8" role="tablist">${[['open', 'المفتوحة'], ['new', 'جديد'], ['working', 'قيد المتابعة'], ['done', 'تم'], ['rejected', 'غير مناسب'], ['all', 'الكل']].map(([k, n]) => `<button data-st="${k}" class="${k === st ? 'on' : ''}">${n} <small>${stc(k)}</small></button>`).join('')}</div>
        ${list.length ? `<div class="card lcard"><ul class="llist">${list.map(m => `<li data-id="${m.id}" class="${m.lead_status === 'new' ? 'isnew' : ''}" tabindex="0">
            ${siteTag(m.site)}
            <div class="lmain"><b>${h(m.name)}${D(m).company ? ` <span class="muted">· ${h(D(m).company)}</span>` : ''}</b><span class="sub">${h(PURPOSE[m.purpose] || '')}${summary(m) ? ' · ' + h(summary(m)) : ''}</span></div>
            <span class="lwhen" title="${h(OS.fmt.datetime(m.created_at))}">${h(OS.fmt.rel(m.created_at))}</span>
            <span class="lwho">${m.assigned_to ? OS.avatar(m.assigned_to, 'xs') : '<span class="nil">—</span>'}</span>
            ${stPill(m.lead_status)}
          </li>`).join('')}</ul></div>`
          : `<div class="empty">${OS.icon('mail')}<h3>${rows.length ? 'لا توجد طلبات هنا' : 'لا توجد طلبات بعد'}</h3><p>${rows.length ? 'غيّر الموقع أو الحالة لرؤية غيرها.' : 'كل طلب يُرسل من نموذج أي موقع من المواقع الثلاثة يظهر هنا تلقائيًا.'}</p></div>`}`;
      const qi = OS.$('#ld-q', box); qi.oninput = () => { q = qi.value.trim(); const pos = qi.selectionStart; draw(); const n = OS.$('#ld-q', box); n.focus(); n.setSelectionRange(pos, pos); };
    };
    box.onclick = e => {
      const s = e.target.closest('[data-site]'); if (s) { site = s.dataset.site; OS.local.set('ld-site', site); return draw(); }
      const t = e.target.closest('[data-st]'); if (t) { st = t.dataset.st; OS.local.set('ld-st', st); return draw(); }
      const li = e.target.closest('li[data-id]'); if (li) open(li.dataset.id, draw);
    };
    box.onkeydown = e => { const li = e.target.closest?.('li[data-id]'); if (li && e.key === 'Enter') open(li.dataset.id, draw); };
    draw();
  };

  // ───────── one request ─────────
  function open(id, redraw) {
    const m = L.rows.find(x => x.id === id); if (!m) return;
    const d = D(m), em = emailOf(m), ph = phoneOf(m);
    const members = OS.meta.members.filter(x => x.active !== false);
    const conv = m.converted_record && OS.store.get(m.converted_record);
    const sh = OS.sheet({
      title: `${PURPOSE[m.purpose] || 'طلب'} · ${m.name}`, wide: true,
      body: `<div class="lhead">${siteTag(m.site)}${stPill(m.lead_status)}<span class="muted sm">${h(OS.fmt.datetime(m.created_at))}</span></div>
        <section class="lsec"><h4>العميل</h4>
          <div class="lwho2"><b>${h(m.name)}</b>${d.company ? `<span>${h(d.company)}</span>` : ''}<span dir="ltr" class="lct">${h(m.contact)}</span>${d.phone && d.phone !== m.contact ? `<span dir="ltr" class="lct">${h(d.phone)}</span>` : ''}<small class="muted">التواصل المفضّل: ${h(VIA[m.via] || m.via)}${d.lang === 'en' ? ' · كتب من النسخة الإنجليزية' : ''}</small></div>
          <div class="lacts">${em ? `<a class="btn sm" href="mailto:${h(em)}?subject=${encodeURIComponent('بخصوص طلبك')}">${OS.icon('mail', 'sm')}بريد</a>` : ''}${ph ? `<a class="btn sm" href="https://wa.me/${digits(ph)}" target="_blank" rel="noopener">${OS.icon('chat', 'sm')}واتساب</a><a class="btn sm ghost" href="tel:+${digits(ph)}">${OS.icon('phone', 'sm')}اتصال</a>` : ''}</div>
          <p class="muted sm">الأزرار تفتح برنامج البريد أو واتساب عندك فقط، ولا يُرسل النظام أي رسالة نيابة عنك.</p>
        </section>
        <section class="lsec"><h4>تفاصيل الطلب</h4>
          ${grouped(m)}
        </section>
        <section class="lsec"><h4>المتابعة</h4>
          <div class="lgrid">
            <label class="fld"><span>الحالة</span><select class="inp" id="ld-s">${Object.entries(STATUS).map(([k, [n]]) => `<option value="${k}"${k === m.lead_status ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
            <label class="fld"><span>المسؤول</span><select class="inp" id="ld-a"${OS.can('view_leads') ? '' : ' disabled'}><option value="">— بدون —</option>${members.map(x => `<option value="${x.id}"${x.id === m.assigned_to ? ' selected' : ''}>${h(x.name || x.email)}</option>`).join('')}</select></label>
          </div>
          <label class="fld"><span>ملاحظة داخلية</span><textarea class="inp" id="ld-n" rows="3" placeholder="ما الذي تم؟ ما الخطوة التالية؟">${h(m.lead_note || '')}</textarea></label>
          <div class="lsave"><button class="btn pri sm" data-a="save">${OS.icon('check', 'sm')}حفظ المتابعة</button></div>
        </section>
        <section class="lsec lconv"><h4>العلاقات التجارية</h4>
          ${conv ? `<p>${OS.icon('check', 'sm')} حُوّل إلى <a href="#/r/${conv.id}">${h(conv.title)}</a>.</p>`
            : m.converted_record ? `<p class="muted sm">حُوّل إلى سجل لم يعد متاحًا لك.</p>`
            : OS.can('create') ? `<p class="muted sm">${m.purpose === 'export' ? 'أضفه كمورد' : 'أضفه كعميل'} في العلاقات التجارية: الشركة وجهة الاتصال ونص الطلب في سجل التواصل، مع السوق ومهمة متابعة. إذا كان موجودًا يُضاف الطلب لملفه.</p><button class="btn sm pri" data-a="conv">${OS.icon('plus', 'sm')}${m.purpose === 'export' ? 'إضافة كمورد' : 'إضافة كعميل'}</button>` : '<p class="muted sm">التحويل يحتاج صلاحية الإضافة.</p>'}
        </section>`,
      onClose: () => redraw()
    });
    sh.el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'save') {
        const btn = e.target.closest('button'); btn.disabled = true;
        const patch = { lead_status: OS.$('#ld-s', sh.el).value, lead_note: OS.$('#ld-n', sh.el).value.trim() || null };
        if (OS.can('view_leads')) patch.assigned_to = OS.$('#ld-a', sh.el).value || null;
        try { await L.save(m.id, patch); OS.toast('حُفظت المتابعة'); sh.close(); } catch (er) { btn.disabled = false; OS.fail(er); }
      }
      if (a === 'conv') { const r = await convert(m); if (r) { sh.close(); OS.go('#/r/' + r.id); } }
    };
  }

  // ───────── request → business network: an existing company or a new one, the request in its log ─────────
  // who sent it: customers for supply / packaging / hospitality / content; a supplier for «عرض للتصدير»
  const relOf = m => m.purpose === 'export' ? 'supplier' : 'customer';
  const RELS = { customer: ['عميل', 'store', 'customer_stage', 'عميل محتمل'], supplier: ['مورد', 'factory', 'supplier_stage', 'مصدر'], partner: ['شريك', 'team', 'partner_stage', 'شريك تجاري'] };
  const tail = s => digits(s).slice(-8);
  // the same person or company already in the system (email, phone, or the same name)
  const matchesOf = m => {
    const em = (emailOf(m) || '').toLowerCase(), ph = tail(phoneOf(m)), d = D(m);
    const names = [d.company, m.name].filter(Boolean).map(OS.norm);
    const out = new Map(), add = (c, why) => { if (c && !c.archived_at && c.type_key === 'company' && !out.has(c.id)) out.set(c.id, { c, why }); };
    OS.store.list('contact').filter(x => !x.archived_at).forEach(x => {
      const xe = String(x.data?.email || '').toLowerCase(), xp = [x.data?.phone, x.data?.whatsapp].map(tail).filter(v => v.length >= 7);
      const co = OS.store.get(F.arr(x.data?.company)[0]);
      if (em && xe === em) add(co, 'نفس البريد عند ' + x.title);
      else if (ph.length >= 7 && xp.includes(ph)) add(co, 'نفس الهاتف عند ' + x.title);
    });
    OS.store.list('company').forEach(c => { if (names.includes(OS.norm(c.title))) add(c, 'نفس الاسم'); });
    return [...out.values()];
  };
  const F = { arr: v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]) };

  async function convert(m) {
    await OS.store.ensure(['company', 'contact', 'market', 'sourcing', 'task']);
    return new Promise(res => {
      OS.F.lists?.();
      const d = D(m), c = country(m), ms = marketsFor(c), deps = myDepts(), found = matchesOf(m);
      const allMk = OS.store.list('market').filter(x => !x.archived_at);
      const dkey = 'ld-dept-' + m.site, dep0 = OS.local.get(dkey, '') || deps[0] || '';
      const due = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
      const sector = d.facility_type || d.business || (m.site === 'hospitality' ? 'ضيافة' : d.cafe ? 'مقاهي' : '');
      let rel = relOf(m), done = false;
      const members = OS.meta.members.filter(x => x.active !== false), who0 = m.assigned_to || OS.meta.me.id;
      const dl = OS.dialog({
        title: 'إضافة إلى العلاقات التجارية', wide: true,
        body: `<div class="cvx">
          ${found.length ? `<div class="cvfound"><b>${OS.icon('alert', 'sm')}قد يكون موجودًا عندكم</b>
            ${found.map((x, i) => `<label class="cvpick"><input type="radio" name="cvw" value="${x.c.id}"${i === 0 ? ' checked' : ''}><span><b>${h(x.c.title)}</b><small class="muted">${h(x.why)}${x.c.data?.country ? ' · ' + h(x.c.data.country) : ''}</small></span><em>أضف الطلب لملفها</em></label>`).join('')}
            <label class="cvpick"><input type="radio" name="cvw" value=""><span><b>شركة جديدة</b><small class="muted">ليست أيًّا مما سبق</small></span></label></div>` : ''}
          <div class="fld"><span class="lbl">نوع العلاقة</span><div class="nrels">${Object.entries(RELS).map(([k, [n, ic]]) => `<label class="nrelck" style="--c:${OS.network?.REL[k]?.color || '#2f7f86'}"><input type="radio" name="cvr" value="${k}"${k === rel ? ' checked' : ''}><span>${OS.icon(ic, 'sm')}${n}</span></label>`).join('')}</div></div>
          <div class="cvnew">
            <div class="lgrid">
              <label class="fld"><span>اسم الشركة أو العميل</span><input class="inp" id="cv-t" value="${h(d.company || m.name)}"></label>
              <label class="fld"><span>الدولة</span><input class="inp" id="cv-c" list="countries-dl" value="${h(c)}"></label>
              <label class="fld"><span>القطاع</span><input class="inp" id="cv-s" value="${h(sector)}" placeholder="مثال: فنادق، مقاهي"></label>
              <label class="fld"><span>القسم</span><select class="inp" id="cv-d">${deps.map(id => `<option value="${id}"${id === dep0 ? ' selected' : ''}>${h(OS.dept(id)?.name || '')}</option>`).join('')}</select></label>
            </div>
          </div>
          <div class="lgrid">
            <label class="fld"><span>السوق</span><select class="inp" id="cv-m"><option value="">— بدون ربط —</option>${allMk.map(x => `<option value="${x.id}"${ms[0]?.id === x.id ? ' selected' : ''}>${h(x.title)}${x.data?.country ? ' · ' + h(x.data.country) : ''}</option>`).join('')}</select></label>
            <label class="fld"><span>المسؤول</span><select class="inp" id="cv-u">${members.map(x => `<option value="${x.id}"${x.id === who0 ? ' selected' : ''}>${h(x.name || x.email)}</option>`).join('')}</select></label>
          </div>
          <div class="cvopts">
            <label class="ck"><input type="checkbox" id="cv-k" checked> مهمة متابعة يوم <input class="inp sm" type="date" id="cv-due" value="${due}"></label>
            <label class="ck cvo"><input type="checkbox" id="cv-o"${m.purpose === 'supply' ? ' checked' : ''}> طلب توريد بتفاصيل الطلب</label>
          </div>
          <div class="cvsum"><b>سيحدث الآتي</b><ul></ul></div>
        </div>`,
        foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok></button>`,
        onClose: () => { if (!done) res(null); }
      });
      const $ = s => OS.$(s, dl.el);
      const pick = () => OS.$('input[name=cvw]:checked', dl.el)?.value || '';
      const sum = () => {
        rel = OS.$('input[name=cvr]:checked', dl.el).value;
        const ex = pick() && OS.store.get(pick()), n = RELS[rel][0];
        $('.cvnew').hidden = !!ex;
        $('.cvo').hidden = rel !== 'customer';
        const mk = $('#cv-m').value && OS.store.get($('#cv-m').value), who = OS.memberName($('#cv-u').value);
        const li = [
          ex ? `يُضاف الطلب إلى ملف <b>${h(ex.title)}</b>${OS.network && !OS.network.rels(ex).includes(rel) ? ` وتُضاف لها صفة «${n}»` : ''}` : `شركة جديدة <b>${h($('#cv-t').value.trim() || '…')}</b> كـ«${n}» في مرحلة «تواصل»`,
          `جهة اتصال: ${h(m.name)}${emailOf(m) ? ' · ' + h(emailOf(m)) : ''}${phoneOf(m) ? ' · ' + h(phoneOf(m)) : ''}`,
          `نص الطلب كاملًا في «سجل التواصل» بتاريخ ${h(OS.fmt.date(m.created_at))}`,
          mk ? `ربط بسوق <b>${h(mk.title)}</b>` : '',
          `المسؤول: ${h(who)}`,
          $('#cv-k').checked ? `مهمة «متابعة طلب …» يوم ${h(OS.fmt.date($('#cv-due').value))}` : '',
          rel === 'customer' && $('#cv-o').checked ? 'طلب توريد مربوط بالعميل' : '',
          'يصبح الطلب «قيد المتابعة»، ويُغلق تلقائيًا حين يصل العميل إلى آخر مرحلة'
        ].filter(Boolean);
        $('.cvsum ul').innerHTML = li.map(x => `<li>${x}</li>`).join('');
        $('[data-ok]').innerHTML = `${OS.icon('check', 'sm')}${ex ? 'أضف الطلب للملف' : 'إضافة كـ' + n}`;
      };
      dl.el.addEventListener('input', sum); dl.el.addEventListener('change', sum); sum();
      $('[data-c]').onclick = () => dl.close();
      $('[data-ok]').onclick = async e => {
        const exId = pick(), ex = exId && OS.store.get(exId);
        const title = ex ? ex.title : $('#cv-t').value.trim(); if (!title) return OS.toast('اكتب اسم الشركة أو العميل', 'bad');
        const dep = $('#cv-d').value, mk = $('#cv-m').value, owner = $('#cv-u').value || OS.meta.me.id;
        const depts = ex ? (ex._depts?.length ? ex._depts : (dep ? [dep] : null)) : (dep ? [dep] : null); if (dep) OS.local.set(dkey, dep);
        const [rn, , field, role] = RELS[rel], day = m.created_at.slice(0, 10);
        const btn = e.currentTarget; btn.disabled = true;
        try {
          let co;
          if (ex) {
            const rels = F.arr(ex.data?.relations).length || ex.data?.relations ? F.arr(ex.data?.relations) : (OS.network ? OS.network.rels(ex).map(k => RELS[k][0]) : []);
            const patch = {};
            if (!rels.includes(rn)) { patch.relations = [...rels, rn]; if (!ex.data?.[field]) patch[field] = 'تواصل'; }
            if (!ex.data?.last_contact || ex.data.last_contact < day) patch.last_contact = day;
            co = Object.keys(patch).length ? await OS.patchData(ex, patch) : ex;
            if (!co.owner_id) co = await OS.patch(co, { owner_id: owner });
          } else {
            co = await OS.saveRecord({ type_key: 'company', title, owner_id: owner, tags: ['من الموقع'] }, { data: { relations: [rn], [field]: 'تواصل', roles: [role], sector: $('#cv-s').value.trim() || undefined, country: $('#cv-c').value.trim() || undefined, first_contact: day, last_contact: day }, depts });
          }
          // contact: only when this person is not already on the company
          const em = (emailOf(m) || '').toLowerCase(), ph = phoneOf(m), pt = tail(ph);
          const have = OS.store.list('contact').filter(x => F.arr(x.data?.company).includes(co.id)).some(x => (em && String(x.data?.email || '').toLowerCase() === em) || (pt.length >= 7 && [x.data?.phone, x.data?.whatsapp].map(tail).includes(pt)));
          if (!have) await OS.saveRecord({ type_key: 'contact', title: m.name }, { data: { company: co.id, email: emailOf(m) || undefined, phone: ph || undefined, whatsapp: m.via === 'whatsapp' ? ph : undefined }, depts });
          if (mk) { const ls = await OS.links.of(co.id); if (!ls.some(l => l.from_id === mk || l.to_id === mk)) await OS.links.add(mk, co.id, 'related'); }
          // the request itself, dated, in the communication log
          await OS.comments.add(co.id, `طلب من موقع ${SITES[m.site]?.[0] || ''}\n\n${text(m)}`, m.via === 'email' ? 'email' : m.via === 'whatsapp' ? 'whatsapp' : 'note', m.created_at);
          if (rel === 'customer' && $('#cv-o').checked) {
            const op = await OS.saveRecord({ type_key: 'sourcing', title: d.item ? d.item + ' · ' + title : 'طلب ' + title, owner_id: owner, tags: ['من الموقع'] }, { data: { need: text(m), customer: co.id, ...(mk ? { target_market: [mk] } : {}) }, depts });
            await OS.links.add(op.id, co.id, 'related');
          }
          if ($('#cv-k').checked) {
            const dv = $('#cv-due').value;
            const tk = await OS.saveRecord({ type_key: 'task', title: 'متابعة طلب ' + title, owner_id: owner, due_at: dv ? new Date(dv + 'T12:00:00').toISOString() : null }, { depts });
            await OS.links.add(tk.id, co.id, 'task');
          }
          await L.save(m.id, { converted_record: co.id, lead_status: m.lead_status === 'new' ? 'working' : m.lead_status, ...(m.assigned_to || !OS.can('view_leads') ? {} : { assigned_to: owner }) });
          done = true; OS.toast(ex ? 'أُضيف الطلب إلى ' + title : 'أُضيف ' + title + ' كـ' + rn); res(co); dl.close();
        } catch (er) { btn.disabled = false; OS.fail(er); }
      };
    });
  }
})();
