/* Coffee OS · «المستندات»
   One place for every file, connected to the work it belongs to:
     الكل            → every file, filtered by kind, searchable by name or by what it is linked to
     تحتاج انتباه    → expired, ending within 30 days, or linked to nothing yet
     صادرة منا        → our quotations / proforma invoices (built from offers, view_costs only)
     المؤرشفة
   Files are private like the work they are linked to (migration 021, enforced in the database). */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes, F = OS.files;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const TABS = [['all', 'الكل'], ['attn', 'تحتاج انتباه'], ['out', 'صادرة منا'], ['arch', 'المؤرشفة']];
  const KIND_ICON = { 'كتالوج': 'box', 'عرض سعر': 'doc', 'فاتورة': 'doc', 'عقد': 'doc', 'شهادة': 'star', 'صورة': 'image', 'تقرير': 'note', 'دراسة': 'note', 'مواصفات فنية': 'note', 'ملف تصميم': 'image' };
  const icon = f => /^image\//.test(f.mime) ? 'image' : KIND_ICON[f.kind] || 'file';
  const days = f => Math.round((new Date(f.expires_at) - OS.today()) / 864e5);

  R.documents = async (page, rt) => {
    const st = OS.local.get('docs') || {};
    const outOk = () => OS.can('view_costs') && OS.offers?.ready?.();
    let tab = TABS.some(t => t[0] === rt.args[0]) ? rt.args[0] : st.tab || 'all';
    if (tab === 'out' && !outOk()) tab = 'all';
    let kind = '', qv = '', fs = [], ls = [];
    const load = async () => {
      [fs, ls] = await Promise.all([F.all(), F.allLinks(), outOk() ? OS.store.ensure(['offer', 'company']) : null]);
      const ids = [...new Set(ls.map(l => l.record_id).filter(Boolean))].filter(x => !OS.store.get(x));
      for (const id of ids.slice(0, 200)) await OS.store.fetch(id).catch(() => { });
    };
    await load();
    const linksOf = f => ls.filter(l => l.file_id === f.id);
    const target = l => { if (l.record_id) { const r = OS.store.get(l.record_id); return r ? { href: '#/r/' + r.id, label: r.title, type: OS.type(r.type_key)?.name || '' } : null; } const d = OS.dept(l.department_id); return d ? { href: `#/d/${d.id}/files`, label: d.name, type: 'قسم', color: d.color } : null; };
    const latest = () => F.latest(fs);
    const live = () => latest().filter(f => !f.archived_at);
    const attn = () => live().filter(f => F.expiry(f) || !linksOf(f).length);
    const canUp = OS.can('create');

    page.innerHTML = `<div class="nhead"><div><h1>المستندات</h1><p class="muted">كل ملف مرتبط بما يخصه: عميل، مورد، منتج، طلب أو قسم. الشهادات والعقود تُنبّهك قبل انتهائها.</p></div>
      <div class="nact">${canUp ? `<button class="btn pri" data-d="up">${OS.icon('upload')}رفع ملف</button>` : ''}</div></div>
      <div class="tabs ntabs" role="tablist"></div><div class="nbody"></div>`;
    const body = OS.$('.nbody', page);

    const row = f => {
      const tl = linksOf(f).map(target).filter(Boolean), ex = F.expiry(f), d = f.expires_at ? days(f) : null;
      return `<li data-pv="${f.id}" class="${f.archived_at ? 'arch' : ''}">
        <div class="dc-name"><span class="dic k">${OS.icon(icon(f))}</span><div><b>${h(f.name)}</b><small class="muted">${h(f.kind)} · ${F.size(f.size)}${f.version > 1 ? ` · v${f.version}` : ''} · ${OS.fmt.date(f.created_at)}${f.uploaded_by ? ' · ' + h(OS.memberName(f.uploaded_by)) : ''}</small>${f.note ? `<small class="dnote">${h(f.note)}</small>` : ''}</div></div>
        <div class="dc-links">${tl.length ? tl.slice(0, 3).map(t => `<a class="chip" href="${t.href}"${t.color ? ` style="--c:${h(t.color)}"` : ''} title="${h(t.type)}">${h(t.label)}</a>`).join('') + (tl.length > 3 ? `<span class="muted sm">+${tl.length - 3}</span>` : '') : `<span class="dfree">${OS.icon('link', 'sm')}غير مرتبط</span>`}</div>
        <div class="dc-exp">${f.expires_at ? `<span class="dexp ${ex}">${ex === 'expired' ? `انتهى منذ ${-d} يوم` : ex === 'soon' ? (d === 0 ? 'ينتهي اليوم' : `ينتهي خلال ${d} يوم`) : 'حتى ' + OS.fmt.date(f.expires_at)}</span>` : ''}</div>
        <div class="dc-act"><button class="btn icon sm ghost" data-m="${f.id}" aria-label="خيارات «${h(f.name)}»">${OS.icon('more')}</button></div></li>`;
    };
    const listHtml = list => `<div class="card nlist dlist"><ul>${list.map(row).join('')}</ul></div>`;

    const drawTabs = () => {
      const n = { all: live().length, attn: attn().length, out: outOk() ? OS.offers.all().length : 0, arch: latest().filter(f => f.archived_at).length };
      OS.$('.ntabs', page).innerHTML = TABS.filter(([k]) => k !== 'out' || outOk()).map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${l}<small class="num${k === 'attn' && n.attn ? ' hot' : ''}">${n[k]}</small></button>`).join('');
    };

    const draw = () => {
      OS.local.set('docs', { tab });
      drawTabs();
      if (tab === 'out') return drawOut();
      if (tab === 'attn') {
        const A = attn(), exp = A.filter(f => F.expiry(f) === 'expired'), soon = A.filter(f => F.expiry(f) === 'soon').sort((a, b) => days(a) - days(b)), free = A.filter(f => !F.expiry(f));
        body.innerHTML = A.length ? [[exp, 'منتهية', 'red', 'جدّدها أو أرشفها إن لم تعد مطلوبة.'], [soon, 'تنتهي خلال 30 يومًا', 'amber', 'أنشئ مهمة تجديد من قائمة ⋯ حتى لا تنتهي.'], [free, 'غير مرتبطة بأي سجل', 'gray', 'اربطها بالعميل أو المورد أو المنتج الذي يخصها، فتظهر في ملفه.']]
          .filter(g => g[0].length).map(([l, t, c, hint]) => `<section class="wgrp dgrp ${c}"><h4>${t}<small>${l.length}</small></h4><p class="muted sm">${hint}</p>${listHtml(l)}</section>`).join('')
          : `<div class="empty nempty">${OS.icon('check')}<h3>كل المستندات بخير</h3><p>لا شيء منتهٍ أو قريب الانتهاء، وكل ملف مرتبط بما يخصه.</p></div>`;
        return;
      }
      const base = tab === 'arch' ? latest().filter(f => f.archived_at) : live();
      const kinds = OS.FILE_KINDS.map(k => [k, base.filter(f => f.kind === k).length]).filter(x => x[1]);
      const nq = OS.norm(qv);
      const list = base.filter(f => (!kind || f.kind === kind) && (!nq || OS.norm([f.name, f.kind, f.note, ...linksOf(f).map(target).filter(Boolean).map(t => t.label)].join(' ')).includes(nq)));
      body.innerHTML = `${tab === 'all' && base.length ? `<div class="dkinds" role="group" aria-label="نوع المستند"><button class="${!kind ? 'on' : ''}" data-k="">الكل <small>${base.length}</small></button>${kinds.map(([k, n]) => `<button class="${kind === k ? 'on' : ''}" data-k="${h(k)}">${h(k)} <small>${n}</small></button>`).join('')}</div>` : ''}
        ${base.length ? `<label class="srch nsrch">${OS.icon('search')}<input type="search" id="dq" value="${h(qv)}" placeholder="ابحث باسم الملف أو العميل أو المورد أو المنتج…"></label>` : ''}
        ${!base.length ? (tab === 'arch' ? '<div class="empty sm"><p>لا توجد مستندات مؤرشفة.</p></div>' : `<div class="empty nempty">${OS.icon('doc')}<h3>لا توجد مستندات بعد</h3><p>ارفع الكتالوجات والشهادات والعقود والفواتير واربطها بالعميل أو المورد أو المنتج، فتظهر في ملفه أيضًا.</p>${canUp ? `<button class="btn pri" data-d="up">${OS.icon('upload')}رفع ملف</button>` : ''}</div>`)
          : list.length ? listHtml(list) : '<div class="empty sm"><p>لا نتائج مطابقة.</p><button class="link sm" data-d="clear">مسح البحث والتصفية</button></div>'}`;
      const q = OS.$('#dq', body); if (q) q.oninput = OS.debounce(e => { qv = e.target.value; const pos = e.target.selectionStart; draw(); const n = OS.$('#dq', body); n.focus(); n.setSelectionRange(pos, pos); }, 200);
    };

    // our own outgoing documents: every offer can be opened as a quotation or a proforma invoice
    const drawOut = () => {
      const O = OS.offers, list = O.all().sort(OS.by(x => x.updated_at, -1));
      body.innerHTML = list.length ? `<p class="muted sm dout-hint">${OS.icon('info', 'sm')} تُبنى من «عرضنا للعميل». افتح أيًّا منها كعرض سعر أو فاتورة مبدئية ونزّله PDF.</p>
        <div class="card nlist dlist dout"><ul>${list.map(r => { const c = OS.store.get(arr(r.data?.customer)[0]), t = O.total(r); return `<li data-go="${r.id}">
          <div class="dc-name"><span class="dic k">${OS.icon('doc')}</span><div><b>${h(c?.title || r.title)}</b><small class="muted"><span class="code">${h(r.code)}</span> · ${OS.fmt.date(r.data?.sent_on || r.created_at)}${t ? ` · <b class="num">${h(OS.fmt.money(t.amount, t.currency))}</b>` : ''}</small></div></div>
          <div class="dc-links">${OS.pill(r.status_id)}</div><div class="dc-exp"></div>
          <div class="dc-act dout-b"><a class="btn sm ghost" href="#/quote/${r.id}/q">عرض سعر</a><a class="btn sm ghost" href="#/quote/${r.id}/pi">فاتورة مبدئية</a></div></li>`; }).join('')}</ul></div>`
        : `<div class="empty nempty">${OS.icon('doc')}<h3>لا توجد عروض صادرة بعد</h3><p>أنشئ «عرضًا للعميل» من التوريد أو من ملف العميل، ومنه تُنزّل عرض السعر والفاتورة المبدئية.</p></div>`;
    };

    const details = f => new Promise(res => {
      let done = false;
      const d = OS.dialog({ title: 'تفاصيل المستند', body: `<label class="fld"><span>الاسم</span><input class="inp" id="dd-n" value="${h(f.name)}"></label>
        <div class="row2"><label class="fld"><span>النوع</span><select class="inp sel" id="dd-k">${OS.FILE_KINDS.map(k => `<option${k === f.kind ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
        <label class="fld"><span>ينتهي في</span><input class="inp" type="date" id="dd-x" value="${h(f.expires_at || '')}"></label></div>
        <label class="fld"><span>ملاحظة</span><input class="inp" id="dd-o" value="${h(f.note || '')}" placeholder="مثال: شهادة حلال من الجهة الفلانية"></label>`,
        foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>', onClose: () => res(done) });
      OS.$('[data-c]', d.el).onclick = () => d.close();
      OS.$('[data-ok]', d.el).onclick = async e => {
        const name = OS.$('#dd-n', d.el).value.trim(); if (!name) return OS.$('#dd-n', d.el).focus();
        e.target.disabled = true;
        try { await F.update(f.id, { name, kind: OS.$('#dd-k', d.el).value, expires_at: OS.$('#dd-x', d.el).value || null, note: OS.$('#dd-o', d.el).value.trim() }); done = true; OS.toast('حُفظت التفاصيل'); d.close(); }
        catch (er) { e.target.disabled = false; OS.fail(/expires_at|note/.test(er?.message || '') ? new Error('شغّل ملف 021 في Supabase أولًا') : er); }
      };
    });

    // a renewal task linked to what the file belongs to, due a week before it ends
    const renew = async f => {
      const tl = linksOf(f).filter(l => l.record_id).map(l => OS.store.get(l.record_id)).filter(Boolean);
      const due = f.expires_at ? new Date(Math.max(OS.today().getTime() + 864e5, new Date(f.expires_at).getTime() - 7 * 864e5)) : new Date(OS.today().getTime() + 7 * 864e5);
      const t = await OS.saveRecord({ type_key: 'task', title: 'تجديد: ' + f.name, owner_id: OS.meta.me.id, due_at: due.toISOString(), priority: F.expiry(f) === 'expired' ? 1 : 2 }, { depts: tl[0]?._depts?.length ? tl[0]._depts : undefined });
      if (tl[0]) await OS.links.add(t.id, tl[0].id, 'task').catch(() => { });
      await F.link(f.id, { record_id: t.id }).catch(() => { });
      OS.toast('أُنشئت مهمة التجديد في «المهام»');
      return t;
    };

    const menu = (btn, f) => {
      const ed = OS.can('edit') || f.uploaded_by === OS.meta.me.id;
      OS.menu(btn, [
        { label: 'معاينة وتنزيل', icon: 'eye', onClick: () => OS.preview(f, fs) },
        ...(ed ? [{ label: 'التفاصيل وتاريخ الانتهاء', icon: 'edit', onClick: async () => { if (await details(f)) { await load(); draw(); } } }] : []),
        ...(OS.can('create') ? [
          { label: 'ربط بعميل أو مورد أو منتج…', icon: 'link', onClick: async () => { const r = await OS.pickRecord({}); if (r) { try { await F.link(f.id, { record_id: r.id }); OS.toast('رُبط بـ«' + r.title + '»'); await load(); draw(); } catch (er) { OS.fail(er); } } } },
          { label: 'ربط بقسم…', icon: 'grid', onClick: () => OS.menu(btn, OS.activeDepts().map(dp => ({ label: dp.name, dot: dp.color, onClick: async () => { try { await F.link(f.id, { department_id: dp.id }); OS.toast('رُبط بقسم ' + dp.name); await load(); draw(); } catch (er) { OS.fail(er); } } })), { align: 'end' }) },
          { label: 'رفع إصدار جديد', icon: 'upload', onClick: async () => { const links = linksOf(f).map(l => ({ record_id: l.record_id, department_id: l.department_id })); if (await F.dialog({ prev: f, links })) { await load(); draw(); } } },
          ...(f.expires_at || /شهادة|عقد/.test(f.kind) ? [{ label: 'إنشاء مهمة تجديد', icon: 'check', onClick: async () => { try { const t = await renew(f); await load(); draw(); } catch (er) { OS.fail(er); } } }] : [])
        ] : []),
        ...(OS.can('edit') ? ['-', { label: f.archived_at ? 'استعادة' : 'أرشفة', icon: f.archived_at ? 'restore' : 'archive', onClick: async () => { try { await F.update(f.id, { archived_at: f.archived_at ? null : new Date().toISOString() }); await load(); draw(); } catch (er) { OS.fail(er); } } }] : [])
      ], { align: 'end' });
    };

    page.onclick = async e => {
      const tb = e.target.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; kind = ''; return draw(); }
      const k = e.target.closest('[data-k]'); if (k) { kind = k.dataset.k; return draw(); }
      const a = e.target.closest('[data-d]')?.dataset.d;
      if (a === 'up') { if (await F.dialog({ pick: true, kind: kind || '' })) { await load(); draw(); } return; }
      if (a === 'clear') { qv = ''; kind = ''; return draw(); }
      const m = e.target.closest('[data-m]'); if (m) return menu(m, fs.find(x => x.id === m.dataset.m));
      if (e.target.closest('a,button,input,select')) return;
      const go = e.target.closest('li[data-go]'); if (go) return OS.go('#/r/' + go.dataset.go);
      const pv = e.target.closest('li[data-pv]'); if (pv) return OS.preview(fs.find(x => x.id === pv.dataset.pv), fs);
    };
    draw();
  };
})();
