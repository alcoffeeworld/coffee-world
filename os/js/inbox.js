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
        <section class="lsec lconv"><h4>التحويل</h4>
          ${conv ? `<p>${OS.icon('check', 'sm')} حُوّل إلى <a href="#/r/${conv.id}">${h(conv.title)}</a>.</p>`
            : m.converted_record ? `<p class="muted sm">حُوّل إلى سجل لم يعد متاحًا لك.</p>`
            : OS.can('create') ? `<p class="muted sm">أنشئ من هذا الطلب: شركة «عميل محتمل» مع جهة اتصال، مربوطة بسوق دولتها، ومعها فرصة ومهمة متابعة إذا أردت.</p><button class="btn sm" data-a="conv">${OS.icon('swap', 'sm')}تحويل لعميل محتمل</button>` : '<p class="muted sm">التحويل يحتاج صلاحية الإضافة.</p>'}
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

  // ───────── request → prospect (company + contact), market link, opportunity, follow-up task ─────────
  function convert(m) {
    return new Promise(res => {
      OS.F.lists?.();
      const d = D(m), c = country(m), ms = marketsFor(c), deps = myDepts();
      const allMk = OS.store.list('market').filter(x => !x.archived_at);
      const dkey = 'ld-dept-' + m.site, dep0 = OS.local.get(dkey, '') || deps[0] || '';
      const due = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
      let done = false;
      const dl = OS.dialog({
        title: 'تحويل لعميل محتمل', wide: true,
        body: `<div class="lgrid">
            <label class="fld"><span>اسم الشركة أو العميل</span><input class="inp" id="cv-t" value="${h(d.company || m.name)}"></label>
            <label class="fld"><span>الدولة</span><input class="inp" id="cv-c" list="countries-dl" value="${h(c)}"></label>
            <label class="fld"><span>القسم</span><select class="inp" id="cv-d">${deps.map(id => `<option value="${id}"${id === dep0 ? ' selected' : ''}>${h(OS.dept(id)?.name || '')}</option>`).join('')}</select></label>
            <label class="fld"><span>السوق</span><select class="inp" id="cv-m"><option value="">— بدون ربط —</option>${allMk.map(x => `<option value="${x.id}"${ms[0]?.id === x.id ? ' selected' : ''}>${h(x.title)}${x.data?.country ? ' · ' + h(x.data.country) : ''}</option>`).join('')}</select></label>
          </div>
          <div class="cvopts">
            <label class="ck"><input type="checkbox" checked disabled> شركة بدور «عميل محتمل» + جهة اتصال (${h(m.name)})</label>
            <label class="ck"><input type="checkbox" id="cv-o"${m.purpose === 'supply' || m.purpose === 'export' ? ' checked' : ''}> فرصة توريد بتفاصيل الطلب</label>
            <label class="ck"><input type="checkbox" id="cv-k" checked> مهمة متابعة</label>
            <div class="lgrid cvtask">
              <label class="fld"><span>مسؤول المتابعة</span><select class="inp" id="cv-u">${OS.meta.members.filter(x => x.active !== false).map(x => `<option value="${x.id}"${x.id === (m.assigned_to || OS.meta.me.id) ? ' selected' : ''}>${h(x.name || x.email)}</option>`).join('')}</select></label>
              <label class="fld"><span>موعد المتابعة</span><input class="inp" type="date" id="cv-due" value="${due}"></label>
            </div>
          </div>
          ${ms.length ? '' : c ? `<p class="muted sm">لا يوجد سوق بدولة «${h(c)}» بعد؛ يمكنك اختيار سوق آخر أو إضافته لاحقًا من الخريطة.</p>` : ''}`,
        foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>${OS.icon('swap', 'sm')}تحويل</button>`,
        onClose: () => { if (!done) res(null); }
      });
      OS.$('#cv-k', dl.el).onchange = e => { OS.$('.cvtask', dl.el).hidden = !e.target.checked; };
      OS.$('[data-c]', dl.el).onclick = () => dl.close();
      OS.$('[data-ok]', dl.el).onclick = async e => {
        const title = OS.$('#cv-t', dl.el).value.trim(); if (!title) return OS.toast('اكتب اسم الشركة أو العميل', 'bad');
        const cn = OS.$('#cv-c', dl.el).value.trim(), dep = OS.$('#cv-d', dl.el).value, mk = OS.$('#cv-m', dl.el).value;
        const depts = dep ? [dep] : null; if (dep) OS.local.set(dkey, dep);
        const btn = e.currentTarget; btn.disabled = true;
        try {
          const note = text(m);
          const co = await OS.saveRecord({ type_key: 'company', title, tags: ['من الموقع'] }, { data: { roles: ['عميل محتمل'], relations: ['عميل'], customer_stage: 'تواصل', sector: D(m).business || D(m).facility_type || (m.site === 'hospitality' ? 'ضيافة' : m.site === 'packaging' ? undefined : D(m).cafe ? 'مقاهي' : undefined), country: cn || undefined, notes: note, first_contact: m.created_at.slice(0, 10), last_contact: m.created_at.slice(0, 10) }, depts });
          const ph = phoneOf(m);
          await OS.saveRecord({ type_key: 'contact', title: m.name }, { data: { company: co.id, email: emailOf(m) || undefined, phone: ph || undefined, whatsapp: m.via === 'whatsapp' ? ph : undefined }, depts });
          if (mk) await OS.links.add(mk, co.id, 'related');
          if (OS.$('#cv-o', dl.el).checked) {
            const op = await OS.saveRecord({ type_key: 'sourcing', title: d.item ? d.item + ' · ' + title : 'طلب ' + title, tags: ['من الموقع'] }, { data: { need: note, ...(mk ? { target_market: [mk] } : {}) }, depts });
            await OS.links.add(op.id, co.id, 'related');
          }
          if (OS.$('#cv-k', dl.el).checked) {
            const dv = OS.$('#cv-due', dl.el).value;
            const tk = await OS.saveRecord({ type_key: 'task', title: 'متابعة طلب ' + title, owner_id: OS.$('#cv-u', dl.el).value || OS.meta.me.id, due_at: dv ? new Date(dv + 'T12:00:00').toISOString() : null }, { depts });
            await OS.links.add(tk.id, co.id, 'task');
          }
          await L.save(m.id, { converted_record: co.id, lead_status: m.lead_status === 'new' ? 'working' : m.lead_status, ...(m.assigned_to || !OS.can('view_leads') ? {} : { assigned_to: OS.meta.me.id }) });
          done = true; OS.toast('تم التحويل: ' + title); res(co); dl.close();
        } catch (er) { btn.disabled = false; OS.fail(er); }
      };
    });
  }
})();
