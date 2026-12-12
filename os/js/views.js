/* Coffee OS: views engine (table, list, gallery, kanban, calendar, tree + filters, sort, group, columns, saved views, bulk) */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, F = () => OS.F;

  const LAYOUTS = { table: ['جدول', 'table'], list: ['قائمة', 'list'], gallery: ['معرض', 'gallery'], kanban: ['كانبان', 'kanban'], calendar: ['تقويم', 'calendar'], tree: ['شجرة', 'tree'] };
  const PRI = { 1: ['عاجل', '#b84732'], 2: ['عادي', '#8a8273'], 3: ['منخفض', '#a4ad87'], 4: ['مؤجل', '#b9b2a4'] };
  OS.PRI = PRI;

  // ───────── columns ─────────
  OS.columns = typeKey => {
    const t = OS.type(typeKey) || {};
    const cols = [
      { key: 'code', label: 'الرمز', f: { kind: 'text' }, get: r => r.code },
      { key: 'title', label: 'الاسم', f: { kind: 'text' }, get: r => r.title, fixed: true },
      { key: 'title_en', label: 'الاسم بالإنجليزية', f: { kind: 'text' }, get: r => r.title_en },
      { key: 'title_zh', label: 'الاسم بالصينية', f: { kind: 'text' }, get: r => r.title_zh },
      { key: 'status', label: 'الحالة', f: { kind: 'status' }, get: r => r.status_id },
      { key: 'owner', label: 'المسؤول', f: { kind: 'user' }, get: r => r.owner_id },
      { key: 'departments', label: 'الأقسام', f: { kind: 'department', config: { multi: true } }, get: r => r._depts },
      ...(t.has_category ? [{ key: 'category', label: 'التصنيف', f: { kind: 'category' }, get: r => r.category_id }] : []),
      { key: 'priority', label: 'الأولوية', f: { kind: 'priority' }, get: r => r.priority },
      { key: 'start_at', label: 'البداية', f: { kind: 'date' }, get: r => r.start_at },
      { key: 'due_at', label: 'الاستحقاق', f: { kind: 'date' }, get: r => r.due_at },
      { key: 'tags', label: 'الوسوم', f: { kind: 'multiselect' }, get: r => r.tags },
      { key: 'updated_at', label: 'آخر تحديث', f: { kind: 'datetime' }, get: r => r.updated_at },
      { key: 'created_at', label: 'تاريخ الإضافة', f: { kind: 'datetime' }, get: r => r.created_at }
    ];
    OS.fieldsAllForType(typeKey).forEach(f => cols.push({ key: 'f:' + f.key, label: f.label + (f.category_id ? ' · ' + (OS.cat(f.category_id)?.name || '') : ''), f, get: r => OS.val(r, f), field: true }));
    return cols;
  };
  const colGroup = c => ({ status: 'pick', category: 'pick', priority: 'pick' })[c.f.kind] || F().group(c.f.kind);
  OS.colShow = (c, r, o) => {
    const v = c.get(r);
    switch (c.f.kind) {
      case 'status': return OS.pill(r.status_id);
      case 'category': return v ? `<span class="crumb">${h(OS.catPathText(v))}</span>` : '<span class="nil">—</span>';
      case 'priority': return `<span class="pri" style="--c:${PRI[v]?.[1]}">${OS.icon('flag')}${PRI[v]?.[0] || ''}</span>`;
      case 'date': if (c.key === 'due_at' && v) return `<span class="${OS.isOverdue(r) ? 'late' : ''}">${OS.fmt.date(v)}</span>`; break;
      case 'datetime': if (!c.field && v) return `<span title="${h(OS.fmt.datetime(v))}">${OS.fmt.rel(v)}</span>`; break;
    }
    if (c.key === 'title') return `<span class="ttl">${r.image_url ? `<img class="mini" src="${h(r.image_url)}" alt="">` : ''}<b>${h(r.title)}</b>${r.archived_at ? '<span class="tag">مؤرشف</span>' : ''}</span>`;
    if (c.key === 'code') return `<span class="code">${h(v || '')}</span>`;
    return F().show(c.f, v, o);
  };
  const colText = (c, r) => {
    const v = c.get(r);
    switch (c.f.kind) {
      case 'status': return OS.status(v)?.name || '';
      case 'category': return v ? OS.catPathText(v) : '';
      case 'priority': return PRI[v]?.[0] || '';
    }
    return F().text(c.f, v);
  };
  const colNum = (c, r) => {
    const v = c.get(r);
    if (c.f.kind === 'status') return OS.status(v)?.sort ?? null;
    if (c.f.kind === 'priority') return v;
    if (['text', 'longtext', 'select', 'category', 'user', 'department', 'email', 'phone', 'country', 'city', 'url', 'multiselect'].includes(c.f.kind) || F().isRef(c.f.kind)) return null;
    return F().num(c.f, v);
  };
  OS.colText = colText;

  OS.pill = sid => { const s = OS.status(sid); return s ? `<span class="pill" style="--c:${h(s.color)}">${h(s.name)}</span>` : '<span class="nil">—</span>'; };

  // options for filters/grouping over pick-type columns
  const pickOptions = (c, typeKey) => {
    switch (c.f.kind) {
      case 'status': return OS.statusesOf(typeKey, true).map(s => [s.id, s.name, s.color]);
      case 'user': return OS.meta.members.map(m => [m.id, m.name || m.email]);
      case 'department': return OS.meta.departments.map(d => [d.id, d.name, d.color]);
      case 'category': return OS.meta.categories.filter(x => !x.archived_at).map(x => [x.id, OS.catPathText(x.id)]).sort((a, b) => a[1].localeCompare(b[1], 'ar'));
      case 'priority': return Object.entries(PRI).map(([k, v]) => [+k, v[0], v[1]]);
      case 'select': case 'multiselect': return F().opts(c.f).map(o => [o, o]);
      case 'bool': return [[true, 'نعم'], [false, 'لا']];
      default: if (F().isRef(c.f.kind)) { const t = F().refType(c.f); return t ? OS.store.list(t).map(r => [r.id, r.title]) : []; } return [];
    }
  };

  const matches = (c, op, val, r) => {
    const v = c.get(r), g = colGroup(c), emp = F().empty(v);
    if (op === 'empty') return emp; if (op === 'full') return !emp;
    if (g === 'bool') return op === 'yes' ? !!v : !v;
    if (g === 'num') { const n = colNum(c, r); if (n == null) return false; const x = Number(val); return op === 'eq' ? n === x : op === 'gt' ? n > x : n < x; }
    if (g === 'date') { if (!v) return false; const k = OS.fmt.dayKey(v); return op === 'on' ? k === val : op === 'after' ? k > val : k < val; }
    if (g === 'pick' || g === 'multi') {
      const a = F().arr(v).map(String);
      if (op === 'is' || op === 'has') return a.includes(String(val));
      if (op === 'not') return !a.includes(String(val));
    }
    const t = OS.norm(colText(c, r)), x = OS.norm(val);
    return op === 'eq' ? t === x : t.includes(x);
  };

  // ───────── export ─────────
  let xlsxP;
  OS.loadXLSX = () => xlsxP || (xlsxP = new Promise((res, rej) => { if (window.XLSX) return res(window.XLSX); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = () => res(window.XLSX); s.onerror = () => { xlsxP = null; rej(new Error('تعذر تحميل مكتبة Excel')); }; document.head.append(s); }));
  OS.exportRows = async (name, cols, rows, fmt = 'csv') => {
    if (!OS.can('export')) return OS.toast('لا تملك صلاحية التصدير', 'bad');
    const head = cols.map(c => c.label), body = rows.map(r => cols.map(c => colText(c, r)));
    const fname = name.replace(/[\\/:*?"<>|]+/g, '_') + '-' + new Date().toISOString().slice(0, 10);
    if (fmt === 'xlsx') {
      const X = await OS.loadXLSX(); const ws = X.utils.aoa_to_sheet([head, ...body]); ws['!views'] = [{ RTL: true }];
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Data'); X.writeFile(wb, fname + '.xlsx'); return;
    }
    const esc = s => /[",\n\r]/.test(s) ? '"' + String(s).replace(/"/g, '""') + '"' : s;
    const csv = '﻿' + [head, ...body].map(row => row.map(esc).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = fname + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  // ───────── the collection component ─────────
  const DEF_COLS = {
    product: ['code', 'title', 'status', 'category', 'owner', 'updated_at'], company: ['title', 'status', 'owner', 'updated_at'], task: ['title', 'status', 'owner', 'due_at', 'priority', 'departments'],
    request: ['code', 'title', 'status', 'owner', 'due_at', 'priority'], sourcing: ['code', 'title', 'status', 'owner', 'due_at'], quotation: ['code', 'title', 'status']
  };
  OS.collection = async (el, o) => {
    const typeKey = o.type, T = OS.type(typeKey);
    if (!T) { el.innerHTML = `<div class="empty">${OS.icon('alert')}<h3>نوع السجل غير موجود</h3></div>`; return; }
    const allCols = OS.columns(typeKey);
    const tableDefault = (DEF_COLS[typeKey] || ['code', 'title', 'status', 'owner', 'updated_at']).filter(k => allCols.some(c => c.key === k));
    allCols.filter(c => c.field && c.f.in_table).forEach(c => tableDefault.push(c.key));
    const SKEY = 'view:' + (o.key || typeKey);
    const layouts = o.layouts || ['table', 'list', 'gallery', 'kanban', 'calendar', ...(T.has_category ? ['tree'] : [])];
    const fresh = () => ({ layout: o.layout || layouts[0], cols: tableDefault.slice(), widths: {}, filters: [], sort: { k: 'updated_at', dir: -1 }, group: null, q: '', archived: false, viewId: null, month: null, dateKey: 'due_at', boardKey: 'status' });
    let st = { ...fresh(), ...OS.local.get(SKEY, {}) };
    if (!layouts.includes(st.layout)) st.layout = layouts[0];
    st.cols = st.cols.filter(k => allCols.some(c => c.key === k)); if (!st.cols.includes('title')) st.cols.splice(1, 0, 'title');
    const persist = () => OS.local.set(SKEY, { ...st, q: '' });
    let sel = new Set(), limit = 200;

    // load what this view needs (its type, plus types its reference columns point to)
    const refT = F().refTypes(allCols.filter(c => c.field).map(c => c.f));
    await OS.store.ensure([typeKey, ...refT]);

    el.innerHTML = `<div class="coll">
      <div class="tb">
        <div class="tb-l">
          <label class="srch">${OS.icon('search')}<input type="search" placeholder="بحث في ${h(T.name_plural)}" aria-label="بحث"></label>
          <div class="seg" role="tablist" aria-label="طريقة العرض">${layouts.map(l => `<button role="tab" data-l="${l}" title="${LAYOUTS[l][0]}" aria-label="${LAYOUTS[l][0]}">${OS.icon(LAYOUTS[l][1])}</button>`).join('')}</div>
        </div>
        <div class="tb-r">
          <button class="btn sm ghost" data-a="views">${OS.icon('eye')}<span class="vname">العروض</span></button>
          <button class="btn sm ghost" data-a="filter">${OS.icon('filter')}<span>تصفية</span><b class="cnt"></b></button>
          <button class="btn sm ghost" data-a="sort">${OS.icon('sort')}<span>ترتيب</span></button>
          <button class="btn sm ghost" data-a="group">${OS.icon('kanban')}<span>تجميع</span></button>
          <button class="btn sm ghost" data-a="cols">${OS.icon('cols')}<span>الأعمدة</span></button>
          <button class="btn sm ghost icon" data-a="more" aria-label="المزيد">${OS.icon('more')}</button>
          ${OS.can('create') && o.create !== false ? `<button class="btn sm pri" data-a="new">${OS.icon('plus')}<span>${h(T.name)}</span></button>` : ''}
        </div>
      </div>
      <div class="fbar" hidden></div>
      <div class="bulk" hidden></div>
      <div class="vb"></div>
    </div>`;
    const $ = s => OS.$(s, el), vb = $('.vb');
    $('.srch input').value = st.q || '';
    $('.srch input').oninput = OS.debounce(e => { st.q = e.target.value; limit = 200; draw(); }, 150);

    const col = k => allCols.find(c => c.key === k);
    const rows = () => {
      let rs = OS.store.list(typeKey, { archived: true }).filter(r => st.archived ? !!r.archived_at : !r.archived_at);
      if (o.base) rs = rs.filter(o.base);
      if (st.q) { const n = OS.norm(st.q); rs = rs.filter(r => OS.norm([r.code, r.title, r.title_en, r.title_zh, ...(r.tags || []), JSON.stringify(r.data || {})].join(' ')).includes(n)); }
      st.filters.forEach(fl => { const c = col(fl.k); if (c) rs = rs.filter(r => matches(c, fl.op, fl.v, r)); });
      const sc = col(st.sort.k) || col('updated_at');
      rs.sort((a, b) => {
        const na = colNum(sc, a), nb = colNum(sc, b);
        if (na != null || nb != null) return ((na == null) - (nb == null)) || (na - nb) * st.sort.dir;
        const ta = colText(sc, a), tb = colText(sc, b);
        return (!ta - !tb) || ta.localeCompare(tb, 'ar') * st.sort.dir;
      });
      return rs;
    };

    const groupsOf = (rs, k) => {
      const c = col(k); if (!c) return [[null, '', rs]];
      const g = new Map(); const ord = pickOptions(c, typeKey);
      rs.forEach(r => { const vals = F().arr(c.get(r)); (vals.length ? vals : ['']).forEach(v => { const key = String(v); if (!g.has(key)) g.set(key, []); g.get(key).push(r); }); });
      const out = []; ord.forEach(([v, label, color]) => { if (g.has(String(v))) { out.push([v, label, g.get(String(v)), color]); g.delete(String(v)); } });
      g.forEach((list, key) => out.push([key, key ? (colText(c, { ...list[0] }) || key) : 'بدون قيمة', list]));
      return out;
    };

    // ───── drawing ─────
    function draw() {
      persist();
      OS.$$('.seg button', el).forEach(b => { b.classList.toggle('on', b.dataset.l === st.layout); b.setAttribute('aria-selected', b.dataset.l === st.layout); });
      $('[data-a=filter] .cnt').textContent = st.filters.length || '';
      const v = OS.meta.views.find(x => x.id === st.viewId); $('.vname').textContent = v ? v.name : 'العروض';
      ['sort', 'group', 'cols'].forEach(a => { const b = $(`[data-a=${a}]`); b.hidden = (a === 'cols' && !['table', 'gallery'].includes(st.layout)) || (a === 'group' && ['kanban', 'calendar', 'tree'].includes(st.layout)); });
      drawFilters(); drawBulk();
      const rs = rows();
      if (!OS.store.list(typeKey, { archived: true }).length) {
        vb.innerHTML = `<div class="empty">${OS.icon(T.icon)}<h3>لا توجد ${h(T.name_plural)} بعد</h3><p>${o.emptyText || 'ابدأ بإضافة أول سجل. كل ما يظهر هنا يأتي من قاعدة البيانات مباشرة.'}</p>${OS.can('create') && o.create !== false ? `<button class="btn pri" data-a="new">${OS.icon('plus')}<span>إضافة ${h(T.name)}</span></button>` : ''}</div>`;
        return;
      }
      if (!rs.length) { vb.innerHTML = `<div class="empty sm">${OS.icon('search')}<h3>لا نتائج مطابقة</h3><p>${st.archived ? 'لا توجد سجلات مؤرشفة هنا.' : 'جرّب تعديل البحث أو التصفية.'}</p>${st.filters.length || st.q ? '<button class="btn ghost" data-a="clear">مسح التصفية</button>' : ''}</div>`; return; }
      ({ table: drawTable, list: drawList, gallery: drawGallery, kanban: drawKanban, calendar: drawCalendar, tree: drawTree })[st.layout](rs);
      F().hydrate(vb);
    }

    const more = n => n > limit ? `<div class="morebar"><button class="btn ghost" data-a="more-rows">عرض المزيد (${n - limit} متبقية)</button></div>` : '';
    const chk = r => `<input type="checkbox" class="rk" data-id="${r.id}" aria-label="تحديد ${h(r.title)}"${sel.has(r.id) ? ' checked' : ''}>`;

    function drawTable(rs) {
      const cs = st.cols.map(col).filter(Boolean);
      const sections = st.group ? groupsOf(rs, st.group) : [[null, null, rs]];
      let shown = 0;
      vb.innerHTML = `<div class="tblw"><table class="tbl">
        <colgroup><col style="width:44px">${cs.map(c => `<col style="width:${st.widths[c.key] || (c.key === 'title' ? 280 : 150)}px">`).join('')}</colgroup>
        <thead><tr><th class="ck"><input type="checkbox" class="rkall" aria-label="تحديد الكل"></th>${cs.map(c => `<th data-k="${h(c.key)}" aria-sort="${st.sort.k === c.key ? (st.sort.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button class="th">${h(c.label)}${st.sort.k === c.key ? OS.icon(st.sort.dir > 0 ? 'up' : 'down', 'sm') : ''}</button><span class="rs" data-rs="${h(c.key)}"></span></th>`).join('')}</tr></thead>
        ${sections.map(([gv, gl, list, color]) => {
          const part = list.slice(0, Math.max(0, limit - shown)); shown += part.length;
          return `<tbody>${gl != null ? `<tr class="gh"><td colspan="${cs.length + 1}"><span class="dot" style="--c:${h(color || '#8a8273')}"></span>${h(gl)} <small>${list.length}</small></td></tr>` : ''}
          ${part.map(r => `<tr data-id="${r.id}" class="${sel.has(r.id) ? 'sel' : ''}"><td class="ck">${chk(r)}</td>${cs.map(c => `<td>${OS.colShow(c, r, { compact: true })}</td>`).join('')}</tr>`).join('')}</tbody>`;
        }).join('')}
      </table></div>${more(rs.length)}`;
      // resize columns
      OS.$$('.rs', vb).forEach(hd => hd.onpointerdown = e => {
        e.preventDefault(); e.stopPropagation(); const th = hd.parentElement, k = hd.dataset.rs, x0 = e.clientX, w0 = th.offsetWidth, cg = OS.$$('col', vb)[[...th.parentElement.children].indexOf(th)];
        const mv = ev => { const w = Math.max(80, w0 + (x0 - ev.clientX)); cg.style.width = w + 'px'; st.widths[k] = w; };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); persist(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      OS.$$('th[data-k] .th', vb).forEach(b => b.onclick = () => { const k = b.parentElement.dataset.k; st.sort = st.sort.k === k ? { k, dir: -st.sort.dir } : { k, dir: 1 }; draw(); });
    }
    function drawList(rs) {
      const sections = st.group ? groupsOf(rs, st.group) : [[null, null, rs]];
      vb.innerHTML = sections.map(([gv, gl, list, color]) => `${gl != null ? `<h3 class="gh2"><span class="dot" style="--c:${h(color || '#8a8273')}"></span>${h(gl)} <small>${list.length}</small></h3>` : ''}<ul class="lst">${list.slice(0, limit).map(r => `<li data-id="${r.id}" class="${sel.has(r.id) ? 'sel' : ''}">${chk(r)}
        <div class="lm"><b>${h(r.title)}</b><span class="sub"><span class="code">${h(r.code)}</span>${r.category_id ? ' · ' + h(OS.catPathText(r.category_id)) : ''}${r._depts.length ? ' · ' + r._depts.map(d => h(OS.dept(d)?.name || '')).join('، ') : ''}</span></div>
        <div class="lr">${r.due_at ? `<span class="${OS.isOverdue(r) ? 'late' : 'muted'}">${OS.icon('clock', 'sm')}${OS.fmt.date(r.due_at)}</span>` : ''}${OS.pill(r.status_id)}${OS.avatar(r.owner_id, 'sm')}</div></li>`).join('')}</ul>`).join('') + more(rs.length);
    }
    function cardImg(r) {
      if (r.image_url) return `<img src="${h(r.image_url)}" alt="">`;
      const f = OS.fieldsFor(typeKey, r.category_id).find(x => x.kind === 'images' && F().arr(OS.val(r, x)).length);
      return f ? `<img data-sp="${h(F().arr(OS.val(r, f))[0].path)}" alt="">` : `<span class="ph">${OS.icon(T.icon)}</span>`;
    }
    function drawGallery(rs) {
      const cs = st.cols.map(col).filter(c => c && !['title', 'code', 'status'].includes(c.key)).slice(0, 4);
      const sections = st.group ? groupsOf(rs, st.group) : [[null, null, rs]];
      vb.innerHTML = sections.map(([gv, gl, list, color]) => `${gl != null ? `<h3 class="gh2"><span class="dot" style="--c:${h(color || '#8a8273')}"></span>${h(gl)} <small>${list.length}</small></h3>` : ''}<div class="gal">${list.slice(0, limit).map(r => `<article class="gcard${sel.has(r.id) ? ' sel' : ''}" data-id="${r.id}"><div class="gimg">${cardImg(r)}${chk(r)}</div>
        <div class="gb"><span class="code">${h(r.code)}</span><h4>${h(r.title)}</h4>${r.title_en ? `<p class="sub" dir="ltr">${h(r.title_en)}</p>` : ''}<div class="gm">${OS.pill(r.status_id)}</div>
        ${cs.length ? `<dl>${cs.map(c => `<div><dt>${h(c.label)}</dt><dd>${OS.colShow(c, r, { compact: true })}</dd></div>`).join('')}</dl>` : ''}</div></article>`).join('')}</div>`).join('') + more(rs.length);
    }
    function drawKanban(rs) {
      const boardCols = allCols.filter(c => c.key === 'status' || (c.field && c.f.kind === 'select') || c.key === 'priority' || c.key === 'owner');
      const bc = col(st.boardKey) || col('status');
      const groups = pickOptions(bc, typeKey).filter(([v]) => bc.f.kind !== 'status' || !OS.status(v)?.archived_at);
      const byKey = new Map(groups.map(g => [String(g[0]), []])); const none = [];
      rs.forEach(r => { const v = bc.get(r); (byKey.get(String(v)) || none).push(r); });
      const cols = groups.map(([v, l, c]) => [v, l, c, byKey.get(String(v))]); if (none.length) cols.push(['', 'بدون قيمة', '#b9b2a4', none]);
      vb.innerHTML = `${boardCols.length > 1 ? `<div class="kbset"><label>التجميع حسب <select class="inp sel sm" data-board>${boardCols.map(c => `<option value="${h(c.key)}"${c.key === bc.key ? ' selected' : ''}>${h(c.label)}</option>`).join('')}</select></label></div>` : ''}
        <div class="kb">${cols.map(([v, l, c, list]) => `<section class="kcol" data-v="${h(v)}" style="--c:${h(c || '#8a8273')}"><header><span class="dot"></span><b>${h(l)}</b><small>${list.length}</small></header>
        <div class="kl">${list.slice(0, 100).map(r => `<article class="kcard" draggable="true" data-id="${r.id}"><span class="code">${h(r.code)}</span><b>${h(r.title)}</b>
          <div class="km">${r.due_at ? `<span class="${OS.isOverdue(r) ? 'late' : 'muted'}">${OS.icon('clock', 'sm')}${OS.fmt.date(r.due_at)}</span>` : ''}${r.priority === 1 ? `<span class="pri" style="--c:${PRI[1][1]}">${OS.icon('flag')}</span>` : ''}${OS.avatar(r.owner_id, 'xs')}</div></article>`).join('')}${list.length > 100 ? `<p class="muted sm">+${list.length - 100}</p>` : ''}</div></section>`).join('')}</div>`;
      const bsel = OS.$('[data-board]', vb); if (bsel) bsel.onchange = () => { st.boardKey = bsel.value; draw(); };
      let drag = null;
      OS.$$('.kcard', vb).forEach(k => { k.ondragstart = e => { drag = k.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag); k.classList.add('drag'); }; k.ondragend = () => k.classList.remove('drag'); });
      OS.$$('.kcol', vb).forEach(c => {
        c.ondragover = e => { e.preventDefault(); c.classList.add('over'); }; c.ondragleave = () => c.classList.remove('over');
        c.ondrop = async e => {
          e.preventDefault(); c.classList.remove('over'); const r = OS.store.get(drag); if (!r) return;
          let v = c.dataset.v || null; if (bc.key === 'priority') v = v ? +v : 2;
          if (String(bc.get(r) ?? '') === String(v ?? '')) return;
          try {
            if (bc.key === 'status') await OS.patch(r, { status_id: v });
            else if (bc.key === 'priority') await OS.patch(r, { priority: v });
            else if (bc.key === 'owner') await OS.patch(r, { owner_id: v });
            else if (bc.f.sensitive) await OS.patchData(r, {}, { [bc.f.key]: v }); else await OS.patchData(r, { [bc.f.key]: v });
            OS.toast('تم النقل');
          } catch (er) { OS.fail(er); draw(); }
        };
      });
    }
    function drawCalendar(rs) {
      const dateCols = allCols.filter(c => ['date', 'datetime'].includes(c.f.kind) && c.key !== 'updated_at' && c.key !== 'created_at');
      const dc = col(st.dateKey) || col('due_at');
      const base = st.month ? new Date(st.month + '-01T00:00') : new Date(); base.setDate(1); base.setHours(0, 0, 0, 0);
      const start = new Date(base); start.setDate(1 - ((base.getDay() + 1) % 7)); // weeks start Saturday
      const map = new Map(); let undated = 0;
      rs.forEach(r => { const v = dc.get(r); if (!v) { undated++; return; } const k = OS.fmt.dayKey(v); if (!map.has(k)) map.set(k, []); map.get(k).push(r); });
      const days = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
      const tk = OS.fmt.dayKey(new Date()), mk = base.getMonth();
      vb.innerHTML = `<div class="calh"><button class="btn sm ghost icon" data-m="1" aria-label="الشهر التالي">${OS.icon('chev', 'flip')}</button><h3>${base.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })}</h3><button class="btn sm ghost icon" data-m="-1" aria-label="الشهر السابق">${OS.icon('chev')}</button><button class="btn sm ghost" data-m="0">اليوم</button>
        ${dateCols.length > 1 ? `<label class="sm">حسب <select class="inp sel sm" data-dk>${dateCols.map(c => `<option value="${h(c.key)}"${c.key === dc.key ? ' selected' : ''}>${h(c.label)}</option>`).join('')}</select></label>` : ''}${undated ? `<span class="muted sm">${undated} بدون تاريخ</span>` : ''}</div>
        <div class="cal">${['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(d => `<div class="cdh">${d}</div>`).join('')}
        ${days.map(d => { const k = OS.fmt.dayKey(d), list = map.get(k) || []; return `<div class="cday${d.getMonth() !== mk ? ' out' : ''}${k === tk ? ' today' : ''}" data-day="${k}"><span class="dn">${d.getDate()}</span>${list.slice(0, 4).map(r => `<button class="cev" data-id="${r.id}" style="--c:${h(OS.status(r.status_id)?.color || '#8a8273')}" title="${h(r.title)}">${h(r.title)}</button>`).join('')}${list.length > 4 ? `<small class="muted">+${list.length - 4}</small>` : ''}</div>`; }).join('')}</div>`;
      OS.$$('[data-m]', vb).forEach(b => b.onclick = () => { const m = +b.dataset.m; if (!m) st.month = null; else { const d = new Date(base); d.setMonth(d.getMonth() + m); st.month = d.toISOString().slice(0, 7); } draw(); });
      const dk = OS.$('[data-dk]', vb); if (dk) dk.onchange = () => { st.dateKey = dk.value; draw(); };
      if (OS.can('create') && dc.key === 'due_at') OS.$$('.cday', vb).forEach(c => c.ondblclick = e => { if (e.target.closest('.cev')) return; create({ due_at: new Date(c.dataset.day + 'T12:00').toISOString() }); });
    }
    function drawTree(rs) {
      const byCat = new Map(); rs.forEach(r => { const k = r.category_id || ''; if (!byCat.has(k)) byCat.set(k, []); byCat.get(k).push(r); });
      const count = id => OS.catDescendants(id).reduce((n, c) => n + (byCat.get(c)?.length || 0), 0);
      const node = (c, depth) => { const n = count(c.id); if (!n) return ''; const kids = OS.catChildren(c.id); return `<details open class="tn" style="--d:${depth}"><summary>${OS.icon('folder')}<b>${h(c.name)}</b><small>${n}</small></summary>
        ${(byCat.get(c.id) || []).map(r => `<div class="tr" data-id="${r.id}"><span class="code">${h(r.code)}</span><span>${h(r.title)}</span>${OS.pill(r.status_id)}</div>`).join('')}${kids.map(k => node(k, depth + 1)).join('')}</details>`; };
      const depts = OS.activeDepts().filter(d => OS.catChildren(null, d.id).some(c => count(c.id)));
      vb.innerHTML = `<div class="tree">${depts.map(d => `<h3 class="gh2"><span class="dot" style="--c:${h(d.color)}"></span>${h(d.name)}</h3>${OS.catChildren(null, d.id).map(c => node(c, 0)).join('')}`).join('')}
        ${byCat.get('')?.length ? `<details open class="tn"><summary>${OS.icon('folder')}<b>بدون تصنيف</b><small>${byCat.get('').length}</small></summary>${byCat.get('').map(r => `<div class="tr" data-id="${r.id}"><span class="code">${h(r.code)}</span><span>${h(r.title)}</span>${OS.pill(r.status_id)}</div>`).join('')}</details>` : ''}</div>`;
    }

    // ───── filters bar ─────
    function drawFilters() {
      const fb = $('.fbar'); fb.hidden = !st.filters.length && !st.archived;
      fb.innerHTML = st.filters.map((fl, i) => { const c = col(fl.k); if (!c) return ''; const op = (F().OPS[colGroup(c)] || []).find(x => x[0] === fl.op)?.[1] || fl.op; let vl = fl.v; if (['pick', 'multi'].includes(colGroup(c))) vl = pickOptions(c, typeKey).find(x => String(x[0]) === String(fl.v))?.[1] || fl.v; return `<span class="fchip"><b>${h(c.label)}</b> ${h(op)} ${['empty', 'full', 'yes', 'no'].includes(fl.op) ? '' : `«${h(vl)}»`}<button data-rf="${i}" aria-label="إزالة">${OS.icon('x')}</button></span>`; }).join('')
        + (st.archived ? `<span class="fchip warn">${OS.icon('archive')}<b>المؤرشف فقط</b><button data-ra aria-label="إزالة">${OS.icon('x')}</button></span>` : '')
        + (st.filters.length ? '<button class="link sm" data-a="clear">مسح الكل</button>' : '');
    }
    function drawBulk() {
      const b = $('.bulk'); [...sel].forEach(id => { if (!OS.store.get(id)) sel.delete(id); }); b.hidden = !sel.size;
      if (!sel.size) return;
      b.innerHTML = `<b>${sel.size} محدد</b>
        ${OS.can('edit') ? `<button class="btn sm ghost" data-b="status">${OS.icon('flag')}الحالة</button><button class="btn sm ghost" data-b="owner">${OS.icon('user')}المسؤول</button><button class="btn sm ghost" data-b="dept">${OS.icon('grid')}إضافة لقسم</button>` : ''}
        ${typeKey === 'quotation' && sel.size > 1 ? `<button class="btn sm ghost" data-b="compare">${OS.icon('compare')}مقارنة</button>` : ''}
        ${OS.can('export') ? `<button class="btn sm ghost" data-b="export">${OS.icon('download')}تصدير</button>` : ''}
        ${OS.can('archive') ? `<button class="btn sm ghost" data-b="archive">${OS.icon(st.archived ? 'restore' : 'archive')}${st.archived ? 'استعادة' : 'أرشفة'}</button>` : ''}
        <button class="link sm" data-b="none">إلغاء التحديد</button>`;
    }

    // ───── popovers ─────
    function filterDialog() {
      const fc = allCols.filter(c => c.key !== 'title' || true);
      const d = OS.dialog({ title: 'إضافة تصفية', body: `<div class="frow"><label class="fld"><span>الحقل</span><select class="inp sel" id="fk">${fc.map(c => `<option value="${h(c.key)}">${h(c.label)}</option>`).join('')}</select></label><label class="fld"><span>الشرط</span><select class="inp sel" id="fo"></select></label><div class="fld" id="fvw"><span>القيمة</span></div></div>`, foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>تطبيق</button>` });
      const k = OS.$('#fk', d.el), op = OS.$('#fo', d.el), vw = OS.$('#fvw', d.el);
      const sync = () => {
        const c = col(k.value), g = colGroup(c);
        op.innerHTML = (F().OPS[g] || F().OPS.text).map(([v, l]) => `<option value="${v}">${h(l)}</option>`).join('');
        const vi = () => {
          const needs = !['empty', 'full', 'yes', 'no'].includes(op.value); vw.hidden = !needs; if (!needs) return;
          vw.innerHTML = '<span>القيمة</span>' + (g === 'pick' || g === 'multi' ? `<select class="inp sel" id="fv">${pickOptions(c, typeKey).map(([v, l]) => `<option value="${h(v)}">${h(l)}</option>`).join('')}</select>` : g === 'date' ? `<input class="inp" type="date" id="fv">` : g === 'num' ? `<input class="inp" type="number" step="any" id="fv">` : `<input class="inp" id="fv">`);
        };
        op.onchange = vi; vi();
      };
      k.onchange = sync; sync();
      OS.$('[data-c]', d.el).onclick = () => d.close();
      OS.$('[data-ok]', d.el).onclick = () => { const fv = OS.$('#fv', d.el); st.filters.push({ k: k.value, op: op.value, v: fv && !vw.hidden ? fv.value : null }); st.viewId = st.viewId; d.close(); limit = 200; draw(); };
    }
    function colsDialog() {
      let order = st.cols.slice(); const rest = () => allCols.filter(c => !order.includes(c.key));
      const d = OS.dialog({ title: 'الأعمدة الظاهرة', body: '<div class="colsed"></div>', foot: '<button class="btn ghost" data-reset>الافتراضي</button><button class="btn pri" data-ok>تم</button>' });
      const box = OS.$('.colsed', d.el);
      const drawC = () => {
        box.innerHTML = `<p class="muted sm">رتّب الأعمدة بالسحب أو بالأسهم.</p><ol class="cl">${order.map((k, i) => { const c = col(k); return c ? `<li draggable="true" data-i="${i}">${OS.icon('drag', 'grip')}<span>${h(c.label)}</span><button data-u="${i}" aria-label="أعلى" ${i ? '' : 'disabled'}>${OS.icon('up')}</button><button data-dn="${i}" aria-label="أسفل" ${i < order.length - 1 ? '' : 'disabled'}>${OS.icon('down')}</button>${c.fixed ? '' : `<button data-h="${i}" aria-label="إخفاء">${OS.icon('eye')}</button>`}</li>` : ''; }).join('')}</ol>
          ${rest().length ? `<h4>أعمدة مخفية</h4><div class="hidden-cols">${rest().map(c => `<button class="chip" data-s="${h(c.key)}">${OS.icon('plus', 'sm')}${h(c.label)}</button>`).join('')}</div>` : ''}`;
        let from = null;
        OS.$$('.cl li', box).forEach(li => { li.ondragstart = () => from = +li.dataset.i; li.ondragover = e => e.preventDefault(); li.ondrop = () => { const to = +li.dataset.i; if (from == null || from === to) return; const [x] = order.splice(from, 1); order.splice(to, 0, x); drawC(); }; });
      };
      box.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
        if (ds.u) { const i = +ds.u;[order[i - 1], order[i]] = [order[i], order[i - 1]]; }
        else if (ds.dn) { const i = +ds.dn;[order[i + 1], order[i]] = [order[i], order[i + 1]]; }
        else if (ds.h) order.splice(+ds.h, 1); else if (ds.s) order.push(ds.s); else return;
        drawC();
      };
      drawC();
      OS.$('[data-reset]', d.el).onclick = () => { order = tableDefault.slice(); drawC(); };
      OS.$('[data-ok]', d.el).onclick = () => { st.cols = order; d.close(); draw(); };
    }
    async function saveView(asNew) {
      const v = OS.meta.views.find(x => x.id === st.viewId);
      const config = { cols: st.cols, widths: st.widths, filters: st.filters, sort: st.sort, group: st.group, boardKey: st.boardKey, dateKey: st.dateKey, archived: st.archived };
      if (v && !asNew) {
        try { await OS.q(OS.sb.from('os_views').update({ config, layout: st.layout }).eq('id', v.id)); Object.assign(v, { config, layout: st.layout }); OS.toast('تم تحديث العرض'); } catch (e) { OS.fail(e); }
        return;
      }
      const d = OS.dialog({ title: 'حفظ العرض', body: `<label class="fld"><span>اسم العرض</span><input class="inp" id="vn" placeholder="مثال: مصانع صينية"></label>${OS.can('manage_settings') ? '<label class="ck"><input type="checkbox" id="vs"><span>عرض مشترك لكل الفريق</span></label>' : '<p class="muted sm">سيُحفظ كعرض شخصي لك.</p>'}`, foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>' });
      OS.$('[data-c]', d.el).onclick = () => d.close();
      OS.$('[data-ok]', d.el).onclick = async () => {
        const name = OS.$('#vn', d.el).value.trim(); if (!name) return OS.$('#vn', d.el).focus();
        try {
          const row = await OS.q(OS.sb.from('os_views').insert({ type_key: typeKey, department_id: o.dept || null, name, layout: st.layout, config, owner_id: OS.meta.me.id, shared: !!OS.$('#vs', d.el)?.checked }).select().single());
          OS.meta.views.push(row); st.viewId = row.id; d.close(); draw(); OS.toast('تم حفظ العرض');
        } catch (e) { OS.fail(e); }
      };
    }
    const applyView = v => { const c = v.config || {}; st = { ...fresh(), ...c, layout: layouts.includes(v.layout) ? v.layout : layouts[0], viewId: v.id, q: st.q }; st.cols = (st.cols || tableDefault).filter(k => col(k)); limit = 200; draw(); };

    async function bulk(a) {
      const ids = [...sel], recs = ids.map(OS.store.get).filter(Boolean);
      const run = async (fn, msg) => { let ok = 0; for (const r of recs) { try { await fn(r); ok++; } catch (e) { OS.fail(e); break; } } sel.clear(); draw(); if (ok) OS.toast(msg + ' (' + ok + ')'); };
      if (a === 'none') { sel.clear(); draw(); }
      else if (a === 'status') OS.menu($('[data-b=status]'), OS.statusesOf(typeKey).map(s => ({ label: s.name, dot: s.color, onClick: () => run(r => OS.patch(r, { status_id: s.id }), 'تم تغيير الحالة') })));
      else if (a === 'owner') OS.menu($('[data-b=owner]'), [{ label: 'بدون مسؤول', icon: 'x', onClick: () => run(r => OS.patch(r, { owner_id: null }), 'تم') }, ...OS.meta.members.filter(m => m.active).map(m => ({ label: m.name || m.email, icon: 'user', onClick: () => run(r => OS.patch(r, { owner_id: m.id }), 'تم تعيين المسؤول') }))]);
      else if (a === 'dept') OS.menu($('[data-b=dept]'), OS.activeDepts().map(dp => ({ label: dp.name, dot: dp.color, onClick: () => run(r => OS.saveRecord({ id: r.id }, { depts: [...new Set([...r._depts, dp.id])] }), 'تمت الإضافة للقسم') })));
      else if (a === 'archive') { if (await OS.confirm(st.archived ? `استعادة ${ids.length} سجل؟` : `أرشفة ${ids.length} سجل؟ يمكن استعادتها لاحقًا ولا يُحذف أي شيء.`, { ok: st.archived ? 'استعادة' : 'أرشفة' })) { try { await OS.setArchived(ids, !st.archived); OS.toast(st.archived ? 'تمت الاستعادة' : 'تمت الأرشفة'); } catch (e) { OS.fail(e); } sel.clear(); draw(); } }
      else if (a === 'export') OS.menu($('[data-b=export]'), [{ label: 'CSV', icon: 'download', onClick: () => OS.exportRows(T.name_plural, st.cols.map(col).filter(Boolean), recs, 'csv') }, { label: 'Excel', icon: 'download', onClick: () => OS.exportRows(T.name_plural, st.cols.map(col).filter(Boolean), recs, 'xlsx').catch(OS.fail) }]);
      else if (a === 'compare') OS.compareQuotes(ids);
    }

    async function create(extra = {}) {
      const r = await OS.quickCreate(typeKey, { ...(o.defaults || {}), ...extra });
      if (r) draw();
    }

    // ───── events ─────
    el.addEventListener('click', async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (e.target.closest('.rk,.rkall')) return;
      if (a === 'new') return create();
      if (a === 'clear') { st.filters = []; st.q = ''; $('.srch input').value = ''; st.archived = false; return draw(); }
      if (a === 'more-rows') { limit += 300; return draw(); }
      if (a === 'filter') return filterDialog();
      if (a === 'cols') return colsDialog();
      if (a === 'sort') return OS.menu($('[data-a=sort]'), [{ head: 'ترتيب حسب' }, ...allCols.map(c => ({ label: c.label, on: st.sort.k === c.key, hint: st.sort.k === c.key ? (st.sort.dir > 0 ? 'تصاعدي' : 'تنازلي') : '', onClick: () => { st.sort = { k: c.key, dir: st.sort.k === c.key ? -st.sort.dir : 1 }; draw(); } }))]);
      if (a === 'group') return OS.menu($('[data-a=group]'), [{ label: 'بدون تجميع', on: !st.group, icon: 'x', onClick: () => { st.group = null; draw(); } }, ...allCols.filter(c => ['pick', 'multi', 'bool'].includes(colGroup(c))).map(c => ({ label: c.label, on: st.group === c.key, onClick: () => { st.group = c.key; draw(); } }))]);
      if (a === 'views') {
        const vs = OS.meta.views.filter(v => v.type_key === typeKey && (v.department_id || null) === (o.dept || null));
        const cur = vs.find(v => v.id === st.viewId);
        return OS.menu($('[data-a=views]'), [
          { label: 'العرض الافتراضي', on: !st.viewId, icon: 'table', onClick: () => { st = { ...fresh(), q: st.q }; draw(); } },
          ...(vs.length ? [{ head: 'العروض المحفوظة' }, ...vs.map(v => ({ label: v.name, on: v.id === st.viewId, icon: v.shared ? 'team' : 'user', hint: v.shared ? 'مشترك' : 'شخصي', onClick: () => applyView(v) }))] : []), '-',
          ...(cur && (cur.owner_id === OS.meta.me.id || OS.can('manage_settings')) ? [{ label: 'تحديث «' + cur.name + '»', icon: 'check', onClick: () => saveView(false) }] : []),
          { label: 'حفظ كعرض جديد', icon: 'plus', onClick: () => saveView(true) },
          ...(cur && (cur.owner_id === OS.meta.me.id || OS.can('manage_settings')) ? [{ label: 'حذف العرض', icon: 'trash', danger: true, onClick: async () => { if (!await OS.confirm('حذف العرض «' + cur.name + '»؟ السجلات نفسها لا تتأثر.', { danger: true, ok: 'حذف' })) return; try { await OS.q(OS.sb.from('os_views').delete().eq('id', cur.id)); OS.meta.views = OS.meta.views.filter(v => v.id !== cur.id); st.viewId = null; draw(); } catch (er) { OS.fail(er); } } }] : [])
        ]);
      }
      if (a === 'more') return OS.menu($('[data-a=more]'), [
        { label: st.archived ? 'عرض السجلات النشطة' : 'عرض المؤرشف', icon: st.archived ? 'restore' : 'archive', onClick: () => { st.archived = !st.archived; sel.clear(); draw(); } },
        ...(OS.can('export') ? [{ label: 'تصدير العرض الحالي CSV', icon: 'download', onClick: () => OS.exportRows(T.name_plural, st.cols.map(col).filter(Boolean), rows(), 'csv') }, { label: 'تصدير العرض الحالي Excel', icon: 'download', onClick: () => OS.exportRows(T.name_plural, st.cols.map(col).filter(Boolean), rows(), 'xlsx').catch(OS.fail) }] : []),
        ...(OS.can('create') ? [{ label: 'استيراد من CSV أو Excel', icon: 'upload', onClick: () => OS.importWizard(typeKey, { depts: o.defaults?.depts }) }] : []),
        { label: 'تحديث البيانات', icon: 'restore', onClick: async () => { await OS.store.ensure([typeKey, ...refT], true); draw(); } }
      ]);
      const l = e.target.closest('.seg [data-l]'); if (l) { st.layout = l.dataset.l; limit = 200; return draw(); }
      const rf = e.target.closest('[data-rf]'); if (rf) { st.filters.splice(+rf.dataset.rf, 1); return draw(); }
      if (e.target.closest('[data-ra]')) { st.archived = false; return draw(); }
      const b = e.target.closest('[data-b]'); if (b) return bulk(b.dataset.b);
      if (e.target.closest('a,button,select,input,summary,label')) return;
      const row = e.target.closest('[data-id]'); if (row) { OS.go('#/r/' + row.dataset.id); }
    });
    el.addEventListener('change', e => {
      if (e.target.classList.contains('rk')) { e.target.checked ? sel.add(e.target.dataset.id) : sel.delete(e.target.dataset.id); e.target.closest('[data-id]')?.classList.toggle('sel', e.target.checked); drawBulk(); }
      if (e.target.classList.contains('rkall')) { const ids = OS.$$('.rk', vb).map(x => x.dataset.id); ids.forEach(id => e.target.checked ? sel.add(id) : sel.delete(id)); OS.$$('.rk', vb).forEach(x => { x.checked = e.target.checked; x.closest('[data-id]')?.classList.toggle('sel', x.checked); }); drawBulk(); }
    });
    const off = OS.on('records', () => { if (!document.body.contains(el)) return off(); draw(); });
    draw();
    return { draw, rows };
  };
})();
