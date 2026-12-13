/* Coffee OS: الرصد والتحليل الإعلامي — Social Intelligence (department managers only, enforced by RLS in 022).
   Our accounts and their numbers, a competitor watch list built on the existing companies, a side-by-side comparison,
   and saved posts that turn into content ideas (the existing content plan), tasks or sourcing opportunities.
   Numbers are typed in or imported from the platforms' own reports: nothing is fetched from the platforms and nothing is estimated. */
(() => {
  const S = OS.social = {}, sb = () => OS.sb, q = OS.q, h = OS.h;
  const P = {
    instagram: ['Instagram', 'instagram.com', '#d62976', 'instagram.com/'], tiktok: ['TikTok', 'tiktok.com', '#111', 'tiktok.com/@'], x: ['X', 'x.com', '#111', 'x.com/'],
    linkedin: ['LinkedIn', 'linkedin.com', '#0a66c2', 'linkedin.com/company/'], youtube: ['YouTube', 'youtube.com', '#ff0000', 'youtube.com/@'], snapchat: ['Snapchat', 'snapchat.com', '#d4b800', 'snapchat.com/add/'],
    facebook: ['Facebook', 'facebook.com', '#1877f2', 'facebook.com/'], threads: ['Threads', 'threads.net', '#111', 'threads.net/@'], whatsapp: ['WhatsApp', 'whatsapp.com', '#25d366', ''], other: ['أخرى', '', '#8a8a8a', '']
  };
  const MAIN = ['instagram', 'tiktok', 'x', 'linkedin', 'youtube', 'snapchat'];
  const GRP = { direct: ['المنافسون المباشرون', 'الشركات التي تعمل في السوق نفسه'], global: ['العلامات العالمية', 'الشركات الرائدة التي ندرس تجربتها'], reference: ['الحسابات المرجعية', 'الحسابات المميزة في المحتوى والإنتاج'], supplier: ['المصانع والموردون', 'المنتجات والابتكارات والإطلاقات'] };
  const FORMATS = ['ريل أو فيديو قصير', 'فيديو طويل', 'صورة', 'كاروسيل', 'ستوري', 'مقال أو نص', 'بث مباشر', 'أخرى'];
  const SRC = { manual: 'إدخال يدوي', import: 'تقرير مستورد', api: 'ربط مباشر', public: 'بيانات عامة' };
  const LINKABLE = ['instagram', 'tiktok'];
  const M = [['followers', 'المتابعون'], ['views', 'المشاهدات'], ['reach', 'الوصول'], ['engagement', 'التفاعل'], ['saves', 'الحفظ'], ['shares', 'المشاركة'], ['inquiries', 'الاستفسارات'], ['posts', 'المنشورات']];
  const PERIODS = [[7, '7 أيام'], [30, '30 يومًا'], [90, '90 يومًا'], [365, 'سنة']];
  const DAY = 864e5, today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);   // the team's own day, not UTC
  const dayOf = v => String(v).slice(0, 10), ago = n => new Date(Date.now() - n * DAY).toISOString().slice(0, 10);
  const nf = v => v == null || v === '' || isNaN(v) ? '—' : Number(v) >= 1e4 ? new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v) : OS.fmt.num(v, 0);
  const pct = v => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : '') + (Math.round(v * 10) / 10) + '%';
  const toNum = v => { const s = String(v ?? '').replace(/[,\s٬]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); if (s === '') return null; const n = Number(s.replace(/k$/i, '')) * (/k$/i.test(s) ? 1e3 : 1); return isFinite(n) && n >= 0 ? Math.round(n) : null; };
  // simple drawn marks (no requests to outside services)
  const G = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/>',
    tiktok: '<path d="M14 3v11.2a3.6 3.6 0 1 1-3.6-3.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M14 3c.5 2.8 2.4 4.6 5 4.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    x: '<path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3.5" fill="currentColor"/><path d="M8 10.5V17M8 7.3v.1M11.5 17v-6.5M11.5 13.3c0-1.7 1-2.8 2.5-2.8s2.4 1 2.4 2.8V17" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="currentColor"/><path d="M10.2 9.3v5.4l4.6-2.7z" fill="#fff"/>',
    snapchat: '<path d="M12 3.5c3 0 5 2.2 5 5.1v2.2l1.8-.4c.6 0 .8.7.3 1l-2 1c.5 1.6 1.8 2.8 3.4 3.3-.3.7-1.6 1-2.8 1.1-.2.6-.3 1.2-.9 1.2-.8 0-1.6-.6-3.2.3-.9.5-1.3.8-1.6.8s-.7-.3-1.6-.8c-1.6-.9-2.4-.3-3.2-.3-.6 0-.7-.6-.9-1.2-1.2-.1-2.5-.4-2.8-1.1 1.6-.5 2.9-1.7 3.4-3.3l-2-1c-.5-.3-.3-1 .3-1l1.8.4V8.6c0-2.9 2-5.1 5-5.1z" fill="currentColor"/>',
    facebook: '<rect x="3" y="3" width="18" height="18" rx="9" fill="currentColor"/><path d="M13.2 20v-6.3h2.2l.4-2.6h-2.6V9.6c0-.8.3-1.3 1.4-1.3h1.3V6c-.4-.1-1.2-.2-2-.2-2.2 0-3.4 1.2-3.4 3.4v1.9H8.3v2.6h2.2V20" fill="#fff"/>',
    threads: '<path d="M16.5 11.2c-.3-2.6-1.9-3.9-4.2-3.9-2 0-3.3 1-3.8 2.4M16.5 11.2c1.9.9 2.9 2.5 2.4 4.5-.7 2.8-3.6 4.3-6.9 4.3-4.6 0-7.5-3.2-7.5-8s2.9-8 7.5-8c3.6 0 6.2 1.8 7 5M16.5 11.2c-3.4-1.3-7.8-.6-7.6 2.4.2 2.4 4 2.6 5.7 1.3 1.2-1 1.8-2.3 1.9-3.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    whatsapp: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="currentColor"/><path d="M9 8.2c-.3 0-.7.2-.9.6-.5 1-.2 2.4 1 3.8 1.3 1.6 2.9 2.6 4.3 2.7.7 0 1.3-.4 1.5-1l.1-.6-1.6-.8-.8.9c-.9-.3-2-1.3-2.4-2.3l.7-.8-.7-1.7z" fill="#fff"/>',
    other: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 12h17M12 3.5c2.6 2.3 3.5 5.3 3.5 8.5s-.9 6.2-3.5 8.5c-2.6-2.3-3.5-5.3-3.5-8.5s.9-6.2 3.5-8.5z" fill="none" stroke="currentColor" stroke-width="1.6"/>'
  };
  const logo = (p, cls = '') => { const x = P[p] || P.other; return `<span class="slogo ${cls}" style="--c:${x[2]}" title="${h(x[0])}" aria-label="${h(x[0])}"><svg viewBox="0 0 24 24" aria-hidden="true">${G[p] || G.other}</svg></span>`; };
  const sum = a => a.reduce((s, v) => s + (v || 0), 0);
  const has = v => v != null && v !== '';

  S.on = d => !!d && (d.modules || []).includes('social');
  S.tabs = (d, canManage) => S.on(d) && canManage ? [['sperf', 'الأداء'], ['saccts', 'حساباتنا'], ['swatch', 'المنافسون'], ['sbench', 'المقارنة'], ['sfeed', 'المحفوظات والفرص']] : [];

  // ───────── data ─────────
  const cache = {};
  S.data = async (d, force) => {
    if (!force && cache[d.id] && Date.now() - cache[d.id].at < 20e3) return cache[d.id];
    const [acc, watch] = await Promise.all([q(sb().from('os_social_accounts').select('*').eq('department_id', d.id)), q(sb().from('os_social_watch').select('*').eq('department_id', d.id))]);
    const A = acc.filter(a => !a.archived_at), W = watch.filter(w => !w.archived_at), ids = A.map(a => a.id);
    const [stats, posts, aud] = ids.length ? await Promise.all([q(sb().from('os_social_stats').select('*').in('account_id', ids)), q(sb().from('os_social_posts').select('*').in('account_id', ids)),
      q(sb().from('os_social_audience').select('*').in('account_id', ids)).catch(() => [])]) : [[], [], []];
    stats.forEach(r => { r.day = dayOf(r.day); }); stats.sort((a, b) => a.day < b.day ? -1 : 1);
    return (cache[d.id] = { at: Date.now(), acc: A, watch: W, stats, posts, aud, ours: A.filter(a => !a.watch_id) });
  };
  const fresh = d => S.data(d, true);
  const statsOf = (D, ids) => D.stats.filter(s => ids.includes(s.account_id));
  // latest followers at or before a day, summed over the accounts that have one
  const followersAt = (D, ids, day) => { let tot = null, at = null; ids.forEach(id => { const r = D.stats.filter(s => s.account_id === id && s.followers != null && s.day <= day).pop(); if (r) { tot = (tot || 0) + Number(r.followers); if (!at || r.day > at) at = r.day; } }); return { v: tot, at }; };
  // the starting point of a period: the last number before it, or else the first one inside it
  const followersFrom = (D, ids, day) => { let tot = null, at = null; ids.forEach(id => { const rs = D.stats.filter(s => s.account_id === id && s.followers != null && s.day <= today()); const r = rs.filter(s => s.day <= day).pop() || rs.find(s => s.day > day); if (r) { tot = (tot || 0) + Number(r.followers); if (!at || r.day < at) at = r.day; } }); return { v: tot, at }; };
  const lastData = (D, ids) => { const r = statsOf(D, ids).pop(); return r ? { at: r.day, src: r.source } : null; };
  const accName = a => a.handle ? (a.handle.startsWith('@') ? a.handle : '@' + a.handle) : (P[a.platform] || P.other)[0];
  const ownerName = (D, a) => a.watch_id ? (D.watch.find(w => w.id === a.watch_id)?.name || '') : 'حسابنا';
  const filt = () => Object.assign({ acc: 'all', per: 30, metric: 'followers' }, OS.local.get('soc-f', {}));
  const setF = p => OS.local.set('soc-f', Object.assign(filt(), p));

  // ───────── dialogs ─────────
  function accountDialog(d, a = {}, { watch = null, done } = {}) {
    const isNew = !a.id, plats = Object.keys(P);
    const dl = OS.sheet({
      title: isNew ? (watch ? 'حساب لـ ' + watch.name : 'إضافة حساب') : 'ملف الحساب',
      body: `<div class="fld"><span class="lbl">المنصة</span><div class="splat">${plats.map(p => `<label><input type="radio" name="spl" value="${p}"${(a.platform || 'instagram') === p ? ' checked' : ''}${a.link_mode === 'api' && a.platform !== p ? ' disabled' : ''}>${logo(p, 'sm')}<span>${h(P[p][0])}</span></label>`).join('')}</div></div>
        <div class="row2"><label class="fld"><span>اسم المستخدم</span><input class="inp" id="sa-h" dir="ltr" value="${h(a.handle || '')}" placeholder="@account"></label>
        <label class="fld"><span>رابط الحساب</span><input class="inp" id="sa-u" dir="ltr" value="${h(a.url || '')}" placeholder="https://"></label></div>
        ${watch ? '' : `<div class="row2"><label class="fld"><span>السوق المستهدف</span><input class="inp" id="sa-m" value="${h(a.market || '')}" placeholder="مثال: قطر والخليج"></label>
        <label class="fld"><span>الجمهور</span><input class="inp" id="sa-a" value="${h(a.audience || '')}" placeholder="أصحاب المقاهي، المحامص…"></label></div>
        <label class="fld"><span>هدف النمو</span><textarea class="inp" id="sa-g" rows="2" placeholder="مثال: 10 آلاف متابع واستفساران أسبوعيًا قبل نهاية الربع">${h(a.goal || '')}</textarea></label>`}
        <div class="infobox sm">${OS.icon('info')}<span>إضافة الرابط لا تعني ربط الحساب بالمنصة. لإنستغرام وتيك توك اضغط «ربط» بعد الحفظ لتسجيل الدخول من المنصة نفسها، فتصل الأرقام تلقائيًا كل يوم. وباقي المنصات تُسجَّل أرقامها يدويًا أو تُستورد من تقاريرها.</span></div>`,
      foot: `${isNew ? '' : '<button class="btn ghost danger" data-del>إزالة الحساب</button>'}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`
    });
    const $ = s => OS.$(s, dl.el), plat = () => OS.$('input[name=spl]:checked', dl.el)?.value || 'other';
    const autoUrl = () => { const hd = $('#sa-h').value.trim().replace(/^@/, ''), pre = P[plat()][3]; if (hd && pre && (!$('#sa-u').value.trim() || $('#sa-u').dataset.auto)) { $('#sa-u').value = 'https://' + pre + hd; $('#sa-u').dataset.auto = 1; } };
    $('#sa-h').oninput = autoUrl; dl.el.addEventListener('change', e => { if (e.target.name === 'spl') autoUrl(); });
    $('#sa-u').oninput = e => { delete e.target.dataset.auto; };
    $('[data-c]').onclick = () => dl.close();
    if ($('[data-del]')) $('[data-del]').onclick = async () => {
      if (!await OS.confirm('إزالة الحساب ' + accName(a) + '؟ تبقى أرقامه السابقة محفوظة في السجل.', { ok: 'إزالة', danger: true })) return;
      try { await q(sb().from('os_social_accounts').update({ archived_at: new Date().toISOString() }).eq('id', a.id)); dl.close(); OS.toast('أزيل الحساب'); done?.(); } catch (e) { OS.fail(e); }
    };
    $('[data-ok]').onclick = async () => {
      const row = { platform: plat(), handle: $('#sa-h').value.trim(), url: $('#sa-u').value.trim() };
      if (!row.handle && !row.url) return $('#sa-h').focus();
      if (row.url && !/^https?:\/\//i.test(row.url)) row.url = 'https://' + row.url;
      if (!watch && !a.watch_id) Object.assign(row, { market: $('#sa-m').value.trim(), audience: $('#sa-a').value.trim(), goal: $('#sa-g').value.trim() });
      try {
        if (isNew) await q(sb().from('os_social_accounts').insert({ ...row, department_id: d.id, watch_id: watch?.id || null }));
        else await q(sb().from('os_social_accounts').update(row).eq('id', a.id));
        dl.close(); OS.toast(isNew ? 'أُضيف الحساب' : 'حُفظ الحساب'); done?.();
      } catch (e) { OS.fail(e); }
    };
  }

  function statsDialog(d, D, accs, { done, source = 'manual' } = {}) {
    const one = accs.length === 1 ? accs[0] : null;
    const dl = OS.dialog({
      title: 'تسجيل أرقام',
      body: `<div class="row2"><label class="fld"><span>الحساب</span><select class="inp sel" id="st-a">${accs.map(a => `<option value="${a.id}">${h((P[a.platform] || P.other)[0])} · ${h(accName(a))}${a.watch_id ? ' · ' + h(ownerName(D, a)) : ''}</option>`).join('')}</select></label>
        <label class="fld"><span>التاريخ</span><input class="inp" type="date" id="st-d" value="${today()}" max="${today()}"></label></div>
        <div class="sgrid">${M.map(([k, l]) => `<label class="fld"><span>${l}${k === 'followers' ? ' (الإجمالي)' : ''}</span><input class="inp num" inputmode="numeric" data-m="${k}" dir="ltr"></label>`).join('')}</div>
        <p class="muted sm">المتابعون = العدد الإجمالي في ذلك اليوم. باقي الأرقام = ما تحقق منذ آخر تسجيل. اترك ما لا تعرفه فارغًا: لا نعرض أرقامًا تقديرية.</p>
        ${one?.watch_id || source === 'public' ? '' : `<label class="fld"><span>المصدر</span><select class="inp sel" id="st-s"><option value="manual">إدخال يدوي من لوحة المنصة</option><option value="public">بيانات عامة ظاهرة</option></select></label>`}
        <label class="fld"><span>ملاحظة</span><input class="inp" id="st-n" placeholder="مثال: بعد حملة رمضان"></label>`,
      foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`
    });
    const $ = s => OS.$(s, dl.el);
    $('[data-c]').onclick = () => dl.close();
    $('[data-ok]').onclick = async () => {
      const acc = accs.find(a => a.id === $('#st-a').value), day = $('#st-d').value || today();
      const row = { note: $('#st-n').value.trim(), source: acc.watch_id ? 'public' : ($('#st-s')?.value || source) };
      let any = false; OS.$$('[data-m]', dl.el).forEach(i => { const v = toNum(i.value); if (i.value.trim() && v == null) i.classList.add('bad'); row[i.dataset.m] = v; if (v != null) any = true; });
      if (OS.$('.bad', dl.el)) return OS.toast('أدخل أرقامًا صحيحة', 'bad');
      if (!any) return OS.toast('أدخل رقمًا واحدًا على الأقل', 'bad');
      try {
        const ex = D.stats.find(s => s.account_id === acc.id && s.day === day);
        if (ex) await q(sb().from('os_social_stats').update(row).eq('id', ex.id));
        else await q(sb().from('os_social_stats').insert({ ...row, account_id: acc.id, day }));
        dl.close(); OS.toast('سُجّلت الأرقام'); done?.();
      } catch (e) { OS.fail(e); }
    };
  }

  // CSV from the platform's own export: one row per day
  const ALIAS = { day: ['date', 'day', 'التاريخ', 'اليوم'], followers: ['followers', 'المتابعون', 'متابعين', 'followers count'], views: ['views', 'impressions', 'plays', 'المشاهدات', 'مشاهدات'], reach: ['reach', 'accounts reached', 'الوصول'], engagement: ['engagement', 'engagements', 'interactions', 'التفاعل'], saves: ['saves', 'الحفظ'], shares: ['shares', 'المشاركة', 'المشاركات'], inquiries: ['inquiries', 'messages', 'leads', 'الاستفسارات', 'الرسائل'], posts: ['posts', 'المنشورات'] };
  const parseCSV = txt => {
    const rows = []; let row = [], cell = '', qt = false;
    for (let i = 0; i < txt.length; i++) { const c = txt[i]; if (qt) { if (c === '"' && txt[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') qt = false; else cell += c; } else if (c === '"') qt = true; else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(x => x.trim()));
  };
  const toDay = v => { const s = String(v || '').trim(); let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`; m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return null; };
  function importDialog(d, D, accs, { done } = {}) {
    let parsed = [];
    const tpl = 'data:text/csv;charset=utf-8,' + encodeURIComponent('﻿date,followers,views,reach,engagement,saves,shares,inquiries,posts\n');
    const dl = OS.dialog({
      title: 'استيراد تقرير',
      body: `<label class="fld"><span>الحساب</span><select class="inp sel" id="im-a">${accs.map(a => `<option value="${a.id}">${h((P[a.platform] || P.other)[0])} · ${h(accName(a))}</option>`).join('')}</select></label>
        <label class="fld"><span>ملف CSV من تقارير المنصة</span><input class="inp" type="file" id="im-f" accept=".csv,text/csv,text/plain"></label>
        <p class="muted sm">صف لكل يوم. نتعرّف على الأعمدة بأسمائها (التاريخ، المتابعون، المشاهدات، الوصول، التفاعل، الحفظ، المشاركة، الاستفسارات، المنشورات). <a href="${tpl}" download="social-template.csv">تنزيل نموذج</a></p>
        <div id="im-p"></div>`,
      foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok disabled>استيراد</button>`
    });
    const $ = s => OS.$(s, dl.el);
    $('[data-c]').onclick = () => dl.close();
    $('#im-f').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      const rows = parseCSV((await f.text()).replace(/^﻿/, ''));
      const head = (rows.shift() || []).map(x => x.trim().toLowerCase());
      const col = {}; Object.entries(ALIAS).forEach(([k, al]) => { const i = head.findIndex(x => al.includes(x)); if (i > -1) col[k] = i; });
      if (col.day == null) { $('#im-p').innerHTML = '<p class="bad sm">لم نجد عمود التاريخ في الملف.</p>'; $('[data-ok]').disabled = true; return; }
      parsed = rows.map(r => { const o = { day: toDay(r[col.day]) }; M.forEach(([k]) => { if (col[k] != null) o[k] = toNum(r[col[k]]); }); return o; }).filter(o => o.day);
      const cols = M.filter(([k]) => col[k] != null).map(([, l]) => l);
      $('#im-p').innerHTML = parsed.length ? `<div class="infobox sm">${OS.icon('check')}<span>${parsed.length} يومًا · من ${OS.fmt.date(parsed[0].day)} إلى ${OS.fmt.date(parsed[parsed.length - 1].day)} · الأعمدة: ${h(cols.join('، ') || '—')}</span></div>` : '<p class="bad sm">لا توجد صفوف بتاريخ صحيح.</p>';
      $('[data-ok]').disabled = !parsed.length || !cols.length;
    };
    $('[data-ok]').onclick = async () => {
      const id = $('#im-a').value, btn = $('[data-ok]'); btn.disabled = true;
      try {
        const days = parsed.map(p => p.day), ex = D.stats.filter(s => s.account_id === id && days.includes(s.day));
        for (const p of parsed) { const e = ex.find(s => s.day === p.day); const row = { ...p, source: 'import' }; if (e) await q(sb().from('os_social_stats').update(row).eq('id', e.id)); }
        const add = parsed.filter(p => !ex.some(s => s.day === p.day)).map(p => ({ ...p, source: 'import', account_id: id }));
        for (let i = 0; i < add.length; i += 200) await q(sb().from('os_social_stats').insert(add.slice(i, i + 200)));
        await q(sb().from('os_social_accounts').update({ link_mode: 'import' }).eq('id', id));
        dl.close(); OS.toast(`استُورد ${parsed.length} يومًا`); done?.();
      } catch (e) { btn.disabled = false; OS.fail(e); }
    };
  }

  function postDialog(d, D, p = {}, { accs, reference = false, done } = {}) {
    const isNew = !p.id, list = accs || D.acc;
    if (!list.length) return OS.toast('أضف حسابًا أولًا', 'bad');
    const opt = a => `<option value="${a.id}"${a.id === p.account_id ? ' selected' : ''}>${h((P[a.platform] || P.other)[0])} · ${h(accName(a))}</option>`;
    const ours = list.filter(a => !a.watch_id), theirs = list.filter(a => a.watch_id);
    const grp = theirs.reduce((o, a) => { (o[a.watch_id] = o[a.watch_id] || []).push(a); return o; }, {});
    const dl = OS.sheet({
      title: isNew ? (reference ? 'حفظ منشور مرجعي' : 'تسجيل منشور') : 'المنشور',
      body: `<label class="fld"><span>رابط المنشور</span><input class="inp" id="po-u" dir="ltr" value="${h(p.url || '')}" placeholder="https://"></label>
        <div class="row2"><label class="fld"><span>الحساب</span><select class="inp sel" id="po-a">${ours.length ? `<optgroup label="حساباتنا">${ours.map(opt).join('')}</optgroup>` : ''}${Object.entries(grp).map(([w, as]) => `<optgroup label="${h(D.watch.find(x => x.id === w)?.name || '')}">${as.map(opt).join('')}</optgroup>`).join('')}</select></label>
        <label class="fld"><span>تاريخ النشر</span><input class="inp" type="date" id="po-d" value="${h(p.posted_at || today())}"></label></div>
        <label class="fld"><span>ما هو؟</span><input class="inp" id="po-t" value="${h(p.title || '')}" placeholder="مثال: إطلاق كوب ورقي قابل للتحلل"></label>
        <div class="row3"><label class="fld"><span>الصيغة</span><select class="inp sel" id="po-f"><option value="">—</option>${FORMATS.map(f => `<option${p.format === f ? ' selected' : ''}>${f}</option>`).join('')}</select></label>
        <label class="fld"><span>الموضوع</span><input class="inp" id="po-tp" value="${h(p.topic || '')}" list="po-tps"></label>
        <label class="fld"><span>السلسلة</span><input class="inp" id="po-s" value="${h(p.series || '')}" list="po-ss"></label></div>
        <datalist id="po-tps">${[...new Set(D.posts.map(x => x.topic).filter(Boolean))].map(x => `<option value="${h(x)}">`).join('')}</datalist><datalist id="po-ss">${[...new Set(D.posts.map(x => x.series).filter(Boolean))].map(x => `<option value="${h(x)}">`).join('')}</datalist>
        <details class="more"${['views', 'engagement', 'saves', 'shares', 'inquiries'].some(k => has(p[k])) ? ' open' : ''}><summary>الأرقام الظاهرة</summary><div class="sgrid">${M.filter(([k]) => ['views', 'engagement', 'saves', 'shares', 'inquiries'].includes(k)).map(([k, l]) => `<label class="fld"><span>${l}</span><input class="inp num" inputmode="numeric" dir="ltr" data-m="${k}" value="${has(p[k]) ? p[k] : ''}"></label>`).join('')}</div></details>
        <label class="fld"><span>لماذا يستحق المتابعة؟</span><textarea class="inp" id="po-n" rows="3" placeholder="ما الفكرة؟ ما الذي نجح فيه؟ ماذا نتعلم منه؟">${h(p.note || '')}</textarea></label>
        <label class="ck"><input type="checkbox" id="po-r"${(isNew ? reference : p.is_reference) ? ' checked' : ''}><span>محتوى مرجعي نتعلم منه</span></label>`,
      foot: `${isNew ? '' : '<button class="btn ghost danger" data-del>حذف</button>'}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`
    });
    const $ = s => OS.$(s, dl.el);
    $('[data-c]').onclick = () => dl.close();
    $('#po-a').onchange = () => { if (isNew) $('#po-r').checked = !!list.find(a => a.id === $('#po-a').value)?.watch_id || reference; };
    if (isNew && !p.account_id) $('#po-a').onchange();
    if ($('[data-del]')) $('[data-del]').onclick = async () => { if (!await OS.confirm('حذف هذا المنشور من المحفوظات؟', { ok: 'حذف', danger: true })) return; try { await q(sb().from('os_social_posts').delete().eq('id', p.id)); dl.close(); done?.(); } catch (e) { OS.fail(e); } };
    $('[data-ok]').onclick = async () => {
      const row = { account_id: $('#po-a').value, url: $('#po-u').value.trim(), posted_at: $('#po-d').value || null, title: $('#po-t').value.trim(), format: $('#po-f').value, topic: $('#po-tp').value.trim(), series: $('#po-s').value.trim(), note: $('#po-n').value.trim(), is_reference: $('#po-r').checked };
      if (!row.url && !row.title) return $('#po-u').focus();
      if (row.url && !/^https?:\/\//i.test(row.url)) row.url = 'https://' + row.url;
      OS.$$('[data-m]', dl.el).forEach(i => { row[i.dataset.m] = toNum(i.value); });
      try {
        if (isNew) await q(sb().from('os_social_posts').insert(row)); else await q(sb().from('os_social_posts').update(row).eq('id', p.id));
        dl.close(); OS.toast(isNew ? 'حُفظ المنشور' : 'حُفظ'); done?.();
      } catch (e) { OS.fail(e); }
    };
  }

  // ───────── turning a find into work ─────────
  const postTitle = (D, p) => p.title || (p.url ? p.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60) : 'منشور');
  S.convert = async (d, D, p, kind, done) => {
    const a = D.acc.find(x => x.id === p.account_id) || {}, who = a.watch_id ? ownerName(D, a) : accName(a), t = postTitle(D, p);
    const ctx = [p.note, p.url ? 'المرجع: ' + p.url : '', who ? 'المصدر: ' + who + ' · ' + (P[a.platform] || P.other)[0] : ''].filter(Boolean).join('\n');
    try {
      if (kind === 'idea' || kind === 'cal') {
        let when = null;
        if (kind === 'cal') { const v = await OS.ask('موعد النشر في التقويم', { label: 'التاريخ', value: ago(-7) }); if (!v) return; const dd = toDay(v); if (!dd) return OS.toast('اكتب التاريخ بصيغة 2026-12-20', 'bad'); when = dd + 'T09:00:00Z'; }
        await q(sb().rpc('os_social_to_idea', { p_post: p.id, p_when: when }));
        OS.toast(when ? 'أُضيفت إلى تقويم المحتوى' : 'أُضيفت إلى بنك أفكار المحتوى');
      } else {
        const type = kind === 'opp' ? 'sourcing' : 'task';
        if (!OS.type(type)) return OS.toast('هذا النوع غير مفعّل', 'bad');
        const rec = kind === 'opp'
          ? await OS.saveRecord({ type_key: 'sourcing', title: 'فرصة: ' + t, owner_id: OS.meta.me.id }, { data: { need: ctx }, depts: [d.id] })
          : await OS.saveRecord({ type_key: 'task', title: 'دراسة: ' + t, owner_id: OS.meta.me.id, due_at: new Date(Date.now() + 7 * DAY).toISOString() }, { data: { description: ctx }, depts: [d.id] });
        await q(sb().from('os_social_posts').update({ record_id: rec.id }).eq('id', p.id));
        OS.toast(kind === 'opp' ? 'سُجّلت فرصة في «التوريد»' : 'أُنشئت مهمة في «المهام»');
      }
      done?.();
    } catch (e) { OS.fail(e); }
  };
  const stepOf = p => p.outcome ? 5 : (p.idea_id || p.record_id) ? 4 : p.note ? 2 : 1;
  const STEPS = ['رصد', 'تحليل', 'فرصة', 'في الخطة', 'قيست النتيجة'];
  function postMenu(btn, d, D, p, done) {
    OS.menu(btn, [
      { label: 'فتح المنشور', icon: 'link', disabled: !p.url, onClick: () => window.open(p.url, '_blank', 'noopener') },
      { label: 'التحليل والتفاصيل', icon: 'edit', onClick: () => postDialog(d, D, p, { done }) },
      '-', { head: 'تحويل إلى عمل' },
      { label: 'فكرة محتوى', icon: 'star', disabled: !!p.idea_id, onClick: () => S.convert(d, D, p, 'idea', done) },
      { label: 'إضافة إلى تقويم المحتوى…', icon: 'clock', disabled: !!p.idea_id, onClick: () => S.convert(d, D, p, 'cal', done) },
      { label: 'مهمة لدراستها', icon: 'check', disabled: !!p.record_id, onClick: () => S.convert(d, D, p, 'task', done) },
      { label: 'فرصة منتج أو توريد', icon: 'route', disabled: !!p.record_id || !OS.type('sourcing'), onClick: () => S.convert(d, D, p, 'opp', done) },
      '-', { label: p.outcome ? 'تعديل النتيجة' : 'تسجيل النتيجة', icon: 'eye', onClick: async () => { const v = await OS.ask('هل حققت الفكرة قيمة إعلامية أو تجارية؟', { value: p.outcome || '', textarea: true, placeholder: 'مثال: الفيديو المستوحى منه حقق 40 ألف مشاهدة و3 استفسارات' }); if (v == null) return; try { await q(sb().from('os_social_posts').update({ outcome: v }).eq('id', p.id)); done?.(); } catch (e) { OS.fail(e); } } }
    ]);
  }

  // ───────── small views ─────────
  const kpi = (l, v, sub = '', tone = '') => `<div class="skpi ${tone}"><span>${l}</span><b class="num">${v}</b><small>${sub || (v === '—' ? 'لا توجد بيانات' : '')}</small></div>`;
  const empty = (t, sub, btn = '') => `<div class="sempty">${OS.icon('eye')}<b>${t}</b>${sub ? `<p>${sub}</p>` : ''}${btn}</div>`;
  const accChips = (D, cur) => `<div class="schips">${[['all', 'جميع المنصات', '']].concat(D.ours.map(a => [a.id, accName(a), a.platform])).map(([k, l, p]) => `<button data-acc="${k}" class="${cur === k ? 'on' : ''}">${p ? logo(p, 'xs') : ''}${h(l)}</button>`).join('')}</div>`;
  const periodSeg = cur => `<div class="subtabs sper">${PERIODS.map(([n, l]) => `<button data-per="${n}" class="${+cur === n ? 'on' : ''}">${l}</button>`).join('')}</div>`;

  // ───────── 1. performance ─────────
  async function perf(el, d, ctx) {
    const D = await S.data(d), f = filt();
    if (f.acc !== 'all' && !D.ours.some(a => a.id === f.acc)) f.acc = 'all';
    const accs = f.acc === 'all' ? D.ours : D.ours.filter(a => a.id === f.acc), ids = accs.map(a => a.id);
    const from = ago(f.per), prevFrom = ago(f.per * 2);
    const inP = statsOf(D, ids).filter(s => s.day > from), inPrev = statsOf(D, ids).filter(s => s.day > prevFrom && s.day <= from);
    const tot = (rows, k) => { const v = rows.filter(r => r[k] != null); return v.length ? sum(v.map(r => Number(r[k]))) : null; };
    const fNow = followersAt(D, ids, today()), fThen = followersFrom(D, ids, from);
    const growth = fNow.v != null && fThen.v != null && fThen.at !== fNow.at ? fNow.v - fThen.v : null;
    const cmp = k => { const a = tot(inP, k), b = tot(inPrev, k); return a != null && b ? pct((a - b) / b * 100) + ' عن الفترة السابقة' : ''; };
    const posts = D.posts.filter(p => ids.includes(p.account_id) && !p.is_reference && (!p.posted_at || p.posted_at > from));
    const top = posts.filter(p => has(p.views) || has(p.engagement)).sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0) || (Number(b.engagement) || 0) - (Number(a.engagement) || 0)).slice(0, 8);
    const wt = top.some(p => p.watch_time != null);
    const plan = !(d.modules || []).includes('content') ? null : await (S._plan ??= q(sb().from('data_meta').select('value').eq('key', 'content_plan')).then(r => r[0]?.value || null).catch(() => null));
    const planned = plan ? Math.round(sum(accs.map(a => Number(plan[a.platform]) || 0)) * f.per / 7) : 0;
    const published = posts.length + (tot(inP, 'posts') || 0);
    const byPlat = {}; accs.forEach(a => { const r = statsOf(D, [a.id]).filter(s => s.day > from); const v = tot(r, 'engagement'); if (v != null) byPlat[a.platform] = (byPlat[a.platform] || 0) + v; });
    const bestPlat = Object.entries(byPlat).sort((a, b) => b[1] - a[1])[0];
    const avgBy = k => { const g = {}; posts.filter(p => p[k] && has(p.views)).forEach(p => { (g[p[k]] = g[p[k]] || []).push(Number(p.views)); }); const e = Object.entries(g).map(([n, v]) => [n, sum(v) / v.length, v.length]).sort((a, b) => b[1] - a[1])[0]; return e ? `${e[0]} (متوسط ${nf(e[1])} مشاهدة)` : null; };
    const inq = posts.filter(p => Number(p.inquiries) > 0).sort((a, b) => b.inquiries - a.inquiries)[0];
    const read = [
      ['النمو', growth != null ? `${growth >= 0 ? '+' : ''}${OS.fmt.num(growth, 0)} متابع خلال ${PERIODS.find(x => x[0] === +f.per)[1]}${fThen.v ? ' (' + pct(growth / fThen.v * 100) + ')' : ''}` : null],
      ['المحتوى', [avgBy('format') && 'الصيغة الأنجح: ' + avgBy('format'), avgBy('topic') && 'الموضوع الأنجح: ' + avgBy('topic')].filter(Boolean).join(' · ') || null],
      ['الجمهور', [...new Set(accs.map(a => [a.audience, a.market].filter(Boolean).join(' · ')).filter(Boolean)), ...audTop(D, accs)].join(' | ') || null],
      ['الإنتاج', planned ? `${published} منشورًا من ${planned} في خطة النشر (${Math.round(published / planned * 100)}%)` : published ? `${published} منشورًا` : null],
      ['التوزيع', bestPlat ? `${P[bestPlat[0]]?.[0] || bestPlat[0]} الأعلى تفاعلًا (${nf(bestPlat[1])})` : null],
      ['التجارة', tot(inP, 'inquiries') != null || inq ? `${nf(tot(inP, 'inquiries'))} استفسارًا${inq ? ` · أكثر منشور جلب استفسارات: ${postTitle(D, inq)} (${inq.inquiries})` : ''}` : null]
    ];
    const last = lastData(D, ids);
    // overview-style cards: each with its own interactive chart and period (the bar above sets them all)
    const dayT = day => new Date(String(day).slice(0, 10) + 'T12:00:00');
    const daysIn = n => [...new Set(statsOf(D, ids).filter(s => s.day > ago(n)).map(s => s.day))].sort();
    const sumPts = k => n => daysIn(n).map(day => ({ day, v: tot(statsOf(D, ids).filter(s => s.day === day), k) })).filter(p => p.v != null).map(p => ({ t: dayT(p.day), v: p.v }));
    const sumNum = k => n => tot(statsOf(D, ids).filter(s => s.day > ago(n)), k);
    const sumSub = k => n => { const a = sumNum(k)(n), b = tot(statsOf(D, ids).filter(s => s.day > ago(n * 2) && s.day <= ago(n)), k); return a == null ? '<span class="muted">لا توجد بيانات</span>' : b ? `<span class="${a >= b ? 'kup' : 'kdn'}">${pct((a - b) / b * 100)}</span> عن الفترة السابقة` : 'مجموع الفترة'; };
    const cards = [
      { t: 'soc-followers', label: 'المتابعون', icon: 'team', unit: 'المتابعون',
        pts: n => daysIn(n).map(day => ({ t: dayT(day), v: followersAt(D, ids, day).v })).filter(p => p.v != null),
        num: () => followersAt(D, ids, today()).v,
        sub: n => { const now = followersAt(D, ids, today()), then = followersFrom(D, ids, ago(n)); if (now.v == null) return '<span class="muted">لا توجد بيانات</span>'; const g = then.v != null && then.at !== now.at ? now.v - then.v : null; return g == null ? 'حتى ' + OS.fmt.date(now.at) : `<span class="${g >= 0 ? 'kup' : 'kdn'}">${g >= 0 ? '+' : ''}${OS.fmt.num(g)}</span> خلال الفترة`; } },
      { t: 'soc-views', label: 'المشاهدات', icon: 'eye', unit: 'المشاهدات', pts: sumPts('views'), num: sumNum('views'), sub: sumSub('views') },
      { t: 'soc-engagement', label: 'التفاعل', icon: 'spark', unit: 'التفاعل', pts: sumPts('engagement'), num: sumNum('engagement'), sub: sumSub('engagement') },
      { t: 'soc-inquiries', label: 'الاستفسارات', icon: 'chat', unit: 'الاستفسارات', pts: sumPts('inquiries'), num: sumNum('inquiries'), sub: sumSub('inquiries') }
    ];
    if (statsOf(D, ids).some(s => s.reach != null)) cards.splice(2, 0, { t: 'soc-reach', label: 'الوصول', icon: 'globe', unit: 'الوصول', pts: sumPts('reach'), num: sumNum('reach'), sub: sumSub('reach') });
    cards.forEach(c => { c.periods = PERIODS; c.days = f.per; c.n = null; });
    el.innerHTML = `<div class="sbar">${accChips(D, f.acc)}${periodSeg(f.per)}</div>
      ${D.ours.length ? '' : `<div class="infobox">${OS.icon('info')}<span><b>ابدأ بإضافة حسابات القسم</b> من «حساباتنا»، ثم سجّل الأرقام أو استورد تقرير المنصة.</span><button class="btn sm pri" data-go="saccts">إضافة حساب</button></div>`}
      <div class="kpis skc">${cards.map(OS.kpi.card).join('')}</div>
      <div class="sgrid2 one">
        <section class="card scard"><div class="ch"><h3>قراءة سريعة</h3></div><dl class="sread">${read.map(([k, v]) => `<div><dt>${k}</dt><dd class="${v ? '' : 'muted'}">${v ? h(v) : 'يحتاج بيانات'}</dd></div>`).join('')}</dl>
          <div class="sfoot"><span class="muted sm">${last ? `آخر تحديث ${OS.fmt.date(last.at)} · ${SRC[last.src] || ''}` : 'لا توجد أرقام بعد'}</span>${D.ours.length ? `<span><button class="btn sm ghost" data-a="stat">${OS.icon('edit')}تسجيل أرقام</button><button class="btn sm ghost" data-a="imp">${OS.icon('download')}استيراد تقرير</button></span>` : ''}</div></section>
      </div>
      <section class="card scard"><div class="ch"><h3>أفضل المحتويات أداءً</h3>${D.ours.length ? `<button class="btn sm ghost" data-a="post">${OS.icon('plus')}تسجيل منشور</button>` : ''}</div>
        ${top.length ? `<div class="tblw"><table class="tbl stop"><thead><tr><th>المنشور</th><th>المشاهدات</th><th>التفاعل</th><th>الحفظ</th><th>المشاركة</th>${wt ? '<th title="متوسط مدة المشاهدة">المشاهدة</th>' : ''}<th>الاستفسارات</th></tr></thead><tbody>${top.map(p => { const a = D.acc.find(x => x.id === p.account_id) || {}; return `<tr data-post="${p.id}"><td><span class="spost">${logo(a.platform, 'xs')}<span><b>${h(postTitle(D, p))}</b><small>${[p.format, p.topic, p.posted_at && OS.fmt.date(p.posted_at)].filter(Boolean).map(h).join(' · ')}</small></span></span></td>${['views', 'engagement', 'saves', 'shares'].map(k => `<td class="num">${nf(p[k])}</td>`).join('')}${wt ? `<td class="num">${p.watch_time != null ? (Math.round(p.watch_time * 10) / 10) + '<small>ث</small>' : '—'}</td>` : ''}<td class="num">${nf(p.inquiries)}</td></tr>`; }).join('')}</tbody></table></div>`
          : `<p class="muted sm">ترتيب المنشورات حسب المشاهدات والتفاعل والحفظ والمشاركة. سجّل منشوراتك وأرقامها لتظهر هنا.</p>`}</section>`;
    cards.forEach(c => OS.kpi.bind(OS.$(`[data-kpi="${c.t}"]`, el), c));
    el.onclick = e => {
      const t = e.target;
      const ac = t.closest('[data-acc]'); if (ac) { setF({ acc: ac.dataset.acc }); return perf(el, d, ctx); }
      const pr = t.closest('[data-per]'); if (pr) { setF({ per: +pr.dataset.per }); ['followers', 'views', 'reach', 'engagement', 'inquiries'].forEach(k => OS.local.set('kpi-days-soc-' + k, +pr.dataset.per)); return perf(el, d, ctx); }
      const go = t.closest('[data-go]'); if (go) return ctx.show(go.dataset.go);
      const re = async () => { await fresh(d); perf(el, d, ctx); };
      const a = t.closest('[data-a]')?.dataset.a;
      if (a === 'stat') statsDialog(d, D, accs.length ? accs : D.ours, { done: re });
      if (a === 'imp') importDialog(d, D, accs.length ? accs : D.ours, { done: re });
      if (a === 'post') postDialog(d, D, {}, { accs: D.ours, done: re });
      const tr = t.closest('[data-post]'); if (tr) postDialog(d, D, D.posts.find(p => p.id === tr.dataset.post), { done: re });
    };
  }

  // ───────── direct connection (Instagram / TikTok through the server, migration 025) ─────────
  const linkState = a => a.link_mode !== 'api' ? (LINKABLE.includes(a.platform) ? 'off' : '') : a.sync_status === 'expired' ? 'expired' : a.sync_status === 'error' ? 'error' : 'ok';
  const linkTag = a => ({ ok: `<span class="slink ok">${OS.icon('check')}مربوط</span>`, expired: '<span class="slink bad">انتهى الربط</span>', error: '<span class="slink warn">تعذر التحديث</span>', off: '<button class="slink go" data-link>ربط</button>' })[linkState(a)] || '';
  const fnCall = async body => {
    const { data, error } = await sb().functions.invoke('social-sync', { body });
    if (error) { let j = {}; try { j = await error.context.json(); } catch (_) { } throw Object.assign(new Error(j.error || error.message), { code: j.code, out: j }); }
    return data;
  };
  async function connect(a) {
    try { const r = await fnCall({ action: 'start', account_id: a.id }); OS.toast('جارٍ فتح صفحة ' + (P[a.platform] || P.other)[0] + ' لتسجيل الدخول…'); location.href = r.url; }
    catch (e) { e.code === 'not_configured' ? OS.toast('الربط المباشر لـ ' + (P[a.platform] || P.other)[0] + ' لم يُفعَّل على الخادم بعد', 'bad') : OS.fail(e); }
  }
  async function syncNow(a, btn) {
    btn && (btn.disabled = true, btn.classList.add('busy'));
    try { const r = await fnCall({ action: 'sync', account_id: a.id }); OS.toast(`حُدِّثت البيانات · ${r.stored?.posts ?? 0} منشور`); return true; }
    catch (e) { OS.toast(e.code === 'not_connected' ? 'الحساب غير مربوط' : e.out?.status === 'expired' ? 'انتهى الربط، أعد ربط الحساب' : 'تعذر التحديث: ' + e.message, 'bad'); return true; }
    finally { btn && (btn.disabled = false, btn.classList.remove('busy')); }
  }
  // the platform's own split, in words: «أغلب المتابعين من السعودية (59%)»
  const audTop = (D, accs) => accs.flatMap(a => { const o = (D.aud || []).find(x => x.account_id === a.id && x.kind === 'country')?.data; if (!o) return []; const e = Object.entries(o).sort((x, y) => y[1] - x[1]), t = sum(e.map(x => x[1])); return e.length && t ? [`أغلب متابعي ${(P[a.platform] || P.other)[0]} من ${CN[e[0][0]] || e[0][0]} (${Math.round(e[0][1] / t * 100)}%)`] : []; });
  // audience: a few clear bars, nothing estimated
  const CN = { SA: 'السعودية', AE: 'الإمارات', KW: 'الكويت', QA: 'قطر', BH: 'البحرين', OM: 'عُمان', JO: 'الأردن', EG: 'مصر', IQ: 'العراق', LB: 'لبنان', SY: 'سوريا', PS: 'فلسطين', MA: 'المغرب', DZ: 'الجزائر', TN: 'تونس', LY: 'ليبيا', SD: 'السودان', YE: 'اليمن', TR: 'تركيا', US: 'الولايات المتحدة', GB: 'بريطانيا', DE: 'ألمانيا', FR: 'فرنسا', IT: 'إيطاليا', IN: 'الهند', PK: 'باكستان' };
  const GN = { M: 'ذكور', F: 'إناث', U: 'غير محدد', male: 'ذكور', female: 'إناث', other: 'غير محدد' };
  const bars = (o, label = k => k, top = 5) => { const e = Object.entries(o || {}).sort((a, b) => b[1] - a[1]), t = sum(e.map(x => x[1])) || 1; return `<ul class="saud">${e.slice(0, top).map(([k, v]) => `<li><span>${h(label(k))}</span><i style="--w:${Math.round(v / t * 100)}%"></i><b class="num">${Math.round(v / t * 100)}%</b></li>`).join('')}</ul>`; };
  function audienceHtml(D, a) {
    const A = Object.fromEntries((D.aud || []).filter(x => x.account_id === a.id).map(x => [x.kind, x.data]));
    if (!Object.keys(A).length) return a.link_mode === 'api' ? '<p class="muted sm">تظهر بيانات الجمهور حين تتوفر من المنصة (إنستغرام يعرضها للحسابات التي تتجاوز 100 متابع).</p>' : '';
    const on = A.online && Object.entries(A.online).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([hr]) => `${hr}:00`).join('، ');
    return `<div class="saudg">${A.country ? `<div><h5>الدول</h5>${bars(A.country, k => CN[k] || k)}</div>` : ''}${A.city ? `<div><h5>المدن</h5>${bars(A.city, k => k.split(',')[0])}</div>` : ''}
      ${A.age ? `<div><h5>الأعمار</h5>${bars(A.age, k => k, 6)}</div>` : ''}${A.gender ? `<div><h5>الجنس</h5>${bars(A.gender, k => GN[k] || k, 3)}</div>` : ''}</div>
      ${on ? `<p class="muted sm">${OS.icon('clock')}أكثر الساعات نشاطًا للمتابعين: <b dir="ltr">${on}</b> <small>(بتوقيت المنصة)</small></p>` : ''}`;
  }

  // ───────── 2. our accounts ─────────
  async function accounts(el, d, ctx) {
    const back = OS.lastQuery?.linked;   // back from the platform's login page (read once)
    if (back) delete OS.lastQuery.linked;
    const D = await S.data(d, !!back), plats = [...MAIN, ...new Set(D.ours.map(a => a.platform).filter(p => !MAIN.includes(p)))];
    el.innerHTML = `<div class="ch tabhead"><div><h3>حساباتنا</h3><p class="muted sm">إدارة الحضور الرقمي للقسم</p></div></div>
      <section class="card salist">${D.ours.length ? `<ul>${D.ours.map(a => { const fl = followersAt(D, [a.id], today()); return `<li data-acc="${a.id}">${logo(a.platform)}<div><b dir="ltr">${h(accName(a))}</b><small>${[(P[a.platform] || P.other)[0], a.market, a.last_data_at ? 'آخر تحديث ' + OS.fmt.date(a.last_data_at) : 'لا أرقام بعد'].filter(Boolean).map(h).join(' · ')}</small></div>${linkTag(a)}<span class="num">${fl.v != null ? nf(fl.v) + '<small>متابع</small>' : '<small>—</small>'}</span>${OS.icon('chev', 'sachev')}</li>`; }).join('')}</ul>` : `<p class="saempty">لا توجد حسابات للقسم بعد. اختر المنصة لإضافة أول حساب.</p>`}
        <div class="saadd"><span class="muted sm">إضافة على</span>${plats.map(p => `<button class="sachip" data-add="${p}">${logo(p, 'xs')}${h(P[p][0])}</button>`).join('')}</div></section>
      <p class="samodes muted sm"><span>${OS.icon('edit')}إدخال يدوي من لوحة المنصة</span><span>${OS.icon('download')}استيراد تقرير CSV</span><span>${OS.icon('link')}ربط مباشر لإنستغرام وتيك توك · تحديث تلقائي يومي · رموز الاتصال على الخادم فقط</span></p>`;
    const re = async () => { await fresh(d); accounts(el, d, ctx); };
    if (back) {
      history.replaceState(null, '', '#/d/' + d.id + '/saccts');
      OS.toast({ ok: 'تم ربط الحساب وسُحبت بياناته', error: 'تعذر إكمال الربط، افتح الحساب لمعرفة السبب', denied: 'أُلغي الربط من صفحة المنصة' }[back] || '', back === 'ok' ? '' : 'bad');
    }
    el.onclick = e => {
      const lk = e.target.closest('[data-link]'); if (lk) return connect(D.acc.find(a => a.id === lk.closest('[data-acc]').dataset.acc));
      const ad = e.target.closest('[data-add]'); if (ad) return accountDialog(d, { platform: ad.dataset.add }, { done: re });
      if (e.target.closest('[data-a=add]')) return accountDialog(d, {}, { done: re });
      const li = e.target.closest('[data-acc]'); if (li) return accountSheet(d, D.acc.find(a => a.id === li.dataset.acc), re);
    };
  }
  function accountSheet(d, a, re) {
    cache[d.id] && (cache[d.id].at = 0);
    S.data(d).then(D => {
      a = D.acc.find(x => x.id === a.id) || a;   // the latest connection state
      const rows = D.stats.filter(s => s.account_id === a.id).slice(-12).reverse(), fl = followersAt(D, [a.id], today());
      const dl = OS.sheet({
        title: (P[a.platform] || P.other)[0] + ' · ' + accName(a),
        body: `<div class="shead">${logo(a.platform, 'lg')}<div><b dir="ltr">${h(accName(a))}</b>${a.url ? `<a href="${h(a.url)}" target="_blank" rel="noopener" dir="ltr" class="sm">${h(a.url.replace(/^https?:\/\//, ''))}</a>` : ''}</div><span class="tag">${h(SRC[a.link_mode] || 'إدخال يدوي')}</span></div>
          <dl class="kv"><div><dt>المتابعون</dt><dd class="num">${nf(fl.v)}</dd></div><div><dt>السوق المستهدف</dt><dd>${h(a.market || '—')}</dd></div><div><dt>الجمهور</dt><dd>${h(a.audience || '—')}</dd></div><div><dt>هدف النمو</dt><dd>${h(a.goal || '—')}</dd></div><div><dt>آخر تحديث للبيانات</dt><dd>${a.last_data_at ? OS.fmt.date(a.last_data_at) : '—'}</dd></div></dl>
          ${linkBox(a)}
          <div class="sacts">${a.link_mode === 'api' ? '' : `<button class="btn sm ${LINKABLE.includes(a.platform) ? 'ghost' : 'pri'}" data-s="stat">${OS.icon('edit')}تسجيل أرقام</button><button class="btn sm ghost" data-s="imp">${OS.icon('download')}استيراد تقرير</button>`}<button class="btn sm ghost" data-s="edit">${OS.icon('edit')}تعديل الملف</button></div>
          ${(D.aud || []).some(x => x.account_id === a.id) || a.link_mode === 'api' ? `<h4 class="gh2">الجمهور</h4>${audienceHtml(D, a)}` : ''}
          <h4 class="gh2">السجل</h4>${rows.length ? `<div class="tblw"><table class="tbl mini"><thead><tr><th>التاريخ</th><th>المتابعون</th><th>المشاهدات</th><th>التفاعل</th><th>المصدر</th></tr></thead><tbody>${rows.map(s => `<tr><td>${OS.fmt.date(s.day)}</td><td class="num">${nf(s.followers)}</td><td class="num">${nf(s.views)}</td><td class="num">${nf(s.engagement)}</td><td class="muted">${h(SRC[s.source] || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted sm">لا توجد أرقام بعد.</p>'}`
      });
      dl.el.onclick = e => {
        const k = e.target.closest('[data-s]')?.dataset.s; if (!k) return;
        const done = () => { dl.close(); re(); };
        if (k === 'stat') statsDialog(d, D, [a], { done });
        if (k === 'imp') importDialog(d, D, [a], { done });
        if (k === 'edit') { dl.close(); accountDialog(d, a, { done: re }); }
        if (k === 'link') connect(a);
        if (k === 'sync') syncNow(a, e.target.closest('button')).then(() => { dl.close(); re(); accountSheet(d, a, re); });
        if (k === 'unlink') OS.confirm('فصل الربط المباشر مع ' + (P[a.platform] || P.other)[0] + '؟ تبقى الأرقام السابقة محفوظة، ويتوقف التحديث التلقائي.', { ok: 'فصل الربط', danger: true }).then(async y => {
          if (!y) return; try { await q(sb().rpc('os_social_disconnect', { p_account: a.id })); dl.close(); OS.toast('فُصل الربط'); re(); } catch (er) { OS.fail(er); }
        });
      };
    });
  }
  function linkBox(a) {
    const st = linkState(a), name = (P[a.platform] || P.other)[0];
    if (!st) return '';
    if (st === 'off') return `<div class="slbox"><div><b>${OS.icon('link')}ربط مباشر مع ${h(name)}</b><p class="muted sm">سجّل الدخول مرة واحدة من صفحة ${h(name)} الرسمية، فتصل المتابعات والمشاهدات والمنشورات${a.platform === 'instagram' ? ' والجمهور' : ''} تلقائيًا كل يوم. لا نحفظ كلمة المرور، ورمز الاتصال يبقى على الخادم.</p></div><button class="btn sm pri" data-s="link">ربط الحساب</button></div>`;
    const when = a.synced_at ? 'آخر تحديث ' + OS.fmt.date(a.synced_at) + ' ' + new Date(a.synced_at).toTimeString().slice(0, 5) : '';
    if (st === 'ok') return `<div class="slbox ok"><div><b>${OS.icon('check')}مربوط مع ${h(name)}</b><p class="muted sm">${h([when, 'يتحدث تلقائيًا كل يوم'].filter(Boolean).join(' · '))}${a.sync_error ? `<br><small>${h(a.sync_error)}</small>` : ''}</p></div><span><button class="btn sm ghost" data-s="sync">${OS.icon('refresh')}تحديث الآن</button><button class="btn sm ghost danger" data-s="unlink">فصل</button></span></div>`;
    return `<div class="slbox bad"><div><b>${st === 'expired' ? 'انتهت صلاحية الربط' : 'تعذر آخر تحديث'}</b><p class="muted sm">${h(a.sync_error || '')}${when ? ' · ' + h(when) : ''}</p></div><span>${st === 'expired' ? '<button class="btn sm pri" data-s="link">إعادة الربط</button>' : `<button class="btn sm ghost" data-s="sync">${OS.icon('refresh')}حاول مجددًا</button>`}<button class="btn sm ghost danger" data-s="unlink">فصل</button></span></div>`;
  }

  // ───────── 3. competitor watch ─────────
  const watchFollowers = (D, w) => followersAt(D, D.acc.filter(a => a.watch_id === w.id).map(a => a.id), today());
  async function watch(el, d, ctx) {
    const D = await S.data(d), g = OS.local.get('soc-g', 'all'), qv = (el._q || '').trim();
    const list = D.watch.filter(w => (g === 'all' || w.grp === g) && (!qv || OS.norm(w.name + ' ' + w.market + ' ' + w.specialty).includes(OS.norm(qv)))).sort((a, b) => (a.next_check || '9') < (b.next_check || '9') ? -1 : 1);
    el.innerHTML = `<div class="ch tabhead"><div><h3>مرصد المنافسين</h3><p class="muted sm">الشركات والعلامات والحسابات التي نتابعها ونتعلم منها</p></div><button class="btn pri" data-a="add">${OS.icon('plus')}إضافة للمتابعة</button></div>
      <div class="sgrps"><button data-g="all" class="${g === 'all' ? 'on' : ''}"><b>الكل</b><span class="num">${D.watch.length}</span></button>${Object.entries(GRP).map(([k, [l, s]]) => `<button data-g="${k}" class="${g === k ? 'on' : ''}"><b>${l}</b><small>${s}</small><span class="num">${D.watch.filter(w => w.grp === k).length}</span></button>`).join('')}</div>
      ${D.watch.length > 6 ? `<label class="srch">${OS.icon('search')}<input type="search" id="sw-q" value="${h(qv)}" placeholder="ابحث بالاسم أو السوق أو التخصص…"></label>` : ''}
      ${list.length ? `<ul class="swl">${list.map(w => { const as = D.acc.filter(a => a.watch_id === w.id), fl = watchFollowers(D, w), late = w.next_check && w.next_check < today(); return `<li data-w="${w.id}"><div class="swm"><b>${h(w.name)}</b><small>${[w.market, w.specialty, GRP[w.grp][0]].filter(Boolean).map(h).join(' · ')}</small></div>
        <span class="slogos">${as.map(a => logo(a.platform, 'xs')).join('') || '<small class="muted">بلا حسابات</small>'}</span><span class="num swf">${fl.v != null ? nf(fl.v) : '—'}</span><small class="swd ${late ? 'late' : ''}">${w.next_check ? (late ? 'متابعة متأخرة · ' : 'المتابعة القادمة · ') + OS.fmt.date(w.next_check) : w.last_check ? 'آخر متابعة · ' + OS.fmt.date(w.last_check) : 'لم تبدأ المتابعة'}</small></li>`; }).join('')}</ul>`
        : empty(D.watch.length ? 'لا نتائج' : 'لا توجد جهات في المرصد بعد', D.watch.length ? '' : 'أضف المنافسين المباشرين والعلامات العالمية والحسابات المرجعية والمصانع التي تريد متابعتها. نعيد استخدام ملف الشركة إن كان موجودًا.')}`;
    const re = async () => { await fresh(d); watch(el, d, ctx); };
    const qi = OS.$('#sw-q', el); if (qi) qi.oninput = OS.debounce(e => { el._q = e.target.value; watch(el, d, ctx).then(() => { const n = OS.$('#sw-q', el); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 250);
    el.onclick = e => {
      const gb = e.target.closest('[data-g]'); if (gb) { OS.local.set('soc-g', gb.dataset.g); return watch(el, d, ctx); }
      if (e.target.closest('[data-a=add]')) return watchDialog(d, D, {}, { grp: g === 'all' ? 'direct' : g, done: re });
      const li = e.target.closest('[data-w]'); if (li) return watchSheet(d, li.dataset.w, re);
    };
  }
  function watchDialog(d, D, w = {}, { grp = 'direct', done } = {}) {
    const isNew = !w.id; let company = w.company_id || null;
    const dl = OS.dialog({
      title: isNew ? 'إضافة للمتابعة' : 'بيانات الجهة',
      body: `<div class="fld"><span class="lbl">الشركة</span><div class="spick"><input class="inp" id="sw-n" value="${h(w.name || '')}" placeholder="اسم الشركة أو العلامة"><button class="btn ghost" type="button" data-pick>${OS.icon('building')}من الشركات الموجودة</button></div><small class="muted" id="sw-c">${company ? 'مرتبطة بملف شركة موجود' : 'إن لم تكن موجودة نضيفها إلى قاعدة الشركات مرة واحدة'}</small></div>
        <div class="row3"><label class="fld"><span>نوع المتابعة</span><select class="inp sel" id="sw-g">${Object.entries(GRP).map(([k, [l]]) => `<option value="${k}"${(w.grp || grp) === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="fld"><span>السوق</span><input class="inp" id="sw-m" value="${h(w.market || '')}"></label><label class="fld"><span>التخصص</span><input class="inp" id="sw-s" value="${h(w.specialty || '')}"></label></div>
        ${OS.channelFields('sw', { ...(OS.store.get(company)?.data || {}), website: w.website || OS.store.get(company)?.data?.website || '' })}`,
      foot: `${isNew ? '' : '<button class="btn ghost danger" data-del>إزالة من المرصد</button>'}<span class="sp"></span><button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>`
    });
    const $ = s => OS.$(s, dl.el);
    $('[data-c]').onclick = () => dl.close();
    $('[data-pick]').onclick = async () => {
      const r = await OS.pickRecord({ type: 'company', title: 'اختيار شركة' }); if (!r) return;
      company = r.id; $('#sw-n').value = r.title; $('#sw-c').textContent = 'مرتبطة بملف شركة موجود';
      ['email', 'whatsapp', 'website'].forEach(k => { const el = $('#sw-' + k); if (!el.value && r.data?.[k]) el.value = r.data[k]; });
    };
    $('#sw-n').oninput = () => { if (company && !w.company_id) { company = null; $('#sw-c').textContent = 'إن لم تكن موجودة نضيفها إلى قاعدة الشركات مرة واحدة'; } };
    if ($('[data-del]')) $('[data-del]').onclick = async () => { if (!await OS.confirm('إزالة «' + w.name + '» من المرصد؟ يبقى ملف الشركة كما هو.', { ok: 'إزالة', danger: true })) return; try { await q(sb().from('os_social_watch').update({ archived_at: new Date().toISOString() }).eq('id', w.id)); dl.close(); done?.(); } catch (e) { OS.fail(e); } };
    $('[data-ok]').onclick = async () => {
      const name = $('#sw-n').value.trim(); if (!name) return $('#sw-n').focus();
      const ch = OS.channelValues(dl.el, 'sw'); if (!ch) return; const website = ch.website;
      const filled = Object.fromEntries(Object.entries(ch).filter(([, v]) => v));
      try {
        if (!company) {
          await OS.store.ensure(['company']);
          const ex = OS.store.list('company').find(c => !c.archived_at && OS.norm(c.title) === OS.norm(name));
          company = ex ? ex.id : (await OS.saveRecord({ type_key: 'company', title: name }, { data: filled, depts: [d.id] })).id;
        }
        // the company profile keeps the official channels: fill what it does not have yet, never overwrite
        const co = OS.store.get(company), add = co ? Object.fromEntries(Object.entries(filled).filter(([k]) => !co.data?.[k])) : {};
        if (co && Object.keys(add).length) await OS.patchData(co, add).catch(() => {});
        if (isNew && D.watch.some(x => x.company_id === company)) { dl.close(); return OS.toast('هذه الشركة موجودة في المرصد', 'bad'); }
        const row = { name, website, market: $('#sw-m').value.trim(), specialty: $('#sw-s').value.trim(), grp: $('#sw-g').value, company_id: company };
        let id = w.id;
        if (isNew) id = (await q(sb().from('os_social_watch').insert({ ...row, department_id: d.id }).select().single())).id; else await q(sb().from('os_social_watch').update(row).eq('id', w.id));
        dl.close(); OS.toast(isNew ? 'أُضيفت إلى المرصد' : 'حُفظ'); done?.(id);
      } catch (e) { OS.fail(e); }
    };
  }
  async function watchSheet(d, wid, re) {
    const D = await S.data(d, true), w = D.watch.find(x => x.id === wid); if (!w) return;
    const as = D.acc.filter(a => a.watch_id === w.id), ids = as.map(a => a.id), fl = followersAt(D, ids, today());
    const ps = D.posts.filter(p => ids.includes(p.account_id)).sort((a, b) => (b.posted_at || '') < (a.posted_at || '') ? -1 : 1);
    const p30 = ps.filter(p => p.posted_at && p.posted_at > ago(30)), sPosts = statsOf(D, ids).filter(s => s.day > ago(30) && s.posts != null);
    const rate = sPosts.length ? sum(sPosts.map(s => s.posts)) * 7 / 30 : p30.length ? p30.length * 7 / 30 : null;
    const eng = ps.filter(p => has(p.engagement)); const avgEng = eng.length ? sum(eng.map(p => Number(p.engagement))) / eng.length : null;
    const F = [['strategy', 'الاستراتيجية', 'أسلوب المحتوى والجمهور والرسائل التسويقية'], ['products', 'المنتجات والخدمات', 'المنتجات الجديدة والعروض والتوسع'], ['strengths', 'نقاط القوة', ''], ['weaknesses', 'نقاط الضعف', ''], ['opportunities', 'الفرص المكتشفة', 'ما الذي يمكننا فعله أفضل أو أسرع؟'], ['notes', 'ملاحظات', '']];
    const dl = OS.sheet({
      title: w.name, wide: true,
      body: `<div class="shead"><span class="sav">${h(w.name.slice(0, 1))}</span><div><b>${h(w.name)}</b><small class="muted">${[w.market, w.specialty, GRP[w.grp][0]].filter(Boolean).map(h).join(' · ')}</small></div>
          <span class="slogos">${as.map(a => a.url ? `<a href="${h(a.url)}" target="_blank" rel="noopener" title="${h(accName(a))}">${logo(a.platform, 'sm')}</a>` : logo(a.platform, 'sm')).join('')}</span></div>
        <div class="skpis four">${kpi('المتابعون', nf(fl.v), fl.at ? OS.fmt.date(fl.at) : '')}${kpi('معدل النشر', rate == null ? '—' : (Math.round(rate * 10) / 10) + ' أسبوعيًا', rate == null ? '' : 'آخر 30 يومًا')}${kpi('التفاعل الظاهر', nf(avgEng), avgEng == null ? '' : 'متوسط المنشورات المحفوظة')}${kpi('آخر متابعة', w.last_check ? OS.fmt.date(w.last_check) : '—', w.next_check ? 'القادمة ' + OS.fmt.date(w.next_check) : 'لا موعد')}</div>
        <div class="sacts"><button class="btn sm pri" data-s="checked">${OS.icon('check')}تمت المتابعة اليوم</button><button class="btn sm ghost" data-s="post">${OS.icon('star')}حفظ منشور أو تحرك</button><button class="btn sm ghost" data-s="stat"${as.length ? '' : ' disabled'}>${OS.icon('edit')}تسجيل أرقام عامة</button><button class="btn sm ghost" data-s="acc">${OS.icon('plus')}حساب</button><button class="btn sm ghost" data-s="edit">${OS.icon('edit')}البيانات</button>
          ${w.company_id ? `<a class="btn sm ghost" href="#/r/${w.company_id}">${OS.icon('building')}ملف الشركة</a>` : ''}${OS.channels({ ...(OS.store.get(w.company_id)?.data || {}), website: w.website || OS.store.get(w.company_id)?.data?.website })}</div>
        ${as.length ? '' : '<p class="muted sm">أضف حسابات الجهة على المنصات لتسجيل أرقامها العامة ومقارنتها بحساباتنا.</p>'}
        <h4 class="gh2">المحتوى والتحركات <small>${ps.length}</small></h4>
        ${ps.length ? `<ul class="sposts">${ps.slice(0, 12).map(p => postRow(D, p)).join('')}</ul>` : '<p class="muted sm">المنشورات والحملات والإطلاقات الجديدة تظهر هنا عند حفظها.</p>'}
        <h4 class="gh2">الملاحظات والتحليل</h4>
        <div class="snotes">${F.map(([k, l, ph]) => `<label class="fld"><span>${l}</span><textarea class="inp" rows="2" data-f="${k}" placeholder="${h(ph)}">${h(w[k] || '')}</textarea></label>`).join('')}
          <label class="fld"><span>موعد المتابعة القادمة</span><input class="inp" type="date" data-f="next_check" value="${h(w.next_check || '')}"></label></div>`,
      foot: `<span class="muted sm">الأرقام هنا عامة وظاهرة فقط، مع تاريخها ومصدرها.</span><span class="sp"></span><button class="btn pri" data-ok>حفظ التحليل</button>`
    });
    const reopen = async () => { dl.close(); await re(); watchSheet(d, wid, re); };
    OS.$('[data-ok]', dl.el).onclick = async () => {
      const row = {}; OS.$$('[data-f]', dl.el).forEach(i => { row[i.dataset.f] = i.value.trim() || (i.type === 'date' ? null : ''); });
      try { await q(sb().from('os_social_watch').update(row).eq('id', w.id)); OS.toast('حُفظ التحليل'); dl.close(); re(); } catch (e) { OS.fail(e); }
    };
    dl.el.addEventListener('click', async e => {
      const pm = e.target.closest('[data-pm]'); if (pm) return postMenu(pm, d, D, D.posts.find(p => p.id === pm.dataset.pm), reopen);
      const k = e.target.closest('[data-s]')?.dataset.s; if (!k) return;
      if (k === 'checked') { const nx = new Date(Date.now() + 14 * DAY).toISOString().slice(0, 10); try { await q(sb().from('os_social_watch').update({ last_check: today(), next_check: w.next_check && w.next_check > today() ? w.next_check : nx }).eq('id', w.id)); OS.toast('سُجّلت المتابعة'); reopen(); } catch (er) { OS.fail(er); } }
      if (k === 'post') { if (!as.length) { OS.toast('أضف حسابًا للجهة أولًا', 'bad'); return accountDialog(d, {}, { watch: w, done: reopen }); } postDialog(d, D, {}, { accs: as, reference: true, done: reopen }); }
      if (k === 'stat') statsDialog(d, D, as, { source: 'public', done: reopen });
      if (k === 'acc') accountDialog(d, {}, { watch: w, done: reopen });
      if (k === 'edit') { dl.close(); watchDialog(d, D, w, { done: () => re().then(() => watchSheet(d, wid, re)) }); }
    });
  }
  function postRow(D, p) {
    const a = D.acc.find(x => x.id === p.account_id) || {}, st = stepOf(p);
    const conv = p.idea_id ? 'فكرة محتوى' : p.record_id ? (OS.store.get(p.record_id)?.type_key === 'sourcing' ? 'فرصة توريد' : 'مهمة') : '';
    return `<li><span class="spost">${logo(a.platform, 'xs')}<span><b>${p.url ? `<a href="${h(p.url)}" target="_blank" rel="noopener">${h(postTitle(D, p))}</a>` : h(postTitle(D, p))}</b>
      <small>${[a.watch_id ? ownerName(D, a) : accName(a), p.topic, p.format, p.posted_at && OS.fmt.date(p.posted_at)].filter(Boolean).map(h).join(' · ')}</small>${p.note ? `<small class="snote">${h(p.note)}</small>` : ''}${p.outcome ? `<small class="sout">${OS.icon('check', 'sm')}${h(p.outcome)}</small>` : ''}</span></span>
      <span class="sstep s${st}">${conv ? (p.record_id ? `<a href="#/r/${p.record_id}">${conv}</a>` : conv) : STEPS[st - 1]}</span><button class="btn icon sm ghost" data-pm="${p.id}" aria-label="إجراءات">${OS.icon('more')}</button></li>`;
  }

  // ───────── 4. benchmarking ─────────
  async function bench(el, d, ctx) {
    const D = await S.data(d), plats = [...new Set(D.acc.map(a => a.platform))];
    let plat = OS.local.get('soc-bp', plats[0]); if (!plats.includes(plat)) plat = plats[0];
    const ourIds = D.ours.filter(a => a.platform === plat).map(a => a.id);
    const ws = D.watch.filter(w => D.acc.some(a => a.watch_id === w.id && a.platform === plat));
    let pick = OS.local.get('soc-bw-' + plat, null); pick = (pick || ws.filter(w => w.grp === 'direct').concat(ws.filter(w => w.grp !== 'direct')).slice(0, 3).map(w => w.id)).filter(id => ws.some(w => w.id === id));
    const cols = [{ name: 'حسابنا', ids: ourIds, us: true }, ...pick.map(id => { const w = ws.find(x => x.id === id); return { name: w.name, ids: D.acc.filter(a => a.watch_id === id && a.platform === plat).map(a => a.id) }; })];
    const top2 = (ps, k) => { const c = {}; ps.forEach(p => { if (p[k]) c[p[k]] = (c[p[k]] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]).join('، ') || '—'; };
    const metrics = col => {
      const ps = D.posts.filter(p => col.ids.includes(p.account_id) && (!p.posted_at || p.posted_at > ago(90)));
      const now = followersAt(D, col.ids, today()), then = followersFrom(D, col.ids, ago(30));
      const sp = statsOf(D, col.ids).filter(s => s.day > ago(30) && s.posts != null), p30 = ps.filter(p => p.posted_at && p.posted_at > ago(30));
      const avg = k => { const v = ps.filter(p => has(p[k])); return v.length ? sum(v.map(p => Number(p[k]))) / v.length : null; };
      const last = lastData(D, col.ids);
      return { last, cells: [nf(now.v), now.v != null && then.v && then.at !== now.at ? pct((now.v - then.v) / then.v * 100) : '—', sp.length ? String(Math.round(sum(sp.map(s => s.posts)) * 7 / 30 * 10) / 10) : p30.length ? String(Math.round(p30.length * 7 / 30 * 10) / 10) : '—', nf(avg('views')), nf(avg('engagement')), top2(ps, 'format'), top2(ps, 'series')] };
    };
    const rows = ['المتابعون', 'النمو الشهري', 'المنشورات الأسبوعية', 'متوسط المشاهدات الظاهرة', 'متوسط التفاعل الظاهر', 'أنواع المحتوى', 'أبرز السلاسل'], data = cols.map(metrics);
    el.innerHTML = `<div class="ch tabhead"><div><h3>المقارنة الإعلامية</h3><p class="muted sm">حسب المنصة، ومن البيانات المسجّلة فعليًا فقط: ما لا نعرفه يبقى «—».</p></div></div>
      ${plats.length ? `<div class="sbar"><div class="schips">${plats.map(p => `<button data-bp="${p}" class="${p === plat ? 'on' : ''}">${logo(p, 'xs')}${h(P[p][0])}</button>`).join('')}</div></div>
      ${ws.length ? `<div class="schips sbw"><span class="muted sm">قارن مع:</span>${ws.map(w => `<button data-bw="${w.id}" class="${pick.includes(w.id) ? 'on' : ''}">${h(w.name)}</button>`).join('')}</div>` : `<p class="muted sm">لا توجد جهات في المرصد لها حساب على ${h(P[plat][0])}. أضف حساباتها من «المنافسون».</p>`}
      <div class="tblw"><table class="tbl sbench"><thead><tr><th>المؤشر</th>${cols.map((c, i) => `<th class="${c.us ? 'us' : ''}">${h(c.name)}<small>${data[i].last ? OS.fmt.date(data[i].last.at) + ' · ' + (SRC[data[i].last.src] || '') : 'لا بيانات'}</small></th>`).join('')}</tr></thead>
        <tbody>${rows.map((r, j) => `<tr><th>${r}</th>${data.map((x, i) => `<td class="${cols[i].us ? 'us' : ''} ${j < 5 ? 'num' : ''}">${h(x.cells[j])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        : empty('لا توجد حسابات للمقارنة بعد', 'أضف حساباتنا من «حساباتنا» وحسابات المنافسين من «المنافسون».')}`;
    el.onclick = e => {
      const bp = e.target.closest('[data-bp]'); if (bp) { OS.local.set('soc-bp', bp.dataset.bp); return bench(el, d, ctx); }
      const bw = e.target.closest('[data-bw]'); if (bw) { const s = new Set(pick); s.has(bw.dataset.bw) ? s.delete(bw.dataset.bw) : s.size < 5 && s.add(bw.dataset.bw); OS.local.set('soc-bw-' + plat, [...s]); return bench(el, d, ctx); }
    };
  }

  // ───────── 5. saved posts → work ─────────
  async function feed(el, d, ctx) {
    const D = await S.data(d), fk = OS.local.get('soc-ff', 'all'), qv = (el._q || '').trim();
    await OS.store.ensure(['task', 'sourcing'].filter(t => OS.type(t)));
    const saved = D.posts.filter(p => p.is_reference || D.acc.find(a => a.id === p.account_id)?.watch_id);
    const F = { all: ['الكل', () => true], new: ['بانتظار التحليل', p => stepOf(p) === 1], open: ['لم تتحول بعد', p => stepOf(p) <= 2], done: ['تحولت إلى عمل', p => stepOf(p) >= 3] };
    const list = saved.filter(F[fk][1]).filter(p => !qv || OS.norm([p.title, p.topic, p.note, p.format, ownerName(D, D.acc.find(a => a.id === p.account_id) || {})].join(' ')).includes(OS.norm(qv))).sort((a, b) => (b.posted_at || b.created_at) < (a.posted_at || a.created_at) ? -1 : 1);
    const cnt = i => saved.filter(p => stepOf(p) >= i).length;
    el.innerHTML = `<div class="ch tabhead"><div><h3>المحفوظات والفرص</h3><p class="muted sm">كل ما نرصده يتحول إلى فكرة محتوى أو مهمة أو فرصة، ثم نقيس نتيجته.</p></div><button class="btn pri" data-a="add"${D.acc.length ? '' : ' disabled'}>${OS.icon('plus')}حفظ منشور</button></div>
      <ol class="sflow">${STEPS.map((s, i) => `<li class="${cnt(i + 1) ? 'on' : ''}"><span class="num">${cnt(i + 1)}</span><b>${s}</b></li>`).join('')}</ol>
      <div class="sbar"><div class="schips">${Object.entries(F).map(([k, [l, fn]]) => `<button data-ff="${k}" class="${fk === k ? 'on' : ''}">${l} <span class="num">${saved.filter(fn).length}</span></button>`).join('')}</div>
        ${saved.length > 5 ? `<label class="srch">${OS.icon('search')}<input type="search" id="sf-q" value="${h(qv)}" placeholder="ابحث بالموضوع أو المنتج أو الجهة…"></label>` : ''}</div>
      ${list.length ? `<ul class="sposts card">${list.map(p => postRow(D, p)).join('')}</ul>` : empty(saved.length ? 'لا نتائج' : 'لم يُحفظ شيء بعد', saved.length ? '' : 'احفظ منشورات المنافسين والحملات والإطلاقات الملهمة، ثم حوّلها إلى عمل من قائمة ⋯.')}`;
    const re = async () => { await fresh(d); feed(el, d, ctx); };
    const qi = OS.$('#sf-q', el); if (qi) qi.oninput = OS.debounce(e => { el._q = e.target.value; feed(el, d, ctx).then(() => { const n = OS.$('#sf-q', el); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 250);
    el.onclick = e => {
      const ff = e.target.closest('[data-ff]'); if (ff) { OS.local.set('soc-ff', ff.dataset.ff); return feed(el, d, ctx); }
      if (e.target.closest('[data-a=add]')) return postDialog(d, D, {}, { reference: true, accs: D.acc, done: re });
      const pm = e.target.closest('[data-pm]'); if (pm) return postMenu(pm, d, D, D.posts.find(p => p.id === pm.dataset.pm), re);
    };
  }

  OS.deptTabs = Object.assign(OS.deptTabs || {}, { sperf: perf, saccts: accounts, swatch: watch, sbench: bench, sfeed: feed });
})();
