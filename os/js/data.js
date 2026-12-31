/* Coffee OS: data layer (meta, permissions, records store, links, files, activity) */
(function () {
  'use strict';
  const OS = window.OS, q = OS.q;
  const sb = () => OS.sb;

  // ───────── meta: the engine's configuration ─────────
  OS.loadMeta = async () => {
    const [roles, members, departments, deptMembers, types, statuses, categories, fields, views, ws, profiles, hasResults] = await Promise.all([
      q(sb().from('os_roles').select('*').order('sort')),
      q(sb().from('os_members').select('*').order('created_at')),
      q(sb().from('os_departments').select('*').order('sort')),
      q(sb().from('os_department_members').select('*')),
      q(sb().from('os_types').select('*').order('sort')),
      q(sb().from('os_statuses').select('*').order('sort')),
      q(sb().from('os_categories').select('*').order('sort')),
      q(sb().from('os_fields').select('*').order('sort')),
      q(sb().from('os_views').select('*').order('sort')),
      q(sb().from('os_workspaces').select('*').limit(1)),
      q(sb().from('os_member_profiles').select('*')).catch(() => null), // null until migration 007 runs
      q(sb().from('os_records').select('completed_at').limit(1)).then(() => true, () => false) // false until migration 010 runs
    ]);
    const prev = OS.meta || {};
    OS.meta = { me: prev.me, roles, members, departments, deptMembers, types, statuses, categories, fields, views, profiles: profiles || [], ops: !!profiles && statuses.some(x => x.base), exec: !!profiles && types.some(t => t.key === 'sop'), coord: statuses.some(x => 'require_checklist' in x), results: hasResults && statuses.some(x => 'require_checklist' in x), workspace: ws[0] || { name: 'Coffee OS' } };
    if (OS.meta.me) OS.meta.me = members.find(m => m.id === OS.meta.me.id) || OS.meta.me;
    OS.meta.role = roles.find(r => r.key === OS.meta.me?.role) || { perms: {} };
  };

  OS.can = p => {
    const me = OS.meta?.me; if (!me) return false;
    if (me.role === 'owner') return true;
    return !!OS.meta.role?.perms?.[p];
  };
  OS.PERMS = [
    ['view_all_departments', 'رؤية كل الأقسام'], ['create', 'إضافة سجلات'], ['edit', 'تعديل السجلات'], ['archive', 'الأرشفة والاستعادة'],
    ['manage_fields', 'إدارة الحقول'], ['manage_categories', 'إدارة التصنيفات'], ['view_costs', 'رؤية الأسعار والتكاليف'],
    ['view_leads', 'الطلبات الواردة من المواقع'], ['approve', 'الاعتماد'], ['manage_team', 'إدارة الفريق'], ['export', 'التصدير'], ['manage_settings', 'إعدادات النظام']
  ];

  // lookups
  OS.type = k => OS.meta.types.find(t => t.key === k);
  OS.dept = id => OS.meta.departments.find(d => d.id === id);
  OS.member = id => OS.meta.members.find(m => m.id === id);
  OS.cat = id => OS.meta.categories.find(c => c.id === id);
  OS.status = id => OS.meta.statuses.find(s => s.id === id);
  OS.statusesOf = (t, all) => OS.meta.statuses.filter(s => s.type_key === t && (all || !s.archived_at)).sort(OS.by('sort'));
  OS.isClosed = r => !!OS.status(r.status_id)?.is_closed;
  // unified base status (migration 007); falls back to is_closed before it runs
  OS.BASES = [['draft', 'مسودة'], ['ready', 'جاهز'], ['in_progress', 'قيد التنفيذ'], ['waiting', 'منتظر'], ['blocked', 'متوقف'], ['in_review', 'قيد المراجعة'], ['revision', 'يحتاج تعديل'], ['completed', 'مكتمل'], ['cancelled', 'ملغى']];
  OS.baseOf = r => { const s = OS.status(r?.status_id); return s ? (s.base || (s.is_closed ? 'completed' : 'in_progress')) : 'ready'; };
  OS.statusByBase = (t, b) => OS.statusesOf(t).find(s => (s.base || (s.is_closed ? 'completed' : 'in_progress')) === b);
  // department managers: lead or manager membership
  OS.isDeptManager = (deptId, memberId = OS.meta.me?.id) => !!deptId && (OS.dept(deptId)?.lead_id === memberId || OS.meta.deptMembers.some(x => x.department_id === deptId && x.member_id === memberId && x.role === 'manager'));
  OS.deptMembersOf = deptId => { const ids = new Set(OS.meta.deptMembers.filter(x => x.department_id === deptId).map(x => x.member_id)); const d = OS.dept(deptId); if (d?.lead_id) ids.add(d.lead_id); return OS.meta.members.filter(m => m.active !== false && ids.has(m.id)); };
  OS.profileOf = (memberId, deptId = null) => OS.meta.profiles.find(p => p.member_id === memberId && (p.department_id || null) === (deptId || null));
  OS.canEditProfile = deptId => OS.meta.ops && (OS.can('manage_team') || (deptId && OS.isDeptManager(deptId)));
  OS.activeDepts = () => OS.meta.departments.filter(d => !d.archived_at);
  // departments this person works in (everyone still sees department names, for requests and labels)
  OS.deptVisible = d => !!d && (OS.can('view_all_departments') || d.access === 'all' || OS.meta.deptMembers.some(x => x.department_id === d.id && x.member_id === OS.meta.me?.id) || d.lead_id === OS.meta.me?.id);
  OS.myDepts = () => OS.activeDepts().filter(OS.deptVisible);
  // a department's mark: its picture when it has one, otherwise its icon
  OS.deptMark = (d, cls = '') => `<span class="dic${cls ? ' ' + cls : ''}${d?.avatar ? ' img' : ''}" style="--c:${OS.h(d?.color || '#23382c')}">${d?.avatar ? `<img src="${OS.h(d.avatar)}" alt="">` : OS.icon(d?.icon || 'grid')}</span>`;
  OS.activeTypes = () => OS.meta.types.filter(t => !t.archived_at);
  OS.memberName = id => OS.member(id)?.name || OS.member(id)?.email || '';
  OS.initials = m => { const n = (m?.name || m?.email || '?').trim(); const p = n.split(/\s+/); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
  OS.avatar = (id, size = '') => { const m = OS.member(id); if (!m) return ''; return `<span class="av ${size}" title="${OS.h(m.name || m.email)}">${m.avatar_url ? `<img src="${OS.h(m.avatar_url)}" alt="">` : OS.h(OS.initials(m))}</span>`; };

  // category tree
  OS.catChildren = (parent, deptId, withArchived) => OS.meta.categories.filter(c => (c.parent_id || null) === (parent || null) && (!deptId || c.department_id === deptId) && (withArchived || !c.archived_at)).sort(OS.by('sort'));
  OS.catPath = id => { const out = []; let c = OS.cat(id), n = 0; while (c && n++ < 50) { out.unshift(c); c = OS.cat(c.parent_id); } return out; };
  OS.catPathText = id => OS.catPath(id).map(c => c.name).join(' / ');
  OS.catDescendants = id => { const out = [id]; for (let i = 0; i < out.length; i++) OS.meta.categories.forEach(c => { if (c.parent_id === out[i]) out.push(c.id); }); return out; };

  // fields that apply to a record: its type's fields plus those of its category and every ancestor
  OS.fieldsFor = (typeKey, categoryId, withArchived) => {
    const anc = categoryId ? OS.catPath(categoryId).map(c => c.id) : [];
    return OS.meta.fields.filter(f => f.type_key === typeKey && (withArchived || !f.archived_at) && (!f.category_id || anc.includes(f.category_id)))
      .filter(f => !f.sensitive || OS.can('view_costs'))
      .sort((a, b) => (!!a.category_id - !!b.category_id) || (anc.indexOf(a.category_id) - anc.indexOf(b.category_id)) || a.sort - b.sort);
  };
  OS.fieldsAllForType = typeKey => OS.meta.fields.filter(f => f.type_key === typeKey && !f.archived_at && (!f.sensitive || OS.can('view_costs')));

  // ───────── records store ─────────
  const S = OS.store = { types: {}, recs: new Map(), depts: new Map(), secure: new Map(), loadedAux: false };
  async function loadAux() {
    const rd = await q(sb().from('os_record_departments').select('*'));
    S.depts = new Map(); rd.forEach(x => { if (!S.depts.has(x.record_id)) S.depts.set(x.record_id, []); S.depts.get(x.record_id).push(x.department_id); });
    S.secure = new Map();
    if (OS.can('view_costs')) (await q(sb().from('os_record_secure').select('*'))).forEach(x => S.secure.set(x.record_id, x.data || {}));
    S.loadedAux = true;
  }
  function hydrate(r) { r._depts = S.depts.get(r.id) || []; r._secure = S.secure.get(r.id) || {}; return r; }
  S.ensure = async (types, force) => {
    types = [].concat(types);
    const need = types.filter(t => force || !S.types[t]);
    if (!need.length && S.loadedAux) return;
    if (!S.loadedAux || force) await loadAux();
    await Promise.all(need.map(async t => {
      const rows = await q(sb().from('os_records').select('*').eq('type_key', t).order('updated_at', { ascending: false }).limit(5000));
      for (const [id, r] of S.recs) if (r.type_key === t) S.recs.delete(id);
      rows.forEach(r => S.recs.set(r.id, hydrate(r)));
      S.types[t] = Date.now();
    }));
  };
  S.list = (t, { archived = false } = {}) => [...S.recs.values()].filter(r => r.type_key === t && (archived ? true : !r.archived_at));
  S.get = id => S.recs.get(id);
  S.fetch = async id => {
    if (!S.loadedAux) await loadAux();
    const r = await q(sb().from('os_records').select('*').eq('id', id).maybeSingle());
    if (!r) return null;
    const rd = await q(sb().from('os_record_departments').select('*').eq('record_id', id));
    S.depts.set(id, rd.map(x => x.department_id));
    if (OS.can('view_costs')) { const s = await q(sb().from('os_record_secure').select('*').eq('record_id', id).maybeSingle()); if (s) S.secure.set(id, s.data || {}); }
    S.recs.set(id, hydrate(r));
    return S.recs.get(id);
  };
  S.reset = () => { S.types = {}; S.recs.clear(); S.loadedAux = false; };

  // the value of a field on a record (sensitive values live apart)
  OS.val = (r, f) => {
    if (typeof f === 'string') f = { key: f };
    return f.sensitive ? r._secure?.[f.key] : r.data?.[f.key];
  };
  OS.title = r => r ? r.title : '';
  OS.recLabel = id => { const r = S.get(id); return r ? r.title : ''; };

  // create or update a record, its departments and its protected values
  OS.saveRecord = async (rec, { data = {}, secure = null, depts = null } = {}) => {
    const base = {};
    ['title', 'title_en', 'title_zh', 'status_id', 'owner_id', 'category_id', 'priority', 'start_at', 'due_at', 'image_url', 'tags', ...(OS.meta.ops ? ['reviewer_id', 'accountable_id', 'estimate_hours'] : [])].forEach(k => { if (k in rec) base[k] = rec[k] === '' && /_id$|_at$|_hours$/.test(k) ? null : rec[k]; });
    let row;
    if (rec.id) {
      const cur = S.get(rec.id);
      base.data = { ...(cur?.data || {}), ...data };
      row = await q(sb().from('os_records').update(base).eq('id', rec.id).select().single());
    } else {
      base.type_key = rec.type_key; base.data = data;
      if (!base.status_id) base.status_id = OS.statusesOf(rec.type_key)[0]?.id || null;
      row = await q(sb().from('os_records').insert(base).select().single());
    }
    if (depts) {
      const had = rec.id ? (S.depts.get(row.id) || []) : [];
      const add = depts.filter(d => !had.includes(d)), del = had.filter(d => !depts.includes(d));
      // ignore rows a database trigger already added (internal requests are routed to both departments)
      if (add.length) await q(sb().from('os_record_departments').upsert(add.map(d => ({ record_id: row.id, department_id: d })), { onConflict: 'record_id,department_id', ignoreDuplicates: true }));
      for (const d of del) await q(sb().from('os_record_departments').delete().eq('record_id', row.id).eq('department_id', d));
      S.depts.set(row.id, depts.slice());
    }
    if (row.type_key === 'request' && OS.meta.coord) {
      const ds = S.depts.get(row.id) || [];
      [row.data?.from_department, row.data?.to_department].flat().forEach(d => { if (d && OS.dept(d) && !ds.includes(d)) ds.push(d); });
      S.depts.set(row.id, ds);
    }
    if (secure && Object.keys(secure).length && OS.can('view_costs')) {
      const merged = { ...(S.secure.get(row.id) || {}), ...secure };
      await q(sb().from('os_record_secure').upsert({ record_id: row.id, data: merged }, { onConflict: 'record_id' }));
      S.secure.set(row.id, merged);
    }
    S.recs.set(row.id, hydrate(row));
    OS.emit('records', row.type_key);
    return S.recs.get(row.id);
  };
  OS.patch = (r, fields) => OS.saveRecord({ id: r.id, ...fields });
  OS.patchData = (r, data, secure) => OS.saveRecord({ id: r.id }, { data, secure });
  // permanent delete (owner / system admin; the database checks the same). Links, comments, file links and
  // notifications go with it; the database also removes it from every reference field of other records.
  OS.canDelete = () => ['owner', 'admin'].includes(OS.meta.me.role);
  OS.deleteImpact = async id => {
    const n = async (t, f) => { try { const { count } = await f(sb().from(t).select('id', { count: 'exact', head: true })); return count || 0; } catch { return 0; } };
    const [links, files, comments] = await Promise.all([
      n('os_links', x => x.or(`from_id.eq.${id},to_id.eq.${id}`)), n('os_file_links', x => x.eq('record_id', id)), n('os_comments', x => x.eq('record_id', id))]);
    let refs = 0; for (const r of S.recs.values()) if (r.id !== id && Object.values(r.data || {}).some(v => v === id || (Array.isArray(v) && v.includes(id)))) refs++;
    return { links, files, comments, refs };
  };
  OS.deleteRecord = async id => {
    const r = S.recs.get(id);
    await q(sb().from('os_records').delete().eq('id', id).select('id').single());
    S.recs.delete(id); S.depts.delete(id); S.secure.delete(id);
    for (const x of S.recs.values()) for (const [k, v] of Object.entries(x.data || {})) {
      if (v === id) delete x.data[k]; else if (Array.isArray(v) && v.includes(id)) x.data[k] = v.filter(y => y !== id);
    }
    OS.emit('records', r?.type_key);
  };
  OS.setArchived = async (ids, on) => {
    for (const id of [].concat(ids)) {
      const row = await q(sb().from('os_records').update({ archived_at: on ? new Date().toISOString() : null }).eq('id', id).select().single());
      S.recs.set(row.id, hydrate(row));
    }
    OS.emit('records');
  };

  // ───────── links between records ─────────
  OS.links = {
    async of(id) {
      const [a, b] = await Promise.all([q(sb().from('os_links').select('*').eq('from_id', id)), q(sb().from('os_links').select('*').eq('to_id', id))]);
      return [...a, ...b];
    },
    async add(from, to, kind = 'related') { return q(sb().from('os_links').insert({ from_id: from, to_id: to, kind }).select().single()); },
    async remove(id) { return q(sb().from('os_links').delete().eq('id', id)); }
  };
  OS.LINK_KINDS = { related: 'مرتبط', supplier: 'مورد', depends_on: 'يعتمد على', subtask: 'مهمة فرعية', task: 'مهمة على', contact: 'جهة اتصال', source: 'مصدر', market: 'سوق' };

  // ───────── comments / communication log ─────────
  OS.COMMENT_KINDS = { comment: ['تعليق', 'chat'], note: ['ملاحظة', 'note'], call: ['مكالمة', 'phone'], email: ['بريد', 'mail'], whatsapp: ['واتساب', 'chat'], wechat: ['WeChat', 'chat'], meeting: ['اجتماع', 'team'] };
  OS.comments = {
    of: id => q(sb().from('os_comments').select('*').eq('record_id', id).order('happened_at', { ascending: false })),
    add: (id, body, kind = 'comment', happened_at) => q(sb().from('os_comments').insert({ record_id: id, body, kind, author_id: OS.meta.me.id, ...(happened_at ? { happened_at } : {}) }).select().single()),
    remove: id => q(sb().from('os_comments').delete().eq('id', id))
  };

  // ───────── files (private bucket, signed links) ─────────
  const BUCKET = 'os-files', signed = new Map();
  OS.FILE_KINDS = ['كتالوج', 'عرض سعر', 'فاتورة', 'عقد', 'شهادة', 'صورة', 'تقرير', 'دراسة', 'مواصفات فنية', 'ملف تصميم', 'أخرى'];
  OS.files = {
    async upload(file, { kind = 'أخرى', prev = null, links = [], expires_at = null } = {}) {
      if (file.size > 50 * 1024 * 1024) throw new Error('الحد الأقصى لحجم الملف 50MB');
      const safe = file.name.replace(/[^\w.\-؀-ۿ]+/g, '_').slice(-80);
      const path = new Date().toISOString().slice(0, 7) + '/' + OS.uid() + '-' + safe;
      const { error } = await sb().storage.from(BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      if (error) throw error;
      const row = await q(sb().from('os_files').insert({ name: file.name, path, mime: file.type || '', size: file.size, kind, version: prev ? prev.version + 1 : 1, prev_id: prev?.id || null, uploaded_by: OS.meta.me.id, ...(expires_at ? { expires_at } : {}) }).select().single());
      if (links.length) await q(sb().from('os_file_links').insert(links.map(l => ({ file_id: row.id, ...l }))));
      return row;
    },
    async url(path) {
      const hit = signed.get(path); if (hit && hit.exp > Date.now()) return hit.url;
      const { data, error } = await sb().storage.from(BUCKET).createSignedUrl(path, 3600);
      if (error) throw error;
      signed.set(path, { url: data.signedUrl, exp: Date.now() + 3300e3 });
      return data.signedUrl;
    },
    async forRecord(id) {
      const ls = await q(sb().from('os_file_links').select('*').eq('record_id', id));
      if (!ls.length) return [];
      const fs = await q(sb().from('os_files').select('*').in('id', ls.map(l => l.file_id)));
      return fs.map(f => ({ ...f, _link: ls.find(l => l.file_id === f.id) }));
    },
    async forDept(id) {
      const ls = await q(sb().from('os_file_links').select('*').eq('department_id', id));
      if (!ls.length) return [];
      const fs = await q(sb().from('os_files').select('*').in('id', ls.map(l => l.file_id)));
      return fs.map(f => ({ ...f, _link: ls.find(l => l.file_id === f.id) }));
    },
    all: () => q(sb().from('os_files').select('*').order('created_at', { ascending: false }).limit(2000)),
    allLinks: () => q(sb().from('os_file_links').select('*')),
    link: (file_id, l) => q(sb().from('os_file_links').insert({ file_id, ...l })),
    unlink: id => q(sb().from('os_file_links').delete().eq('id', id)),
    update: (id, patch) => q(sb().from('os_files').update(patch).eq('id', id)),
    // expiry state: 'expired' | 'soon' (≤ 30 days) | '' — certificates, contracts, licences
    expiry: f => { if (!f?.expires_at) return ''; const d = (new Date(f.expires_at) - OS.today()) / 864e5; return d < 0 ? 'expired' : d <= 30 ? 'soon' : ''; },
    size: n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'
  };

  // ───────── activity & notifications ─────────
  OS.activity = {
    forRecord: id => q(sb().from('os_activity').select('*').eq('record_id', id).order('created_at', { ascending: false }).limit(200)),
    forDept: id => q(sb().from('os_activity').select('*').eq('department_id', id).order('created_at', { ascending: false }).limit(100)),
    recent: (n = 30) => q(sb().from('os_activity').select('*').order('created_at', { ascending: false }).limit(n))
  };
  OS.notifications = {
    mine: () => q(sb().from('os_notifications').select('*').eq('member_id', OS.meta.me.id).order('created_at', { ascending: false }).limit(50)),
    read: ids => q(sb().from('os_notifications').update({ read_at: new Date().toISOString() }).in('id', ids))
  };

  // ───────── tiny event bus ─────────
  const subs = {};
  OS.on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); return () => { subs[ev] = subs[ev].filter(f => f !== fn); }; };
  OS.emit = (ev, ...a) => (subs[ev] || []).slice().forEach(f => { try { f(...a); } catch (e) { console.error(e); } });
})();
