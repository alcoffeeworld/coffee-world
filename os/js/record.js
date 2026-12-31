/* Coffee OS: records (dynamic form, quick create, picker, detail page, comparison, landed cost) */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, F = () => OS.F;
  const DATED = ['task', 'request', 'sourcing', 'sample', 'quotation'];

  // ───────── dynamic form ─────────
  OS.mountForm = (box, typeKey, rec, defs = {}) => {
    const T = OS.type(typeKey), v = rec || {}, isNew = !rec;
    let catId = v.category_id ?? defs.category_id ?? null;
    const depts0 = rec ? (v._depts || []) : (defs.depts || []);
    const dated = DATED.includes(typeKey);
    const catOptions = () => OS.activeDepts().map(d => {
      const opts = []; const walk = (p, depth) => OS.catChildren(p, d.id).forEach(c => { opts.push(`<option value="${c.id}"${c.id === catId ? ' selected' : ''}>${'  '.repeat(depth)}${h(c.name)}</option>`); walk(c.id, depth + 1); });
      walk(null, 0); return opts.length ? `<optgroup label="${h(d.name)}">${opts.join('')}</optgroup>` : '';
    }).join('');
    box.innerHTML = `<div class="rform">
      <div class="fld"><label for="rf-title">الاسم<b class="req">*</b></label><input class="inp lg" id="rf-title" value="${h(v.title || defs.title || '')}" maxlength="300" autocomplete="off" required><div class="dupw" aria-live="polite"></div></div>
      <details class="langs"${v.title_en || v.title_zh ? ' open' : ''}><summary>الاسم بالإنجليزية والصينية</summary><div class="row2">
        <label class="fld"><span>English</span><input class="inp" id="rf-en" dir="ltr" value="${h(v.title_en || '')}"></label>
        <label class="fld"><span>中文</span><input class="inp" id="rf-zh" dir="ltr" lang="zh" value="${h(v.title_zh || '')}"></label></div></details>
      <div class="row2">
        <label class="fld"><span>الحالة</span><select class="inp sel" id="rf-status">${OS.statusesOf(typeKey).map(s => `<option value="${s.id}"${s.id === (v.status_id || defs.status_id) ? ' selected' : ''}>${h(s.name)}${s.needs_approval ? ' (يحتاج اعتماد)' : ''}</option>`).join('')}</select></label>
        <label class="fld"><span>المسؤول</span><select class="inp sel" id="rf-owner"><option value="">—</option>${OS.meta.members.filter(m => m.active || m.id === v.owner_id).map(m => `<option value="${m.id}"${m.id === (v.owner_id ?? defs.owner_id ?? (isNew && !(typeKey === 'request' && OS.meta.coord) ? OS.meta.me.id : null)) ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select></label>
      </div>
      ${T.has_category ? `<label class="fld"><span>التصنيف</span><select class="inp sel" id="rf-cat"><option value="">بدون تصنيف</option>${catOptions()}</select><small>حقول التصنيف وفروعه تظهر تلقائيًا.</small></label>` : ''}
      <div class="fld"><span class="lbl">الأقسام</span><div class="checks" id="rf-depts">${OS.activeDepts().map(d => `<label class="ck"><input type="checkbox" value="${d.id}"${depts0.includes(d.id) ? ' checked' : ''}><span><i class="dot" style="--c:${h(d.color)}"></i>${h(d.name)}</span></label>`).join('')}</div><small>يمكن أن يتبع السجل أكثر من قسم.</small></div>
      <div class="row2">
        <label class="fld"><span>الأولوية</span><select class="inp sel" id="rf-pri">${Object.entries(OS.PRI).map(([k, p]) => `<option value="${k}"${+k === (v.priority || defs.priority || 2) ? ' selected' : ''}>${p[0]}</option>`).join('')}</select></label>
        <label class="fld"><span>${dated ? 'تاريخ الاستحقاق' : 'تاريخ المتابعة'}</span><input class="inp" type="date" id="rf-due" value="${h((v.due_at || defs.due_at || '').slice(0, 10))}"></label>
      </div>
      ${dated ? `<label class="fld"><span>تاريخ البداية</span><input class="inp" type="date" id="rf-start" value="${h((v.start_at || defs.start_at || '').slice(0, 10))}"></label>` : ''}
      <label class="fld"><span>الوسوم</span><input class="inp" id="rf-tags" value="${h((v.tags || defs.tags || []).join('، '))}" placeholder="افصل بينها بفاصلة"></label>
      <div class="cf"></div>
    </div>`;
    const cf = OS.$('.cf', box);
    let carry = { ...(v.data || {}), ...(v._secure || {}), ...(defs.data || {}) };
    const drawFields = () => {
      OS.fieldsFor(typeKey, catId).forEach(f => { const val = F().read(f, cf); if (val !== undefined) carry[f.key] = val; });
      const fs = OS.fieldsFor(typeKey, catId);
      const base = fs.filter(f => !f.category_id), byCat = OS.catPath(catId).map(c => [c, fs.filter(f => f.category_id === c.id)]).filter(x => x[1].length);
      cf.innerHTML = (base.length ? `<h4 class="fh">بيانات ${h(T.name)}</h4><div class="fgrid">${base.map(f => F().input(f, carry[f.key])).join('')}</div>` : '')
        + byCat.map(([c, list]) => `<h4 class="fh">${OS.icon('folder', 'sm')}حقول «${h(c.name)}»</h4><div class="fgrid">${list.map(f => F().input(f, carry[f.key])).join('')}</div>`).join('');
      F().bind(cf);
    };
    drawFields();
    const cs = OS.$('#rf-cat', box); if (cs) cs.onchange = () => { catId = cs.value || null; drawFields(); };
    // duplicate hint
    const tIn = OS.$('#rf-title', box), dup = OS.$('.dupw', box);
    const checkDup = () => {
      const n = OS.norm(tIn.value); if (n.length < 3) { dup.innerHTML = ''; return; }
      const hits = OS.store.list(typeKey, { archived: true }).filter(r => r.id !== v.id && (OS.norm(r.title) === n || OS.norm(r.title_en) === n || (n.length > 4 && OS.norm(r.title).includes(n)))).slice(0, 3);
      dup.innerHTML = hits.length ? `<div class="warnbox">${OS.icon('alert')}<span>سجلات مشابهة موجودة: ${hits.map(r => `<a href="#/r/${r.id}" target="_blank">${h(r.title)} <small>${h(r.code)}</small></a>`).join('، ')}. تأكد أنك لا تكرر نفس السجل.</span></div>` : '';
    };
    tIn.addEventListener('input', OS.debounce(checkDup, 250)); checkDup();

    return {
      collect() {
        const errors = [];
        const title = tIn.value.trim(); if (!title) errors.push('الاسم مطلوب');
        const base = {
          title, title_en: OS.$('#rf-en', box).value.trim(), title_zh: OS.$('#rf-zh', box).value.trim(),
          status_id: OS.$('#rf-status', box).value || null, owner_id: OS.$('#rf-owner', box).value || null,
          priority: +OS.$('#rf-pri', box).value, due_at: OS.$('#rf-due', box).value ? new Date(OS.$('#rf-due', box).value + 'T12:00').toISOString() : null,
          tags: OS.$('#rf-tags', box).value.split(/[,،]/).map(s => s.trim()).filter(Boolean)
        };
        if (OS.$('#rf-start', box)) base.start_at = OS.$('#rf-start', box).value ? new Date(OS.$('#rf-start', box).value + 'T09:00').toISOString() : null;
        if (T.has_category) base.category_id = catId;
        const data = {}, secure = {};
        OS.fieldsFor(typeKey, catId).forEach(f => {
          const val = F().read(f, cf); const er = F().validate(f, val); if (er) errors.push(er);
          (f.sensitive ? secure : data)[f.key] = val;
        });
        const depts = OS.$$('#rf-depts input:checked', box).map(x => x.value);
        return { base, data, secure, depts, errors };
      },
      snapshot() { const c = this.collect(); return { ...c.base, data: { ...c.data, ...c.secure }, depts: c.depts }; }
    };
  };

  // ───────── quick create (side sheet, with drafts) ─────────
  OS.quickCreate = (typeKey, defs = {}) => new Promise(res => {
    const T = OS.type(typeKey);
    if (!OS.can('create')) { OS.toast('لا تملك صلاحية الإضافة', 'bad'); return res(null); }
    const dkey = 'draft:' + typeKey, draft = OS.local.get(dkey, null);
    const useDraft = draft && !defs.title && !defs.noDraft;
    let saved = null;
    const sh = OS.sheet({
      title: 'إضافة ' + T.name, body: `${useDraft ? `<div class="infobox">${OS.icon('note')}<span>تمت استعادة مسودة غير محفوظة.</span><button class="link sm" data-discard>تجاهلها</button></div>` : ''}<div class="formbox"></div>`,
      foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn ghost" data-open>حفظ وفتح</button><button class="btn pri" data-ok>حفظ</button>`,
      onClose: () => res(saved)
    });
    const box = OS.$('.formbox', sh.el);
    const seed = useDraft ? { ...defs, title: draft.title, title_en: draft.title_en, title_zh: draft.title_zh, status_id: draft.status_id, owner_id: draft.owner_id, priority: draft.priority, due_at: draft.due_at, start_at: draft.start_at, tags: draft.tags, category_id: draft.category_id, depts: draft.depts, data: draft.data } : defs;
    let form;
    (async () => {
      const refT = F().refTypes(OS.fieldsAllForType(typeKey));
      await OS.store.ensure([typeKey, ...refT]);
      form = OS.mountForm(box, typeKey, null, seed);
      const saveDraft = OS.debounce(() => { if (saved || sh.closed) return; try { const s = form.snapshot(); if (s.title) OS.local.set(dkey, s); } catch { } }, 500);
      box.addEventListener('input', saveDraft); box.addEventListener('change', saveDraft);
    })();
    const disc = OS.$('[data-discard]', sh.el); if (disc) disc.onclick = () => { OS.local.del(dkey); disc.closest('.infobox').remove(); form = OS.mountForm(box, typeKey, null, defs); };
    OS.$('[data-c]', sh.el).onclick = () => sh.close();
    const go = async open => {
      if (!form) return;
      const c = form.collect();
      if (c.errors.length) return OS.toast(c.errors[0], 'bad');
      const exact = OS.store.list(typeKey, { archived: true }).find(r => OS.norm(r.title) === OS.norm(c.base.title));
      if (exact && ['company', 'product', 'contact', 'market', 'source'].includes(typeKey) && !await OS.confirm(`يوجد ${T.name} باسم «${exact.title}» (${exact.code}). هل تريد إنشاء سجل جديد رغم ذلك؟`, { ok: 'إنشاء رغم ذلك' })) return;
      const btns = OS.$$('.ovf .btn', sh.el); btns.forEach(b => b.disabled = true);
      try {
        saved = await OS.saveRecord({ type_key: typeKey, ...c.base }, { data: c.data, secure: c.secure, depts: c.depts });
        if (defs.linkTo) await OS.links.add(defs.linkTo.from === 'new' ? saved.id : defs.linkTo.from, defs.linkTo.to === 'new' ? saved.id : defs.linkTo.to, defs.linkTo.kind);
        OS.local.del(dkey); OS.toast('تمت الإضافة: ' + saved.code);
        sh.close(); if (open) OS.go('#/r/' + saved.id);
      } catch (e) { OS.fail(e); btns.forEach(b => b.disabled = false); }
    };
    OS.$('[data-ok]', sh.el).onclick = () => go(false);
    OS.$('[data-open]', sh.el).onclick = () => go(true);
  });

  OS.editRecord = r => new Promise(res => {
    const T = OS.type(r.type_key); let done = false;
    const sh = OS.sheet({ title: 'تعديل ' + T.name + ' · ' + r.code, body: '<div class="formbox"></div>', foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ التغييرات</button>', onClose: () => res(done) });
    const form = OS.mountForm(OS.$('.formbox', sh.el), r.type_key, r);
    OS.$('[data-c]', sh.el).onclick = () => sh.close();
    OS.$('[data-ok]', sh.el).onclick = async e => {
      const c = form.collect(); if (c.errors.length) return OS.toast(c.errors[0], 'bad');
      e.target.disabled = true;
      try { await OS.saveRecord({ id: r.id, ...c.base }, { data: c.data, secure: c.secure, depts: c.depts }); done = true; OS.toast('تم الحفظ'); sh.close(); }
      catch (er) { OS.fail(er); e.target.disabled = false; }
    };
  });

  // ───────── record picker (link existing or create new) ─────────
  OS.pickRecord = ({ type = null, exclude = [], title } = {}) => new Promise(async res => {
    let t = type || 'product', done = false;
    const types = type ? [OS.type(type)] : OS.activeTypes();
    await OS.store.ensure(types.map(x => x.key));
    const d = OS.dialog({
      title: title || ('اختيار ' + (type ? OS.type(type).name : 'سجل')), wide: false,
      body: `${type ? '' : `<div class="tabs sm">${types.map(x => `<button data-t="${x.key}"${x.key === t ? ' class="on"' : ''}>${h(x.name_plural)}</button>`).join('')}</div>`}
        <label class="srch big">${OS.icon('search')}<input type="search" id="pk-q" placeholder="ابحث بالاسم أو الرمز" autofocus></label><ul class="pick"></ul>`,
      foot: OS.can('create') ? `<button class="btn ghost" data-quick>${OS.icon('note')}<span>تدوين سريع</span></button><button class="btn ghost" data-new>${OS.icon('plus')}<span>إنشاء جديد</span></button>` : '',
      onClose: () => { if (!done) res(null); }
    });
    let list = OS.$('.pick', d.el), qi = OS.$('#pk-q', d.el);
    // quick note: a name, a link and a short description, saved in one step and linked right away
    const quick = () => {
      const T = OS.type(t), body = list.parentElement, old = body.innerHTML;
      const ft = OS.$('[data-quick]', d.el).parentElement; ft.hidden = true;
      body.innerHTML = `<form class="qnote" novalidate><p class="qnh">${OS.icon('note')}<span>تدوين سريع لـ${h(T.name)}: الاسم والرابط ونبذة قصيرة، وتكمل باقي التفاصيل لاحقًا.</span></p>
        <label class="fld"><span>الاسم</span><input class="inp" id="qn-t" required value="${h(qi.value.trim())}"></label>
        <label class="fld"><span>الرابط</span><input class="inp" id="qn-u" type="url" dir="ltr" inputmode="url" placeholder="https://"></label>
        <label class="fld"><span>نبذة</span><textarea class="inp" id="qn-d" rows="3" maxlength="600" placeholder="سطر أو سطرين: ما هو، ولماذا يهمنا"></textarea></label>
        <div class="qna"><button type="button" class="btn ghost" data-back>رجوع</button><button class="btn pri" data-qs>${OS.icon('check')}حفظ وربط</button></div></form>`;
      setTimeout(() => OS.$('#qn-t', d.el).focus(), 40);
      OS.$('[data-back]', d.el).onclick = () => {
        body.innerHTML = old; ft.hidden = false;
        list = OS.$('.pick', d.el); qi = OS.$('#pk-q', d.el); qi.oninput = draw; draw();
      };
      OS.$('.qnote', d.el).onsubmit = async e => {
        e.preventDefault();
        const title = OS.$('#qn-t', d.el).value.trim(), url = OS.$('#qn-u', d.el).value.trim(), note = OS.$('#qn-d', d.el).value.trim();
        if (!title) return OS.toast('اكتب الاسم', 'bad');
        if (url && !/^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(url)) return OS.toast('الرابط يجب أن يبدأ بـ https://', 'bad');
        const fs = OS.fieldsAllForType(t).filter(f => !f.archived_at), uf = fs.find(f => f.kind === 'url'), df = fs.find(f => f.kind === 'longtext');
        const data = {};
        if (url && uf) data[uf.key] = uf.config?.multi ? [url] : url;
        const txt = [note, url && !uf ? url : ''].filter(Boolean).join('\n');
        if (txt && df) data[df.key] = txt;
        const depts = OS.meta.deptMembers.filter(x => x.member_id === OS.meta.me.id && x.role !== 'viewer').map(x => x.department_id);
        const btn = OS.$('[data-qs]', d.el); btn.disabled = true;
        try {
          const r = await OS.saveRecord({ type_key: t, title, tags: ['تدوين سريع'] }, { data, depts: depts.length ? depts : null });
          done = true; OS.toast('تم التدوين والربط'); res(r); d.close();
        } catch (er) { btn.disabled = false; OS.fail(er); }
      };
    };
    const draw = () => {
      const n = OS.norm(qi.value);
      const rs = OS.store.list(t).filter(r => !exclude.includes(r.id) && (!n || OS.norm([r.title, r.title_en, r.title_zh, r.code].join(' ')).includes(n))).sort(OS.by('title')).slice(0, 60);
      list.innerHTML = rs.map(r => `<li><button data-id="${r.id}"><b>${h(r.title)}</b><span class="code">${h(r.code)}</span>${OS.pill(r.status_id)}</button></li>`).join('') || `<li class="empty sm"><p>لا نتائج${qi.value ? ' لـ«' + h(qi.value) + '»' : ''}.</p></li>`;
    };
    qi.oninput = draw; draw();
    d.el.onclick = async e => {
      if (e.target.closest('[data-quick]')) return quick();
      const tb = e.target.closest('[data-t]'); if (tb) { t = tb.dataset.t; OS.$$('[data-t]', d.el).forEach(b => b.classList.toggle('on', b === tb)); return draw(); }
      const b = e.target.closest('.pick [data-id]'); if (b) { done = true; res(OS.store.get(b.dataset.id)); d.close(); }
      if (e.target.closest('[data-new]')) { const r = await OS.quickCreate(t, { title: qi.value.trim(), noDraft: true }); if (r) { done = true; res(r); d.close(); } }
    };
  });

  // ───────── activity text ─────────
  const ACT = { delete: 'حذف السجل نهائيًا', escalate: 'صعّد للإدارة', publish: 'اعتمد إصدارًا من الإجراء', reviewer: 'غيّر المراجع', accountable: 'غيّر صاحب القرار', profile: 'حدّث الملف التشغيلي', create: 'أنشأ السجل', update: 'عدّل البيانات', status: 'غيّر الحالة', owner: 'غيّر المسؤول', move: 'نقل التصنيف', archive: 'أرشف السجل', restore: 'استعاد السجل', link: 'أضاف ربطًا', unlink: 'أزال ربطًا', file: 'أرفق ملفًا', update_costs: 'عدّل بيانات التكلفة', move_category: 'نقل تصنيفًا' };
  OS.actText = (a, typeKey) => {
    const d = a.detail || {}; let s = ACT[a.action] || a.action;
    if (a.action === 'status') s += ` من «${h(d.from || '—')}» إلى «${h(d.to || '—')}»` + (d.approval ? ' <span class="tag ok">اعتماد</span>' : '');
    else if (a.action === 'owner' || a.action === 'reviewer' || a.action === 'accountable') s += ` إلى ${h(d.to || 'لا أحد')}`;
    else if (a.action === 'move') s += ` إلى «${h(d.to || 'بدون تصنيف')}»`;
    else if (a.action === 'link' || a.action === 'unlink') s += `: ${h(OS.LINK_KINDS[d.kind] || d.kind)} «${h(d.to || '')}»`;
    else if (a.action === 'file') s += ` «${h(d.file || '')}»`;
    else if (a.action === 'publish') s += ` <span class="tag ok">الإصدار ${h(d.version)}</span>${d.note ? ' · ' + h(d.note) : ''}`;
    else if (a.action === 'move_category') s += ` «${h(d.category || '')}»`;
    else if ((a.action === 'update' || a.action === 'update_costs') && d.fields?.length) { const fs = OS.meta.fields.filter(f => f.type_key === (typeKey || a.type_key)); s += ': ' + d.fields.map(k => h(fs.find(f => f.key === k)?.label || ({ _checklist: 'قائمة التحقق', _landed: 'حساب التكلفة الواصلة', suppliers: 'الموردون', _comms: 'سجل التواصل' })[k] || k.replace(/^_/, ''))).join('، '); }
    else if (a.action === 'create' && d.code) s += ` <span class="code">${h(d.code)}</span>`;
    return s;
  };

  // ───────── record page ─────────
  const TABS = {
    product: [['overview', 'نظرة عامة'], ['specs', 'المواصفات'], ['suppliers', 'الموردون'], ['quotes', 'عروض الأسعار'], ['samples', 'العينات'], ['tasks', 'المهام'], ['files', 'المستندات'], ['activity', 'النشاط']],
    company: [['overview', 'نظرة عامة'], ['contacts', 'جهات الاتصال'], ['cproducts', 'المنتجات'], ['quotes', 'عروض الأسعار'], ['samples', 'العينات'], ['comms', 'سجل التواصل'], ['tasks', 'المهام'], ['files', 'المستندات'], ['activity', 'النشاط']],
    sourcing: [['overview', 'نظرة عامة'], ['ssuppliers', 'الموردون'], ['quotes', 'عروض الأسعار'], ['samples', 'العينات'], ['landed', 'التكلفة الواصلة'], ['tasks', 'المهام'], ['files', 'المستندات'], ['activity', 'النشاط']],
    task: [['overview', 'نظرة عامة'], ['files', 'المستندات'], ['activity', 'النشاط']],
    request: [['overview', 'نظرة عامة'], ['tasks', 'المهام'], ['files', 'المستندات'], ['activity', 'النشاط']],
    contact: [['overview', 'نظرة عامة'], ['comms', 'سجل التواصل'], ['tasks', 'المهام'], ['files', 'المستندات'], ['activity', 'النشاط']]
  };
  const DEFAULT_TABS = [['overview', 'نظرة عامة'], ['links', 'الروابط'], ['tasks', 'المهام'], ['files', 'المستندات'], ['activity', 'النشاط']];

  OS.routes.r = async (page, rt) => {
    const id = rt.args[0];
    let r = await OS.store.fetch(id);
    if (!r) { page.innerHTML = `<div class="empty">${OS.icon('lock')}<h3>السجل غير متاح</h3><p>قد يكون غير موجود أو ليست لديك صلاحية رؤيته.</p><a class="btn ghost" href="#/overview">العودة</a></div>`; return; }
    const T = OS.type(r.type_key);
    const refT = F().refTypes(OS.fieldsAllForType(r.type_key));
    await OS.store.ensure([r.type_key, 'company', 'product', 'task', ...refT]);
    r = OS.store.get(id);
    const extra = (OS.extraTabs?.[r.type_key] || []).filter(t => !t[2] || t[2]());
    const base0 = OS.typeTabs?.[r.type_key] || TABS[r.type_key] || DEFAULT_TABS;
    const tabs = extra.length ? [base0[0], ...extra.map(t => [t[0], t[1]]), ...base0.slice(1)] : base0;
    let tab = tabs.some(t => t[0] === rt.args[1]) ? rt.args[1] : 'overview';
    const canEdit = OS.can('edit') || r.owner_id === OS.meta.me.id || r.created_by === OS.meta.me.id;
    const listRoute = { product: 'catalog', company: 'companies', market: 'markets', source: 'markets', sourcing: 'sourcing', quotation: 'sourcing', sample: 'sourcing', task: 'tasks', request: 'operations' }[r.type_key] || 't/' + r.type_key;

    const head = () => {
      r = OS.store.get(id);
      const st = OS.status(r.status_id);
      return `<nav class="crumbs"><a href="#/${listRoute}">${h(T.name_plural)}</a>${OS.icon('chev', 'sm')}<span class="code">${h(r.code)}</span></nav>
      <header class="rhead">
        <div class="ricon">${OS.icon(T.icon)}</div>
        <div class="rtitle"><h1>${h(r.title)}</h1>${r.title_en || r.title_zh ? `<p class="alt"><span dir="ltr">${h(r.title_en)}</span>${r.title_zh ? `<span lang="zh">${h(r.title_zh)}</span>` : ''}</p>` : ''}
          <div class="rmeta">
            ${r.type_key === 'company' && OS.network ? OS.network.chips(r) : `<button class="pillbtn" data-h="status" ${canEdit ? '' : 'disabled'} style="--c:${h(st?.color || '#8a8273')}"><span class="dot"></span>${h(st?.name || 'بدون حالة')}${canEdit ? OS.icon('chevd', 'sm') : ''}</button>`}
            <button class="metabtn" data-h="owner" ${canEdit ? '' : 'disabled'}>${r.owner_id ? OS.avatar(r.owner_id, 'xs') + h(OS.memberName(r.owner_id)) : OS.icon('user', 'sm') + 'بدون مسؤول'}</button>
            <span class="pri" style="--c:${OS.PRI[r.priority]?.[1]}">${OS.icon('flag')}${OS.PRI[r.priority]?.[0]}</span>
            ${r.due_at ? `<span class="${OS.isOverdue(r) ? 'late' : 'muted'}">${OS.icon('clock', 'sm')}${OS.fmt.date(r.due_at)}</span>` : ''}
            ${r.category_id ? `<a class="crumb" href="#/categories/${r.category_id}">${OS.icon('folder', 'sm')}${h(OS.catPathText(r.category_id))}</a>` : ''}
            ${r._depts.map(d => { const x = OS.dept(d); return x ? `<a class="chip" href="#/d/${x.id}" style="--c:${h(x.color)}">${h(x.name)}</a>` : ''; }).join('')}
            ${['company', 'contact'].includes(r.type_key) ? (OS.channels(r.data) ? `<span class="oc-rec">${OS.channels(r.data)}${canEdit ? `<button class="oc-x" data-h="chan" aria-label="تعديل التواصل الرسمي" data-tip="تعديل التواصل الرسمي">${OS.icon('edit')}</button>` : ''}</span>` : canEdit ? `<button class="metabtn" data-h="chan">${OS.icon('mail', 'sm')}إضافة التواصل الرسمي</button>` : '') : ''}
            ${(r.tags || []).map(t => `<span class="tag">#${h(t)}</span>`).join('')}
            ${r.archived_at ? '<span class="tag warn">مؤرشف</span>' : ''}
          </div>
        </div>
        <div class="ract">${canEdit ? `<button class="btn ghost" data-h="edit">${OS.icon('edit')}<span>تعديل</span></button>` : ''}<button class="btn ghost icon" data-h="more" aria-label="المزيد">${OS.icon('more')}</button></div>
      </header>`;
    };
    page.innerHTML = `<div class="rec"><div class="rh"></div><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" data-tab="${k}">${l}</button>`).join('')}</div><div class="tabc" role="tabpanel"></div></div>`;
    const tc = OS.$('.tabc', page);
    const drawHead = () => { OS.$('.rh', page).innerHTML = head(); };
    const show = async k => {
      tab = k; history.replaceState(null, '', '#/r/' + id + (k === 'overview' ? '' : '/' + k));
      OS.$$('[data-tab]', page).forEach(b => { b.classList.toggle('on', b.dataset.tab === k); b.setAttribute('aria-selected', b.dataset.tab === k); });
      tc.innerHTML = '<div class="loading"><span></span></div>';
      try { await (TAB[k] || OS.extraTab?.[k] || TAB.overview)(tc, OS.store.get(id), { canEdit, refresh: () => { if (tc.isConnected && location.hash.split('/')[2] === id) return show(tab); } }); F().hydrate(tc); } catch (e) { tc.innerHTML = `<div class="empty bad"><p>${h(OS.errText(e))}</p></div>`; console.error(e); }
    };
    drawHead(); show(tab);
    OS.$('.tabs', page).onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };
    const off = OS.on('records', () => { if (!document.body.contains(page) || !OS.$('.rec', page)) return off(); if (OS.store.get(id)) drawHead(); });
    OS.$('.rh', page).onclick = async e => {
      const a = e.target.closest('[data-h]')?.dataset.h; if (!a) return; const btn = e.target.closest('[data-h]'); r = OS.store.get(id);
      if (a === 'status') OS.menu(btn, OS.statusesOf(r.type_key).map(s => ({ label: s.name, dot: s.color, on: s.id === r.status_id, hint: s.needs_approval ? 'يحتاج اعتماد' : '', disabled: s.needs_approval && !OS.can('approve'), onClick: async () => { try { await OS.patch(r, { status_id: s.id }); OS.toast('تم تغيير الحالة'); show(tab); } catch (er) { OS.fail(er); } } })), { align: 'end' });
      if (a === 'chan') return OS.editChannels(r, () => drawHead());
      if (a === 'owner') {
        const co = OS.meta.coord && OS.coord, pick = id => co ? co.assign(r, id) : OS.patch(r, { owner_id: id }).then(() => OS.toast(id ? 'تم تعيين المسؤول' : 'أُزيل المسؤول')).catch(OS.fail);
        const pool = co ? co.pool(r) : OS.meta.members.filter(m => m.active);
        OS.menu(btn, [{ label: 'بدون مسؤول', icon: 'x', onClick: () => pick(null) }, ...pool.map(m => ({ label: m.name || m.email, icon: 'user', on: m.id === r.owner_id, hint: OS.meta.ops && OS.ops?.loadHint ? OS.ops.loadHint(m.id) : '', onClick: () => pick(m.id) }))], { align: 'end' });
      }
      if (a === 'edit') { if (await OS.editRecord(r)) show(tab); }
      if (a === 'more') OS.menu(btn, [
        { label: 'نسخ رابط السجل', icon: 'copy', onClick: () => { navigator.clipboard?.writeText(location.href.split('#')[0] + '#/r/' + id); OS.toast('تم نسخ الرابط'); } },
        { label: 'نسخ الرمز ' + r.code, icon: 'copy', onClick: () => { navigator.clipboard?.writeText(r.code); OS.toast('تم النسخ'); } },
        ...(OS.can('create') ? [{ label: 'إنشاء نسخة مشابهة', icon: 'plus', onClick: async () => { const n = await OS.quickCreate(r.type_key, { title: r.title + ' (نسخة)', category_id: r.category_id, depts: r._depts, data: { ...r.data, ...r._secure }, noDraft: true }); if (n) OS.go('#/r/' + n.id); } }] : []),
        ...(OS.can('archive') || r.created_by === OS.meta.me.id ? ['-', { label: r.archived_at ? 'استعادة السجل' : 'أرشفة السجل', icon: r.archived_at ? 'restore' : 'archive', onClick: async () => { if (!r.archived_at && !await OS.confirm('أرشفة «' + r.title + '»؟ لا يُحذف شيء ويمكن الاستعادة في أي وقت.', { ok: 'أرشفة' })) return; try { await OS.setArchived(id, !r.archived_at); drawHead(); OS.toast(r.archived_at ? 'تمت الأرشفة' : 'تمت الاستعادة'); } catch (er) { OS.fail(er); } } }] : []),
        ...(OS.canDelete() ? [{ label: 'حذف نهائيًا', icon: 'trash', danger: true, onClick: () => OS.confirmDelete(r) }] : []),
      ], { align: 'end' });
    };
  };

  OS.confirmDelete = async r => {
    const T = OS.type(r.type_key), im = await OS.deleteImpact(r.id);
    const parts = [im.refs && `يُزال من ${im.refs} سجل يشير إليه`, im.links && `تُفك ${im.links} علاقة ربط`, im.files && `يُفك ربط ${im.files} ملف (الملفات نفسها تبقى في المستندات)`, im.comments && `تُحذف ${im.comments} ملاحظة`].filter(Boolean);
    const body = `سيُحذف ${h(T.name)} «${h(r.title)}» <span class="code">${h(r.code)}</span> نهائيًا ولا يمكن استعادته.${parts.length ? `<ul class="delimp">${parts.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}<p class="muted sm">يبقى في سجل النشاط أنه حُذف ومن حذفه. إذا كنت تريد إخفاءه فقط، استخدم «أرشفة السجل».</p>`;
    if (!(await OS.confirm(body, { title: 'حذف نهائي', ok: 'حذف نهائيًا', danger: true, html: true }))) return;
    try { await OS.deleteRecord(r.id); OS.toast('تم الحذف'); OS.go('#/' + ({ product: 'catalog', company: 'companies', market: 'markets', source: 'markets', sourcing: 'sourcing', quotation: 'sourcing', sample: 'sourcing', task: 'tasks', request: 'operations' }[r.type_key] || 't/' + r.type_key)); } catch (e) { OS.fail(e); }
  };

  // ───────── tab renderers ─────────
  const fieldsBlock = (r, fs, empty) => fs.length ? `<dl class="kv">${fs.map(f => `<div class="${f.kind === 'longtext' ? 'wide' : ''}"><dt>${h(f.label)}${f.sensitive ? `<span class="lockd">${OS.icon('lock')}</span>` : ''}</dt><dd>${F().show(f, OS.val(r, f))}</dd></div>`).join('')}</dl>` : `<p class="muted">${empty}</p>`;
  const sideInfo = r => `<aside class="rside card"><h3>تفاصيل</h3><dl class="kv one">
      <div><dt>الرمز</dt><dd class="code">${h(r.code)}</dd></div>
      <div><dt>أضافه</dt><dd>${r.created_by ? OS.avatar(r.created_by, 'xs') + h(OS.memberName(r.created_by)) : '—'}</dd></div>
      <div><dt>تاريخ الإضافة</dt><dd>${OS.fmt.datetime(r.created_at)}</dd></div>
      <div><dt>آخر تحديث</dt><dd>${OS.fmt.datetime(r.updated_at)}</dd></div>
      ${r.start_at ? `<div><dt>البداية</dt><dd>${OS.fmt.date(r.start_at)}</dd></div>` : ''}</dl></aside>`;
  const relList = (rs, empty, extra = () => '') => rs.length ? `<ul class="lst">${rs.map(x => `<li data-go="${x.id}"><div class="lm"><b>${h(x.title)}</b><span class="sub"><span class="code">${h(x.code)}</span>${extra(x)}</span></div><div class="lr">${OS.pill(x.status_id)}${OS.avatar(x.owner_id, 'sm')}</div></li>`).join('')}</ul>` : `<div class="empty sm"><p>${empty}</p></div>`;
  const goRows = el => el.addEventListener('click', e => { if (e.target.closest('a,button,input,select,label')) return; const li = e.target.closest('[data-go]'); if (li) OS.go('#/r/' + li.dataset.go); });
  const refIs = (x, key, id) => F().arr(x.data?.[key]).includes(id);

  const TAB = {};
  OS.recTab = TAB;
  TAB.overview = async (el, r, ctx) => {
    const fs = OS.fieldsFor(r.type_key, r.category_id);
    const base = r.type_key === 'product' ? fs.filter(f => !f.category_id) : fs;
    let extra = '';
    if (r.type_key === 'company' && !OS.network) extra = `<div class="note">${OS.icon('alert')}<span>وجود الشركة على منصة تجارية ليس دليلًا كافيًا على موثوقيتها. وثّق مصادر التحقق في حقولها.</span></div>`;
    if (r.type_key === 'source' && /alibaba|1688|made-in-china|globalsources|qcc|qichacha|baidu|wechat/i.test(JSON.stringify(r.data))) extra = `<div class="note">${OS.icon('alert')}<span>هذا مصدر مرجعي فقط. لا يجمع النظام بيانات من المنصات تلقائيًا ولا يرسل رسائل نيابة عن الفريق.</span></div>`;
    el.innerHTML = `<div class="split"><div class="main-col"><div class="otop"></div>${extra}${OS.noDataCard?.[r.type_key] ? '' : `<section class="card"><h3>البيانات</h3>${fieldsBlock(r, base, 'لا توجد حقول معرّفة لهذا النوع بعد. أضفها من الإعدادات ← الحقول.')}</section>`}<div class="xtra"></div></div>${sideInfo(r)}</div>`;
    const x = OS.$('.xtra', el);
    if (OS.meta.ops && OS.ops?.side) await OS.ops.side(OS.$('.rside', el), r, ctx);
    if (OS.overviewTop?.[r.type_key]) await OS.overviewTop[r.type_key](OS.$('.otop', el), r, ctx);
    if (r.type_key === 'task') await taskExtras(x, r, ctx);
    if (r.type_key === 'request') await requestFlow(x, r, ctx);
    if (r.type_key === 'quotation') x.innerHTML = `<section class="card"><h3>المقارنة</h3><p class="muted">لمقارنة هذا العرض مع غيره افتح طلب التوريد أو المنتج المرتبط واختر «مقارنة العروض».</p></section>`;
  };
  TAB.specs = async (el, r) => {
    const fs = OS.fieldsFor(r.type_key, r.category_id).filter(f => f.category_id);
    el.innerHTML = `<section class="card"><h3>المواصفات حسب التصنيف</h3>${r.category_id ? fieldsBlock(r, fs, `لا توجد حقول خاصة بتصنيف «${h(OS.catPathText(r.category_id))}». أضفها من مستكشف التصنيفات وستُورَّث للفروع.`) : '<p class="muted">اختر تصنيفًا لهذا السجل لتظهر حقول المواصفات الخاصة به.</p>'}
      ${r.category_id && OS.can('manage_fields') ? `<a class="link sm" href="#/categories/${r.category_id}">إدارة حقول التصنيف</a>` : ''}</section>`;
  };

  async function linkedVia(r, kind, dir = 'from') {
    const ls = (await OS.links.of(r.id)).filter(l => l.kind === kind && (dir === 'from' ? l.from_id === r.id : l.to_id === r.id));
    return ls.map(l => ({ link: l, rec: OS.store.get(dir === 'from' ? l.to_id : l.from_id) })).filter(x => x.rec);
  }
  TAB.suppliers = async (el, r, ctx) => {
    await OS.store.ensure(['company', 'quotation']);
    const sup = await linkedVia(r, 'supplier');
    const quotes = OS.store.list('quotation').filter(q => refIs(q, 'product', r.id));
    el.innerHTML = `<section class="card"><div class="ch"><h3>الموردون المرتبطون</h3>${ctx.canEdit ? `<div class="acts"><button class="btn sm ghost" data-a="link">${OS.icon('link')}ربط مورد موجود</button><button class="btn sm pri" data-a="new">${OS.icon('plus')}مورد جديد</button></div>` : ''}</div>
      <p class="muted sm">المورد سجل واحد في «الشركات» ويُربط بأي عدد من المنتجات دون تكرار بياناته.</p>
      ${sup.length ? `<ul class="lst">${sup.map(({ link, rec }) => `<li data-go="${rec.id}"><div class="lm"><b>${h(rec.title)}</b><span class="sub">${F().arr(rec.data?.roles).map(x => `<span class="tag">${h(x)}</span>`).join(' ')} ${h(rec.data?.country || '')}</span></div><div class="lr"><span class="muted sm">${quotes.filter(q => refIs(q, 'supplier', rec.id)).length} عرض</span>${OS.pill(rec.status_id)}${ctx.canEdit ? `<button class="btn icon sm ghost" data-un="${link.id}" aria-label="إلغاء الربط">${OS.icon('x')}</button>` : ''}</div></li>`).join('')}</ul>` : '<div class="empty sm"><p>لا يوجد موردون مرتبطون بعد.</p></div>'}</section>`;
    goRows(el);
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a, un = e.target.closest('[data-un]');
      if (un) { e.stopPropagation(); if (await OS.confirm('إلغاء ربط هذا المورد بالمنتج؟ لن يُحذف المورد.', { ok: 'إلغاء الربط' })) { await OS.links.remove(un.dataset.un).catch(OS.fail); ctx.refresh(); } return; }
      if (a === 'link') { const c = await OS.pickRecord({ type: 'company', exclude: sup.map(s => s.rec.id), title: 'ربط مورد' }); if (c) { await OS.links.add(r.id, c.id, 'supplier').catch(OS.fail); ctx.refresh(); } }
      if (a === 'new') { const c = await OS.quickCreate('company', { data: { roles: ['مورد'], relations: ['مورد'], supplier_stage: 'مكتشف' }, depts: r._depts, noDraft: true }); if (c) { await OS.links.add(r.id, c.id, 'supplier').catch(OS.fail); ctx.refresh(); } }
    };
  };
  TAB.ssuppliers = async (el, r, ctx) => {
    await OS.store.ensure(['company', 'quotation']);
    const ids = F().arr(r.data?.suppliers), sup = ids.map(OS.store.get).filter(Boolean);
    const quotes = OS.store.list('quotation').filter(q => refIs(q, 'sourcing', r.id));
    el.innerHTML = `<section class="card"><div class="ch"><h3>الموردون المحتملون</h3>${ctx.canEdit ? `<div class="acts"><button class="btn sm ghost" data-a="link">${OS.icon('link')}إضافة مورد موجود</button><button class="btn sm pri" data-a="new">${OS.icon('plus')}مورد جديد</button></div>` : ''}</div>
      ${sup.length ? `<ul class="lst">${sup.map(c => { const q = quotes.filter(x => refIs(x, 'supplier', c.id)); return `<li data-go="${c.id}"><div class="lm"><b>${h(c.title)}</b><span class="sub">${h(c.data?.country || '')} ${F().arr(c.data?.roles).map(x => `<span class="tag">${h(x)}</span>`).join(' ')}</span></div><div class="lr">${q.length ? `<span class="tag ok">${q.length} عرض</span>` : '<span class="tag">بانتظار عرض</span>'}${OS.pill(c.status_id)}${ctx.canEdit ? `<button class="btn icon sm ghost" data-un="${c.id}" aria-label="إزالة">${OS.icon('x')}</button>` : ''}</div></li>`; }).join('')}</ul>` : '<div class="empty sm"><p>أضف الموردين الذين ستتواصل معهم لهذا الطلب.</p></div>'}</section>`;
    goRows(el);
    const setS = async list => { await OS.patchData(r, { suppliers: list }).catch(OS.fail); ctx.refresh(); };
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a, un = e.target.closest('[data-un]');
      if (un) { e.stopPropagation(); return setS(ids.filter(x => x !== un.dataset.un)); }
      if (a === 'link') { const c = await OS.pickRecord({ type: 'company', exclude: ids }); if (c) setS([...ids, c.id]); }
      if (a === 'new') { const c = await OS.quickCreate('company', { data: { roles: ['مورد'], relations: ['مورد'], supplier_stage: 'مكتشف' }, depts: r._depts, noDraft: true }); if (c) setS([...ids, c.id]); }
    };
  };
  TAB.quotes = async (el, r, ctx) => {
    await OS.store.ensure(['quotation', 'company', 'product']);
    const key = { product: 'product', company: 'supplier', sourcing: 'sourcing' }[r.type_key];
    const qs = OS.store.list('quotation').filter(q => refIs(q, key, r.id));
    const priceF = OS.meta.fields.find(f => f.type_key === 'quotation' && f.key === 'unit_price');
    el.innerHTML = `<section class="card"><div class="ch"><h3>عروض الأسعار <small>${qs.length}</small></h3><div class="acts">${qs.length > 1 ? `<button class="btn sm ghost" data-a="cmp">${OS.icon('compare')}مقارنة العروض</button>` : ''}${OS.can('create') ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}عرض سعر</button>` : ''}</div></div>
      ${relList(qs, 'لا توجد عروض أسعار مسجلة.', q => { const s = OS.store.get(q.data?.supplier); const p = priceF && OS.can('view_costs') ? OS.val(q, priceF) : null; return (s ? ' · ' + h(s.title) : '') + (p ? ' · <b class="num">' + h(OS.fmt.money(p.amount, p.currency)) + '</b>' : '') + (q.data?.incoterm ? ' · ' + h(q.data.incoterm) : ''); })}</section>`;
    goRows(el);
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'cmp') OS.compareQuotes(qs.map(q => q.id));
      if (a === 'new') { const data = { [key]: r.id }; if (r.type_key === 'sourcing' && r.data?.product) data.product = r.data.product; const n = await OS.quickCreate('quotation', { title: 'عرض سعر · ' + r.title, data, depts: r._depts, noDraft: true }); if (n) ctx.refresh(); }
    };
  };
  TAB.samples = async (el, r, ctx) => {
    await OS.store.ensure(['sample', 'company']);
    const key = { product: 'product', company: 'supplier', sourcing: 'sourcing' }[r.type_key];
    const ss = OS.store.list('sample').filter(q => refIs(q, key, r.id));
    el.innerHTML = `<section class="card"><div class="ch"><h3>العينات <small>${ss.length}</small></h3>${OS.can('create') ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}عينة</button>` : ''}</div>
      ${relList(ss, 'لا توجد عينات مسجلة.', s => { const c = OS.store.get(s.data?.supplier); return (c ? ' · ' + h(c.title) : '') + (s.data?.received_on ? ' · استلمت ' + OS.fmt.date(s.data.received_on) : s.data?.requested_on ? ' · طُلبت ' + OS.fmt.date(s.data.requested_on) : ''); })}</section>`;
    goRows(el);
    el.onclick = async e => { if (e.target.closest('[data-a=new]')) { const data = { [key]: r.id }; const n = await OS.quickCreate('sample', { title: 'عينة · ' + r.title, data, depts: r._depts, noDraft: true }); if (n) ctx.refresh(); } };
  };
  TAB.contacts = async (el, r, ctx) => {
    await OS.store.ensure('contact');
    const cs = OS.store.list('contact').filter(c => refIs(c, 'company', r.id));
    el.innerHTML = `<section class="card"><div class="ch"><h3>جهات الاتصال <small>${cs.length}</small></h3>${OS.can('create') ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}جهة اتصال</button>` : ''}</div>
      ${cs.length ? `<div class="cards">${cs.map(c => `<article class="ccard" data-go="${c.id}"><b>${h(c.title)}</b><span class="muted">${h(c.data?.job_title || '')}</span>
        <div class="cl2">${c.data?.email ? `<a href="mailto:${h(c.data.email)}">${OS.icon('mail', 'sm')}${h(c.data.email)}</a>` : ''}${c.data?.phone ? `<a href="tel:${h(c.data.phone)}" dir="ltr">${OS.icon('phone', 'sm')}${h(c.data.phone)}</a>` : ''}${c.data?.whatsapp ? `<a href="https://wa.me/${h(String(c.data.whatsapp).replace(/\D/g, ''))}" target="_blank" rel="noopener">${OS.icon('chat', 'sm')}واتساب</a>` : ''}${c.data?.wechat_id ? `<span>${OS.icon('chat', 'sm')}WeChat: <b dir="ltr">${h(c.data.wechat_id)}</b></span>` : ''}${c.data?.linkedin ? `<a href="${h(F().href(c.data.linkedin))}" target="_blank" rel="noopener">${OS.icon('link', 'sm')}LinkedIn</a>` : ''}</div></article>`).join('')}</div>` : '<div class="empty sm"><p>لا توجد جهات اتصال لهذه الشركة.</p></div>'}</section>`;
    goRows(el);
    el.onclick = async e => { if (e.target.closest('[data-a=new]')) { const n = await OS.quickCreate('contact', { data: { company: r.id }, depts: r._depts, noDraft: true }); if (n) ctx.refresh(); } };
  };
  TAB.cproducts = async (el, r) => {
    await OS.store.ensure('product');
    const ps = await linkedVia(r, 'supplier', 'to');
    el.innerHTML = `<section class="card"><h3>المنتجات التي يوردها</h3>${relList(ps.map(x => x.rec), 'لم تُربط هذه الشركة بأي منتج بعد. اربطها من صفحة المنتج ← الموردون.')}</section>`;
    goRows(el);
  };
  TAB.links = async (el, r, ctx) => {
    const ls = await OS.links.of(r.id);
    const ids = [...new Set(ls.map(l => l.from_id === r.id ? l.to_id : l.from_id))];
    const missing = ids.filter(x => !OS.store.get(x)); for (const m of missing) await OS.store.fetch(m).catch(() => { });
    el.innerHTML = `<section class="card"><div class="ch"><h3>السجلات المرتبطة</h3>${ctx.canEdit ? `<button class="btn sm ghost" data-a="add">${OS.icon('link')}إضافة ربط</button>` : ''}</div>
      ${ls.length ? `<ul class="lst">${ls.map(l => { const o = OS.store.get(l.from_id === r.id ? l.to_id : l.from_id); if (!o) return ''; return `<li data-go="${o.id}"><div class="lm"><b>${h(o.title)}</b><span class="sub"><span class="tag">${h(OS.LINK_KINDS[l.kind] || l.kind)}</span> ${h(OS.type(o.type_key)?.name || '')} · <span class="code">${h(o.code)}</span></span></div><div class="lr">${OS.pill(o.status_id)}${ctx.canEdit ? `<button class="btn icon sm ghost" data-un="${l.id}" aria-label="إزالة">${OS.icon('x')}</button>` : ''}</div></li>`; }).join('')}</ul>` : '<div class="empty sm"><p>لا توجد روابط بعد.</p></div>'}</section>`;
    goRows(el);
    el.onclick = async e => {
      const un = e.target.closest('[data-un]'); if (un) { e.stopPropagation(); await OS.links.remove(un.dataset.un).catch(OS.fail); return ctx.refresh(); }
      if (e.target.closest('[data-a=add]')) { const o = await OS.pickRecord({ exclude: [r.id, ...ids] }); if (o) { await OS.links.add(r.id, o.id, 'related').catch(OS.fail); ctx.refresh(); } }
    };
  };
  TAB.tasks = async (el, r, ctx) => {
    await OS.store.ensure('task');
    const ts = (await linkedVia(r, 'task', 'to')).map(x => x.rec);
    const open = ts.filter(t => !OS.isClosed(t)), closed = ts.filter(t => OS.isClosed(t));
    el.innerHTML = `<section class="card"><div class="ch"><h3>المهام <small>${open.length} مفتوحة</small></h3>${OS.can('create') ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}مهمة</button>` : ''}</div>
      ${relList(open, 'لا توجد مهام مفتوحة على هذا السجل.', t => t.due_at ? ` · <span class="${OS.isOverdue(t) ? 'late' : ''}">${OS.fmt.date(t.due_at)}</span>` : '')}
      ${closed.length ? `<details class="more"><summary>المهام المكتملة (${closed.length})</summary>${relList(closed, '')}</details>` : ''}</section>`;
    goRows(el);
    el.onclick = async e => { if (e.target.closest('[data-a=new]')) { const n = await OS.quickCreate('task', { depts: r._depts, linkTo: { from: 'new', to: r.id, kind: 'task' }, noDraft: true }); if (n) ctx.refresh(); } };
  };
  TAB.files = async (el, r, ctx) => OS.fileList(el, { record: r, canEdit: ctx.canEdit, refresh: ctx.refresh });
  TAB.activity = async (el, r) => OS.timeline(el, r, { comms: false });
  TAB.comms = async (el, r) => OS.timeline(el, r, { comms: true });
  TAB.landed = async (el, r) => OS.landedCost(el, r);

  // ───────── timeline (activity + communication log) ─────────
  OS.timeline = async (el, r, { comms }) => {
    const [acts, cms] = await Promise.all([comms ? [] : OS.activity.forRecord(r.id), OS.comments.of(r.id)]);
    const items = [...acts.map(a => ({ t: a.created_at, a })), ...cms.map(c => ({ t: c.happened_at, c }))].sort((x, y) => new Date(y.t) - new Date(x.t));
    el.innerHTML = `<section class="card">
      <form class="composer"><div class="row2">${comms ? `<select class="inp sel" name="kind" aria-label="نوع التواصل">${Object.entries(OS.COMMENT_KINDS).filter(([k]) => k !== 'comment').map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select><input class="inp" type="datetime-local" name="at" aria-label="وقت التواصل">` : ''}</div>
        <textarea class="inp" name="body" rows="2" placeholder="${comms ? 'ملخص المكالمة أو الرسالة أو الاجتماع…' : 'اكتب تعليقًا للفريق…'}" required></textarea><div class="acts"><button class="btn sm pri">${comms ? 'تسجيل' : 'إضافة تعليق'}</button></div></form>
      <ol class="tl">${items.map(x => x.c ? `<li class="cm"><span class="tli">${OS.icon(OS.COMMENT_KINDS[x.c.kind]?.[1] || 'chat')}</span><div><header>${OS.avatar(x.c.author_id, 'xs')}<b>${h(OS.memberName(x.c.author_id))}</b><span class="tag">${h(OS.COMMENT_KINDS[x.c.kind]?.[0] || '')}</span><time title="${h(OS.fmt.datetime(x.t))}">${OS.fmt.rel(x.t)}</time>${x.c.author_id === OS.meta.me.id ? `<button class="link sm danger" data-del="${x.c.id}">حذف</button>` : ''}</header><p>${h(x.c.body).replace(/\n/g, '<br>')}</p></div></li>`
        : `<li><span class="tli sm">${OS.icon('clock')}</span><div><header>${x.a.actor_id ? OS.avatar(x.a.actor_id, 'xs') + `<b>${h(OS.memberName(x.a.actor_id))}</b>` : '<b>النظام</b>'}<span>${OS.actText(x.a, r.type_key)}</span><time title="${h(OS.fmt.datetime(x.t))}">${OS.fmt.rel(x.t)}</time></header></div></li>`).join('') || `<li class="empty sm"><p>${comms ? 'لا يوجد تواصل مسجل بعد.' : 'لا يوجد نشاط.'}</p></li>`}</ol>
      ${comms ? '' : '<p class="muted sm">سجل النشاط يُكتب تلقائيًا من قاعدة البيانات ولا يمكن تعديله.</p>'}</section>`;
    OS.$('.composer', el).onsubmit = async e => {
      e.preventDefault(); const f = e.target, body = f.body.value.trim(); if (!body) return;
      try { await OS.comments.add(r.id, body, comms ? f.kind.value : 'comment', comms && f.at.value ? new Date(f.at.value).toISOString() : null); OS.timeline(el, r, { comms }); } catch (er) { OS.fail(er); }
    };
    el.onclick = async e => { const d = e.target.closest('[data-del]'); if (d && await OS.confirm('حذف هذا التعليق؟', { danger: true, ok: 'حذف' })) { await OS.comments.remove(d.dataset.del).catch(OS.fail); OS.timeline(el, r, { comms }); } };
  };

  // ───────── tasks: checklist, subtasks, dependencies ─────────
  async function taskExtras(x, r, ctx) {
    const ls = await OS.links.of(r.id);
    const subs = ls.filter(l => l.kind === 'subtask' && l.from_id === r.id).map(l => ({ l, t: OS.store.get(l.to_id) })).filter(s => s.t);
    const parent = ls.filter(l => l.kind === 'subtask' && l.to_id === r.id).map(l => OS.store.get(l.from_id)).filter(Boolean)[0];
    const deps = ls.filter(l => l.kind === 'depends_on' && l.from_id === r.id).map(l => ({ l, t: OS.store.get(l.to_id) })).filter(s => s.t);
    const blocks = ls.filter(l => l.kind === 'depends_on' && l.to_id === r.id).map(l => OS.store.get(l.from_id)).filter(Boolean);
    const on = ls.filter(l => l.kind === 'task' && l.from_id === r.id);
    for (const l of on) if (!OS.store.get(l.to_id)) await OS.store.fetch(l.to_id).catch(() => { });
    const cl = r.data?._checklist || [], done = cl.filter(c => c.done).length, blocked = deps.filter(d => !OS.isClosed(d.t));
    x.innerHTML = `${blocked.length ? `<div class="warnbox">${OS.icon('alert')}<span>هذه المهمة بانتظار ${blocked.length} مهمة سابقة: ${blocked.map(d => `<a href="#/r/${d.t.id}">${h(d.t.title)}</a>`).join('، ')}</span></div>` : ''}
      ${parent || on.length ? `<section class="card"><h3>مرتبطة بـ</h3><div class="chips">${parent ? `<a class="chip" href="#/r/${parent.id}">${OS.icon('check', 'sm')}المهمة الأم: ${h(parent.title)}</a>` : ''}${on.map(l => { const o = OS.store.get(l.to_id); return o ? `<a class="chip" href="#/r/${o.id}">${OS.icon(OS.type(o.type_key)?.icon || 'doc', 'sm')}${h(o.title)}</a>` : ''; }).join('')}</div></section>` : ''}
      <section class="card"><div class="ch"><h3>قائمة التحقق <small>${done}/${cl.length}</small></h3></div>${cl.length ? `<div class="prog"><span style="width:${cl.length ? done / cl.length * 100 : 0}%"></span></div>` : ''}
        <ul class="checklist">${cl.map((c, i) => `<li><label class="ck"><input type="checkbox" data-cl="${i}"${c.done ? ' checked' : ''}${ctx.canEdit ? '' : ' disabled'}><span>${h(c.t)}</span></label>${ctx.canEdit ? `<button class="btn icon sm ghost" data-cx="${i}" aria-label="حذف">${OS.icon('x')}</button>` : ''}</li>`).join('')}</ul>
        ${ctx.canEdit ? `<form class="inl" data-f="cl"><input class="inp" name="t" placeholder="أضف بندًا…"><button class="btn sm ghost">${OS.icon('plus')}</button></form>` : ''}</section>
      <section class="card"><div class="ch"><h3>المهام الفرعية <small>${subs.length}</small></h3>${OS.can('create') ? `<button class="btn sm ghost" data-a="sub">${OS.icon('plus')}مهمة فرعية</button>` : ''}</div>
        ${subs.length ? `<ul class="lst">${subs.map(s => `<li data-go="${s.t.id}"><div class="lm"><b class="${OS.isClosed(s.t) ? 'done' : ''}">${h(s.t.title)}</b></div><div class="lr">${OS.pill(s.t.status_id)}${OS.avatar(s.t.owner_id, 'sm')}</div></li>`).join('')}</ul>` : '<p class="muted sm">لا توجد مهام فرعية.</p>'}</section>
      <section class="card"><div class="ch"><h3>الاعتماديات</h3>${ctx.canEdit ? `<button class="btn sm ghost" data-a="dep">${OS.icon('link')}تعتمد على مهمة</button>` : ''}</div>
        ${deps.length ? `<h4 class="sm">تعتمد على</h4><ul class="lst">${deps.map(d => `<li data-go="${d.t.id}"><div class="lm"><b>${h(d.t.title)}</b></div><div class="lr">${OS.pill(d.t.status_id)}${ctx.canEdit ? `<button class="btn icon sm ghost" data-un="${d.l.id}" aria-label="إزالة">${OS.icon('x')}</button>` : ''}</div></li>`).join('')}</ul>` : ''}
        ${blocks.length ? `<h4 class="sm">مهام تنتظر هذه المهمة</h4><ul class="lst">${blocks.map(t => `<li data-go="${t.id}"><div class="lm"><b>${h(t.title)}</b></div><div class="lr">${OS.pill(t.status_id)}</div></li>`).join('')}</ul>` : ''}
        ${!deps.length && !blocks.length ? '<p class="muted sm">لا توجد اعتماديات.</p>' : ''}</section>`;
    goRows(x);
    const saveCl = async list => { try { await OS.patchData(r, { _checklist: list }); ctx.refresh(); } catch (e) { OS.fail(e); } };
    x.onchange = e => { const c = e.target.closest('[data-cl]'); if (c) { const list = cl.map((v, i) => i === +c.dataset.cl ? { ...v, done: c.checked } : v); saveCl(list); } };
    x.onsubmit = e => { e.preventDefault(); const t = e.target.t.value.trim(); if (t) saveCl([...cl, { id: OS.uid(), t, done: false }]); };
    x.onclick = async e => {
      const cx = e.target.closest('[data-cx]'); if (cx) return saveCl(cl.filter((_, i) => i !== +cx.dataset.cx));
      const un = e.target.closest('[data-un]'); if (un) { e.stopPropagation(); await OS.links.remove(un.dataset.un).catch(OS.fail); return ctx.refresh(); }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'sub') { const n = await OS.quickCreate('task', { depts: r._depts, owner_id: r.owner_id, linkTo: { from: r.id, to: 'new', kind: 'subtask' }, noDraft: true }); if (n) ctx.refresh(); }
      if (a === 'dep') { const t = await OS.pickRecord({ type: 'task', exclude: [r.id, ...deps.map(d => d.t.id)], title: 'تعتمد على أي مهمة؟' }); if (t) { try { await OS.links.add(r.id, t.id, 'depends_on'); ctx.refresh(); } catch (er) { OS.fail(er); } } }
    };
  }

  // ───────── internal requests: workflow ─────────
  async function requestFlow(x, r, ctx) {
    const sts = OS.statusesOf('request'), i = sts.findIndex(s => s.id === r.status_id), next = sts[i + 1];
    const from = OS.dept(r.data?.from_department), to = OS.dept(r.data?.to_department);
    x.innerHTML = `<section class="card"><h3>مسار الطلب</h3>
      ${from || to ? `<p class="flowline">${from ? `<span class="chip" style="--c:${h(from.color)}">${h(from.name)}</span>` : '—'} ${OS.icon('chev')} ${to ? `<span class="chip" style="--c:${h(to.color)}">${h(to.name)}</span>` : '—'}</p>` : ''}
      <ol class="stepper">${sts.map((s, k) => `<li class="${k < i ? 'done' : k === i ? 'cur' : ''}" style="--c:${h(s.color)}"><span>${k + 1}</span><b>${h(s.name)}</b></li>`).join('')}</ol>
      ${ctx.canEdit && next && !OS.isClosed(r) ? `<div class="acts"><button class="btn pri" data-a="next" ${next.needs_approval && !OS.can('approve') ? 'disabled title="يحتاج صلاحية الاعتماد"' : ''}>الانتقال إلى «${h(next.name)}»</button>${OS.can('create') ? `<button class="btn ghost" data-a="task">${OS.icon('plus')}مهمة تنفيذ</button>` : ''}</div>` : ''}</section>`;
    x.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'next') { try { await OS.patch(r, { status_id: next.id }); OS.toast('تم تحديث مسار الطلب'); ctx.refresh(); } catch (er) { OS.fail(er); } }
      if (a === 'task') { const n = await OS.quickCreate('task', { title: 'تنفيذ: ' + r.title, depts: to ? [to.id] : r._depts, linkTo: { from: 'new', to: r.id, kind: 'task' }, noDraft: true }); if (n) ctx.refresh(); }
    };
  }

  // ───────── quotation comparison ─────────
  OS.compareQuotes = async ids => {
    await OS.store.ensure(['quotation', 'company', 'product']);
    const qs = ids.map(OS.store.get).filter(Boolean);
    const fs = OS.fieldsAllForType('quotation');
    const f = k => fs.find(x => x.key === k);
    const rows = [['supplier', 'المورد'], ['product', 'المنتج'], ['model', 'الموديل'], ['quantity', 'الكمية'], ['moq', 'MOQ', 'min'], ['unit_price', 'سعر الوحدة', 'min'], ['total_price', 'الإجمالي', 'min'], ['incoterm', 'Incoterms'], ['incoterm_place', 'مكان التسليم'], ['payment_terms', 'شروط الدفع'], ['lead_time', 'مدة التصنيع (يوم)', 'min'], ['valid_until', 'صالح حتى'], ['warranty', 'الضمان'], ['customizable', 'قابل للتخصيص'], ['sample_cost', 'تكلفة العينة', 'min'], ['shipping_cost', 'تكلفة الشحن', 'min']].filter(([k]) => f(k));
    fs.filter(x => !rows.some(rw => rw[0] === x.key) && !['sourcing', 'notes', 'specs', 'quote_date'].includes(x.key)).forEach(x => rows.push([x.key, x.label]));
    const curr = new Set(qs.map(q => OS.val(q, f('unit_price') || {})?.currency).filter(Boolean));
    const best = (k, mode) => { if (mode !== 'min') return null; if (['unit_price', 'total_price', 'sample_cost', 'shipping_cost'].includes(k) && curr.size > 1) return null; const ns = qs.map(q => F().num(f(k), OS.val(q, f(k)))).filter(n => n != null); return ns.length > 1 ? Math.min(...ns) : null; };
    const d = OS.dialog({
      title: 'مقارنة عروض الأسعار', wide: true,
      body: `${curr.size > 1 ? `<div class="warnbox">${OS.icon('alert')}<span>العروض بعملات مختلفة (${[...curr].join('، ')}). لم يُحدَّد الأقل سعرًا لأن النظام لا يفترض أسعار صرف. استخدم «التكلفة الواصلة» بأسعار صرف تُدخلها أنت.</span></div>` : ''}
      ${!OS.can('view_costs') ? `<div class="infobox">${OS.icon('lock')}<span>الأسعار والتكاليف مخفية لعدم امتلاكك صلاحية رؤيتها.</span></div>` : ''}
      <div class="tblw"><table class="tbl cmp"><thead><tr><th></th>${qs.map(q => `<th><a href="#/r/${q.id}">${h(q.code)}</a><br>${OS.pill(q.status_id)}</th>`).join('')}</tr></thead><tbody>
      ${rows.map(([k, l, mode]) => { const b = best(k, mode); return `<tr><th>${h(l)}</th>${qs.map(q => { const v = OS.val(q, f(k)); const n = F().num(f(k), v); const exp = k === 'valid_until' && v && new Date(v) < OS.today(); return `<td class="${b != null && n === b ? 'best' : ''}${exp ? ' late' : ''}">${F().show(f(k), v, { compact: true })}${exp ? ' <small>منتهي</small>' : ''}</td>`; }).join('')}</tr>`; }).join('')}
      </tbody></table></div><p class="muted sm">الخلايا المظللة هي الأفضل رقميًا في صفها عند تطابق العملة.</p>`,
      foot: '<button class="btn ghost" data-x2>إغلاق</button>'
    });
    F().hydrate(d.el);
    OS.$('[data-x2]', d.el).onclick = () => d.close();
  };

  // ───────── landed cost (protected) ─────────
  const LINES = ['سعر المنتج', 'الشحن الدولي', 'التأمين', 'الرسوم الجمركية', 'ضريبة الاستيراد', 'التخليص الجمركي', 'النقل الداخلي', 'الفحص والتفتيش', 'العينات', 'التغليف', 'أخرى'];
  // the saved landed-cost estimate per unit, only when every line could be converted (no guessed rates)
  OS.landedUnit = r => {
    const L = r?._secure?._landed; if (!L || !(Number(L.qty) > 0)) return null;
    let total = 0, ok = false;
    for (const l of L.lines || []) {
      if (l.amount === '' || l.amount == null) continue;
      const rate = l.currency === L.currency ? 1 : Number((L.rates || []).find(x => x.from === l.currency && Number(x.rate) > 0)?.rate);
      if (!rate) return null;
      total += Number(l.amount) * rate * (l.per === 'unit' ? Number(L.qty) : 1); ok = true;
    }
    return ok && total > 0 ? { amount: Math.round(total / Number(L.qty) * 10000) / 10000, currency: L.currency } : null;
  };
  OS.landedCost = async (el, r) => {
    if (!OS.can('view_costs')) { el.innerHTML = `<div class="empty">${OS.icon('lock')}<h3>بيانات محمية</h3><p>حساب التكلفة الواصلة يتطلب صلاحية «رؤية الأسعار والتكاليف».</p></div>`; return; }
    await OS.store.ensure('quotation');
    let L = JSON.parse(JSON.stringify(r._secure?._landed || { currency: 'USD', qty: r.data?.quantity?.value || '', unit: r.data?.quantity?.unit || '', lines: [], rates: [], notes: '' }));
    const canEdit = OS.can('edit') || r.owner_id === OS.meta.me.id;
    const calc = () => {
      const rate = c => c === L.currency ? 1 : (L.rates.find(x => x.from === c && Number(x.rate) > 0) || {}).rate;
      let total = 0; const missing = new Set();
      L.lines.forEach(l => { if (l.amount === '' || l.amount == null) return; const rr = rate(l.currency); if (!rr) { missing.add(l.currency); return; } const amt = Number(l.amount) * Number(rr) * (l.per === 'unit' ? Number(L.qty || 0) : 1); total += amt; l._conv = amt; });
      return { total, missing, unit: Number(L.qty) > 0 ? total / Number(L.qty) : null };
    };
    const draw = () => {
      const c = calc(); const curs = [...new Set(L.lines.map(l => l.currency).filter(x => x && x !== L.currency))];
      curs.forEach(cu => { if (!L.rates.some(x => x.from === cu)) L.rates.push({ from: cu, rate: '', source: '', date: '' }); });
      el.innerHTML = `<div class="note">${OS.icon('alert')}<span>هذه أداة تقدير يُدخل فيها الفريق كل الأرقام. لا يفترض النظام رسومًا جمركية أو أسعار صرف أو ضرائب. أدخل كل سعر صرف مع مصدره وتاريخه، وراجع الرسوم الجمركية من الجهة الرسمية.</span></div>
      <section class="card"><div class="ch"><h3>افتراضات الحساب</h3><span class="tag">${OS.icon('lock', 'sm')}محمية</span></div>
        <div class="row3"><label class="fld"><span>عملة الحساب</span><select class="inp sel" data-k="currency" ${canEdit ? '' : 'disabled'}>${F().CURRENCIES.map(x => `<option${x === L.currency ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="fld"><span>الكمية</span><input class="inp" type="number" step="any" data-k="qty" value="${h(L.qty)}" ${canEdit ? '' : 'disabled'}></label>
        <label class="fld"><span>الوحدة</span><input class="inp" list="units-dl" data-k="unit" value="${h(L.unit)}" ${canEdit ? '' : 'disabled'}></label></div>
        ${L.rates.length ? `<h4 class="fh">أسعار الصرف المُدخلة</h4><div class="tblw"><table class="tbl mini"><thead><tr><th>العملة</th><th>1 = ? ${h(L.currency)}</th><th>المصدر</th><th>التاريخ</th></tr></thead><tbody>${L.rates.map((x, i) => `<tr><td><b>${h(x.from)}</b></td><td><input class="inp sm" type="number" step="any" data-r="${i}" data-rk="rate" value="${h(x.rate)}" placeholder="أدخل السعر" ${canEdit ? '' : 'disabled'}></td><td><input class="inp sm" data-r="${i}" data-rk="source" value="${h(x.source)}" placeholder="مثال: البنك المركزي" ${canEdit ? '' : 'disabled'}></td><td><input class="inp sm" type="date" data-r="${i}" data-rk="date" value="${h(x.date)}" ${canEdit ? '' : 'disabled'}></td></tr>`).join('')}</tbody></table></div>` : ''}
      </section>
      <section class="card"><div class="ch"><h3>بنود التكلفة</h3>${canEdit ? `<div class="acts"><button class="btn sm ghost" data-a="fromq">${OS.icon('receipt')}من عرض سعر</button><button class="btn sm ghost" data-a="add">${OS.icon('plus')}بند</button></div>` : ''}</div>
        ${L.lines.length ? `<div class="tblw"><table class="tbl mini"><thead><tr><th>البند</th><th>المبلغ</th><th>العملة</th><th>الأساس</th><th>بعملة الحساب</th><th></th></tr></thead><tbody>${L.lines.map((l, i) => `<tr>
          <td><input class="inp sm" list="lc-lines" data-l="${i}" data-lk="label" value="${h(l.label)}" ${canEdit ? '' : 'disabled'}></td>
          <td><input class="inp sm" type="number" step="any" data-l="${i}" data-lk="amount" value="${h(l.amount)}" ${canEdit ? '' : 'disabled'}></td>
          <td><select class="inp sel sm" data-l="${i}" data-lk="currency" ${canEdit ? '' : 'disabled'}>${F().CURRENCIES.map(x => `<option${x === l.currency ? ' selected' : ''}>${x}</option>`).join('')}</select></td>
          <td><select class="inp sel sm" data-l="${i}" data-lk="per" ${canEdit ? '' : 'disabled'}><option value="total"${l.per !== 'unit' ? ' selected' : ''}>إجمالي</option><option value="unit"${l.per === 'unit' ? ' selected' : ''}>لكل وحدة</option></select></td>
          <td class="num">${c.missing.has(l.currency) ? '<span class="late">ينقصه سعر صرف</span>' : l._conv != null ? OS.fmt.money(l._conv) : ''}</td>
          <td>${canEdit ? `<button class="btn icon sm ghost" data-del="${i}" aria-label="حذف">${OS.icon('x')}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">أضف بنود التكلفة: سعر المنتج، الشحن، الرسوم… كما تحصل عليها من مصادرها.</p>'}
        <datalist id="lc-lines">${LINES.map(x => `<option value="${x}">`).join('')}</datalist>
        <div class="totals"><div><span>الإجمالي التقديري</span><b class="num">${OS.fmt.money(c.total, L.currency)}</b></div><div><span>التكلفة للوحدة</span><b class="num">${c.unit != null ? OS.fmt.money(c.unit, L.currency) : '—'}</b></div></div>
        ${c.missing.size ? `<div class="warnbox">${OS.icon('alert')}<span>بنود بعملة ${[...c.missing].join('، ')} غير محسوبة حتى تُدخل سعر صرفها.</span></div>` : ''}
        <label class="fld"><span>ملاحظات الافتراضات</span><textarea class="inp" rows="2" data-k="notes" ${canEdit ? '' : 'disabled'}>${h(L.notes)}</textarea></label>
        ${canEdit ? `<div class="acts"><button class="btn pri" data-a="save">حفظ الحساب</button></div>` : ''}</section>`;
    };
    draw();
    el.oninput = e => {
      const t = e.target;
      if (t.dataset.k) L[t.dataset.k] = t.value;
      if (t.dataset.l) L.lines[+t.dataset.l][t.dataset.lk] = t.value;
      if (t.dataset.r) L.rates[+t.dataset.r][t.dataset.rk] = t.value;
    };
    el.onchange = e => { if (e.target.matches('select,[data-lk=amount],[data-k=qty],[data-rk=rate]')) { const pos = e.target.dataset; draw(); } };
    el.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a, del = e.target.closest('[data-del]');
      if (del) { L.lines.splice(+del.dataset.del, 1); return draw(); }
      if (a === 'add') { L.lines.push({ label: '', amount: '', currency: L.currency, per: 'total' }); draw(); OS.$$('[data-lk=label]', el).pop()?.focus(); }
      if (a === 'fromq') {
        const qs = OS.store.list('quotation').filter(q => refIs(q, 'sourcing', r.id));
        if (!qs.length) return OS.toast('لا توجد عروض أسعار مرتبطة بهذا الطلب', 'bad');
        OS.menu(e.target.closest('[data-a]'), qs.map(q => ({ label: q.title + ' · ' + q.code, icon: 'receipt', onClick: () => {
          const up = q._secure?.unit_price, sh = q._secure?.shipping_cost;
          if (up?.amount != null) L.lines.push({ label: 'سعر المنتج (' + q.code + ')', amount: up.amount, currency: up.currency || L.currency, per: 'unit' });
          if (sh?.amount != null) L.lines.push({ label: 'الشحن (' + q.code + ')', amount: sh.amount, currency: sh.currency || L.currency, per: 'total' });
          if (!L.qty && q.data?.quantity?.value) L.qty = q.data.quantity.value;
          draw();
        } })));
      }
      if (a === 'save') {
        const clean = { ...L, lines: L.lines.map(({ _conv, ...l }) => l) };
        try { await OS.patchData(r, {}, { _landed: clean }); OS.toast('تم حفظ حساب التكلفة'); } catch (er) { OS.fail(er); }
      }
    };
  };
})();
