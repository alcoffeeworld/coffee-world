/* Coffee OS: administration (settings, team, fields), documents, search palette, notifications, import, boot */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes, q = OS.q;
  const sb = () => OS.sb;
  const reloadMeta = async () => { await OS.loadMeta(); };

  // square-crop and shrink an image in the browser; returns a small data URL (WebP, or JPEG where WebP can't be made)
  OS.squareImage = (file, size = 192) => new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size, size); x.imageSmoothingQuality = 'high';
      x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, size, size); URL.revokeObjectURL(url);
      let out = c.toDataURL('image/webp', .86); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', .86);
      res(out);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    im.src = url;
  });
  // ───────── department dialog ─────────
  // permanent delete (owner only, enforced by os_department_delete in 026): shows what the department holds,
  // moves it to a department you pick, and asks for the department's name before anything is removed
  OS.deptDelete = async d => {
    if (!d) return false;
    let p;
    try { p = await q(sb().rpc('os_department_delete_preview', { p_dept: d.id })); } catch (e) { OS.fail(e); return false; }
    const n = k => Number(p?.[k] || 0), need = n('records_only') + n('categories') + n('social') + n('files') + n('mentions') > 0;
    const others = OS.meta.departments.filter(x => x.id !== d.id && !x.archived_at).sort(OS.by('sort'));
    const has = need || n('ideas') > 0;
    // what happens to each kind of content, when moving it (mv) and when deleting it with the department (rm)
    const rows = [['records_only', 'سجلات تخص هذا القسم وحده', 'تُنقل', 'تُحذف'], ['records_shared', 'سجلات مشتركة مع أقسام أخرى', 'تبقى في أقسامها الأخرى', 'تبقى في أقسامها الأخرى'], ['categories', 'تصنيفات', 'تُنقل', 'تُحذف'],
      ['social', 'حسابات ومنافسون في الإعلام', 'تُنقل', 'تُحذف'], ['ideas', 'أفكار المحتوى', 'تُنقل', 'تُحذف'], ['files', 'ملفات مرتبطة', 'تُنقل', 'يُفك ارتباطها'], ['mentions', 'سجلات تشير إلى القسم', 'تُحوَّل إلى القسم الجديد', 'تبقى كما هي'], ['members', 'أعضاء', 'يُزالون من القسم فقط، ولا تُحذف حساباتهم', 'يُزالون من القسم فقط، ولا تُحذف حساباتهم']].filter(([k]) => n(k));
    const list = rm => `<ul class="ddlist">${rows.map(([k, l, mv, del]) => `<li><b class="num">${n(k)}</b><span>${l}</span><small class="${rm && del !== mv && del.startsWith('تُحذف') ? 'bad' : 'muted'}">${rm ? del : mv}</small></li>`).join('')}</ul>`;
    return new Promise(res => {
      let ok = false;
      const dl = OS.dialog({
        title: 'حذف القسم نهائيًا',
        body: `<div class="ddel"><div class="ddhead">${OS.deptMark(d, 'lg')}<div><b>${h(d.name)}</b><small class="muted">${h(d.description || '')}</small></div></div>
          ${has ? `<div class="subtabs ddmode" role="tablist"><button type="button" class="on" data-m="mv">انقل محتوياته</button><button type="button" data-m="rm">احذفه مع كل محتوياته</button></div>` : ''}
          <div id="ddrows">${rows.length ? list(false) : '<p class="muted">القسم فارغ، لا شيء فيه يُنقل.</p>'}</div>
          ${has ? `<label class="fld" id="ddtof"><span>انقل محتوياته إلى${need ? '' : ' <small class="muted">(اختياري)</small>'}</span><select class="inp sel" id="ddto"><option value="">اختر قسمًا…</option>${others.map(x => `<option value="${x.id}">${h(x.name)}</option>`).join('')}</select></label>` : ''}
          <div class="infobox sm bad" id="ddrm" hidden>${OS.icon('alert')}<span>سيُحذف القسم وكل ما يخصه وحده نهائيًا${(d.modules || []).includes('content') ? '، ومعه خطة المحتوى وأفكارها. بعدها اختر قسمًا جديدًا «صاحب خطة المحتوى» من تعديل القسم' : ''}. السجلات المشتركة مع أقسام أخرى تبقى فيها.</span></div>
          ${(d.modules || []).includes('content') ? `<div class="infobox sm" id="ddcon">${OS.icon('info')}<span>هذا القسم <b>صاحب خطة المحتوى</b>. ${need ? 'تنتقل هي وأفكاره إلى القسم الذي تختاره أعلاه.' : 'بعد الحذف اختر قسمًا آخر لها من «تعديل القسم» ← «صاحب خطة المحتوى». أفكاره تبقى محفوظة وتظهر هناك.'}</span></div>` : ''}
          <div class="infobox sm bad">${OS.icon('alert')}<span>الحذف لا يمكن التراجع عنه. إن أردت إخفاء القسم فقط مع إمكانية استعادته فاختر «أرشفة القسم» من تعديل القسم.</span></div>
          <label class="fld"><span>اكتب اسم القسم للتأكيد</span><input class="inp" id="ddname" autocomplete="off" placeholder="${h(d.name)}"></label></div>`,
        foot: `<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn danger" data-ok disabled>حذف نهائيًا</button>`, onClose: () => res(ok)
      });
      const $ = s => OS.$(s, dl.el), go = $('[data-ok]');
      let rm = false;
      const check = () => { go.disabled = $('#ddname').value.trim() !== d.name.trim() || (!rm && need && !$('#ddto').value); };
      $('#ddname').oninput = check; if ($('#ddto')) $('#ddto').onchange = check;
      dl.el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
        rm = b.dataset.m === 'rm'; dl.el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
        $('#ddrows').innerHTML = list(rm); $('#ddtof').hidden = rm; $('#ddrm').hidden = !rm; if ($('#ddcon')) $('#ddcon').hidden = rm;
        go.textContent = rm ? 'احذفه مع محتوياته' : 'حذف نهائيًا'; check();
      });
      $('[data-c]').onclick = () => dl.close();
      go.onclick = async () => {
        go.disabled = true;
        try {
          const to = !rm && $('#ddto') ? $('#ddto').value || null : null;
          if (rm) await q(sb().rpc('os_department_purge', { p_dept: d.id, p_name: $('#ddname').value }));
          else await q(sb().rpc('os_department_delete', { p_dept: d.id, p_move_to: to }));
          await reloadMeta(); ok = true; dl.close();
          OS.toast(rm ? 'حُذف القسم مع محتوياته' : 'حُذف القسم' + (to ? ' ونُقلت محتوياته إلى «' + OS.dept(to)?.name + '»' : ''));
          if (location.hash.includes(d.id)) OS.go('#/departments'); else OS.render();
        } catch (e) { go.disabled = false; OS.fail(e); }
      };
    });
  };

  OS.deptDialog = (d = {}) => new Promise(res => {
    const isNew = !d.id; let done = false;
    const mem = OS.meta.deptMembers.filter(x => x.department_id === d.id);
    const canTeam = OS.can('manage_team') || OS.can('manage_settings') || mem.some(m => m.member_id === OS.meta.me.id && m.role === 'manager') || d.lead_id === OS.meta.me.id;
    const dl = OS.dialog({
      title: isNew ? 'قسم جديد' : 'تعديل القسم', wide: true,
      body: `<div class="row2"><label class="fld"><span>الاسم</span><input class="inp" id="dn" value="${h(d.name || '')}" required></label><label class="fld"><span>الاسم بالإنجليزية</span><input class="inp" id="de" dir="ltr" value="${h(d.name_en || '')}"></label></div>
        <label class="fld"><span>الوصف</span><textarea class="inp" id="dd" rows="2">${h(d.description || '')}</textarea></label>
        <div class="row3"><label class="fld"><span>المسؤول</span><select class="inp sel" id="dlead"><option value="">—</option>${OS.meta.members.filter(m => m.active).map(m => `<option value="${m.id}"${m.id === d.lead_id ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select></label>
          <label class="fld"><span>الوصول</span><select class="inp sel" id="dacc"><option value="team"${d.access !== 'all' ? ' selected' : ''}>خاص بأعضاء القسم</option><option value="all"${d.access === 'all' ? ' selected' : ''}>مرئي لكل الأعضاء</option></select></label>
          <label class="fld"><span>اللون</span><input class="inp" type="color" id="dcol" value="${h(d.color || '#2b3a45')}"></label></div>
        ${OS.can('manage_settings') && OS.meta.departments.some(x => Array.isArray(x.modules)) ? `<label class="ck"><input type="checkbox" id="dsoc"${!d.id || (d.modules || []).includes('social') ? ' checked' : ''}><span>الإعلام <small class="muted">حسابات القسم على المنصات وأداؤها ومرصد منافسيه، لمديري القسم فقط</small></span></label>
          <label class="ck"><input type="checkbox" id="dcon"${(d.modules || []).includes('content') ? ' checked' : ''}><span>صاحب خطة المحتوى <small class="muted">من تقويم المحتوى فيه يُتابَع تقويم كل الأقسام. قسم واحد فقط${OS.meta.departments.some(x => x.id !== d.id && (x.modules || []).includes('content')) ? '، واختياره هنا ينقله من «' + h(OS.meta.departments.find(x => x.id !== d.id && (x.modules || []).includes('content')).name) + '»' : ''}</small></span></label>` : ''}
        ${OS.meta.departments.some(x => x.channels !== undefined) ? OS.channelFields('dch', d.channels || {}) : ''}
        <div class="fld"><span class="lbl">الصورة الرمزية</span>
          <div class="avpick"><span id="avprev"></span><div class="subtabs" role="tablist"><button type="button" data-avm="icon">أيقونة</button><button type="button" data-avm="image">صورة</button></div></div>
          <div data-avp="icon">${OS.iconPicker(d.icon || 'grid')}</div>
          <div data-avp="image" class="avimg"><label class="btn ghost">${OS.icon('upload')}<span id="avlbl">اختيار صورة</span><input type="file" id="avfile" accept="image/png,image/jpeg,image/webp" hidden></label><button type="button" class="btn ghost danger" id="avrm">إزالة الصورة</button><small class="muted">تُقصّ مربعة وتُصغَّر تلقائيًا. الأفضل شعار أو صورة واضحة.</small></div></div>
        ${canTeam ? `<div class="fld"><span class="lbl">أعضاء القسم</span><table class="tbl mini"><tbody>${OS.meta.members.filter(m => m.active).map(m => { const x = mem.find(y => y.member_id === m.id); return `<tr><td><span class="who">${OS.avatar(m.id, 'xs')}${h(m.name || m.email)}</span></td><td><select class="inp sel sm" data-m="${m.id}"><option value="">ليس عضوًا</option><option value="manager"${x?.role === 'manager' ? ' selected' : ''}>مدير القسم</option><option value="member"${x?.role === 'member' ? ' selected' : ''}>عضو</option><option value="viewer"${x?.role === 'viewer' ? ' selected' : ''}>مشاهد</option></select></td></tr>`; }).join('')}</tbody></table></div>` : ''}`,
      foot: `${!isNew && OS.can('manage_settings') ? `<button class="btn ghost" data-arch>${d.archived_at ? 'استعادة القسم' : 'أرشفة القسم'}</button>` : ''}${!isNew && OS.meta.me.role === 'owner' ? '<button class="btn ghost danger" data-deld>حذف القسم</button>' : ''}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`, onClose: () => res(done)
    });
    OS.$('[data-c]', dl.el).onclick = () => dl.close();
    // picture or icon
    let avatar = d.avatar || null, mode = avatar ? 'image' : 'icon';
    const prev = () => {
      const icon = OS.$('input[name=ic]:checked', dl.el)?.value || d.icon || 'grid';
      OS.$('#avprev', dl.el).innerHTML = OS.deptMark({ color: OS.$('#dcol', dl.el).value, icon, avatar: mode === 'image' ? avatar : null }, 'lg');
      OS.$$('[data-avm]', dl.el).forEach(a => a.classList.toggle('on', a.dataset.avm === mode));
      OS.$$('[data-avp]', dl.el).forEach(p => p.hidden = p.dataset.avp !== mode);
      OS.$('#avrm', dl.el).hidden = !avatar; OS.$('#avlbl', dl.el).textContent = avatar ? 'تغيير الصورة' : 'اختيار صورة';
    };
    OS.$$('[data-avm]', dl.el).forEach(a => a.onclick = e => { e.preventDefault(); mode = a.dataset.avm; prev(); });
    OS.$('.icons', dl.el).addEventListener('change', prev); OS.$('#dcol', dl.el).addEventListener('input', prev);
    OS.$('#avrm', dl.el).onclick = () => { avatar = null; mode = 'icon'; prev(); };
    OS.$('#avfile', dl.el).onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return OS.toast('اختر صورة PNG أو JPG أو WebP', 'bad');
      if (f.size > 15 * 1024 * 1024) return OS.toast('الصورة كبيرة جدًا', 'bad');
      try { avatar = await OS.squareImage(f, 192); mode = 'image'; prev(); } catch (er) { OS.toast('تعذّر قراءة الصورة', 'bad'); }
    };
    prev();
    const deld = OS.$('[data-deld]', dl.el);
    if (deld) deld.onclick = async () => { if (await OS.deptDelete(d)) { done = true; dl.close(); } };
    const arch = OS.$('[data-arch]', dl.el);
    if (arch) arch.onclick = async () => {
      if (!d.archived_at && !await OS.confirm('أرشفة القسم «' + d.name + '»؟ تبقى كل بياناته ويمكن استعادته.', { ok: 'أرشفة' })) return;
      try { await q(sb().from('os_departments').update({ archived_at: d.archived_at ? null : new Date().toISOString() }).eq('id', d.id)); await reloadMeta(); done = true; dl.close(); OS.render(); } catch (e) { OS.fail(e); }
    };
    OS.$('[data-ok]', dl.el).onclick = async () => {
      const name = OS.$('#dn', dl.el).value.trim(); if (!name) return OS.$('#dn', dl.el).focus();
      const row = { name, name_en: OS.$('#de', dl.el).value.trim(), description: OS.$('#dd', dl.el).value.trim(), lead_id: OS.$('#dlead', dl.el).value || null, access: OS.$('#dacc', dl.el).value, color: OS.$('#dcol', dl.el).value, icon: OS.$('input[name=ic]:checked', dl.el)?.value || 'grid', avatar: mode === 'image' ? avatar : null };
      if (mode === 'image' && !avatar) return OS.toast('اختر صورة أو ارجع إلى الأيقونة', 'bad');
      if (OS.$('#dch-email', dl.el)) { const ch = OS.channelValues(dl.el, 'dch'); if (!ch) return; row.channels = Object.fromEntries(Object.entries(ch).filter(([, v]) => v)); }
      const soc = OS.$('#dsoc', dl.el), con = OS.$('#dcon', dl.el); if (soc) { const ms = (d.modules || []).filter(x => x !== 'social' && x !== 'content'); row.modules = [...ms, ...(soc.checked || con?.checked ? ['social'] : []), ...(con?.checked ? ['content'] : [])]; }
      try {
        let id = d.id;
        if (isNew) { row.sort = OS.meta.departments.length; id = (await q(sb().from('os_departments').insert(row).select().single())).id; }
        else await q(sb().from('os_departments').update(row).eq('id', d.id));
        if (canTeam) for (const s of OS.$$('[data-m]', dl.el)) {
          const was = mem.find(y => y.member_id === s.dataset.m)?.role || '', now = s.value;
          if (was === now) continue;
          if (!now) await q(sb().from('os_department_members').delete().eq('department_id', id).eq('member_id', s.dataset.m));
          else if (!was) await q(sb().from('os_department_members').insert({ department_id: id, member_id: s.dataset.m, role: now }));
          else await q(sb().from('os_department_members').update({ role: now }).eq('department_id', id).eq('member_id', s.dataset.m));
        }
        await reloadMeta(); done = true; dl.close(); OS.toast('تم حفظ القسم'); OS.render();
      } catch (e) { OS.fail(e); }
    };
  });

  // ───────── field dialog ─────────
  const slug = s => { const m = String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); return /^[a-z]/.test(m) ? m.slice(0, 40) : ''; };
  OS.fieldDialog = ({ field = null, type_key = null, category_id = null } = {}) => new Promise(res => {
    const f = field || { type_key, category_id, kind: 'text', options: [], config: {}, required: false, in_table: false, filterable: true, sensitive: false };
    const isNew = !field; let done = false;
    const kinds = Object.entries(OS.F.KINDS);
    const d = OS.dialog({
      title: isNew ? 'حقل جديد' + (f.category_id ? ' في «' + (OS.cat(f.category_id)?.name || '') + '»' : ' لـ' + (OS.type(f.type_key)?.name_plural || '')) : 'تعديل الحقل', wide: true,
      body: `<div class="row2"><label class="fld"><span>اسم الحقل</span><input class="inp" id="fl" value="${h(f.label || '')}" required></label>
        <label class="fld"><span>المفتاح الثابت</span><input class="inp" id="fk" dir="ltr" value="${h(f.key || '')}" ${isNew ? '' : 'disabled'} placeholder="مثال: power_watt"><small>${isNew ? 'أحرف إنجليزية صغيرة وأرقام و _ . لا يتغير بعد الحفظ.' : 'المفتاح ثابت للحفاظ على البيانات.'}</small></label></div>
        <label class="fld"><span>الوصف</span><input class="inp" id="fdsc" value="${h(f.description || '')}"></label>
        <div class="row2"><label class="fld"><span>نوع الحقل</span><select class="inp sel" id="fkind">${kinds.map(([k, l]) => `<option value="${k}"${k === f.kind ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        ${!f.category_id && isNew ? '' : ''}<label class="fld"><span>الترتيب</span><input class="inp" type="number" id="fsort" value="${h(f.sort ?? OS.meta.fields.filter(x => x.type_key === f.type_key && (x.category_id || null) === (f.category_id || null)).length)}"></label></div>
        <div class="kindx"></div>
        <div class="checks">
          <label class="ck"><input type="checkbox" id="freq"${f.required ? ' checked' : ''}><span>مطلوب</span></label>
          <label class="ck"><input type="checkbox" id="ftab"${f.in_table ? ' checked' : ''}><span>يظهر في الجدول افتراضيًا</span></label>
          <label class="ck"><input type="checkbox" id="ffil"${f.filterable !== false ? ' checked' : ''}><span>قابل للتصفية</span></label>
          ${OS.can('view_costs') ? `<label class="ck"><input type="checkbox" id="fsen"${f.sensitive ? ' checked' : ''}><span>${OS.icon('lock', 'sm')}معلومة تجارية محمية (أسعار، تكاليف)</span></label>` : ''}
        </div>
        ${f.sensitive || OS.can('view_costs') ? '<p class="muted sm">قيم الحقول المحمية تُخزَّن منفصلة ولا تصل إطلاقًا لمن لا يملك صلاحية «رؤية الأسعار والتكاليف».</p>' : ''}`,
      foot: `${!isNew ? `<button class="btn ghost" data-arch>${f.archived_at ? 'استعادة الحقل' : 'أرشفة الحقل'}</button>` : ''}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`, onClose: () => res(done)
    });
    const kx = OS.$('.kindx', d.el), kindSel = OS.$('#fkind', d.el);
    const drawK = () => {
      const k = kindSel.value, c = f.config || {};
      kx.innerHTML = (['select', 'multiselect'].includes(k) ? `<label class="fld"><span>الخيارات</span><textarea class="inp" id="fopt" rows="4" placeholder="خيار في كل سطر">${h(OS.F.opts(f).join('\n'))}</textarea></label>` : '')
        + (k === 'unit' ? `<label class="fld"><span>الوحدة الافتراضية</span><input class="inp" id="funit" list="units-dl" value="${h(f.unit || '')}"></label>` : '')
        + (k === 'money' ? `<label class="fld"><span>العملة الافتراضية</span><select class="inp sel" id="fcur">${OS.F.CURRENCIES.map(x => `<option${x === (c.currency || 'USD') ? ' selected' : ''}>${x}</option>`).join('')}</select></label>` : '')
        + (k === 'record' ? `<label class="fld"><span>نوع السجل المرتبط</span><select class="inp sel" id="ftgt"><option value="">أي نوع</option>${OS.activeTypes().map(t => `<option value="${t.key}"${t.key === c.target ? ' selected' : ''}>${h(t.name_plural)}</option>`).join('')}</select></label>` : '')
        + (['url', 'user', 'product', 'company', 'record'].includes(k) ? `<label class="ck"><input type="checkbox" id="fmul"${c.multi ? ' checked' : ''}><span>يسمح بأكثر من قيمة</span></label>` : '')
        + (['text', 'int', 'decimal', 'select', 'country', 'city'].includes(k) ? `<label class="fld"><span>القيمة الافتراضية (اختياري)</span><input class="inp" id="fdef" value="${h(f.default_value ?? '')}"></label>` : '');
    };
    kindSel.onchange = drawK; drawK();
    const lab = OS.$('#fl', d.el), key = OS.$('#fk', d.el);
    if (isNew) { let touched = false; key.oninput = () => touched = true; lab.oninput = () => { if (!touched) key.value = slug(lab.value) || key.value; }; }
    OS.$('[data-c]', d.el).onclick = () => d.close();
    const arch = OS.$('[data-arch]', d.el);
    if (arch) arch.onclick = async () => {
      if (!f.archived_at && !await OS.confirm('أرشفة الحقل «' + f.label + '»؟ يختفي من النماذج والجداول، وتبقى قيمه القديمة محفوظة ويمكن استعادته.', { ok: 'أرشفة' })) return;
      try { await q(sb().from('os_fields').update({ archived_at: f.archived_at ? null : new Date().toISOString() }).eq('id', f.id)); await reloadMeta(); done = true; d.close(); } catch (e) { OS.fail(e); }
    };
    OS.$('[data-ok]', d.el).onclick = async () => {
      const label = lab.value.trim(); if (!label) return lab.focus();
      const k = kindSel.value, kv = key.value.trim();
      if (isNew && !/^[a-z][a-z0-9_]{0,40}$/.test(kv)) { OS.toast('المفتاح: أحرف إنجليزية صغيرة وأرقام و _ ويبدأ بحرف', 'bad'); return key.focus(); }
      if (isNew && OS.meta.fields.some(x => x.type_key === f.type_key && (x.category_id || null) === (f.category_id || null) && x.key === kv)) { OS.toast('يوجد حقل بنفس المفتاح', 'bad'); return key.focus(); }
      const config = { ...(f.config || {}) };
      if (OS.$('#fcur', d.el)) config.currency = OS.$('#fcur', d.el).value;
      if (OS.$('#ftgt', d.el)) config.target = OS.$('#ftgt', d.el).value || null;
      config.multi = !!OS.$('#fmul', d.el)?.checked;
      const def = OS.$('#fdef', d.el)?.value.trim();
      const row = {
        label, description: OS.$('#fdsc', d.el).value.trim(), kind: k, config, sort: +OS.$('#fsort', d.el).value || 0,
        options: OS.$('#fopt', d.el) ? OS.$('#fopt', d.el).value.split('\n').map(s => s.trim()).filter(Boolean) : f.options || [],
        unit: OS.$('#funit', d.el)?.value.trim() || f.unit || '',
        default_value: def ? (['int', 'decimal'].includes(k) ? Number(def) : def) : null,
        required: OS.$('#freq', d.el).checked, in_table: OS.$('#ftab', d.el).checked, filterable: OS.$('#ffil', d.el).checked,
        sensitive: OS.$('#fsen', d.el) ? OS.$('#fsen', d.el).checked : !!f.sensitive
      };
      if (!isNew && (row.kind !== f.kind || row.sensitive !== !!f.sensitive)) {
        await OS.store.ensure(f.type_key);
        const n = OS.store.list(f.type_key, { archived: true }).filter(r => !OS.F.empty(OS.val(r, f))).length;
        if (n && row.kind !== f.kind && !await OS.confirm(`يوجد ${n} سجل فيه قيمة لهذا الحقل. تغيير النوع من «${OS.F.KINDS[f.kind]}» إلى «${OS.F.KINDS[row.kind]}» لا يحذف أي قيمة قديمة، لكن بعض القيم قد لا تُعرض بشكل صحيح حتى تُعدَّل. متابعة؟`, { title: 'تنبيه: الحقل يحتوي بيانات', ok: 'تغيير النوع' })) return;
        if (n && row.sensitive !== !!f.sensitive) { OS.toast('لا يمكن تغيير حماية حقل فيه بيانات. أنشئ حقلًا جديدًا محميًا وانقل القيم إليه.', 'bad'); return; }
      }
      try {
        if (isNew) await q(sb().from('os_fields').insert({ ...row, key: kv, type_key: f.type_key, category_id: f.category_id || null }));
        else await q(sb().from('os_fields').update(row).eq('id', f.id));
        await reloadMeta(); done = true; d.close(); OS.toast('تم حفظ الحقل');
      } catch (e) { OS.fail(e); }
    };
  });

  // ───────── settings ─────────
  R.settings = async (page, rt) => {
    const tabs = [['departments', 'الأقسام'], ['types', 'أنواع السجلات'], ['statuses', 'الحالات'], ['fields', 'الحقول'], ['roles', 'الأدوار والصلاحيات'], ['workspace', 'مساحة العمل'], ['data', 'الاستيراد والتصدير']];
    let cur = tabs.some(t => t[0] === rt.args[0]) ? rt.args[0] : 'departments';
    const sel = rt.args[1];
    page.innerHTML = OS.ph('الإعدادات', 'المحرك نفسه: كل شيء هنا بيانات يمكن تعديلها من الواجهة.') + OS.tabsHtml(tabs, cur) + '<div class="tabc"></div>';
    const tc = OS.$('.tabc', page);
    const show = k => { cur = k; history.replaceState(null, '', '#/settings/' + k); OS.$$('[data-tab]', page).forEach(b => b.classList.toggle('on', b.dataset.tab === k)); S[k](tc, sel); };
    OS.$('.tabs', page).onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };
    show(cur);
  };
  const S = {};
  const locked = what => `<div class="infobox">${OS.icon('lock')}<span>عرض فقط: تعديل ${what} يتطلب صلاحية إضافية.</span></div>`;
  const reorder = async (table, list, i, dir) => { const j = i + dir; if (j < 0 || j >= list.length) return; const a = list[i], b = list[j]; await q(sb().from(table).update({ sort: j }).eq(table === 'os_types' ? 'key' : 'id', table === 'os_types' ? a.key : a.id)); await q(sb().from(table).update({ sort: i }).eq(table === 'os_types' ? 'key' : 'id', table === 'os_types' ? b.key : b.id)); };

  S.departments = (el) => {
    const can = OS.can('manage_settings'), ds = OS.meta.departments.slice().sort(OS.by('sort'));
    el.innerHTML = `${can ? '' : locked('الأقسام')}<section class="card"><div class="ch"><h3>الأقسام <small>${ds.length}</small></h3>${can ? `<button class="btn sm pri" data-a="add">${OS.icon('plus')}قسم جديد</button>` : ''}</div>
      <ul class="slist">${ds.map((d, i) => `<li class="${d.archived_at ? 'arch' : ''}">${OS.deptMark(d)}<div><b>${h(d.name)}</b><small>${h(d.description || d.name_en)}</small></div>
        ${(d.modules || []).includes('content') ? `<span class="tag ok" title="من تقويم المحتوى فيه يُتابَع تقويم كل الأقسام">${OS.icon('calendar', 'sm')}صاحب خطة المحتوى</span>` : ''}<span class="tag">${d.access === 'team' ? 'خاص' : 'عام'}</span>${d.archived_at ? '<span class="tag warn">مؤرشف</span>' : ''}${d.lead_id ? OS.avatar(d.lead_id, 'xs') : ''}
        ${can ? `<button class="btn icon sm ghost" data-up="${i}" aria-label="أعلى" ${i ? '' : 'disabled'}>${OS.icon('up')}</button><button class="btn icon sm ghost" data-dn="${i}" aria-label="أسفل" ${i < ds.length - 1 ? '' : 'disabled'}>${OS.icon('down')}</button><button class="btn icon sm ghost" data-e="${d.id}" aria-label="تعديل">${OS.icon('edit')}</button>` : ''}${OS.meta.me.role === 'owner' ? `<button class="btn icon sm ghost danger" data-del="${d.id}" aria-label="حذف القسم" title="حذف القسم">${OS.icon('trash')}</button>` : ''}</li>`).join('')}</ul></section>`;
    el.onclick = async e => {
      if (e.target.closest('[data-a=add]')) return OS.deptDialog();
      const ed = e.target.closest('[data-e]'); if (ed) return OS.deptDialog(OS.dept(ed.dataset.e));
      const dl = e.target.closest('[data-del]'); if (dl) { if (await OS.deptDelete(OS.dept(dl.dataset.del))) S.departments(el); return; }
      const u = e.target.closest('[data-up],[data-dn]'); if (u) { try { await reorder('os_departments', ds, +(u.dataset.up ?? u.dataset.dn), u.dataset.up != null ? -1 : 1); await reloadMeta(); S.departments(el); } catch (er) { OS.fail(er); } }
    };
  };

  S.types = el => {
    const can = OS.can('manage_settings'), ts = OS.meta.types.slice().sort(OS.by('sort'));
    el.innerHTML = `${can ? '' : locked('أنواع السجلات')}<section class="card"><div class="ch"><h3>أنواع السجلات</h3>${can ? `<button class="btn sm pri" data-a="add">${OS.icon('plus')}نوع جديد</button>` : ''}</div>
      <p class="muted sm">كل نوع له حالاته وحقوله وعروضه. يمكنكم إضافة أنواع جديدة كاملة (مثل: عقود، معارض، شحنات) دون برمجة.</p>
      <ul class="slist">${ts.map((t, i) => `<li class="${t.archived_at ? 'arch' : ''}"><span class="dic">${OS.icon(t.icon)}</span><div><b>${h(t.name_plural)}</b><small>${h(t.name)} · رمز <code>${h(t.prefix)}-0001</code>${t.has_category ? ' · يستخدم التصنيفات' : ''}</small></div>
        ${t.is_system ? '<span class="tag">أساسي</span>' : '<span class="tag ok">مخصص</span>'}${t.archived_at ? '<span class="tag warn">مؤرشف</span>' : ''}<a class="link sm" href="#/t/${t.key}">فتح</a>
        ${can ? `<button class="btn icon sm ghost" data-up="${i}" aria-label="أعلى" ${i ? '' : 'disabled'}>${OS.icon('up')}</button><button class="btn icon sm ghost" data-dn="${i}" aria-label="أسفل" ${i < ts.length - 1 ? '' : 'disabled'}>${OS.icon('down')}</button><button class="btn icon sm ghost" data-e="${t.key}" aria-label="تعديل">${OS.icon('edit')}</button>` : ''}</li>`).join('')}</ul></section>`;
    const dlg = t => {
      const isNew = !t; t = t || { icon: 'doc', has_category: false };
      const d = OS.dialog({ title: isNew ? 'نوع سجل جديد' : 'تعديل النوع', body: `<div class="row2"><label class="fld"><span>الاسم المفرد</span><input class="inp" id="tn" value="${h(t.name || '')}" placeholder="مثال: عقد"></label><label class="fld"><span>الاسم بالجمع</span><input class="inp" id="tp" value="${h(t.name_plural || '')}" placeholder="مثال: العقود"></label></div>
        <div class="row2"><label class="fld"><span>المفتاح</span><input class="inp" id="tk" dir="ltr" value="${h(t.key || '')}" ${isNew ? '' : 'disabled'} placeholder="contract"></label><label class="fld"><span>بادئة الرمز</span><input class="inp" id="tx" dir="ltr" value="${h(t.prefix || '')}" ${isNew ? '' : 'disabled'} placeholder="CON" maxlength="5"></label></div>
        <label class="ck"><input type="checkbox" id="tc"${t.has_category ? ' checked' : ''}><span>يستخدم شجرة التصنيفات</span></label><div class="fld"><span class="lbl">الأيقونة</span>${OS.iconPicker(t.icon)}</div>`,
        foot: `${!isNew && !t.is_system ? `<button class="btn ghost" data-arch>${t.archived_at ? 'استعادة' : 'أرشفة النوع'}</button>` : ''}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>` });
      OS.$('[data-c]', d.el).onclick = () => d.close();
      const ar = OS.$('[data-arch]', d.el); if (ar) ar.onclick = async () => { try { await q(sb().from('os_types').update({ archived_at: t.archived_at ? null : new Date().toISOString() }).eq('key', t.key)); await reloadMeta(); d.close(); S.types(el); } catch (e) { OS.fail(e); } };
      OS.$('[data-ok]', d.el).onclick = async () => {
        const row = { name: OS.$('#tn', d.el).value.trim(), name_plural: OS.$('#tp', d.el).value.trim(), has_category: OS.$('#tc', d.el).checked, icon: OS.$('input[name=ic]:checked', d.el)?.value || 'doc' };
        if (!row.name || !row.name_plural) return OS.toast('أدخل الاسم المفرد والجمع', 'bad');
        try {
          if (isNew) {
            const key = OS.$('#tk', d.el).value.trim(), prefix = OS.$('#tx', d.el).value.trim().toUpperCase();
            if (!/^[a-z][a-z0-9_]{1,30}$/.test(key)) return OS.toast('المفتاح: أحرف إنجليزية صغيرة', 'bad');
            if (!/^[A-Z]{2,5}$/.test(prefix)) return OS.toast('البادئة: من 2 إلى 5 أحرف إنجليزية', 'bad');
            await q(sb().from('os_types').insert({ ...row, key, prefix, sort: OS.meta.types.length }));
            await q(sb().from('os_statuses').insert([{ type_key: key, name: 'جديد', color: '#9a8f7c', sort: 0 }, { type_key: key, name: 'قيد العمل', color: '#5a7fa8', sort: 1 }, { type_key: key, name: 'مكتمل', color: '#3f7a52', sort: 2, is_closed: true }]));
          } else await q(sb().from('os_types').update(row).eq('key', t.key));
          await reloadMeta(); d.close(); S.types(el); OS.toast('تم الحفظ');
        } catch (e) { OS.fail(e); }
      };
    };
    el.onclick = async e => {
      if (e.target.closest('[data-a=add]')) return dlg();
      const ed = e.target.closest('[data-e]'); if (ed) return dlg(OS.type(ed.dataset.e));
      const u = e.target.closest('[data-up],[data-dn]'); if (u) { try { await reorder('os_types', ts, +(u.dataset.up ?? u.dataset.dn), u.dataset.up != null ? -1 : 1); await reloadMeta(); S.types(el); } catch (er) { OS.fail(er); } }
    };
  };

  const typeSelect = (cur, id = 'tsel') => `<label class="fld inline"><span>النوع</span><select class="inp sel" id="${id}">${OS.activeTypes().map(t => `<option value="${t.key}"${t.key === cur ? ' selected' : ''}>${h(t.name_plural)}</option>`).join('')}</select></label>`;
  S.statuses = (el, selT) => {
    const can = OS.can('manage_settings'); let t = OS.type(selT) ? selT : OS.local.get('st-type', 'product');
    const draw = () => {
      const ss = OS.statusesOf(t, true);
      el.innerHTML = `${can ? '' : locked('الحالات')}<section class="card"><div class="ch">${typeSelect(t)}${can ? `<button class="btn sm pri" data-a="add">${OS.icon('plus')}حالة</button>` : ''}</div>
        <ul class="slist">${ss.map((s, i) => `<li class="${s.archived_at ? 'arch' : ''}"><input type="color" value="${h(s.color)}" data-col="${s.id}" ${can ? '' : 'disabled'} aria-label="اللون"><div><input class="inp ghostin" value="${h(s.name)}" data-nm="${s.id}" ${can ? '' : 'disabled'} aria-label="اسم الحالة"></div>
          ${OS.meta.ops ? `<select class="inp sm basesel" data-base="${s.id}" ${can ? '' : 'disabled'} aria-label="الحالة الأساسية" title="الحالة الأساسية الموحّدة">${OS.BASES.map(([k, l]) => `<option value="${k}"${s.base === k ? ' selected' : ''}>${l}</option>`).join('')}</select>` : `<label class="ck sm"><input type="checkbox" data-cl="${s.id}"${s.is_closed ? ' checked' : ''} ${can ? '' : 'disabled'}><span>حالة إغلاق</span></label>`}
          <label class="ck sm"><input type="checkbox" data-ap="${s.id}"${s.needs_approval ? ' checked' : ''} ${can ? '' : 'disabled'}><span>تحتاج اعتماد</span></label>
          ${OS.meta.coord ? `<label class="ck sm" title="لا يُنتقل إلى هذه الحالة قبل إكمال كل بنود قائمة التحقق"><input type="checkbox" data-rc="${s.id}"${s.require_checklist ? ' checked' : ''} ${can ? '' : 'disabled'}><span>تتطلب قائمة تحقق مكتملة</span></label><label class="ck sm" title="لا يُنتقل إلى هذه الحالة قبل ربط مخرج (سجل أو ملف)"><input type="checkbox" data-rd="${s.id}"${s.require_deliverable ? ' checked' : ''} ${can ? '' : 'disabled'}><span>تتطلب مخرجًا</span></label>` : ''}
          ${can ? `<button class="btn icon sm ghost" data-up="${i}" aria-label="أعلى" ${i ? '' : 'disabled'}>${OS.icon('up')}</button><button class="btn icon sm ghost" data-dn="${i}" aria-label="أسفل" ${i < ss.length - 1 ? '' : 'disabled'}>${OS.icon('down')}</button><button class="btn icon sm ghost" data-ar="${s.id}" aria-label="${s.archived_at ? 'استعادة' : 'أرشفة'}" title="${s.archived_at ? 'استعادة' : 'أرشفة'}">${OS.icon(s.archived_at ? 'restore' : 'archive')}</button>` : ''}</li>`).join('')}</ul>
        ${OS.meta.ops ? '<p class="muted sm">كل حالة خاصة بالقسم تُربط بحالة أساسية موحّدة (جاهز، منتظر، متوقف، قيد المراجعة…) حتى تعمل التقارير وصفحة «اليوم» على كل الأقسام بالطريقة نفسها. الحالتان «مكتمل» و«ملغى» تُغلقان السجل.</p>' : ''}
        <p class="muted sm">حالة «تحتاج اعتماد» لا يستطيع اختيارها إلا من يملك صلاحية الاعتماد، ويُفرض ذلك في قاعدة البيانات.${OS.meta.coord ? ' شروط المرحلة (قائمة تحقق مكتملة، مخرج مرفق) تُفرض أيضًا في قاعدة البيانات، ولا يعتمد أحد عمله بنفسه إذا كان له مراجع.' : ''}</p></section>`;
    };
    const up = async (id, patch) => { try { await q(sb().from('os_statuses').update(patch).eq('id', id)); await reloadMeta(); } catch (e) { OS.fail(e); } };
    el.onchange = async e => {
      const x = e.target;
      if (x.id === 'tsel') { t = x.value; OS.local.set('st-type', t); return draw(); }
      if (x.dataset.col) await up(x.dataset.col, { color: x.value });
      if (x.dataset.nm && x.value.trim()) await up(x.dataset.nm, { name: x.value.trim() });
      if (x.dataset.cl) await up(x.dataset.cl, { is_closed: x.checked });
      if (x.dataset.base) await up(x.dataset.base, { base: x.value });
      if (x.dataset.ap) await up(x.dataset.ap, { needs_approval: x.checked });
      if (x.dataset.rc) await up(x.dataset.rc, { require_checklist: x.checked });
      if (x.dataset.rd) await up(x.dataset.rd, { require_deliverable: x.checked });
    };
    el.onclick = async e => {
      const ss = OS.statusesOf(t, true);
      if (e.target.closest('[data-a=add]')) { const n = await OS.ask('حالة جديدة', { label: 'اسم الحالة' }); if (n) { try { await q(sb().from('os_statuses').insert({ type_key: t, name: n, sort: ss.length })); await reloadMeta(); draw(); } catch (er) { OS.fail(er); } } }
      const ar = e.target.closest('[data-ar]'); if (ar) { const s = OS.status(ar.dataset.ar); await up(s.id, { archived_at: s.archived_at ? null : new Date().toISOString() }); draw(); }
      const u = e.target.closest('[data-up],[data-dn]'); if (u) { try { await reorder('os_statuses', ss, +(u.dataset.up ?? u.dataset.dn), u.dataset.up != null ? -1 : 1); await reloadMeta(); draw(); } catch (er) { OS.fail(er); } }
    };
    draw();
  };

  S.fields = (el, selT) => {
    const can = OS.can('manage_fields'); let t = OS.type(selT) ? selT : OS.local.get('fl-type', 'product'), arch = false;
    const draw = () => {
      const fs = OS.meta.fields.filter(f => f.type_key === t && !f.category_id && (arch || !f.archived_at)).sort(OS.by('sort'));
      const cfs = OS.meta.fields.filter(f => f.type_key === t && f.category_id && (arch || !f.archived_at));
      const byCat = [...new Set(cfs.map(f => f.category_id))];
      el.innerHTML = `${can ? '' : locked('الحقول')}<section class="card"><div class="ch">${typeSelect(t)}<div class="acts"><label class="ck sm"><input type="checkbox" data-arch${arch ? ' checked' : ''}><span>المؤرشفة</span></label>${can ? `<button class="btn sm pri" data-a="add">${OS.icon('plus')}حقل</button>` : ''}</div></div>
        <h4 class="fh">حقول عامة لكل ${h(OS.type(t)?.name_plural)}</h4>
        <ul class="slist">${fs.map((f, i) => fieldRow(f, i, fs.length, can)).join('') || '<li class="muted">لا توجد حقول.</li>'}</ul>
        ${byCat.length ? `<h4 class="fh">حقول خاصة بتصنيفات</h4>${byCat.map(c => `<p class="sm"><a href="#/categories/${c}">${OS.icon('folder', 'sm')}${h(OS.catPathText(c))}</a></p><ul class="slist">${cfs.filter(f => f.category_id === c).sort(OS.by('sort')).map(f => fieldRow(f, -1, 0, can)).join('')}</ul>`).join('')}` : ''}
        ${OS.type(t)?.has_category ? '<p class="muted sm">لإضافة حقول تخص تصنيفًا معينًا وتُورَّث لفروعه، افتح التصنيف من مستكشف التصنيفات.</p>' : ''}</section>`;
    };
    const fieldRow = (f, i, n, can) => `<li class="${f.archived_at ? 'arch' : ''}"><div><b>${h(f.label)}</b><small><code>${h(f.key)}</code> · ${h(OS.F.KINDS[f.kind])}${f.required ? ' · مطلوب' : ''}${f.in_table ? ' · في الجدول' : ''}</small></div>
      ${f.sensitive ? `<span class="tag">${OS.icon('lock', 'sm')}محمي</span>` : ''}${f.archived_at ? '<span class="tag warn">مؤرشف</span>' : ''}
      ${can && i >= 0 ? `<button class="btn icon sm ghost" data-up="${i}" aria-label="أعلى" ${i ? '' : 'disabled'}>${OS.icon('up')}</button><button class="btn icon sm ghost" data-dn="${i}" aria-label="أسفل" ${i < n - 1 ? '' : 'disabled'}>${OS.icon('down')}</button>` : ''}${can ? `<button class="btn icon sm ghost" data-e="${f.id}" aria-label="تعديل">${OS.icon('edit')}</button>` : ''}</li>`;
    el.onchange = e => { if (e.target.id === 'tsel') { t = e.target.value; OS.local.set('fl-type', t); draw(); } if (e.target.matches('[data-arch]')) { arch = e.target.checked; draw(); } };
    el.onclick = async e => {
      if (e.target.closest('[data-a=add]')) { if (await OS.fieldDialog({ type_key: t })) draw(); }
      const ed = e.target.closest('[data-e]'); if (ed) { if (await OS.fieldDialog({ field: OS.meta.fields.find(f => f.id === ed.dataset.e) })) draw(); }
      const u = e.target.closest('[data-up],[data-dn]');
      if (u) { const fs = OS.meta.fields.filter(f => f.type_key === t && !f.category_id && (arch || !f.archived_at)).sort(OS.by('sort')); try { await reorder('os_fields', fs, +(u.dataset.up ?? u.dataset.dn), u.dataset.up != null ? -1 : 1); await reloadMeta(); draw(); } catch (er) { OS.fail(er); } }
    };
    draw();
  };

  S.roles = el => {
    const owner = OS.meta.me.role === 'owner';
    el.innerHTML = `${owner ? '' : locked('الأدوار (للمالك فقط)')}<section class="card"><h3>مصفوفة الصلاحيات</h3><p class="muted sm">هذه الصلاحيات تُفرض في قاعدة البيانات نفسها (Row Level Security)، وليست مجرد إخفاء أزرار. المالك يملك كل الصلاحيات دائمًا.</p>
      <div class="tblw"><table class="tbl mtx"><thead><tr><th>الصلاحية</th>${OS.meta.roles.map(r => `<th>${h(r.name)}</th>`).join('')}</tr></thead><tbody>
      ${OS.PERMS.map(([k, l]) => `<tr><th>${h(l)}</th>${OS.meta.roles.map(r => `<td><input type="checkbox" data-r="${r.key}" data-p="${k}"${r.key === 'owner' || r.perms?.[k] ? ' checked' : ''}${!owner || r.key === 'owner' ? ' disabled' : ''} aria-label="${h(l)} · ${h(r.name)}"></td>`).join('')}</tr>`).join('')}
      </tbody></table></div></section>`;
    el.onchange = async e => {
      const c = e.target.closest('[data-r]'); if (!c) return;
      const r = OS.meta.roles.find(x => x.key === c.dataset.r); const perms = { ...r.perms, [c.dataset.p]: c.checked };
      try { await q(sb().from('os_roles').update({ perms }).eq('key', r.key)); r.perms = perms; OS.toast('تم تحديث الصلاحية'); } catch (er) { OS.fail(er); c.checked = !c.checked; }
    };
  };

  S.workspace = el => {
    const can = OS.can('manage_settings'), ws = OS.meta.workspace, pf = ws.profile || {};
    el.innerHTML = `<section class="card"><h3>مساحة العمل</h3><label class="fld"><span>الاسم</span><input class="inp" id="wsn" value="${h(ws.name)}" ${can ? '' : 'disabled'}></label>${can ? '<div class="acts"><button class="btn pri" data-a="save">حفظ</button></div>' : ''}</section>
      <section class="card wsprof"><h3>بيانات شركتك في عروض الأسعار والفواتير المبدئية</h3>
        <p class="muted sm">تظهر كما تكتبها في رأس المستند وتذييله. اترك أي حقل فارغًا ليختفي من المستند.</p>
        <div class="sgrid">${[['name', 'اسم الشركة', 'عالم القهوة'], ['name_en', 'الاسم بالإنجليزية', '', 'ltr'], ['phone', 'الهاتف', '', 'ltr'], ['email', 'البريد', '', 'ltr'], ['website', 'الموقع', '', 'ltr'], ['cr', 'السجل التجاري', '', 'ltr'], ['vat', 'الرقم الضريبي', '', 'ltr']].map(([k, l, ph, dir]) => `<label class="fld"><span>${l}</span><input class="inp" data-pf="${k}" value="${h(pf[k] || '')}" placeholder="${h(ph || '')}"${dir ? ` dir="${dir}"` : ''} ${can ? '' : 'disabled'}></label>`).join('')}</div>
        <div class="sgrid two">
          <label class="fld"><span>العنوان</span><textarea class="inp" rows="3" data-pf="address" ${can ? '' : 'disabled'}>${h(pf.address || '')}</textarea></label>
          <label class="fld"><span>العنوان بالإنجليزية</span><textarea class="inp" rows="3" dir="ltr" data-pf="address_en" ${can ? '' : 'disabled'}>${h(pf.address_en || '')}</textarea></label>
          <label class="fld"><span>بيانات التحويل البنكي <small class="muted">(تظهر في الفاتورة المبدئية فقط)</small></span><textarea class="inp" rows="4" dir="auto" data-pf="bank" placeholder="اسم البنك، اسم الحساب، IBAN، SWIFT" ${can ? '' : 'disabled'}>${h(pf.bank || '')}</textarea></label>
          <label class="fld"><span>شروط ثابتة <small class="muted">(سطر لكل شرط، تُضاف لكل مستند)</small></span><textarea class="inp" rows="4" dir="auto" data-pf="terms" ${can ? '' : 'disabled'}>${h(pf.terms || '')}</textarea></label>
        </div>
        ${can ? '<div class="acts"><button class="btn pri" data-a="prof">حفظ بيانات المستندات</button></div>' : ''}</section>
      <section class="card"><h3>عن النظام</h3><dl class="kv one"><div><dt>الإصدار</dt><dd>Coffee OS 1.0</dd></div><div><dt>قاعدة البيانات</dt><dd>Supabase · جداول os_* · ترحيل 006</dd></div><div><dt>الملفات</dt><dd>حاوية خاصة os-files بروابط موقّعة مؤقتة</dd></div></dl>
      <p class="muted sm">النظام لا يجمع بيانات من المنصات تلقائيًا، ولا يرسل رسائل نيابة عن الفريق، ولا يفترض أسعار صرف أو رسومًا جمركية.</p></section>`;
    const pv = OS.$('[data-a=prof]', el); if (pv) pv.onclick = async () => {
      const profile = { ...pf }; el.querySelectorAll('[data-pf]').forEach(x => { const v = x.value.trim(); if (v) profile[x.dataset.pf] = v; else delete profile[x.dataset.pf]; });
      pv.disabled = true;
      try { await q(sb().from('os_workspaces').update({ profile }).eq('id', ws.id)); await reloadMeta(); OS.toast('حُفظت بيانات المستندات'); }
      catch (e) { OS.fail(/profile/.test(e?.message || '') ? new Error('شغّل ملف 020 في Supabase أولًا') : e); }
      pv.disabled = false;
    };
    const sv = OS.$('[data-a=save]', el); if (sv) sv.onclick = async () => { try { await q(sb().from('os_workspaces').update({ name: OS.$('#wsn', el).value.trim() || 'Coffee OS' }).eq('id', ws.id)); await reloadMeta(); OS.buildShell(); OS.toast('تم الحفظ'); } catch (e) { OS.fail(e); } };
  };

  S.data = el => {
    el.innerHTML = `<section class="card"><h3>الاستيراد</h3><p class="muted">استورد من CSV أو Excel مع معاينة وربط للأعمدة وتحقق من القيم واكتشاف للتكرار قبل الحفظ.</p>${OS.can('create') ? `<button class="btn pri" data-a="imp">${OS.icon('upload')}بدء الاستيراد</button>` : locked('الاستيراد')}</section>
      <section class="card"><h3>التصدير</h3>${OS.can('export') ? `<p class="muted sm">يُصدَّر ما تستطيع رؤيته فقط. الحقول المحمية لا تُصدَّر لمن لا يملك صلاحيتها.</p><ul class="slist">${OS.activeTypes().map(t => `<li><span class="dic">${OS.icon(t.icon)}</span><div><b>${h(t.name_plural)}</b></div><button class="btn sm ghost" data-x="${t.key}" data-f="csv">CSV</button><button class="btn sm ghost" data-x="${t.key}" data-f="xlsx">Excel</button></li>`).join('')}</ul>` : locked('التصدير')}</section>`;
    el.onclick = async e => {
      if (e.target.closest('[data-a=imp]')) return OS.importWizard();
      const x = e.target.closest('[data-x]'); if (!x) return;
      try { await OS.store.ensure(x.dataset.x); const cols = OS.columns(x.dataset.x); await OS.exportRows(OS.type(x.dataset.x).name_plural, cols, OS.store.list(x.dataset.x), x.dataset.f); } catch (er) { OS.fail(er); }
    };
  };

  // ───────── team ─────────
  R.team = async page => {
    const can = OS.can('manage_team');
    const draw = () => {
      const ms = OS.meta.members;
      page.innerHTML = OS.ph('الفريق', 'الأعضاء وأدوارهم وأقسامهم.', can ? `<button class="btn pri" data-a="add">${OS.icon('plus')}إضافة عضو</button>` : '') +
        `${can ? `<div class="infobox">${OS.icon('note')}<span>أضف العضو ببريده وأرسل له دعوة. تصله رسالة مرتبة فيها زر التفعيل وخطوات واضحة، فيختار كلمة مروره بنفسه ويُربط حسابه تلقائيًا بدوره وأقسامه.</span></div>` : ''}
        <section class="card"><div class="tblw"><table class="tbl tteam"><thead><tr><th>العضو</th><th>الدور</th><th>الأقسام</th><th>الحالة</th>${can ? '<th></th>' : ''}</tr></thead><tbody>
        ${ms.map(m => { const ds = OS.meta.deptMembers.filter(x => x.member_id === m.id); return `<tr class="${m.active ? '' : 'arch'}"><td><span class="who">${OS.avatar(m.id, 'sm')}<span><b>${h(m.name || '—')}</b><small dir="ltr">${h(m.email)}</small>${m.title ? `<small>${h(m.title)}</small>` : ''}</span></span></td>
          <td><span class="trole r-${h(m.role)}">${OS.icon({ owner: 'star', admin: 'settings', manager: 'flag', member: 'user', viewer: 'eye' }[m.role] || 'user', 'sm')}${h(OS.meta.roles.find(r => r.key === m.role)?.name || m.role)}</span></td>
          <td>${ds.map(x => { const d = OS.dept(x.department_id); return d ? `<span class="tdep${x.role === 'manager' ? ' mgr' : ''}" title="${x.role === 'manager' ? 'مدير القسم' : x.role === 'viewer' ? 'مشاهد' : 'عضو'}">${OS.deptMark(d)}<span>${h(d.name)}</span>${x.role === 'manager' ? OS.icon('star', 'sm') : ''}</span>` : ''; }).join('') || '<span class="nil">—</span>'}</td>
          <td>${!m.active ? `<span class="tst off">${OS.icon('lock', 'sm')}موقوف</span>` : m.user_id ? `<span class="tst ok">${OS.icon('check', 'sm')}مفعّل</span>` : `<span class="invst"><span class="tst wait">${OS.icon(m.invited_at ? 'mail' : 'clock', 'sm')}بانتظار التفعيل</span><small>${m.invited_at ? 'أُرسلت الدعوة ' + OS.fmt.rel(m.invited_at) : 'لم تُرسل دعوة بعد'}</small></span>`}</td>
          ${can ? `<td class="nowrap"><span class="tma" role="group" aria-label="إجراءات ${h(m.name || m.email)}">${m.active && !m.user_id ? `<button class="tmb inv" data-inv="${m.id}" data-tip="${m.invited_at ? 'إعادة إرسال الدعوة' : 'إرسال دعوة'}" aria-label="${m.invited_at ? 'إعادة إرسال الدعوة' : 'إرسال دعوة'}">${OS.icon('mail')}</button>` : ''}<button class="tmb" data-e="${m.id}" data-tip="تعديل" aria-label="تعديل">${OS.icon('edit')}</button>${editable(m) ? (m.active ? `<button class="tmb" data-sus="${m.id}" data-tip="إيقاف الحساب" aria-label="إيقاف الحساب">${OS.icon('lock')}</button>` : `<button class="tmb ok" data-react="${m.id}" data-tip="إعادة التفعيل" aria-label="إعادة التفعيل">${OS.icon('check')}</button>`) + `<button class="tmb del" data-del="${m.id}" data-tip="حذف من الفريق" aria-label="حذف من الفريق">${OS.icon('trash')}</button>` : ''}</span></td>` : ''}</tr>`; }).join('')}</tbody></table></div></section>`;
    };
    const dlg = m => {
      const isNew = !m; m = m || { role: 'member', active: true };
      const myRole = OS.meta.me.role;
      const ds = OS.meta.deptMembers.filter(x => x.member_id === m.id);
      const d = OS.dialog({ title: isNew ? 'إضافة عضو' : 'تعديل العضو', wide: true, body: `<div class="row2"><label class="fld"><span>الاسم</span><input class="inp" id="mn" value="${h(m.name || '')}"></label><label class="fld"><span>البريد الإلكتروني</span><input class="inp" id="me" dir="ltr" type="email" value="${h(m.email || '')}" ${isNew ? '' : 'disabled'}></label></div>
        <div class="row2"><label class="fld"><span>المسمى الوظيفي</span><input class="inp" id="mt" value="${h(m.title || '')}"></label><label class="fld"><span>الدور</span><select class="inp sel" id="mr" ${m.id === OS.meta.me.id ? 'disabled' : ''}>${OS.meta.roles.filter(r => r.key !== 'owner' || myRole === 'owner').map(r => `<option value="${r.key}"${r.key === m.role ? ' selected' : ''}>${h(r.name)}</option>`).join('')}</select></label></div>
        <div class="fld"><span class="lbl">الأقسام</span><table class="tbl mini"><tbody>${OS.activeDepts().map(dp => { const x = ds.find(y => y.department_id === dp.id); return `<tr><td><span class="chip" style="--c:${h(dp.color)}">${h(dp.name)}</span></td><td><select class="inp sel sm" data-d="${dp.id}"><option value="">—</option><option value="manager"${x?.role === 'manager' ? ' selected' : ''}>مدير القسم</option><option value="member"${x?.role === 'member' ? ' selected' : ''}>عضو</option><option value="viewer"${x?.role === 'viewer' ? ' selected' : ''}>مشاهد</option></select></td></tr>`; }).join('')}</tbody></table></div>
        ${!isNew && m.id !== OS.meta.me.id ? `<label class="ck"><input type="checkbox" id="ma"${m.active ? ' checked' : ''}><span>الحساب نشط</span></label>` : ''}
        ${isNew ? `<label class="ck"><input type="checkbox" id="msend" checked><span>أرسل له دعوة بالبريد الآن ليفعّل حسابه ويختار كلمة مروره</span></label>` : ''}`,
        foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>' });
      OS.$('[data-c]', d.el).onclick = () => d.close();
      OS.$('[data-ok]', d.el).onclick = async () => {
        const row = { name: OS.$('#mn', d.el).value.trim(), title: OS.$('#mt', d.el).value.trim() };
        if (m.id !== OS.meta.me.id) row.role = OS.$('#mr', d.el).value;
        if (OS.$('#ma', d.el)) row.active = OS.$('#ma', d.el).checked;
        try {
          let id = m.id;
          if (isNew) { const em = OS.$('#me', d.el).value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return OS.toast('أدخل بريدًا صحيحًا', 'bad'); id = (await q(sb().from('os_members').insert({ ...row, email: em }).select().single())).id; }
          else await q(sb().from('os_members').update(row).eq('id', m.id));
          for (const s of OS.$$('[data-d]', d.el)) {
            const was = ds.find(y => y.department_id === s.dataset.d)?.role || '', now = s.value; if (was === now) continue;
            if (!now) await q(sb().from('os_department_members').delete().eq('department_id', s.dataset.d).eq('member_id', id));
            else if (!was) await q(sb().from('os_department_members').insert({ department_id: s.dataset.d, member_id: id, role: now }));
            else await q(sb().from('os_department_members').update({ role: now }).eq('department_id', s.dataset.d).eq('member_id', id));
          }
          const sendNow = isNew && OS.$('#msend', d.el)?.checked;
          await reloadMeta(); d.close(); draw(); OS.toast('تم الحفظ');
          if (sendNow) await invite(id);
        } catch (e) { OS.fail(e); }
      };
    };
    // email invitation: the os-invite Edge Function makes a one-time link and sends a designed email
    // who can be suspended, reactivated or removed: not yourself, and the owner only by the owner (database enforces the same)
    const editable = m => m.id !== OS.meta.me.id && (m.role !== 'owner');
    const setActive = async (m, on) => {
      if (!on && !(await OS.confirm(`سيتوقف دخول «${m.name || m.email}» فورًا، ويبقى اسمه على أعماله. تستطيع إعادة تفعيله في أي وقت.`, { title: 'إيقاف الحساب', ok: 'إيقاف', danger: true }))) return;
      try { await q(sb().from('os_members').update({ active: on }).eq('id', m.id)); await reloadMeta(); draw(); OS.toast(on ? 'أُعيد تفعيل الحساب' : 'أُوقف الحساب'); } catch (e) { OS.fail(e); }
    };
    const remove = async m => {
      const who = m.name || m.email;
      const text = m.user_id
        ? `سيُحذف «${who}» من الفريق ويفقد الدخول فورًا، وتُزال عضويته من الأقسام. أعماله وسجلاته تبقى في النظام لكن بدون اسمه. إذا أردت إبقاء اسمه على أعماله، استخدم «إيقاف الحساب» بدلًا من الحذف.`
        : `سيُحذف «${who}» من الفريق وتُلغى دعوته. حتى لو فتح الرابط المرسل له، لن يحصل على أي صلاحية.`;
      if (!(await OS.confirm(text, { title: 'حذف من الفريق', ok: 'حذف نهائيًا', danger: true }))) return;
      try { await q(sb().from('os_members').delete().eq('id', m.id)); await reloadMeta(); draw(); OS.toast('حُذف من الفريق'); } catch (e) { OS.fail(e); }
    };
    const more = (btn, m) => OS.menu(btn, [
      { label: 'تعديل', icon: 'edit', onClick: () => dlg(m) },
      ...(m.active && !m.user_id ? [{ label: m.invited_at ? 'إعادة إرسال الدعوة' : 'إرسال دعوة', icon: 'mail', onClick: () => invite(m.id) }] : []),
      ...(editable(m) ? [m.active ? { label: 'إيقاف الحساب', icon: 'lock', onClick: () => setActive(m, false) } : { label: 'إعادة تفعيل الحساب', icon: 'check', onClick: () => setActive(m, true) }] : []),
      ...(editable(m) ? ['-', { label: 'حذف من الفريق', icon: 'trash', danger: true, onClick: () => remove(m) }] : [])
    ], { align: 'end' });
    const failDialog = (who, msg, detail) => OS.dialog({ title: 'تعذّر إرسال الدعوة', body: `<p class="lead">${h(msg)}</p>${detail ? `<p class="muted sm">التفاصيل التقنية: <code dir="ltr">${h(detail)}</code></p>` : ''}<p class="muted sm">العضو: ${h(who)}</p>`, foot: '<button class="btn pri" data-x>حسنًا</button>' });
    const invite = async id => {
      const m = OS.member(id), b = OS.$(`[data-inv="${id}"]`, page);
      if (b) { b.disabled = true; b.lastChild.textContent = 'جارٍ الإرسال…'; }
      try {
        const { data, error } = await OS.sb.functions.invoke('os-invite', { body: { member_id: id } });
        if (error) {
          let body = {}; try { body = await error.context?.json?.(); } catch (_) {}
          const st = error.context?.status, code = body?.code;
          const msg = (st === 404 && !code ? 'خدمة الدعوات غير منشورة بعد في Supabase (os-invite).'
            : st === 401 ? 'Supabase رفض الطلب قبل وصوله لخدمة الدعوات. أطفئ «Verify JWT» في إعدادات os-invite.'
            : code === 'mail' && /gmail login/i.test(body.error || '') ? 'رفض Gmail تسجيل الدخول. تأكد من GMAIL_USER ومن كلمة مرور التطبيقات (16 حرفًا) في أسرار Supabase.'
            : code === 'mail' && /no email sender/i.test(body.error || '') ? 'لا يوجد مرسل بريد مُعد. أضف GMAIL_USER و GMAIL_APP_PASSWORD في أسرار Edge Functions.'
            : code === 'forbidden' ? 'لا تملك صلاحية إدارة الفريق.'
            : code === 'active' ? 'هذا العضو فعّل حسابه بالفعل.'
            : code === 'inactive' ? 'الحساب موقوف. فعّله أولًا ثم أرسل الدعوة.'
            : code === 'mail' ? 'تعذّر إرسال البريد: ' + (body.error || '')
            : /Failed to send a request|fetch/i.test(error.message) ? 'خدمة الدعوات غير منشورة بعد في Supabase (os-invite).'
            : 'لم تُرسل الدعوة.');
          const e = new Error(msg); e.detail = [st, code, body?.error || error.message].filter(Boolean).join(' · '); throw e;
        }
        OS.toast(data?.type === 'recovery' ? 'أُرسل رابط إكمال التفعيل إلى ' + m.email : 'أُرسلت الدعوة إلى ' + m.email);
        await reloadMeta(); draw();
      } catch (e) { draw(); const d = failDialog(m.name || m.email, e.message || String(e), e.detail || ''); OS.$('[data-x]', d.el).onclick = () => d.close(); }
    };
    page.onclick = e => { if (e.target.closest('[data-a=add]')) dlg(); const iv = e.target.closest('[data-inv]'); if (iv) return invite(iv.dataset.inv); const ra = e.target.closest('[data-react]'); if (ra) return setActive(OS.member(ra.dataset.react), true); const su = e.target.closest('[data-sus]'); if (su) return setActive(OS.member(su.dataset.sus), false); const de = e.target.closest('[data-del]'); if (de) return remove(OS.member(de.dataset.del)); const mo = e.target.closest('[data-more]'); if (mo) return more(mo, OS.member(mo.dataset.more)); const ed = e.target.closest('[data-e]'); if (ed) dlg(OS.member(ed.dataset.e)); };
    draw();
  };

  // ───────── documents ─────────
  const latestOnly = fs => { const prev = new Set(fs.map(f => f.prev_id).filter(Boolean)); return fs.filter(f => !prev.has(f.id)); };
  const fIcon = f => /^image\//.test(f.mime) ? 'image' : 'file';
  OS.preview = async (f, all) => {
    const versions = []; if (all) { let c = f; while (c) { versions.push(c); c = all.find(x => x.id === c.prev_id); } }
    let url = ''; try { url = await OS.files.url(f.path); } catch (e) { OS.fail(e); }
    const isImg = /^image\//.test(f.mime), isPdf = f.mime === 'application/pdf';
    const d = OS.dialog({ title: f.name, wide: true, body: `<div class="pv">${isImg ? `<img src="${h(url)}" alt="${h(f.name)}">` : isPdf ? `<iframe src="${h(url)}" title="${h(f.name)}"></iframe>` : `<div class="empty sm">${OS.icon('file')}<p>لا تتوفر معاينة لهذا النوع.</p></div>`}</div>
      <dl class="kv"><div><dt>النوع</dt><dd>${h(f.kind)}</dd></div><div><dt>الحجم</dt><dd>${OS.files.size(f.size)}</dd></div><div><dt>الإصدار</dt><dd>v${f.version}</dd></div><div><dt>رفعه</dt><dd>${h(OS.memberName(f.uploaded_by))} · ${OS.fmt.datetime(f.created_at)}</dd></div></dl>
      ${versions.length > 1 ? `<h4 class="fh">سجل الإصدارات</h4><ul class="lst">${versions.map(v => `<li><div class="lm"><b>v${v.version} · ${h(v.name)}</b><span class="sub">${OS.fmt.datetime(v.created_at)} · ${h(OS.memberName(v.uploaded_by))}</span></div><div class="lr"><button class="btn sm ghost" data-open="${h(v.path)}">فتح</button></div></li>`).join('')}</ul>` : ''}`,
      foot: `<a class="btn pri" href="${h(url)}" target="_blank" rel="noopener" download="${h(f.name)}">${OS.icon('download')}تنزيل</a>` });
    OS.F.hydrate(d.el);
  };
  // pick: let the person link the new file to records right here (used from the documents page)
  const uploadDialog = ({ links = [], prev = null, pick = false, kind = '' } = {}) => new Promise(res => {
    let done = null; const picked = [];
    const d = OS.dialog({ title: prev ? 'رفع إصدار جديد من «' + prev.name + '»' : 'رفع ملف', body: `<label class="drop"><input type="file" id="uf" ${prev ? '' : 'multiple'}>${OS.icon('upload')}<span>اختر ملفًا أو اسحبه هنا</span><small>الحد الأقصى 50MB</small></label><div class="ufl muted sm"></div>
      <div class="row2"><label class="fld"><span>نوع المستند</span><select class="inp sel" id="uk">${OS.FILE_KINDS.map(k => `<option${k === (prev?.kind || kind) ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
        <label class="fld"><span>ينتهي في <small class="muted">(للشهادات والعقود)</small></span><input class="inp" type="date" id="ux" value="${h(prev?.expires_at || '')}"></label></div>
      ${pick ? `<div class="fld"><span class="lbl">يخص</span><div class="upk"></div><button type="button" class="btn sm ghost" data-pk>${OS.icon('link')}ربط بعميل أو مورد أو منتج…</button><small class="muted">الملف المرتبط يراه من يرى السجل. غير المرتبط يراه كل الفريق.</small></div>` : ''}`, foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>رفع</button>', onClose: () => res(done) });
    const inp = OS.$('#uf', d.el), dz = OS.$('.drop', d.el);
    const drawPk = () => { const b = OS.$('.upk', d.el); if (b) b.innerHTML = picked.map((r, i) => `<span class="chip">${h(r.title)}<button type="button" class="chx" data-rm="${i}" aria-label="إزالة">${OS.icon('x', 'sm')}</button></span>`).join(''); };
    d.el.addEventListener('click', async e => {
      if (e.target.closest('[data-pk]')) { const r = await OS.pickRecord({}); if (r && !picked.some(x => x.id === r.id)) { picked.push(r); drawPk(); } }
      const rm = e.target.closest('[data-rm]'); if (rm) { picked.splice(+rm.dataset.rm, 1); drawPk(); }
    });
    inp.onchange = () => OS.$('.ufl', d.el).textContent = [...inp.files].map(f => f.name).join('، ');
    dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over');
    dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); inp.files = e.dataTransfer.files; inp.onchange(); };
    OS.$('[data-c]', d.el).onclick = () => d.close();
    OS.$('[data-ok]', d.el).onclick = async e => {
      if (!inp.files.length) return OS.toast('اختر ملفًا', 'bad');
      e.target.disabled = true; e.target.textContent = 'جارٍ الرفع…';
      try { const all = [...links, ...picked.map(r => ({ record_id: r.id }))]; done = []; for (const f of inp.files) done.push(await OS.files.upload(f, { kind: OS.$('#uk', d.el).value, prev, links: all, expires_at: OS.$('#ux', d.el).value || null })); OS.toast('تم الرفع'); d.close(); }
      catch (er) { OS.fail(er); e.target.disabled = false; e.target.textContent = 'رفع'; }
    };
  });
  OS.fileList = async (el, { record = null, dept = null, canEdit, refresh }) => {
    const fs = record ? await OS.files.forRecord(record.id) : await OS.files.forDept(dept.id);
    const latest = latestOnly(fs);
    const linkKey = record ? { record_id: record.id } : { department_id: dept.id };
    el.innerHTML = `<section class="card"><div class="ch"><h3>المستندات <small>${latest.length}</small></h3>${canEdit ? `<div class="acts"><button class="btn sm ghost" data-a="link">${OS.icon('link')}ربط ملف موجود</button><button class="btn sm pri" data-a="up">${OS.icon('upload')}رفع ملف</button></div>` : ''}</div>
      ${latest.length ? `<ul class="files">${latest.map(f => `<li><span class="fic">${OS.icon(fIcon(f))}</span><button class="fname" data-pv="${f.id}"><b>${h(f.name)}</b><small>${h(f.kind)} · ${OS.files.size(f.size)} · v${f.version} · ${OS.fmt.date(f.created_at)}${f.expires_at ? ` · <span class="${OS.files.expiry(f) ? 'late' : ''}">${OS.files.expiry(f) === 'expired' ? 'انتهى' : 'ينتهي'} ${OS.fmt.date(f.expires_at)}</span>` : ''}</small></button>
        ${canEdit ? `<button class="btn icon sm ghost" data-ver="${f.id}" aria-label="إصدار جديد" title="إصدار جديد">${OS.icon('upload')}</button><button class="btn icon sm ghost" data-un="${f._link.id}" aria-label="إلغاء الربط" title="إلغاء الربط">${OS.icon('x')}</button>` : ''}</li>`).join('')}</ul>` : '<div class="empty sm"><p>لا توجد مستندات مرتبطة.</p></div>'}</section>`;
    el.onclick = async e => {
      const pv = e.target.closest('[data-pv]'); if (pv) { const all = await OS.files.all(); return OS.preview(fs.find(f => f.id === pv.dataset.pv), all); }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'up') { if (await uploadDialog({ links: [linkKey] })) refresh(); }
      if (a === 'link') { const f = await pickFile(latest.map(x => x.id)); if (f) { try { await OS.files.link(f.id, linkKey); refresh(); } catch (er) { OS.fail(er); } } }
      const ver = e.target.closest('[data-ver]'); if (ver) { const prev = fs.find(f => f.id === ver.dataset.ver); const allLinks = (await OS.files.allLinks()).filter(l => l.file_id === prev.id).map(l => ({ record_id: l.record_id, department_id: l.department_id })); if (await uploadDialog({ prev, links: allLinks })) refresh(); }
      const un = e.target.closest('[data-un]'); if (un && await OS.confirm('إلغاء ربط الملف بهذا السجل؟ يبقى الملف في المستندات.', { ok: 'إلغاء الربط' })) { try { await OS.files.unlink(un.dataset.un); refresh(); } catch (er) { OS.fail(er); } }
    };
  };
  const pickFile = exclude => new Promise(async res => {
    let done = false; const all = latestOnly(await OS.files.all()).filter(f => !exclude.includes(f.id) && !f.archived_at);
    const d = OS.dialog({ title: 'ربط ملف موجود', body: `<label class="srch big">${OS.icon('search')}<input type="search" id="pfq" placeholder="ابحث باسم الملف"></label><ul class="pick"></ul>`, onClose: () => { if (!done) res(null); } });
    const draw = () => { const n = OS.norm(OS.$('#pfq', d.el).value); OS.$('.pick', d.el).innerHTML = all.filter(f => !n || OS.norm(f.name).includes(n)).slice(0, 50).map(f => `<li><button data-id="${f.id}">${OS.icon(fIcon(f))}<b>${h(f.name)}</b><span class="muted sm">${h(f.kind)}</span></button></li>`).join('') || '<li class="empty sm"><p>لا ملفات.</p></li>'; };
    OS.$('#pfq', d.el).oninput = draw; draw();
    OS.$('.pick', d.el).onclick = e => { const b = e.target.closest('[data-id]'); if (b) { done = true; res(all.find(f => f.id === b.dataset.id)); d.close(); } };
  });
  // the documents page lives in docs.js; it reuses these
  Object.assign(OS.files, { dialog: uploadDialog, pick: pickFile, latest: latestOnly, icon: fIcon });

  // ───────── notifications ─────────
  let notifs = [];
  const pollNotifs = OS.pollNotifs = async () => { try { notifs = await OS.notifications.mine(); const n = notifs.filter(x => !x.read_at).length; const b = OS.$('#bellc'); if (b) { b.hidden = !n; b.textContent = n > 9 ? '9+' : n; } } catch { } };
  OS.notifPanel = async btn => {
    await pollNotifs();
    const unread = notifs.filter(x => !x.read_at);
    OS.menu(btn, notifs.length ? [{ head: 'الإشعارات' }, ...notifs.slice(0, 12).map(n => ({ label: ({ assigned: 'تعيين: ', comment: 'تعليق: ', review: 'مراجعة: ', revision: 'تعديل مطلوب: ', changed: 'تغيير في الخطة: ', request: 'طلب وارد: ', escalation: 'تصعيد: ', done: 'اكتمل: ', unblocked: 'جاهز للبدء: ', blocked: 'متوقف: ', due_soon: 'موعد قريب: ', overdue: 'متأخر: ' }[n.kind] || '') + (n.title || ''), hint: n.body + ' · ' + OS.fmt.rel(n.created_at), icon: n.read_at ? 'bell' : 'spark', onClick: async () => { if (!n.read_at) OS.notifications.read([n.id]).then(pollNotifs); if (n.record_id) OS.go('#/r/' + n.record_id); } })), ...(unread.length ? ['-', { label: 'تعليم الكل كمقروء', icon: 'check', onClick: () => OS.notifications.read(unread.map(x => x.id)).then(pollNotifs) }] : [])] : [{ head: 'لا توجد إشعارات' }]);
  };

  // ───────── command palette ─────────
  OS.palette = () => {
    if (OS.$('.ov-dlg .pal')) return;
    const d = OS.dialog({ title: 'بحث وأوامر', body: `<div class="pal"><label class="srch big">${OS.icon('search')}<input type="search" id="pq" placeholder="ابحث بالعربية أو English أو 中文…" autocomplete="off" autofocus></label><div class="pres" role="listbox"></div><p class="muted sm phint">↑↓ للتنقل · Enter للفتح · Esc للإغلاق</p></div>` });
    const inp = OS.$('#pq', d.el), out = OS.$('.pres', d.el); let items = [], idx = 0, seq = 0;
    const pages = OS.NAV.flatMap(g => g[1]).map(([k, l, ic]) => ({ g: 'الصفحات', label: l, icon: ic, go: '#/' + k }));
    const actions = OS.can('create') ? OS.activeTypes().map(t => ({ g: 'إجراءات', label: 'إضافة ' + t.name, icon: 'plus', run: () => OS.quickCreate(t.key) })) : [];
    const render = () => {
      let g = ''; out.innerHTML = items.map((it, i) => { const head = it.g !== g ? `<div class="pg">${h(it.g)}</div>` : ''; g = it.g; return head + `<button role="option" class="pi${i === idx ? ' on' : ''}" data-i="${i}" aria-selected="${i === idx}">${OS.icon(it.icon || 'doc')}<span>${h(it.label)}</span>${it.sub ? `<small>${h(it.sub)}</small>` : ''}</button>`; }).join('') || '<div class="empty sm"><p>لا نتائج.</p></div>';
      OS.$('.pi.on', out)?.scrollIntoView({ block: 'nearest' });
    };
    const search = async () => {
      const raw = inp.value.trim(), n = OS.norm(raw), my = ++seq;
      const loc = [...pages, ...actions].filter(x => !n || OS.norm(x.label).includes(n));
      const ds = OS.meta.departments.filter(x => !x.archived_at && n && OS.norm(x.name + ' ' + x.name_en).includes(n)).map(x => ({ g: 'الأقسام', label: x.name, icon: x.icon, go: '#/d/' + x.id }));
      const cs = n ? OS.meta.categories.filter(x => !x.archived_at && OS.norm(x.name + ' ' + x.name_en).includes(n)).slice(0, 8).map(x => ({ g: 'التصنيفات', label: x.name, sub: OS.catPathText(x.id), icon: 'folder', go: '#/categories/' + x.id })) : [];
      items = [...(n ? [] : loc.slice(0, 8)), ...ds, ...cs]; idx = 0; render();
      if (raw.length < 2) { items = [...loc.slice(0, 12), ...ds, ...cs]; render(); return; }
      try {
        const term = raw.toLowerCase().replace(/[%_\\]/g, m => '\\' + m);
        const rs = await q(sb().from('os_records').select('id,type_key,code,title,title_en,title_zh,status_id,archived_at').ilike('search', '%' + term + '%').order('updated_at', { ascending: false }).limit(40));
        if (my !== seq) return;
        const order = OS.activeTypes().map(t => t.key);
        const recs = rs.sort((a, b) => order.indexOf(a.type_key) - order.indexOf(b.type_key)).map(r => ({ g: OS.type(r.type_key)?.name_plural || r.type_key, label: r.title, sub: [r.code, r.title_en, r.title_zh].filter(Boolean).join(' · ') + (r.archived_at ? ' · مؤرشف' : ''), icon: OS.type(r.type_key)?.icon, go: '#/r/' + r.id }));
        items = [...recs, ...ds, ...cs, ...loc.slice(0, 6)]; idx = 0; render();
      } catch (e) { console.error(e); }
    };
    const run = it => { if (!it) return; d.close(); if (it.go) OS.go(it.go); else it.run(); };
    inp.oninput = OS.debounce(search, 160);
    inp.onkeydown = e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(items.length - 1, idx + 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(items[idx]); }
    };
    out.onclick = e => { const b = e.target.closest('[data-i]'); if (b) run(items[+b.dataset.i]); };
    search();
  };

  // ───────── import wizard ─────────
  const parseCSV = text => {
    const rows = []; let row = [], cur = '', qd = false;
    const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (qd) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else qd = false; } else cur += c; }
      else if (c === '"') qd = true; else if (c === sep) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(x => String(x).trim()));
  };
  const toNum = v => { if (v == null || v === '') return null; if (typeof v === 'number') return v; const n = Number(String(v).replace(/[,\s%]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))); return isNaN(n) ? NaN : n; };
  const toDate = v => { if (!v) return null; if (v instanceof Date) return isNaN(v) ? NaN : v; if (typeof v === 'number') return new Date(Math.round((v - 25569) * 864e5)); const d = new Date(String(v).trim().replace(/\//g, '-')); return isNaN(d) ? NaN : d; };
  OS.importWizard = (typeKey = null, { depts = [] } = {}) => {
    if (!OS.can('create')) return OS.toast('لا تملك صلاحية الإضافة', 'bad');
    let t = typeKey || 'product', head = [], body = [], map = [], plan = null;
    const d = OS.dialog({ title: 'استيراد بيانات', wide: true, body: '<ol class="wsteps"><li class="on">الملف</li><li>ربط الأعمدة</li><li>التحقق</li><li>الاستيراد</li></ol><div class="wb"></div>', foot: '<button class="btn ghost" data-c>إلغاء</button><span class="sp"></span><button class="btn ghost" data-back hidden>رجوع</button><button class="btn pri" data-next>التالي</button>' });
    const wb = OS.$('.wb', d.el), next = OS.$('[data-next]', d.el), back = OS.$('[data-back]', d.el); let step = 0;
    const steps = n => OS.$$('.wsteps li', d.el).forEach((li, i) => li.className = i < n ? 'done' : i === n ? 'on' : '');
    OS.$('[data-c]', d.el).onclick = () => d.close();
    const targets = () => {
      const T = OS.type(t);
      const base = [['', '— تجاهل —'], ['title', 'الاسم'], ['title_en', 'الاسم بالإنجليزية'], ['title_zh', 'الاسم بالصينية'], ['status', 'الحالة'], ['owner', 'المسؤول (بريد أو اسم)'], ['departments', 'الأقسام'], ...(T.has_category ? [['category', 'التصنيف (الاسم)']] : []), ['priority', 'الأولوية'], ['due_at', 'تاريخ الاستحقاق'], ['tags', 'الوسوم']];
      return [...base, ...OS.fieldsAllForType(t).filter(f => !['images', 'files'].includes(f.kind)).map(f => ['f:' + f.id, f.label + (f.category_id ? ' (' + (OS.cat(f.category_id)?.name || '') + ')' : '')])];
    };
    const auto = hd => {
      const n = OS.norm(hd); if (!n) return '';
      if (['name', 'title', 'الاسم', 'اسم', 'المنتج', 'الشركه', 'اسم المنتج', 'اسم الشركه'].includes(n)) return 'title';
      if (['name_en', 'english', 'english name', 'الاسم بالانجليزيه'].includes(n)) return 'title_en';
      if (['chinese', 'name_zh', 'chinese name', 'الاسم بالصينيه', '中文'].includes(n)) return 'title_zh';
      if (['status', 'الحاله'].includes(n)) return 'status'; if (['owner', 'المسوول', 'المسؤول'].includes(n)) return 'owner';
      if (['tags', 'الوسوم'].includes(n)) return 'tags'; if (['category', 'التصنيف'].includes(n)) return 'category'; if (['department', 'departments', 'القسم', 'الاقسام'].includes(n)) return 'departments';
      const f = OS.fieldsAllForType(t).find(x => OS.norm(x.label) === n || x.key === n); return f ? 'f:' + f.id : '';
    };
    const s0 = () => {
      step = 0; steps(0); back.hidden = true; next.textContent = 'التالي';
      wb.innerHTML = `<div class="row2"><label class="fld"><span>نوع السجلات</span><select class="inp sel" id="it">${OS.activeTypes().map(x => `<option value="${x.key}"${x.key === t ? ' selected' : ''}>${h(x.name_plural)}</option>`).join('')}</select></label>
        <label class="fld"><span>إضافة إلى قسم (اختياري)</span><select class="inp sel" id="idp"><option value="">—</option>${OS.activeDepts().map(x => `<option value="${x.id}"${depts[0] === x.id ? ' selected' : ''}>${h(x.name)}</option>`).join('')}</select></label></div>
        <label class="drop"><input type="file" id="ifile" accept=".csv,.xlsx,.xls,text/csv">${OS.icon('upload')}<span>اختر ملف CSV أو Excel</span><small>الصف الأول يجب أن يحتوي أسماء الأعمدة</small></label><div class="ifn muted sm"></div><div class="ipv"></div>`;
      OS.$('#it', wb).onchange = e => { t = e.target.value; };
      OS.$('#ifile', wb).onchange = async e => {
        const f = e.target.files[0]; if (!f) return; OS.$('.ifn', wb).textContent = f.name;
        try {
          let rows;
          if (/\.csv$/i.test(f.name) || f.type === 'text/csv') rows = parseCSV((await f.text()).replace(/^﻿/, ''));
          else { const X = await OS.loadXLSX(); const wbk = X.read(await f.arrayBuffer(), { cellDates: true }); rows = X.utils.sheet_to_json(wbk.Sheets[wbk.SheetNames[0]], { header: 1, raw: true, defval: '' }).filter(r => r.some(x => String(x).trim())); }
          head = (rows[0] || []).map(x => String(x).trim()); body = rows.slice(1);
          OS.$('.ipv', wb).innerHTML = head.length ? `<p class="sm"><b>${body.length}</b> صف · <b>${head.length}</b> عمود. معاينة أول 5 صفوف:</p><div class="tblw"><table class="tbl mini"><thead><tr>${head.map(x => `<th>${h(x)}</th>`).join('')}</tr></thead><tbody>${body.slice(0, 5).map(r => `<tr>${head.map((_, i) => `<td>${h(r[i] instanceof Date ? r[i].toISOString().slice(0, 10) : r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="late">الملف فارغ.</p>';
        } catch (er) { OS.fail(er); }
      };
    };
    const s1 = async () => {
      if (!head.length) return OS.toast('اختر ملفًا يحتوي بيانات', 'bad');
      depts = OS.$('#idp', wb)?.value ? [OS.$('#idp', wb).value] : depts;
      step = 1; steps(1); back.hidden = false;
      const refT = OS.F.refTypes(OS.fieldsAllForType(t)); await OS.store.ensure([t, ...refT]);
      if (map.length !== head.length) map = head.map(auto);
      const tg = targets();
      wb.innerHTML = `<p class="muted sm">اختر لكل عمود الحقل المقابل. عمود «الاسم» مطلوب.</p><div class="tblw"><table class="tbl mini"><thead><tr><th>عمود الملف</th><th>مثال</th><th>يُستورد إلى</th></tr></thead><tbody>${head.map((hd, i) => `<tr><td><b>${h(hd)}</b></td><td class="muted">${h(String(body.find(r => r[i] !== '' && r[i] != null)?.[i] ?? '').slice(0, 40))}</td><td><select class="inp sel sm" data-i="${i}">${tg.map(([v, l]) => `<option value="${v}"${v === map[i] ? ' selected' : ''}>${h(l)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`;
      wb.onchange = e => { const s = e.target.closest('[data-i]'); if (s) map[+s.dataset.i] = s.value; };
    };
    const s2 = () => {
      if (!map.includes('title')) return OS.toast('اربط عمودًا بالاسم', 'bad');
      step = 2; steps(2);
      const fs = OS.fieldsAllForType(t), sts = OS.statusesOf(t, true);
      const existing = new Map(OS.store.list(t, { archived: true }).map(r => [OS.norm(r.title), r]));
      const seen = new Set(); const out = [];
      body.forEach((row, ri) => {
        const rec = { base: { type_key: t }, data: {}, secure: {}, depts: depts.slice(), errors: [], line: ri + 2 };
        map.forEach((m, i) => {
          if (!m) return; const raw = row[i], v = raw instanceof Date ? raw : String(raw ?? '').trim(); if (v === '' || v == null) return;
          if (['title', 'title_en', 'title_zh'].includes(m)) rec.base[m] = String(v);
          else if (m === 'status') { const s = sts.find(x => OS.norm(x.name) === OS.norm(v)); s ? rec.base.status_id = s.id : rec.errors.push(`حالة غير معروفة «${v}»`); }
          else if (m === 'owner') { const mm = OS.meta.members.find(x => OS.norm(x.email) === OS.norm(v) || OS.norm(x.name) === OS.norm(v)); mm ? rec.base.owner_id = mm.id : rec.errors.push(`مسؤول غير معروف «${v}»`); }
          else if (m === 'departments') String(v).split(/[,،;]/).map(s => s.trim()).filter(Boolean).forEach(n => { const dp = OS.meta.departments.find(x => OS.norm(x.name) === OS.norm(n) || OS.norm(x.name_en) === OS.norm(n)); dp ? rec.depts.push(dp.id) : rec.errors.push(`قسم غير معروف «${n}»`); });
          else if (m === 'category') { const c = OS.meta.categories.find(x => !x.archived_at && (OS.norm(x.name) === OS.norm(v) || OS.norm(OS.catPathText(x.id)) === OS.norm(v))); c ? rec.base.category_id = c.id : rec.errors.push(`تصنيف غير معروف «${v}»`); }
          else if (m === 'priority') { const p = Object.entries(OS.PRI).find(([k, x]) => x[0] === v || k === String(v)); rec.base.priority = p ? +p[0] : 2; }
          else if (m === 'due_at') { const dt = toDate(v); isNaN(dt) ? rec.errors.push(`تاريخ غير صحيح «${v}»`) : rec.base.due_at = dt.toISOString(); }
          else if (m === 'tags') rec.base.tags = String(v).split(/[,،]/).map(s => s.trim()).filter(Boolean);
          else if (m.startsWith('f:')) {
            const f = fs.find(x => x.id === m.slice(2)); if (!f) return; let val = v;
            switch (f.kind) {
              case 'int': case 'decimal': case 'percent': val = toNum(v); if (isNaN(val)) { rec.errors.push(`«${f.label}»: رقم غير صحيح`); return; } if (f.kind === 'int') val = Math.round(val); break;
              case 'money': { const cur = (String(v).match(/[A-Z]{3}/) || [])[0] || f.config?.currency || 'USD'; const n = toNum(String(v).replace(/[A-Z]{3}|\$|€|¥/g, '')); if (isNaN(n)) { rec.errors.push(`«${f.label}»: مبلغ غير صحيح`); return; } val = { amount: n, currency: cur }; break; }
              case 'unit': { const m2 = String(v).match(/^\s*([\d.,]+)\s*(.*)$/); if (!m2) { rec.errors.push(`«${f.label}»: كمية غير صحيحة`); return; } val = { value: toNum(m2[1]), unit: m2[2] || f.unit || '' }; break; }
              case 'date': { const dt = toDate(v); if (isNaN(dt)) { rec.errors.push(`«${f.label}»: تاريخ غير صحيح`); return; } val = OS.fmt.dayKey(dt); break; }
              case 'datetime': { const dt = toDate(v); if (isNaN(dt)) { rec.errors.push(`«${f.label}»: تاريخ غير صحيح`); return; } val = dt.toISOString(); break; }
              case 'bool': val = /^(1|yes|true|نعم|y|صح)$/i.test(String(v)); break;
              case 'multiselect': val = String(v).split(/[,،;]/).map(s => s.trim()).filter(Boolean); break;
              case 'url': val = f.config?.multi ? String(v).split(/[\s,،]+/).filter(Boolean) : String(v); break;
              case 'user': { const mm = OS.meta.members.find(x => OS.norm(x.email) === OS.norm(v) || OS.norm(x.name) === OS.norm(v)); if (!mm) { rec.errors.push(`«${f.label}»: مستخدم غير معروف`); return; } val = f.config?.multi ? [mm.id] : mm.id; break; }
              case 'department': { const dp = OS.meta.departments.find(x => OS.norm(x.name) === OS.norm(v)); if (!dp) { rec.errors.push(`«${f.label}»: قسم غير معروف`); return; } val = dp.id; break; }
              case 'product': case 'company': case 'record': { const tt = OS.F.refType(f); const hit = OS.store.list(tt || 'product', { archived: true }).find(x => OS.norm(x.title) === OS.norm(v) || x.code === String(v).trim()); if (!hit) { rec.errors.push(`«${f.label}»: لم يُعثر على «${v}»`); return; } val = OS.F.multi(f) ? [hit.id] : hit.id; break; }
              default: val = String(v);
            }
            const er = OS.F.validate({ ...f, required: false }, val); if (er) { rec.errors.push(er); return; }
            (f.sensitive ? rec.secure : rec.data)[f.key] = val;
          }
        });
        rec.depts = [...new Set(rec.depts)];
        if (!rec.base.title) rec.errors.push('الاسم فارغ');
        fs.filter(f => f.required && !f.category_id).forEach(f => { if (OS.F.empty((f.sensitive ? rec.secure : rec.data)[f.key])) rec.errors.push(`«${f.label}» مطلوب`); });
        const k = OS.norm(rec.base.title); rec.dup = existing.get(k) ? 'existing' : seen.has(k) ? 'file' : null; seen.add(k);
        out.push(rec);
      });
      plan = out;
      const ok = out.filter(r => !r.errors.length), bad = out.filter(r => r.errors.length), dups = ok.filter(r => r.dup);
      wb.innerHTML = `<div class="stats sm"><div class="stat"><b class="num">${ok.length - dups.length}</b><span>جاهز للاستيراد</span></div><div class="stat ${dups.length ? 'warn' : ''}"><b class="num">${dups.length}</b><span>مكرر محتمل</span></div><div class="stat ${bad.length ? 'bad' : ''}"><b class="num">${bad.length}</b><span>فيه أخطاء</span></div></div>
        ${dups.length ? `<div class="fld"><span class="lbl">السجلات المكررة (بنفس الاسم)</span><label class="ck"><input type="radio" name="dup" value="skip" checked><span>تخطيها</span></label><label class="ck"><input type="radio" name="dup" value="add"><span>استيرادها كسجلات جديدة</span></label><p class="muted sm">${dups.slice(0, 8).map(r => h(r.base.title) + (r.dup === 'existing' ? ' (موجود مسبقًا)' : ' (مكرر داخل الملف)')).join('، ')}${dups.length > 8 ? '…' : ''}</p></div>` : ''}
        ${bad.length ? `<details class="more" open><summary>صفوف فيها أخطاء لن تُستورد (${bad.length})</summary><ul class="errs">${bad.slice(0, 30).map(r => `<li><b>صف ${r.line}</b>: ${r.errors.map(h).join(' · ')}</li>`).join('')}</ul></details>` : ''}`;
      next.textContent = 'استيراد';
    };
    const s3 = async () => {
      const skipDup = (OS.$('input[name=dup]:checked', wb)?.value || 'skip') === 'skip';
      const go = plan.filter(r => !r.errors.length && !(skipDup && r.dup));
      if (!go.length) return OS.toast('لا توجد صفوف للاستيراد', 'bad');
      step = 3; steps(3); next.disabled = back.disabled = true;
      wb.innerHTML = `<div class="prog big"><span></span></div><p class="iprog muted">0 / ${go.length}</p>`;
      let ok = 0, fail = 0; const bar = OS.$('.prog span', wb), txt = OS.$('.iprog', wb);
      for (const r of go) {
        try { await OS.saveRecord(r.base, { data: r.data, secure: r.secure, depts: r.depts }); ok++; } catch (e) { fail++; console.error(e); if (fail === 1) OS.fail(e); }
        bar.style.width = ((ok + fail) / go.length * 100) + '%'; txt.textContent = `${ok + fail} / ${go.length}`;
      }
      wb.innerHTML = `<div class="empty">${OS.icon('check')}<h3>اكتمل الاستيراد</h3><p>تمت إضافة ${ok} سجل${fail ? ` · تعذر ${fail}` : ''}.</p><a class="btn pri" href="#/t/${t}">عرض ${h(OS.type(t).name_plural)}</a></div>`;
      next.hidden = back.hidden = true; OS.$('[data-c]', d.el).textContent = 'إغلاق';
      OS.$('.ovb a.btn', d.el).onclick = () => d.close();
    };
    next.onclick = () => [s1, s2, s3][step]?.();
    back.onclick = () => { next.textContent = 'التالي'; if (step === 1) s0(); else if (step === 2) s1(); };
    s0();
  };

  // ───────── boot ─────────
  const show = id => ['boot', 'login', 'gate', 'app'].forEach(x => OS.$('#' + x).hidden = x !== id);
  const gate = (title, text, actions = '') => { OS.$('#gate').innerHTML = `<div class="gbox"><span class="logo">${OS.icon('bean')}</span><h1>${title}</h1><p>${text}</p><div class="acts">${actions}<button class="btn ghost" id="gout">تسجيل الخروج</button></div></div>`; show('gate'); OS.$('#gout').onclick = async () => { await OS.sb.auth.signOut(); location.reload(); }; };
  async function start() {
    try {
      const { data: m, error } = await OS.sb.rpc('os_link_me');
      if (error) { if (/os_link_me|function|schema cache|PGRST202|42883/i.test(error.message + error.code)) return gate('النظام غير مُعد بعد', 'جداول Coffee OS غير موجودة في قاعدة البيانات. شغّل ملف <code>supabase/migrations/006_coffee_os.sql</code> في Supabase ← SQL Editor ثم أعد تحميل الصفحة.', '<button class="btn pri" onclick="location.reload()">إعادة المحاولة</button>'); throw error; }
      const me = Array.isArray(m) ? m[0] : m;
      if (!me || !me.id) return gate('لا تملك وصولًا بعد', 'حسابك غير مضاف إلى فريق Coffee OS. اطلب من المدير إضافة بريدك من صفحة «الفريق».');
      if (!me.active) return gate('الحساب موقوف', 'تم إيقاف وصولك إلى النظام. تواصل مع المدير.');
      OS.meta = { me }; await OS.loadMeta();
      OS.F.lists(); OS.buildShell(); show('app'); OS.render();
      pollNotifs(); setInterval(pollNotifs, 60000);
      const late = () => { const n = OS.store.list('task').filter(OS.isOverdue).length; const b = OS.$('#nav-late'); if (b) b.textContent = n || ''; };
      OS.store.ensure('task').then(late).catch(() => { }); OS.on('records', late);
    } catch (e) { console.error(e); gate('تعذر التشغيل', OS.h(OS.errText(e)), '<button class="btn pri" onclick="location.reload()">إعادة المحاولة</button>'); }
  }
  async function boot() {
    if (!OS.sb) { OS.$('#boot').innerHTML = '<p>إعدادات الاتصال غير موجودة.</p>'; return; }
    const { data: { session } } = await OS.sb.auth.getSession();
    if (session) return start();
    show('login');
    OS.$('#lform').onsubmit = async e => {
      e.preventDefault(); const b = OS.$('#lbtn'), msg = OS.$('#lmsg'); b.disabled = true; msg.hidden = true;
      const { error } = await OS.sb.auth.signInWithPassword({ email: OS.$('#lemail').value.trim(), password: OS.$('#lpass').value });
      b.disabled = false;
      if (error) { msg.textContent = /invalid/i.test(error.message) ? 'البريد أو كلمة المرور غير صحيحة' : OS.errText(error); msg.hidden = false; return; }
      show('boot'); start();
    };
  }
  boot();
})();
