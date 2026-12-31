/* Coffee OS: personal display preferences (Phase 4): light / dark / automatic theme, Arabic RTL / English LTR.
   Stored in this browser only. The early part (theme + direction) also runs inline in index.html to avoid a flash. */
(function () {
  'use strict';
  const OS = window.OS;
  const P = OS.prefs = {};
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
  const root = document.documentElement;
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;

  // ───────── theme ─────────
  P.theme = () => get('os-theme', 'light');
  P.applyTheme = () => {
    const t = P.theme(), dark = t === 'dark' || (t === 'auto' && mq?.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#141e24' : '#2b3a45';
  };
  P.setTheme = t => { set('os-theme', t); P.applyTheme(); };
  mq?.addEventListener?.('change', () => P.theme() === 'auto' && P.applyTheme());

  // ───────── language ─────────
  P.lang = () => get('os-lang', 'ar') === 'en' ? 'en' : 'ar';
  const EN = window.OS_EN || {};
  // dynamic phrases: number + unit, relative days, counters
  const RULES = [
    [/^(\d+) (?:أيام|يومًا|يوم)$/, (m, n) => `${n} days`],
    [/^منذ (\d+) (?:أيام|يومًا)$/, (m, n) => `${n} days ago`],
    [/^([\d.,]+) ساعة$/, (m, n) => `${n} h`],
    [/^الإصدار (\d+)$/, (m, n) => `Version ${n}`], [/^إ(\d+)$/, (m, n) => `v${n}`], [/^يوجد إصدار أحدث (\d+)$/, (m, n) => `Newer version ${n} available`],
    [/^([\d.,]+) يوم$/, (m, n) => `${n} days`],
    [/^حِمل (\d+)% هذا الأسبوع$/, (m, n) => `${n}% load this week`],
    [/^(\d+) من (\d+) لها موعد$/, (m, a, b) => `${a} of ${b} with a due date`],
    [/^إسناد إلى عضو من (.+)$/, (m, d) => `Assign to a member of ${d}`],
    [/^إضافة (.+)$/, (m, x) => EN[x] ? `Add ${EN[x].toLowerCase()}` : m],
    [/^(\d+) بندًا$/, (m, n) => `${n} items`], [/^(\d+) عميل حالي$/, (m, n) => `${n} active customers`], [/^(\d+) منتهية$/, (m, n) => `${n} expired`], [/^عرض (\d+) أخرى$/, (m, n) => `Show ${n} more`],
    [/^المقارنة مع الـ(\d+) يومًا السابقة\.$/, (m, n) => `Compared with the previous ${n} days.`]
  ];
  // fixed beginnings followed by data (notification texts, record codes)
  const PREFIX = [['أُرسلت الدعوة إلى ', 'Invitation sent to '], ['أُرسل رابط إكمال التفعيل إلى ', 'Activation link sent to '], ['أُرسلت الدعوة ', 'Invitation sent '], ['تعذّر إرسال البريد: ', 'Could not send the email: '], ['يمكنك البدء الآن: اكتمل ', 'You can start now: completed '], ['موعد التسليم غدًا: ', 'Due tomorrow: '], ['تجاوز موعده: ', 'Overdue: '], ['تم تعيينك مسؤولًا عن ', 'You were assigned '], ['تم تعيينك مراجعًا لـ ', 'You are the reviewer for '], ['عمل بانتظار مراجعتك: ', 'Awaiting your review: '], ['مطلوب تعديل على ', 'Revision requested on '], ['توقف العمل على ', 'Work blocked on '], ['تغيّر موعد التسليم إلى ', 'Due date changed to '], ['طلب داخلي وارد', 'Incoming internal request'], ['تصعيد للإدارة: ', 'Escalated to management: '], ['تصعيد من ', 'Escalation from '], ['مسؤولية متكررة: ', 'Recurring responsibility: '],
    ...Object.keys(EN).filter(k => /:$/.test(k)).map(k => [k + ' ', EN[k] + ' '])].sort((a, b) => b[0].length - a[0].length);
  P.t = s => {
    if (!s) return s;
    const k = s.trim(); if (!k || !/[\u0600-\u06FF]/.test(k)) return s;
    let v = EN[k];
    if (v == null) { const p = PREFIX.find(([a]) => k.startsWith(a)); if (p) v = p[1] + k.slice(p[0].length); }
    if (v == null) for (const [re, fn] of RULES) { const m = k.match(re); if (m) { v = fn(...m); if (v === m[0]) v = null; break; } }
    return v == null ? s : s.replace(k, v);
  };
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE']);
  const tNode = n => { const v = P.t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; };
  const tEl = el => { for (const a of ATTRS) { const v = el.getAttribute?.(a); if (v) { const t = P.t(v); if (t !== v) el.setAttribute(a, t); } } };
  const walk = node => {
    if (node.nodeType === 3) return tNode(node);
    if (node.nodeType !== 1 || SKIP.has(node.tagName) || node.isContentEditable || node.closest?.('[data-no-t]')) return;
    tEl(node);
    const w = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType === 1 && (SKIP.has(n.tagName) || n.hasAttribute('data-no-t')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? tNode(n) : tEl(n);
  };
  let obs = null;
  P.applyLang = () => {
    const en = P.lang() === 'en';
    root.lang = en ? 'en' : 'ar'; root.dir = en ? 'ltr' : 'rtl';
    if (!en) { obs?.disconnect(); obs = null; return; }
    document.title = 'Coffee OS';
    if (obs) return;
    walk(document.body);
    obs = new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'characterData') tNode(m.target);
        else if (m.type === 'attributes') tEl(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  P.setLang = l => { set('os-lang', l); location.reload(); };

  // ───────── user menu entries ─────────
  P.menuItems = () => {
    const t = P.theme(), l = P.lang();
    return ['-', { head: 'المظهر' },
      ...[['light', 'فاتح', 'spark'], ['dark', 'داكن', 'moon'], ['auto', 'تلقائي (حسب الجهاز)', 'settings']].map(([k, label, icon]) => ({ label, icon, on: t === k, onClick: () => P.setTheme(k) })),
      '-', { head: 'اللغة' },
      { label: 'العربية', icon: 'globe', on: l === 'ar', onClick: () => l !== 'ar' && P.setLang('ar') },
      { label: 'English', icon: 'globe', on: l === 'en', onClick: () => l !== 'en' && P.setLang('en') }];
  };

  P.applyTheme();
  if (document.body) P.applyLang(); else document.addEventListener('DOMContentLoaded', P.applyLang);
})();
