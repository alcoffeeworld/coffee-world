/* Coffee OS: core (client, helpers, UI primitives, router) */
(function () {
  'use strict';
  const OS = window.OS = { routes: {}, meta: null };
  const cfg = window.SITE_CONFIG || {};

  // ───────── helpers ─────────
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  OS.h = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);
  OS.$ = (s, r = document) => r.querySelector(s);
  OS.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  OS.uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36));
  OS.debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  OS.by = (k, dir = 1) => (a, b) => { const x = typeof k === 'function' ? k(a) : a[k], y = typeof k === 'function' ? k(b) : b[k]; return (x == null) - (y == null) || (x < y ? -1 : x > y ? 1 : 0) * dir; };
  OS.norm = s => String(s ?? '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ]/g, '').trim();
  OS.html = (strings, ...vals) => strings.reduce((a, s, i) => a + s + (i < vals.length ? vals[i] : ''), '');

  const LOCALE = 'ar-EG-u-nu-latn';
  OS.locale = () => document.documentElement.lang === 'en' ? 'en-GB' : LOCALE;
  OS.fmt = {
    date: v => v ? new Date(v).toLocaleDateString(OS.locale(), { day: 'numeric', month: 'short', year: 'numeric' }) : '',
    datetime: v => v ? new Date(v).toLocaleString(OS.locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
    num: (v, d = 2) => v == null || v === '' || isNaN(v) ? '' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d }),
    money: (a, c) => a == null || a === '' ? '' : Number(a).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + (c ? ' ' + c : ''),
    rel(v) {
      if (!v) return '';
      const s = (Date.now() - new Date(v)) / 1000, a = Math.abs(s), f = s >= 0 ? 'منذ ' : 'بعد ';
      if (a < 60) return 'الآن';
      if (a < 3600) return f + Math.round(a / 60) + ' د';
      if (a < 86400) return f + Math.round(a / 3600) + ' س';
      if (a < 86400 * 30) return f + Math.round(a / 86400) + ' يوم';
      return OS.fmt.date(v);
    },
    dayKey: d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  };
  OS.today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  OS.isOverdue = r => r.due_at && !OS.isClosed(r) && new Date(r.due_at) < OS.today();

  // ───────── icons (simple strokes, 24 grid) ─────────
  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9c0-3.9 3.1-7 7-7s7 3.1 7 7',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
    building: 'M4 21V5l8-2v18M12 8h8v13M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01M2 21h20',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
    route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
    check: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9',
    done: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.5l2.5 2.5 4.5-5.5',
    doc: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5',
    team: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-3.5 3-6 7-6s7 2.5 7 6M16 3.1a4 4 0 0 1 0 7.8M18 15c2.4.6 4 2.6 4 6',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
    plus: 'M12 5v14M5 12h14',
    bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    x: 'M18 6L6 18M6 6l12 12',
    more: 'M12 6h.01M12 12h.01M12 18h.01',
    chev: 'M15 18l-6-6 6-6',
    chevd: 'M6 9l6 6 6-6',
    filter: 'M3 5h18l-7 8v6l-4 2v-8z',
    sort: 'M7 4v16M3 8l4-4 4 4M17 20V4M21 16l-4 4-4-4',
    cols: 'M4 4h16v16H4zM9 4v16M15 4v16',
    table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    gallery: 'M4 4h16v16H4zM4 15l4-4 5 5 3-3 4 4M15 9h.01',
    kanban: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
    calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
    tree: 'M5 3v18M5 7h6M5 13h6M5 19h6M14 7h6M14 13h6M14 19h6',
    upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
    download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
    archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
    restore: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    menu: 'M4 6h16M4 12h16M4 18h16',
    side: 'M4 4h16v16H4zM9 4v16',
    link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
    receipt: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6M9 16h3',
    flask: 'M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9c0-3.9 3.1-7 7-7s7 3.1 7 7',
    note: 'M5 3h14v12l-6 6H5zM13 21v-6h6',
    folder: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    bean: 'M12 21c-4 0-7-3.5-7-9s3-9 7-9 7 3.5 7 9-3 9-7 9zM12 3c-2 3 2 6 0 9s2 6 0 9',
    machine: 'M5 3h14v6H5zM7 9v4a5 5 0 0 0 10 0V9M9 21h6M12 18v3M8 6h.01',
    factory: 'M3 21V10l6 4V10l6 4V6l6-3v18zM3 21h18M8 17h1M13 17h1M18 17h1',
    sofa: 'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 18v2M19 18v2',
    store: 'M4 9l1.5-5h13L20 9M4 9h16v2a3 3 0 0 1-5.3 2A3 3 0 0 1 12 14a3 3 0 0 1-2.7-1A3 3 0 0 1 4 11zM5 13v8h14v-8M10 21v-5h4v5',
    spark: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z',
    star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    stream: 'M4 6h10M4 12h16M4 18h7M17 4l3 2-3 2M18 16l3 2-3 2',
    duty: 'M9 4h6l1 2h3v15H5V6h3zM9 4v3h6V4M8.5 13l2.2 2.2L15.5 10.5',
    book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7M8 11h5',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    alert: 'M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
    up: 'M12 19V5M5 12l7-7 7 7',
    down: 'M12 5v14M19 12l-7 7-7-7',
    move: 'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20',
    refresh: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4',
    compare: 'M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M12 2v20',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
    trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',
    calc: 'M5 3h14v18H5zM8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4',
    file: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6',
    image: 'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01',
    wa: 'M3.5 20.5l1.4-4.2A8.5 8.5 0 1 1 8 19.3zM9.2 8.2c-.4 2.9 3.2 6.6 6.6 6.6l.9-1.5-2-1-.9.8a5 5 0 0 1-2.9-2.9l.8-.9-1-2z'
  };
  OS.icon = (n, cls = '') => `<svg class="i ${cls}${n === 'chev' ? ' dir' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.doc}"/></svg>`;
  // official contact channels: the same fields with icons wherever something is added, clickable icons wherever it is shown
  const digits = v => String(v || '').replace(/[^\d]/g, '').replace(/^00/, '');
  const web = v => /^https?:\/\//i.test(v) ? v : 'https://' + v;
  OS.CHAN = {
    email: { label: 'البريد', icon: 'mail', type: 'email', ph: 'name@company.com', href: v => 'mailto:' + v },
    whatsapp: { label: 'واتساب', icon: 'wa', type: 'tel', ph: '+974 5555 5555', href: v => 'https://wa.me/' + digits(v) },
    website: { label: 'الموقع', icon: 'globe', type: 'url', ph: 'company.com', href: web },
    phone: { label: 'اتصال', icon: 'phone', type: 'tel', ph: '+974', href: v => 'tel:+' + digits(v) },
    linkedin: { label: 'LinkedIn', icon: 'link', type: 'url', ph: 'linkedin.com/company/…', href: web }
  };
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  OS.channels = (o = {}, keys = ['email', 'whatsapp', 'website', 'phone', 'linkedin']) => {
    const seen = new Set(), list = keys.filter(k => o?.[k] && String(o[k]).trim()).filter(k => { const v = k === 'phone' || k === 'whatsapp' ? digits(o[k]) : String(o[k]).trim(); if (seen.has(k + v) || (k === 'phone' && digits(o.whatsapp) === v)) return false; seen.add(k + v); return true; });
    return list.length ? `<span class="oc-list">${list.map(k => { const c = OS.CHAN[k], v = String(o[k]).trim(); return `<a class="oc oc-${k}" href="${esc(c.href(v))}"${k === 'email' || k === 'phone' ? '' : ' target="_blank" rel="noopener noreferrer"'} data-tip="${esc(c.label + ': ' + v)}" aria-label="${esc(c.label + ': ' + v)}">${OS.icon(c.icon)}</a>`; }).join('')}</span>` : '';
  };
  OS.channelFields = (pfx, o = {}, keys = ['email', 'whatsapp', 'website']) => `<div class="fld"><span class="lbl">التواصل الرسمي</span><div class="oc-in">${keys.map(k => { const c = OS.CHAN[k]; return `<label class="oc-f oc-${k}"><span class="oc-i" aria-hidden="true">${OS.icon(c.icon)}</span><input class="inp" id="${pfx}-${k}" type="${c.type === 'url' ? 'text' : c.type}" dir="ltr" value="${esc(o?.[k] || '')}" placeholder="${esc(c.ph)}" aria-label="${esc(c.label)}"></label>`; }).join('')}</div></div>`;
  OS.channelValues = (root, pfx, keys = ['email', 'whatsapp', 'website']) => {
    const out = {};
    for (const k of keys) {
      const el = root.querySelector('#' + pfx + '-' + k); if (!el) continue;
      let v = el.value.trim(); if (!v) { out[k] = ''; continue; }
      if (k === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { el.focus(); OS.toast('اكتب البريد بشكل صحيح', 'bad'); return null; }
      if ((k === 'whatsapp' || k === 'phone') && digits(v).length < 7) { el.focus(); OS.toast('اكتب رقم واتساب صحيحًا مع رمز الدولة', 'bad'); return null; }
      if (k === 'website' || k === 'linkedin') v = web(v);
      out[k] = v;
    }
    return out;
  };
  OS.editChannels = (r, done) => {
    const keys = r.type_key === 'contact' ? ['email', 'whatsapp', 'phone', 'linkedin'] : ['email', 'whatsapp', 'website'];
    const dl = OS.dialog({ title: 'التواصل الرسمي · ' + r.title, body: OS.channelFields('ce', r.data, keys), foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>' });
    dl.el.querySelector('[data-c]').onclick = () => dl.close();
    dl.el.querySelector('[data-ok]').onclick = async () => { const v = OS.channelValues(dl.el, 'ce', keys); if (!v) return; try { await OS.patchData(r, v); dl.close(); OS.toast('حُفظ'); done?.(); } catch (e) { OS.fail(e); } };
  };
  OS.ICONS = Object.keys(P).filter(k => !['x', 'more', 'chev', 'chevd', 'plus', 'up', 'down', 'drag', 'logout', 'menu', 'side', 'info', 'help', 'trend', 'moon', 'done'].includes(k));

  // ───────── errors ─────────
  OS.errText = e => {
    if (!e) return 'حدث خطأ غير متوقع';
    const m = e.message || String(e), c = e.code || '';
    if (/[؀-ۿ]/.test(m)) return m;
    if (c === '42501' || /row-level security|permission denied/i.test(m)) return 'لا تملك الصلاحية لهذا الإجراء';
    if (c === '23505' || /duplicate key/i.test(m)) return 'هذه القيمة موجودة من قبل';
    if (c === '23503') return 'لا يمكن الحذف لوجود سجلات مرتبطة. استخدم الأرشفة بدلًا من الحذف';
    if (c === '42P01' || /relation .* does not exist|schema cache/i.test(m)) return 'جداول Coffee OS غير موجودة بعد. شغّل ملف الترحيل 006 في Supabase';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'تعذر الاتصال بالخادم. تحقق من الإنترنت';
    return m;
  };
  OS.fail = e => { console.error(e); OS.toast(OS.errText(e), 'bad'); };

  // ───────── toast ─────────
  // kinds: ok (green), bad (red), warn (amber), info (neutral); shown at the top, softly
  const TICON = { ok: 'done', bad: 'alert', warn: 'alert', info: 'info' };
  OS.toast = (msg, kind = 'ok') => {
    if (!TICON[kind]) kind = 'ok';
    let box = OS.$('#toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.append(box); }
    while (box.children.length >= 3) box.firstElementChild.remove();
    const t = document.createElement('div');
    t.className = 'toast ' + kind; t.setAttribute('role', kind === 'bad' ? 'alert' : 'status');
    t.innerHTML = `<span class="ti">${OS.icon(TICON[kind])}</span><p></p><button class="tx" aria-label="إغلاق">${OS.icon('x')}</button>`;
    OS.$('p', t).textContent = msg;
    box.append(t);
    let timer;
    const close = () => { clearTimeout(timer); t.classList.add('out'); setTimeout(() => t.remove(), 320); };
    const arm = () => { timer = setTimeout(close, kind === 'bad' ? 6000 : 3200); };
    OS.$('.tx', t).onclick = close;
    t.onmouseenter = () => clearTimeout(timer); t.onmouseleave = arm;
    arm();
  };

  // ───────── overlays: dialog, sheet, menu ─────────
  const stack = [];
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && stack.length) { e.preventDefault(); stack[stack.length - 1].close(); }
  });
  function overlay(kind, { title = '', body = '', foot = '', wide = false, onClose } = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'ov ov-' + kind;
    wrap.innerHTML = `<div class="${kind}${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${OS.h(title)}">
      <header class="ovh"><h2>${OS.h(title)}</h2><button class="btn icon ghost" data-x aria-label="إغلاق">${OS.icon('x')}</button></header>
      <div class="ovb">${body}</div>${foot ? `<footer class="ovf">${foot}</footer>` : ''}</div>`;
    const prev = document.activeElement;
    document.body.append(wrap);
    requestAnimationFrame(() => wrap.classList.add('in'));
    const api = {
      el: wrap.firstElementChild, body: OS.$('.ovb', wrap), foot: OS.$('.ovf', wrap),
      close(v) {
        if (api.closed) return; api.closed = true;
        const i = stack.indexOf(api); if (i > -1) stack.splice(i, 1);
        wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 220);
        if (prev && prev.focus) prev.focus();
        onClose && onClose(v);
      }
    };
    wrap.addEventListener('mousedown', e => { if (e.target === wrap) api.close(); });
    OS.$('[data-x]', wrap).onclick = () => api.close();
    stack.push(api);
    setTimeout(() => { const f = OS.$('[autofocus], .ovb input:not([type=hidden]):not([type=checkbox]), .ovb select, .ovb textarea', wrap); (f || OS.$('[data-x]', wrap)).focus(); }, 30);
    return api;
  }
  OS.dialog = o => overlay('dlg', o);
  OS.sheet = o => overlay('sheet', o);
  OS.confirm = (text, { title = 'تأكيد', ok = 'تأكيد', danger = false, html = false } = {}) => new Promise(res => {
    let done = false;
    const d = OS.dialog({ title, body: `<div class="lead">${html ? text : OS.h(text)}</div>`, foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn ${danger ? 'danger' : 'pri'}" data-ok>${OS.h(ok)}</button>`, onClose: () => { if (!done) res(false); } });
    OS.$('[data-c]', d.el).onclick = () => d.close();
    OS.$('[data-ok]', d.el).onclick = () => { done = true; res(true); d.close(); };
    setTimeout(() => OS.$('[data-ok]', d.el).focus(), 40);
  });
  OS.ask = (title, { label = '', value = '', placeholder = '', ok = 'حفظ', textarea = false } = {}) => new Promise(res => {
    let done = false;
    const inp = textarea ? `<textarea class="inp" id="askv" rows="4" placeholder="${OS.h(placeholder)}">${OS.h(value)}</textarea>` : `<input class="inp" id="askv" value="${OS.h(value)}" placeholder="${OS.h(placeholder)}">`;
    const d = OS.dialog({ title, body: `<label class="fld"><span>${OS.h(label)}</span>${inp}</label>`, foot: `<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>${OS.h(ok)}</button>`, onClose: () => { if (!done) res(null); } });
    const go = () => { const v = OS.$('#askv', d.el).value.trim(); if (!v) return; done = true; res(v); d.close(); };
    OS.$('[data-c]', d.el).onclick = () => d.close();
    OS.$('[data-ok]', d.el).onclick = go;
    if (!textarea) OS.$('#askv', d.el).onkeydown = e => { if (e.key === 'Enter') go(); };
  });

  let openMenu = null;
  OS.menu = (anchor, items, { align = 'start' } = {}) => {
    if (openMenu) { const was = openMenu.anchor === anchor; openMenu.close(); if (was) return; }
    const m = document.createElement('div');
    m.className = 'menu'; m.setAttribute('role', 'menu');
    m.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : it.head ? `<div class="mh">${OS.h(it.head)}</div>` :
      `<button role="menuitem" data-i="${i}" class="${it.danger ? 'danger' : ''}${it.on ? ' on' : ''}" ${it.disabled ? 'disabled' : ''}>${it.icon ? OS.icon(it.icon) : it.dot ? `<span class="dot" style="--c:${OS.h(it.dot)}"></span>` : ''}<span>${OS.h(it.label)}</span>${it.hint ? `<small>${OS.h(it.hint)}</small>` : ''}</button>`).join('');
    document.body.append(m);
    const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
    let left = align === 'end' ? r.left : r.right - mw;
    left = Math.max(8, Math.min(left, innerWidth - mw - 8));
    let top = r.bottom + 6; if (top + mh > innerHeight - 8) top = Math.max(8, r.top - mh - 6);
    m.style.left = left + 'px'; m.style.top = top + 'px';
    const close = () => { m.remove(); document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', key, true); openMenu = null; };
    const out = e => { if (!m.contains(e.target) && !anchor.contains(e.target)) close(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); anchor.focus(); } };
    setTimeout(() => { document.addEventListener('mousedown', out, true); document.addEventListener('keydown', key, true); }, 0);
    m.onclick = e => { const b = e.target.closest('button[data-i]'); if (!b) return; const it = items[+b.dataset.i]; close(); it.onClick && it.onClick(); };
    openMenu = { anchor, close };
    const first = OS.$('button:not([disabled])', m); first && first.focus();
  };

  // ───────── router ─────────
  OS.go = hash => { if (location.hash === hash) OS.render(); else location.hash = hash; };
  OS.route = () => {
    const raw = location.hash.replace(/^#\/?/, '') || 'overview';
    const [path, qs] = raw.split('?');
    const parts = path.split('/').map(decodeURIComponent);
    return { name: parts[0], args: parts.slice(1), query: Object.fromEntries(new URLSearchParams(qs || '')) };
  };
  OS.render = async () => {
    if (!OS.meta) return;
    const r = OS.route();
    OS.lastQuery = r.query;   // kept for pages that clean the address before reading it
    const fn = OS.routes[r.name] || OS.routes.overview;
    const old = OS.$('#page'), page = old.cloneNode(false);
    old.replaceWith(page); // fresh element: drops listeners left by the previous page
    const grp = OS.routeGroup ? OS.routeGroup(r) : r.name;
    OS.$$('.snav a').forEach(a => a.classList.toggle('on', a.dataset.r === grp));
    OS.$$('.sbseg a').forEach(a => a.classList.toggle('on', a.dataset.seg.split(',').includes(grp)));
    document.body.classList.remove('nav-open');
    page.innerHTML = '<div class="loading"><span></span></div>';
    page.classList.remove('enter');
    try { await fn(page, r); void page.offsetWidth; page.classList.add('enter'); } catch (e) { console.error(e); page.innerHTML = `<div class="empty bad">${OS.icon('alert')}<h3>تعذر فتح الصفحة</h3><p>${OS.h(OS.errText(e))}</p></div>`; }
    page.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', () => OS.render());

  // ───────── storage (per viewer conveniences only) ─────────
  OS.local = {
    get(k, d) { try { const v = localStorage.getItem('cos:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('cos:' + k, JSON.stringify(v)); } catch { } },
    del(k) { try { localStorage.removeItem('cos:' + k); } catch { } }
  };

  // ───────── client ─────────
  OS.sb = window.supabase && cfg.supabaseUrl ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { storageKey: 'coffee-os-auth' } }) : null;
  OS.q = async p => { const { data, error } = await p; if (error) throw error; return data; };
})();
