/* Coffee OS: shell + workspace pages */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h, R = OS.routes;

  // ───────── navigation ─────────
  const NAV = [
    ['مساحة العمل', [['overview', 'نظرة عامة', 'home'], ['my', 'عملي', 'me'], ['inbox', 'الطلبات الواردة', 'mail'], ['departments', 'الأقسام', 'grid'], ['catalog', 'الكتالوج', 'box'], ['companies', 'العلاقات التجارية', 'building'], ['markets', 'الأسواق والمصادر', 'globe'], ['sourcing', 'التوريد', 'route'], ['operations', 'العمليات', 'swap'], ['tasks', 'المهام', 'check'], ['documents', 'المستندات', 'doc']]],
    ['الإدارة', [['team', 'الفريق', 'team'], ['settings', 'الإعدادات', 'settings']]]
  ];
  OS.routeGroup = r => ({ d: 'departments', categories: 'catalog' })[r.name] || r.name;
  OS.NAV = NAV;

  OS.buildShell = () => {
    const ws = OS.meta.workspace, me = OS.meta.me;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    OS.$('#sb').innerHTML = `
      <div class="sbseg" role="tablist" aria-label="أقسام القائمة">
        <a href="#/overview" data-seg="overview,my" title="الرئيسية">${OS.icon('home')}</a>
        <a href="#/departments" data-seg="departments" title="الأقسام">${OS.icon('grid')}</a>
        <a href="#/settings" data-seg="settings,team" title="الإعدادات">${OS.icon('settings')}</a>
      </div>
      <nav class="snav" aria-label="القائمة الرئيسية">${NAV.map(([g, items]) => `<p class="ngrp">${g}</p>${items.map(([k, l, ic]) => `<a href="#/${k}" data-r="${k}" title="${l}"><span class="ni">${OS.icon(ic)}</span><span class="nl">${l}</span>${k === 'tasks' ? '<b class="count" id="nav-late"></b>' : ''}</a>`).join('')}`).join('')}</nav>
      <div class="sbfoot">
        <div class="sbcard"><b>لوحة الموقع العام</b><p>إدارة محتوى موقع عالم القهوة من لوحة منفصلة.</p><a class="btn sm" href="../admin/" target="_blank" rel="noopener">فتح اللوحة</a></div>
      </div>`;
    OS.$('#top').innerHTML = `
      <div class="tstart">
        <button class="tbtn" id="sbtog" aria-label="طي القائمة الجانبية">${OS.icon('side')}</button>
        <button class="tbtn mnav" id="mnav" aria-label="فتح القائمة">${OS.icon('menu')}</button>
        <a class="brand" href="#/overview"><span class="logo">${OS.icon('bean')}</span><span class="bt"><b>${h(ws.name || 'Coffee OS')}</b><small>نظام التشغيل الداخلي</small></span></a>
        ${OS.can('create') ? `<button class="tadd" id="qcreate">${OS.icon('plus')}<span>إضافة</span></button>` : ''}
      </div>
      <button class="gsearch" id="gsearch">${OS.icon('search')}<span>ابحث في المنتجات والشركات والمهام…</span><kbd>${mac ? '⌘' : 'Ctrl'} K</kbd></button>
      <div class="topr">
        <div class="tgrp">
          <button class="tbtn" id="bell" aria-label="الإشعارات">${OS.icon('bell')}<b class="badge" id="bellc" hidden></b></button>
          <button class="tbtn" id="wsbtn" aria-label="مساحة العمل">${OS.icon('grid')}</button>
        </div>
        <button class="tme" id="acct" aria-label="الحساب">${OS.avatar(me.id, 'sm')}<span class="tmt"><b>${h(me.name || me.email)}</b><small>${h(OS.meta.role?.name || me.role)}</small></span>${OS.icon('chevd', 'sm')}</button>
      </div>`;
    OS.$('#sbtog').onclick = () => { const c = !document.body.classList.contains('sb-mini'); document.body.classList.toggle('sb-mini', c); OS.local.set('sbmini', c); };
    if (OS.local.get('sbmini', false)) document.body.classList.add('sb-mini');
    OS.$('#mnav').onclick = () => document.body.classList.toggle('nav-open');
    OS.$('#scrim').onclick = () => document.body.classList.remove('nav-open');
    OS.$('#gsearch').onclick = () => OS.palette();
    OS.$('#acct').onclick = e => accountMenu(e.currentTarget);
    OS.$('#bell').onclick = e => OS.notifPanel(e.currentTarget);
    OS.$('#wsbtn').onclick = e => OS.menu(e.currentTarget, [{ head: 'مساحات العمل' }, { label: ws.name || 'Coffee OS', icon: 'check', on: true }, '-', { label: 'لوحة الموقع العام', icon: 'link', onClick: () => window.open('../admin/', '_blank') }, { label: 'الموقع العام', icon: 'globe', onClick: () => window.open('../', '_blank') }]);
    const qc = OS.$('#qcreate'); if (qc) qc.onclick = e => OS.menu(e.currentTarget, [{ head: 'إضافة سريعة' }, ...OS.activeTypes().map(t => ({ label: t.name, icon: t.icon, onClick: () => OS.quickCreate(t.key) }))]);
    if (!OS._kbd) { OS._kbd = true; document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); OS.palette(); }
    }); }
  };
  function accountMenu(btn) {
    const me = OS.meta.me;
    OS.menu(btn, [{ head: me.email }, { label: 'ملفي الشخصي', icon: 'user', onClick: () => OS.profileDialog() }, { label: 'عملي', icon: 'me', onClick: () => OS.go('#/my') }, ...(OS.prefs ? OS.prefs.menuItems() : []), '-', { label: 'تسجيل الخروج', icon: 'logout', danger: true, onClick: async () => { await OS.sb.auth.signOut(); location.reload(); } }]);
  }
  // floating tooltip for [data-tip] (fixed, so scrolling tables never clip it)
  (() => {
    let tip, cur;
    const hide = () => { cur = null; tip && tip.classList.remove('on'); };
    const show = el => {
      if (!tip) { tip = document.createElement('div'); tip.className = 'ftip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
      cur = el; tip.textContent = el.dataset.tip; tip.classList.remove('on');
      const r = el.getBoundingClientRect(), w = tip.offsetWidth, hh = tip.offsetHeight;
      const x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8), y = r.top - hh - 8 < 8 ? r.bottom + 8 : r.top - hh - 8;
      tip.style.left = x + 'px'; tip.style.top = y + 'px'; requestAnimationFrame(() => cur === el && tip.classList.add('on'));
    };
    document.addEventListener('mouseover', e => { const el = e.target.closest?.('[data-tip]'); if (el && el !== cur) show(el); else if (!el && cur) hide(); });
    document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); el ? show(el) : hide(); });
    ['scroll', 'click', 'focusout'].forEach(k => document.addEventListener(k, hide, true));
  })();

  OS.profileDialog = () => {
    const me = OS.meta.me; let photo = me.avatar_url || '';
    const d = OS.dialog({ title: 'ملفي الشخصي', body: `<div class="pph"><span class="av lg" id="ppv"></span><div class="acts"><label class="btn ghost sm">${OS.icon('upload')}<span>${photo ? 'تغيير الصورة' : 'إضافة صورة'}</span><input type="file" id="ppf" accept="image/png,image/jpeg,image/webp" hidden></label><button type="button" class="btn ghost sm" id="ppx"${photo ? '' : ' hidden'}>إزالة</button></div></div><label class="fld"><span>الاسم</span><input class="inp" id="pn" value="${h(me.name)}"></label><label class="fld"><span>المسمى الوظيفي</span><input class="inp" id="pt" value="${h(me.title)}"></label><p class="muted sm">البريد: ${h(me.email)} · الدور: ${h(OS.meta.role?.name || me.role)}</p>`, foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>' });
    const pv = () => { OS.$('#ppv', d.el).innerHTML = photo ? `<img src="${h(photo)}" alt="">` : h(OS.initials(me)); OS.$('#ppx', d.el).hidden = !photo; OS.$('.pph label span', d.el).textContent = photo ? 'تغيير الصورة' : 'إضافة صورة'; };
    pv();
    OS.$('#ppf', d.el).onchange = async e => { const f = e.target.files[0]; if (!f) return; if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return OS.toast('اختر صورة PNG أو JPG أو WebP', 'bad'); try { photo = await OS.squareImage(f, 256); pv(); } catch (x) { OS.toast('تعذّر قراءة الصورة', 'bad'); } };
    OS.$('#ppx', d.el).onclick = () => { photo = ''; pv(); };
    OS.$('[data-c]', d.el).onclick = () => d.close();
    OS.$('[data-ok]', d.el).onclick = async () => { try { await OS.q(OS.sb.from('os_members').update({ name: OS.$('#pn', d.el).value.trim(), title: OS.$('#pt', d.el).value.trim(), avatar_url: photo }).eq('id', me.id)); await OS.loadMeta(); OS.buildShell(); OS.render(); d.close(); OS.toast('تم الحفظ'); } catch (e) { OS.fail(e); } };
  };

  // ───────── shared bits ─────────
  const ph = (title, sub, actions = '') => `<header class="ph"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="acts">${actions}</div>` : ''}</header>`;
  OS.ph = ph;
  const tabsHtml = (tabs, cur) => `<div class="tabs" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" data-tab="${k}" class="${k === cur ? 'on' : ''}" aria-selected="${k === cur}">${l}${n != null ? ` <small>${n}</small>` : ''}</button>`).join('')}</div>`;
  OS.tabsHtml = tabsHtml;
  const stat = (n, l, href, icon, tone = '') => `<a class="stat ${tone}" href="${href}">${OS.icon(icon)}<b class="num">${n}</b><span>${l}</span></a>`;
  const actRow = a => `<li><span class="tli sm">${OS.icon('clock')}</span><div><header>${a.actor_id ? OS.avatar(a.actor_id, 'xs') + `<b>${h(OS.memberName(a.actor_id))}</b>` : '<b>النظام</b>'}<span>${OS.actText(a)}</span>${a.record_id ? `<a href="#/r/${a.record_id}">${h(a.record_title)}</a>` : ''}<time title="${h(OS.fmt.datetime(a.created_at))}">${OS.fmt.rel(a.created_at)}</time></header></div></li>`;
  OS.actRow = actRow;
  // activity grouped by person: one row each, an arrow opens their history with a soft animation
  const actItem = a => `<li><span class="agd"></span><span class="agt">${OS.actText(a)}${a.record_id ? ` <a href="#/r/${a.record_id}">${h(a.record_title)}</a>` : ''}</span><time title="${h(OS.fmt.datetime(a.created_at))}">${OS.fmt.rel(a.created_at)}</time></li>`;
  function actGroups(acts) {
    const g = new Map();
    acts.forEach(a => { const k = a.actor_id || ''; if (!g.has(k)) g.set(k, []); g.get(k).push(a); });
    return `<ul class="agrp">${[...g].map(([id, list], i) => `<li class="ag">
      <button class="agh" aria-expanded="false" aria-controls="ag${i}">${id ? OS.avatar(id, 'sm') : `<span class="tli sm">${OS.icon('settings')}</span>`}
        <span class="agn"><b>${h(id ? OS.memberName(id) : 'النظام')}</b><small>${OS.actText(list[0])}${list[0].record_title ? ' ' + h(list[0].record_title) : ''}</small></span>
        <span class="agc num">${list.length}</span><time title="${h(OS.fmt.datetime(list[0].created_at))}">${OS.fmt.rel(list[0].created_at)}</time>${OS.icon('chevd', 'sm agi')}</button>
      <div class="agb" id="ag${i}"><div><ol class="agl">${list.map(actItem).join('')}</ol></div></div></li>`).join('')}</ul>`;
  }
  OS.actGroups = actGroups;
  OS.bindActGroups = el => el && el.addEventListener('click', e => {
    const b = e.target.closest('.agh'); if (!b) return;
    const li = b.parentElement, on = !li.classList.contains('open');
    li.classList.toggle('open', on); b.setAttribute('aria-expanded', on);
  });

  // growth chart: daily series built only from real created_at / completed_at data
  const DAY = 864e5;
  const PERIODS = [[7, '7 أيام'], [30, '30 يومًا'], [90, '90 يومًا'], [0, 'كل الأيام']];
  const closedAt = r => OS.isClosed(r) ? new Date(r.completed_at || r.updated_at || r.created_at) : null;
  function series(list, mode, days) {
    const end = new Date(); end.setHours(23, 59, 59, 999);
    if (!days) { const first = list.reduce((m, r) => Math.min(m, +new Date(r.created_at)), Date.now()); days = Math.min(365, Math.max(7, Math.ceil((end - first) / DAY))); }
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const t = new Date(end - i * DAY), t0 = new Date(t - DAY);
      const v = list.filter(r => new Date(r.created_at) <= t && (mode !== 'open' || !(closedAt(r) && closedAt(r) <= t))).length;
      out.push({ t, v, add: list.filter(r => { const c = new Date(r.created_at); return c <= t && c > t0; }).length });
    }
    return out;
  }
  function chart(pts) {
    const W = 300, H = 100, top = 10, bot = 4, max = Math.max(...pts.map(p => p.v)), n = pts.length;
    const y = v => max ? top + (1 - v / max) * (H - top - bot) : H - bot;
    const xy = pts.map((p, i) => [n > 1 ? i / (n - 1) * W : W / 2, y(p.v)]);
    // monotone cubic (no overshoot): smooth like a chart, never shows values that did not happen
    const dx = [], sl = [], m = [];
    for (let i = 0; i < n - 1; i++) { dx.push(xy[i + 1][0] - xy[i][0]); sl.push((xy[i + 1][1] - xy[i][1]) / dx[i]); }
    for (let i = 0; i < n; i++) m.push(i === 0 ? sl[0] || 0 : i === n - 1 ? sl[n - 2] : sl[i - 1] * sl[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / sl[i - 1] + (dx[i] + 2 * dx[i - 1]) / sl[i]));
    const f = v => v.toFixed(1);
    let d = `M${f(xy[0][0])},${f(xy[0][1])}`;
    for (let i = 0; i < n - 1; i++) { const [x0, y0] = xy[i], [x1, y1] = xy[i + 1], k = dx[i] / 3; d += ` C${f(x0 + k)},${f(y0 + m[i] * k)} ${f(x1 - k)},${f(y1 - m[i + 1] * k)} ${f(x1)},${f(y1)}`; }
    return { xy, W, H, svg: `<svg class="gch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path class="ga" d="${d} L${W},${H} L0,${H}Z" fill="url(#gfill)"/><path class="gl" d="${d}"/></svg>` };
  }
  // KPI card with an interactive growth chart and its own period picker
  function kpiCard(o) {
    const days = OS.local.get('kpi-days-' + o.t, o.days ?? 30);
    return `<div class="kpi ${o.tone || ''}" data-kpi="${o.t}"${o.href ? ` data-href="${o.href}"` : ''}>
      <div class="kh"><span class="kic">${o.iconHtml || OS.icon(o.icon)}</span><span class="kl">${o.label}</span>${o.href ? `<a class="kgo" href="${o.href}" aria-label="عرض الكل">${OS.icon('chev', 'sm flip')}</a>` : ''}</div>
      <div class="kbx"><div class="kvx"><b class="kn num">${o.n == null ? '—' : OS.fmt.num(o.n)}</b><label class="kper">${OS.icon('calendar', 'sm')}<select aria-label="الفترة">${(o.periods || PERIODS).map(([v, l]) => `<option value="${v}"${v === days ? ' selected' : ''}>${l}</option>`).join('')}</select>${OS.icon('chevd', 'sm')}</label></div>
      <div class="kch" tabindex="0" aria-label="${h(o.label)}"></div></div></div>`;
  }
  function bindKpi(card, o) {
    const box = OS.$('.kch', card), sel = OS.$('select', card);
    const draw = () => {
      const days = +sel.value, pts = o.pts ? o.pts(days) : series(o.list, o.mode, days);
      if (o.pts) { const nb = OS.$('.kn', card), n = o.num(days, pts); nb.textContent = n == null ? '—' : OS.fmt.num(n); }
      if (!pts.length) { box.innerHTML = `<div class="kpl kempty">لا توجد بيانات في هذه الفترة</div><span class="ksub">${o.sub ? o.sub(days, pts) : ''}</span>`; return; }
      const c = chart(pts), last = pts[pts.length - 1].v, delta = last - pts[0].v;
      const sub = o.sub ? o.sub(days, pts) : (delta ? `<span class="${delta > 0 ? 'kup' : 'kdn'}">${delta > 0 ? '+' : ''}${delta}</span> خلال الفترة` : 'دون تغيير خلال الفترة');
      box.innerHTML = `<div class="kpl">${c.svg}<span class="gdot" hidden></span><span class="gtip" hidden></span></div><span class="ksub">${sub}</span>`;
      const dot = OS.$('.gdot', box), tip = OS.$('.gtip', box), svg = OS.$('svg', box), pl = OS.$('.kpl', box);
      const show = i => {
        const p = pts[i], [x, yv] = c.xy[i], lx = x / c.W * 100, ty = yv / c.H * 100;
        dot.hidden = tip.hidden = false; dot.style.left = lx + '%'; dot.style.top = ty + '%';
        tip.innerHTML = `<time>${h(OS.fmt.date(p.t))}</time><b>${o.unit}: <span class="num">${OS.fmt.num(p.v)}</span></b>${p.note ? `<small>${h(p.note)}</small>` : p.add ? `<small><span class="num">+${p.add}</span> جديد في هذا اليوم</small>` : ''}`;
        tip.style.top = ty + '%'; tip.style.left = lx + '%'; tip.style.setProperty('--tx', lx > 70 ? '-88%' : lx < 30 ? '-12%' : '-50%'); tip.style.setProperty('--ax', lx > 70 ? '88%' : lx < 30 ? '12%' : '50%'); tip.classList.toggle('below', ty < 45);
      };
      const at = e => { const r = svg.getBoundingClientRect(); return Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (pts.length - 1)); };
      pl.onpointermove = e => show(at(e));
      box.onpointerleave = box.onblur = () => { dot.hidden = tip.hidden = true; };
      let ki = pts.length - 1;
      box.onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); ki = Math.min(pts.length - 1, Math.max(0, ki + (e.key === 'ArrowRight' ? 1 : -1))); show(ki); };
      box.onfocus = () => show(ki);
    };
    sel.onchange = () => { OS.local.set('kpi-days-' + o.t, +sel.value); draw(); };
    card.onclick = e => { if (o.href && !e.target.closest('select,label,a,.kch')) OS.go(o.href); };
    draw();
    return { draw, set: v => { sel.value = v; draw(); } };
  }
  OS.kpi = { card: kpiCard, bind: bindKpi, periods: PERIODS };

  // ───────── overview ─────────
  R.overview = async page => {
    await OS.store.ensure(['product', 'company', 'sourcing', 'quotation', 'task', 'request']);
    const L = t => OS.store.list(t), open = t => L(t).filter(r => !OS.isClosed(r));
    const me = OS.meta.me, tasks = open('task'), late = tasks.filter(OS.isOverdue), mine = tasks.filter(t => t.owner_id === me.id).sort(OS.by(t => t.due_at || '9999'));
    const acts = await OS.activity.recent(80).catch(() => []);
    const hour = new Date().getHours();
    const stages = OS.statusesOf('sourcing'), src = open('sourcing');
    const dateTxt = new Date().toLocaleDateString(OS.locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const tipOff = OS.local.get('tip-k', false);
    const kpis = [
      { t: 'product', list: L('product'), mode: 'total', unit: 'الإجمالي', n: L('product').length, label: 'المنتجات والخدمات', href: '#/catalog', icon: 'box' },
      { t: 'company', list: L('company'), mode: 'total', unit: 'الإجمالي', n: L('company').length, label: 'العلاقات التجارية', href: '#/companies', icon: 'building' },
      { t: 'sourcing', list: L('sourcing'), mode: 'open', unit: 'مفتوحة', n: src.length, label: 'طلبات توريد مفتوحة', href: '#/sourcing', icon: 'route', sub: () => `${open('quotation').length} عرض سعر قيد المراجعة` },
      { t: 'task', list: L('task'), mode: 'open', unit: 'مفتوحة', n: tasks.length, label: 'مهام مفتوحة', href: '#/tasks', icon: 'check', tone: late.length ? 'bad' : '', sub: () => late.length ? `<span class="kdn">${late.length} متأخرة</span>` : 'لا مهام متأخرة' }
    ];
    page.innerHTML = `<header class="ph hello"><div><h1>${hour < 12 ? 'صباح الخير' : 'مساء الخير'}، ${h((me.name || '').trim().split(/\s+/)[0] || (me.email || '').split('@')[0])}</h1><p>هذه صورة سريعة عن عمل الفريق اليوم.</p></div>
        <div class="datechip">${OS.icon('calendar')}<span>${dateTxt}</span></div></header>
      <section class="fstrip" id="fstrip"></section>
      ${OS.home ? `<div class="hgrid"><section class="card hcard" id="hatt"><div class="loading"><span></span></div></section><section class="card hcard" id="hpath"><div class="loading"><span></span></div></section></div>` : ''}
      ${OS.can('create') ? `<section class="qcard"><div class="ch"><h3>الوصول السريع</h3><button class="link sm" data-import>استيراد من Excel</button></div>
        <div class="qrow">${[['product', 'منتج جديد'], ['company', 'شركة أو مورد'], ['sourcing', 'طلب توريد'], ['quotation', 'عرض سعر'], ['task', 'مهمة'], ['request', 'طلب داخلي']].filter(([t]) => OS.type(t)).map(([t, l]) => `<button class="qi" data-new="${t}"><span class="qic">${OS.icon(OS.type(t)?.icon)}</span><span>${l}</span></button>`).join('')}</div></section>` : ''}
      ${!tipOff ? `<div class="tip" id="tip">${OS.icon('info')}<p>اضغط <kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd> في أي مكان للبحث في كل السجلات أو للانتقال بين الصفحات بسرعة. <button class="link" id="tipgo">جرّبه الآن</button></p><button class="tbtn sm" id="tipx" aria-label="إخفاء">${OS.icon('x')}</button></div>` : ''}
      <div class="kpis">${kpis.map(kpiCard).join('')}</div>
      <div class="grid2">
        <section class="card"><div class="ch"><h3>مهامي القادمة</h3><a class="link sm" href="#/my">كل عملي</a></div>
          ${mine.length ? `<ul class="lst">${mine.slice(0, 7).map(t => `<li data-go="${t.id}"><div class="lm"><b>${h(t.title)}</b><span class="sub">${t.due_at ? `<span class="${OS.isOverdue(t) ? 'late' : ''}">${OS.fmt.date(t.due_at)}</span>` : 'بدون موعد'}</span></div><div class="lr">${OS.pill(t.status_id)}</div></li>`).join('')}</ul>` : '<div class="empty sm"><p>لا توجد مهام مسندة إليك.</p></div>'}</section>
        ${OS.home ? `<section class="card"><div class="ch"><h3>الأقسام</h3><a class="link sm" href="#/departments">كل الأقسام</a></div><div class="dgrid one">${OS.myDepts().map(d => deptCard(d, true)).join('') || '<div class="empty sm"><p>لم تُضف إلى أي قسم بعد.</p></div>'}</div></section>`
          : `<section class="card"><div class="ch"><h3>مراحل التوريد</h3><a class="link sm" href="#/sourcing">التوريد</a></div>
          ${src.length ? `<ul class="bars">${stages.map(s => { const n = src.filter(r => r.status_id === s.id).length; return `<li><span>${h(s.name)}</span><i style="--w:${src.length ? n / src.length * 100 : 0}%;--c:${h(s.color)}"></i><b class="num">${n}</b></li>`; }).join('')}</ul>` : '<div class="empty sm"><p>لا توجد طلبات توريد مفتوحة.</p></div>'}</section>`}
      </div>
      ${OS.home ? '' : `<section class="card"><div class="ch"><h3>الأقسام</h3><a class="link sm" href="#/departments">كل الأقسام</a></div><div class="dgrid">${OS.myDepts().map(d => deptCard(d, true)).join('') || '<div class="empty sm"><p>لم تُضف إلى أي قسم بعد.</p></div>'}</div></section>`}
      <section class="card" id="acts"><div class="ch"><h3>آخر النشاط</h3></div>${acts.length ? actGroups(acts) : '<div class="empty sm"><p>لا يوجد نشاط بعد.</p></div>'}</section>`;
    bindCommon(page);
    OS.bindActGroups(OS.$('#acts', page));
    if (OS.flowStrip) OS.flowStrip(OS.$('#fstrip', page)); else OS.$('#fstrip', page)?.remove();
    if (OS.home) { OS.home.attention(OS.$('#hatt', page)); OS.home.pathCard(OS.$('#hpath', page)); }
    kpis.forEach(o => bindKpi(OS.$(`[data-kpi=${o.t}]`, page), o));
    const tx = OS.$('#tipx', page); if (tx) tx.onclick = () => { OS.local.set('tip-k', true); OS.$('#tip', page).remove(); };
    const tg = OS.$('#tipgo', page); if (tg) tg.onclick = () => OS.palette();
  };
  // department card: manager + last sign-in, counts with icons, completion bar and on-time rate
  const WORKT = ['task', 'request', 'sourcing'];
  const deptStats = d => {
    const all = [...OS.store.recs.values()].filter(r => !r.archived_at && r._depts.includes(d.id));
    const work = all.filter(r => WORKT.includes(r.type_key) && !['draft', 'cancelled'].includes(OS.baseOf(r)));
    const done = work.filter(r => OS.baseOf(r) === 'completed'), open = work.filter(r => OS.baseOf(r) !== 'completed');
    const since = Date.now() - 30 * 864e5;
    const recent = done.filter(r => r.completed_at && new Date(r.completed_at) >= since && r.due_at);
    const onTime = recent.filter(r => OS.fmt.dayKey(r.completed_at) <= String(r.due_at).slice(0, 10));
    return { records: all.filter(r => !WORKT.includes(r.type_key)).length, open: open.length, late: open.filter(OS.isOverdue).length,
      pct: work.length ? Math.round(done.length / work.length * 100) : null, done: done.length, total: work.length,
      ontime: recent.length ? Math.round(onTime.length / recent.length * 100) : null };
  };
  const tone = v => v == null ? 'mute' : v >= 75 ? 'ok' : v >= 50 ? 'warn' : 'bad';
  const managersOf = d => { const ids = [d.lead_id, ...OS.meta.deptMembers.filter(x => x.department_id === d.id && x.role === 'manager').map(x => x.member_id)].filter(Boolean); return [...new Set(ids)].map(OS.member).filter(Boolean); };
  const ring = v => { const c = 2 * Math.PI * 20, off = c * (1 - (v || 0) / 100); return `<span class="ring ${tone(v)}" title="نسبة الإنجاز"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle class="v" cx="24" cy="24" r="20" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg><b class="num">${v == null ? '—' : v + '%'}</b></span>`; };
  function deptCard(d, compact) {
    const st = deptStats(d), mg = managersOf(d), lead = mg[0];
    const showSeen = OS.can('manage_team') || OS.can('view_all_departments');
    const seen = lead && showSeen ? (lead.last_seen_at ? `<span title="آخر دخول: ${h(OS.fmt.datetime(lead.last_seen_at))}">${OS.icon('clock', 'sm')}${h(OS.fmt.rel(lead.last_seen_at))}</span>` : `<span class="nil">${lead.user_id ? 'لم يدخل بعد' : 'لم يفعّل حسابه'}</span>`) : '';
    return `<a class="dcard dc3${compact ? ' sm' : ''}" href="#/d/${d.id}" style="--c:${h(d.color)}">
      <span class="dhd">${OS.deptMark(d)}<span class="dnm"><b>${h(d.name)}</b>${d.name_en && !compact ? `<small>${h(d.name_en)}</small>` : ''}</span>${ring(st.pct)}</span>
      <span class="dnums"><span class="o">${OS.icon('check', 'sm')}<b class="num">${st.open}</b> مفتوحة</span>${st.late ? `<span class="l">${OS.icon('clock', 'sm')}<b class="num">${st.late}</b> متأخرة</span>` : ''}<span class="d">${OS.icon('done', 'sm')}<b class="num">${st.done}</b> مكتملة</span></span>
      ${compact ? '' : `<span class="dft">${lead ? `<span class="dwho">${OS.avatar(lead.id, 'xs')}<em>${h(lead.name || lead.email)}${mg.length > 1 ? ` +${mg.length - 1}` : ''}</em>${seen}</span>` : '<span class="dwho nil">بلا مسؤول</span>'}${st.ontime != null ? `<span class="${tone(st.ontime)}t" title="ما اكتمل في موعده خلال 30 يومًا">${st.ontime}% في الموعد</span>` : ''}</span>`}
    </a>`;
  }
  function bindCommon(el) {
    el.addEventListener('click', async e => {
      const n = e.target.closest('[data-new]'); if (n) { const r = await OS.quickCreate(n.dataset.new); if (r) OS.render(); return; }
      if (e.target.closest('[data-import]')) return OS.importWizard();
      if (e.target.closest('a,button,input,select,label')) return;
      const g = e.target.closest('[data-go]'); if (g) OS.go('#/r/' + g.dataset.go);
    });
  }
  OS.bindCommon = bindCommon;

  // ───────── my work ─────────
  R.my = async page => {
    await OS.store.ensure(OS.activeTypes().map(t => t.key));
    const me = OS.meta.me, all = [...OS.store.recs.values()].filter(r => !r.archived_at);
    const tasks = all.filter(r => r.type_key === 'task' && !OS.isClosed(r) && (r.owner_id === me.id || OS.F.arr(r.data?.participants).includes(me.id)));
    const t0 = OS.today(), t1 = new Date(t0); t1.setDate(t1.getDate() + 1); const t7 = new Date(t0); t7.setDate(t7.getDate() + 7);
    const grp = [['متأخرة', tasks.filter(OS.isOverdue), 'bad'], ['اليوم', tasks.filter(t => t.due_at && new Date(t.due_at) >= t0 && new Date(t.due_at) < t1)], ['هذا الأسبوع', tasks.filter(t => t.due_at && new Date(t.due_at) >= t1 && new Date(t.due_at) < t7)], ['لاحقًا', tasks.filter(t => t.due_at && new Date(t.due_at) >= t7)], ['بدون موعد', tasks.filter(t => !t.due_at)]];
    const myDepts = OS.meta.deptMembers.filter(x => x.member_id === me.id).map(x => x.department_id).concat(OS.meta.departments.filter(d => d.lead_id === me.id).map(d => d.id));
    const reqs = all.filter(r => r.type_key === 'request' && !OS.isClosed(r) && (myDepts.includes(r.data?.to_department) || r.owner_id === me.id));
    const fol = all.filter(r => r.type_key === 'company' && r.owner_id === me.id && r.data?.next_followup && new Date(r.data.next_followup) < t7).sort(OS.by(r => r.data.next_followup));
    const owned = all.filter(r => !['task', 'request'].includes(r.type_key) && r.owner_id === me.id && !OS.isClosed(r)).sort(OS.by('updated_at', -1));
    const review = all.filter(r => r.type_key === 'task' && OS.F.arr(r.data?.reviewer).includes(me.id) && /مراجعة/.test(OS.status(r.status_id)?.name || ''));
    const list = (rs, ex = () => '') => `<ul class="lst">${rs.map(t => `<li data-go="${t.id}"><div class="lm"><b>${h(t.title)}</b><span class="sub"><span class="code">${h(t.code)}</span>${ex(t)}</span></div><div class="lr">${OS.pill(t.status_id)}</div></li>`).join('')}</ul>`;
    page.innerHTML = `${ph('عملي', 'كل ما يخصك في مكان واحد')}
      <div class="stats sm">${stat(tasks.length, 'مهمة مفتوحة لي', '#/tasks/mine', 'check')}${stat(grp[0][1].length, 'متأخرة', '#/tasks/late', 'clock', grp[0][1].length ? 'bad' : '')}${stat(reqs.length, 'طلب لأقسامي', '#/operations', 'swap')}${stat(fol.length, 'متابعة مستحقة', '#/companies', 'phone')}</div>
      <div class="grid2">
        <section class="card"><div class="ch"><h3>مهامي</h3>${OS.can('create') ? `<button class="btn sm ghost" data-new="task">${OS.icon('plus')}مهمة</button>` : ''}</div>
          ${tasks.length ? grp.filter(g => g[1].length).map(([l, rs, tone]) => `<h4 class="gh2 ${tone || ''}">${l} <small>${rs.length}</small></h4>${list(rs.sort(OS.by(t => t.due_at || '9')), t => t.due_at ? ' · ' + OS.fmt.date(t.due_at) : '')}`).join('') : '<div class="empty sm"><p>لا توجد مهام مفتوحة لك. 👌</p></div>'}</section>
        <div class="col">
          ${review.length ? `<section class="card"><h3>بانتظار مراجعتك</h3>${list(review)}</section>` : ''}
          <section class="card"><h3>طلبات واردة لأقسامي</h3>${reqs.length ? list(reqs, r => { const f = OS.dept(r.data?.from_department); return f ? ' · من ' + h(f.name) : ''; }) : '<p class="muted sm">لا توجد طلبات مفتوحة.</p>'}</section>
          <section class="card"><h3>متابعات الشركات</h3>${fol.length ? list(fol, r => ' · <span class="' + (new Date(r.data.next_followup) < t0 ? 'late' : '') + '">' + OS.fmt.date(r.data.next_followup) + '</span>') : '<p class="muted sm">لا توجد متابعات خلال الأسبوع.</p>'}</section>
          <section class="card"><h3>سجلات أنا مسؤول عنها</h3>${owned.length ? list(owned.slice(0, 12), r => ' · ' + h(OS.type(r.type_key)?.name || '')) : '<p class="muted sm">لا شيء بعد.</p>'}</section>
        </div>
      </div>`;
    bindCommon(page);
  };

  // ───────── departments ─────────
  R.departments = async page => {
    await OS.store.ensure(['product', 'company', 'sourcing', 'task', 'request']);
    const arch = OS.meta.departments.filter(d => d.archived_at);
    const all = OS.can('view_all_departments');
    page.innerHTML = `${ph('الأقسام', all ? 'كل قسم مساحة عمل مستقلة. السجل الواحد قد يتبع أكثر من قسم.' : 'الأقسام التي تعمل فيها.', OS.can('manage_settings') ? `<button class="btn pri" data-a="add">${OS.icon('plus')}قسم جديد</button><a class="btn ghost" href="#/settings/departments">${OS.icon('settings')}إدارة الأقسام</a>` : '')}
      <div class="dgrid big">${OS.myDepts().map(d => deptCard(d)).join('') || `<div class="empty">${OS.icon('grid')}<h3>لم تُضف إلى أي قسم بعد</h3><p>اطلب من مسؤول الفريق إضافتك إلى قسمك.</p></div>`}</div>
      ${arch.length && OS.can('manage_settings') ? `<details class="more"><summary>أقسام مؤرشفة (${arch.length})</summary><div class="dgrid">${arch.map(d => deptCard(d)).join('')}</div></details>` : ''}`;
    const a = OS.$('[data-a=add]', page); if (a) a.onclick = () => OS.deptDialog();
  };

  R.d = async (page, rt) => {
    const d = OS.dept(rt.args[0]);
    if (!d || !OS.deptVisible(d)) { page.innerHTML = `<div class="empty">${OS.icon('lock')}<h3>القسم غير متاح</h3><p>هذا القسم خاص بأعضائه.</p></div>`; return; }
    await OS.store.ensure(['product', 'company', 'sourcing', 'task', 'request']);
    const inD = r => r._depts.includes(d.id);
    const members = OS.meta.deptMembers.filter(x => x.department_id === d.id);
    const canManage = OS.can('manage_settings') || members.some(m => m.member_id === OS.meta.me.id && m.role === 'manager') || d.lead_id === OS.meta.me.id;
    const ops = OS.meta.ops && OS.ops?.dept;
    if (ops) await OS.store.ensure(['objective', 'workstream', 'responsibility']);
    const tabs = ops ? OS.ops.dept.tabs : [['overview', 'نظرة عامة'], ['categories', 'التصنيفات'], ['products', 'المنتجات'], ['companies', 'الشركات'], ['sourcing', 'التوريد'], ['tasks', 'المهام'], ['operations', 'العمليات'], ['files', 'الملفات'], ['activity', 'النشاط']];
    const more = ops ? OS.ops.dept.more : [];
    // five simple groups; each holds the old tabs as small sub-tabs (old links keep working)
    const soc = OS.social?.tabs(d, canManage) || [];
    const all = [...tabs, ...more, ['activity', 'النشاط'], ...soc].filter((t, i, a) => a.findIndex(x => x[0] === t[0]) === i);
    const has = k => all.some(t => t[0] === k);
    const groups = [['overview', 'نظرة عامة', ['overview', 'activity']], ['social', 'الإعلام', soc.map(t => t[0])], ['plan', 'الخطة', ['plan', 'objectives', 'workstreams', 'plans', 'performance']], ['work', 'العمل', ['tasks', 'operations', 'approvals']], ['team', 'الفريق', ['team']], ['records', 'السجلات', ['sourcing', 'products', 'companies', 'categories', 'sops', 'files']]]
      .map(([g, l, subs]) => [g, l, subs.filter(has)]).filter(g => g[2].length);
    const known = new Set(groups.flatMap(g => g[2])), extra = all.map(t => t[0]).filter(k => !known.has(k));
    if (extra.length) (groups.find(g => g[0] === 'records') || groups[groups.length - 1])[2].push(...extra);
    const SUBL = { overview: 'الملخص', plan: 'الميثاق والخطة', tasks: 'المهام', operations: 'الطلبات الداخلية' };
    const subLabel = k => SUBL[k] || all.find(t => t[0] === k)?.[1] || k;
    const groupOf = k => groups.find(g => g[2].includes(k)) || groups[0];
    let tab = rt.args[1] && groups.some(g => g[0] === rt.args[1] && !has(rt.args[1])) ? groups.find(g => g[0] === rt.args[1])[2][0] : has(rt.args[1]) ? rt.args[1] : 'overview';
    page.innerHTML = `<header class="dhead" style="--c:${h(d.color)}">${OS.deptMark(d, 'lg')}<div><nav class="crumbs"><a href="#/departments">الأقسام</a></nav><h1>${h(d.name)}</h1><p>${h(d.description)}${d.name_en ? ` · <span dir="ltr">${h(d.name_en)}</span>` : ''}</p>
      <div class="rmeta">${d.lead_id ? `<span class="who">${OS.avatar(d.lead_id, 'xs')}المسؤول: ${h(OS.memberName(d.lead_id))}</span>` : ''}<span class="avs">${members.slice(0, 8).map(m => OS.avatar(m.member_id, 'xs')).join('')}</span><span class="tag">${d.access === 'team' ? OS.icon('lock', 'sm') + 'خاص بأعضائه' : 'مرئي للجميع'}</span>${OS.channels(d.channels || {}, ['email', 'whatsapp', 'website'])}${d.archived_at ? '<span class="tag warn">مؤرشف</span>' : ''}</div></div>
      ${canManage ? `<button class="btn ghost" data-a="edit">${OS.icon('edit')}تعديل القسم</button>` : ''}</header>
      ${tabsHtml(groups.map(([g, l]) => [g, l]), groupOf(tab)[0])}<div class="dseg"></div><div class="tabc"></div>`;
    const tc = OS.$('.tabc', page);
    const show = async k => {
      tab = k; history.replaceState(null, '', '#/d/' + d.id + (k === 'overview' ? '' : '/' + k));
      const g = groupOf(k);
      OS.$$('.tabs [data-tab]', page).forEach(b => { const on = b.dataset.tab === g[0]; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      OS.$('.dseg', page).innerHTML = g[2].length > 1 ? `<div class="subtabs" role="tablist">${g[2].map(x => `<button role="tab" data-sub="${x}" class="${x === k ? 'on' : ''}" aria-selected="${x === k}">${h(subLabel(x))}</button>`).join('')}</div>` : '';
      tc.innerHTML = '<div class="loading"><span></span></div>';
      const defs = { depts: [d.id] };
      try {
        if (OS.deptTabs?.[k]) await OS.deptTabs[k](tc, d, { canManage, members, inD, show });
        else if (ops && OS.ops.dept.render[k]) await OS.ops.dept.render[k](tc, d, { canManage, members, inD, show });
        else if (k === 'overview') {
          const rs = [...OS.store.recs.values()].filter(r => !r.archived_at && inD(r));
          const acts = await OS.activity.forDept(d.id).catch(() => []);
          const c = t => rs.filter(r => r.type_key === t).length;
          tc.innerHTML = `<div class="stats sm">${stat(c('product'), 'منتج', `#/d/${d.id}/products`, 'box')}${stat(c('company'), 'شركة', `#/d/${d.id}/companies`, 'building')}${stat(rs.filter(r => r.type_key === 'sourcing' && !OS.isClosed(r)).length, 'توريد مفتوح', `#/d/${d.id}/sourcing`, 'route')}${stat(rs.filter(r => r.type_key === 'task' && !OS.isClosed(r)).length, 'مهمة مفتوحة', `#/d/${d.id}/tasks`, 'check')}${stat(OS.meta.categories.filter(x => x.department_id === d.id && !x.archived_at).length, 'تصنيف', `#/d/${d.id}/categories`, 'folder')}</div>
            <div class="grid2"><section class="card"><h3>الفريق</h3>${members.length ? `<ul class="lst">${members.map(m => `<li><div class="lm"><span class="who">${OS.avatar(m.member_id, 'sm')}<b>${h(OS.memberName(m.member_id))}</b></span></div><div class="lr"><span class="tag">${{ manager: 'مدير القسم', member: 'عضو', viewer: 'مشاهد' }[m.role]}</span></div></li>`).join('')}</ul>` : '<p class="muted sm">لم يُضف أعضاء لهذا القسم بعد.</p>'}</section>
            <section class="card dacts"><h3>آخر النشاط</h3>${acts.length ? actGroups(acts.slice(0, 60)) : '<p class="muted sm">لا يوجد نشاط بعد.</p>'}</section></div>`;
          OS.bindActGroups(OS.$('.dacts', tc));
        }
        else if (k === 'categories') await OS.categoryExplorer(tc, { dept: d.id });
        else if (k === 'products') await OS.collection(tc, { type: 'product', key: 'd:' + d.id + ':product', base: inD, defaults: defs, dept: d.id });
        else if (k === 'companies') await OS.collection(tc, { type: 'company', key: 'd:' + d.id + ':company', base: inD, defaults: defs, dept: d.id });
        else if (k === 'sourcing') await OS.collection(tc, { type: 'sourcing', key: 'd:' + d.id + ':sourcing', base: inD, defaults: defs, dept: d.id, layout: 'kanban' });
        else if (k === 'tasks') await OS.collection(tc, { type: 'task', key: 'd:' + d.id + ':task', base: inD, defaults: defs, dept: d.id, layout: 'kanban' });
        else if (k === 'operations') {
          tc.innerHTML = `<div class="subtabs"><button class="on" data-st="in">واردة إلى القسم</button><button data-st="out">صادرة من القسم</button></div><div class="sc"></div>`;
          const sc = OS.$('.sc', tc);
          const sub = async w => { OS.$$('[data-st]', tc).forEach(b => b.classList.toggle('on', b.dataset.st === w)); await OS.collection(sc, { type: 'request', key: 'd:' + d.id + ':req:' + w, base: r => w === 'in' ? r.data?.to_department === d.id : r.data?.from_department === d.id, defaults: { depts: [d.id], data: w === 'in' ? { to_department: d.id } : { from_department: d.id } }, dept: d.id, layout: 'kanban' }); };
          OS.$('.subtabs', tc).onclick = e => { const b = e.target.closest('[data-st]'); if (b) sub(b.dataset.st); };
          await sub('in');
        }
        else if (k === 'files') await OS.fileList(tc, { dept: d, canEdit: OS.can('create'), refresh: () => show('files') });
        else if (k === 'activity') { const acts = await OS.activity.forDept(d.id); tc.innerHTML = `<section class="card">${acts.length ? `<ol class="tl">${acts.map(actRow).join('')}</ol>` : '<div class="empty sm"><p>لا يوجد نشاط بعد.</p></div>'}</section>`; }
        OS.F.hydrate(tc);
      } catch (e) { console.error(e); tc.innerHTML = `<div class="empty bad"><p>${h(OS.errText(e))}</p></div>`; }
    };
    OS.$('.tabs', page).onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; const g = groups.find(x => x[0] === b.dataset.tab); show(g[2][0]); };
    OS.$('.dseg', page).onclick = e => { const b = e.target.closest('[data-sub]'); if (b) show(b.dataset.sub); };
    const ed = OS.$('[data-a=edit]', page); if (ed) ed.onclick = () => OS.deptDialog(d);
    show(tab);
  };

  // ───────── category explorer ─────────
  R.categories = async (page, rt) => {
    page.innerHTML = ph('مستكشف التصنيفات', 'شجرة غير محدودة العمق لكل قسم. الحقول تُورَّث من التصنيف إلى فروعه.') + '<div class="cx-host"></div>';
    await OS.categoryExplorer(OS.$('.cx-host', page), { selected: rt.args[0] || null });
  };
  OS.categoryExplorer = async (el, { dept = null, selected = null } = {}) => {
    const catTypes = OS.activeTypes().filter(t => t.has_category);
    await OS.store.ensure(catTypes.map(t => t.key));
    const canCat = OS.can('manage_categories');
    let sel = selected && OS.cat(selected) ? selected : null, showArch = false, q = '', open = new Set(OS.local.get('cx-open', [])), ctype = catTypes[0]?.key;
    if (sel) OS.catPath(sel).forEach(c => open.add(c.id));
    if (!dept && sel) dept = null;
    const depts = dept ? [OS.dept(dept)] : OS.activeDepts();
    const counts = new Map(); [...OS.store.recs.values()].forEach(r => { if (r.category_id && !r.archived_at && catTypes.some(t => t.key === r.type_key)) counts.set(r.category_id, (counts.get(r.category_id) || 0) + 1); });
    const subCount = id => OS.catDescendants(id).reduce((n, c) => n + (counts.get(c) || 0), 0);
    el.innerHTML = `<div class="cx"><aside class="cxt card"><div class="cxh"><label class="srch">${OS.icon('search')}<input type="search" placeholder="بحث في التصنيفات" aria-label="بحث في التصنيفات"></label>
      <div class="cxa"><label class="ck sm"><input type="checkbox" data-arch><span>المؤرشف</span></label><button class="link sm" data-a="collapse">طي الكل</button></div></div><div class="cxtree" role="tree"></div></aside><section class="cxc"></section></div>`;
    const tree = OS.$('.cxtree', el), content = OS.$('.cxc', el);
    const node = (c, depth) => {
      const kids = OS.catChildren(c.id, null, showArch), isOpen = open.has(c.id) || !!q;
      const self = !q || OS.norm(c.name + ' ' + c.name_en).includes(OS.norm(q));
      const kidHtml = kids.map(k => node(k, depth + 1)).join('');
      if (!self && !kidHtml) return '';
      return `<div class="cn${c.archived_at ? ' arch' : ''}" role="treeitem" aria-expanded="${kids.length ? isOpen : ''}"><div class="cnr${c.id === sel ? ' on' : ''}" data-c="${c.id}" style="--d:${depth}">
        ${kids.length ? `<button class="tog" data-t="${c.id}" aria-label="${isOpen ? 'طي' : 'توسيع'}">${OS.icon(isOpen ? 'chevd' : 'chev', 'sm')}</button>` : '<span class="tog"></span>'}
        ${OS.icon(c.icon || 'folder', 'sm')}<span class="cnn">${h(c.name)}</span><small>${subCount(c.id) || ''}</small></div>${kids.length && isOpen ? `<div role="group">${kidHtml}</div>` : ''}</div>`;
    };
    const drawTree = () => {
      tree.innerHTML = depts.map(d => `<div class="cxd"><div class="cxdh" style="--c:${h(d.color)}"><span class="dot"></span><b>${h(d.name)}</b>${canCat ? `<button class="btn icon sm ghost" data-root="${d.id}" aria-label="تصنيف جديد في ${h(d.name)}">${OS.icon('plus')}</button>` : ''}</div>
        ${OS.catChildren(null, d.id, showArch).map(c => node(c, 0)).join('') || `<p class="muted sm pad">لا توجد تصنيفات.</p>`}</div>`).join('');
      OS.local.set('cx-open', [...open]);
    };
    const drawContent = async () => {
      const c = OS.cat(sel);
      if (!c) {
        content.innerHTML = `<div class="empty">${OS.icon('folder')}<h3>اختر تصنيفًا</h3><p>اختر تصنيفًا من الشجرة لعرض محتواه وحقوله، أو أنشئ تصنيفًا جديدًا.</p>${canCat ? `<button class="btn pri" data-root="${depts[0]?.id}">${OS.icon('plus')}تصنيف جديد</button>` : ''}</div>`;
        return;
      }
      const path = OS.catPath(c.id), kids = OS.catChildren(c.id, null, showArch), sib = OS.catChildren(c.parent_id, c.department_id);
      const ownF = OS.meta.fields.filter(f => f.category_id === c.id), inh = OS.meta.fields.filter(f => f.category_id && f.category_id !== c.id && path.some(p => p.id === f.category_id) && !f.archived_at);
      content.innerHTML = `<div class="card cxhead">${c.image_url ? `<img class="cximg" src="${h(c.image_url)}" alt="">` : `<span class="dic">${OS.icon(c.icon || 'folder')}</span>`}
        <div><nav class="crumbs"><span>${h(OS.dept(c.department_id)?.name || '')}</span>${path.map(p => `${OS.icon('chev', 'sm')}<button class="link" data-c="${p.id}">${h(p.name)}</button>`).join('')}</nav>
        <h2>${h(c.name)}${c.archived_at ? ' <span class="tag warn">مؤرشف</span>' : ''}</h2>${c.name_en ? `<p class="sub" dir="ltr">${h(c.name_en)}</p>` : ''}${c.description ? `<p>${h(c.description)}</p>` : ''}
        <p class="muted sm">${subCount(c.id)} سجل في هذا التصنيف وفروعه · ${kids.length} تصنيف فرعي</p></div>
        ${canCat ? `<div class="acts"><button class="btn sm pri" data-a="child">${OS.icon('plus')}فرعي</button><button class="btn sm ghost" data-a="edit">${OS.icon('edit')}تعديل</button><button class="btn sm ghost icon" data-a="more" aria-label="المزيد">${OS.icon('more')}</button></div>` : ''}</div>
        ${kids.length ? `<div class="subcats">${kids.map(k => `<button class="subcat${k.archived_at ? ' arch' : ''}" data-c="${k.id}">${OS.icon(k.icon || 'folder')}<b>${h(k.name)}</b><small>${subCount(k.id)}</small></button>`).join('')}</div>` : ''}
        <div class="card"><div class="ch"><h3>الحقول الخاصة بهذا التصنيف</h3>${OS.can('manage_fields') ? `<div class="acts"><button class="btn sm ghost" data-a="field">${OS.icon('plus')}حقل</button></div>` : ''}</div>
          ${ownF.length ? `<ul class="flist">${ownF.sort(OS.by('sort')).map(f => `<li class="${f.archived_at ? 'arch' : ''}"><b>${h(f.label)}</b><span class="tag">${h(OS.F.KINDS[f.kind])}</span>${f.required ? '<span class="tag">مطلوب</span>' : ''}${f.archived_at ? '<span class="tag warn">مؤرشف</span>' : ''}<code>${h(f.key)}</code>${OS.can('manage_fields') ? `<button class="btn icon sm ghost" data-f="${f.id}" aria-label="تعديل">${OS.icon('edit')}</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted sm">لا توجد حقول خاصة. الحقول التي تضيفها هنا تظهر لكل سجل في هذا التصنيف وكل فروعه.</p>'}
          ${inh.length ? `<p class="muted sm">موروثة من التصنيفات الأعلى: ${inh.map(f => h(f.label) + ' <small>(' + h(OS.cat(f.category_id)?.name) + ')</small>').join('، ')}</p>` : ''}</div>
        ${catTypes.length > 1 ? `<div class="subtabs">${catTypes.map(t => `<button data-ct="${t.key}" class="${t.key === ctype ? 'on' : ''}">${h(t.name_plural)}</button>`).join('')}</div>` : ''}<div class="cxrec"></div>`;
      const ids = OS.catDescendants(c.id);
      await OS.collection(OS.$('.cxrec', content), { type: ctype, key: 'cat:' + ctype, base: r => ids.includes(r.category_id), defaults: { category_id: c.id, depts: [c.department_id] }, layouts: ['table', 'gallery', 'list', 'kanban'] });
    };
    const draw = () => { drawTree(); drawContent(); };
    const save = async (patch, id) => { try { const row = await OS.q(OS.sb.from('os_categories').update(patch).eq('id', id).select().single()); Object.assign(OS.cat(id), row); await OS.loadMeta(); draw(); return true; } catch (e) { OS.fail(e); return false; } };
    OS.$('.srch input', el).oninput = OS.debounce(e => { q = e.target.value; drawTree(); }, 150);
    OS.$('[data-arch]', el).onchange = e => { showArch = e.target.checked; draw(); };
    el.addEventListener('click', async e => {
      const t = e.target.closest('[data-t]'); if (t) { e.stopPropagation(); open.has(t.dataset.t) ? open.delete(t.dataset.t) : open.add(t.dataset.t); return drawTree(); }
      const ct = e.target.closest('[data-ct]'); if (ct) { ctype = ct.dataset.ct; return drawContent(); }
      const root = e.target.closest('[data-root]'); if (root) { const c = await OS.catDialog({ department_id: root.dataset.root }); if (c) { sel = c.id; draw(); } return; }
      const fe = e.target.closest('[data-f]'); if (fe) { const f = OS.meta.fields.find(x => x.id === fe.dataset.f); if (await OS.fieldDialog({ field: f })) drawContent(); return; }
      const cc = e.target.closest('[data-c]'); if (cc && !e.target.closest('.cxrec')) { sel = cc.dataset.c; OS.catPath(sel).forEach(x => open.add(x.id)); if (location.hash.startsWith('#/categories')) history.replaceState(null, '', '#/categories/' + sel); return draw(); }
      const a = e.target.closest('[data-a]')?.dataset.a; const c = OS.cat(sel);
      if (a === 'collapse') { open.clear(); return drawTree(); }
      if (!c) return;
      if (a === 'child') { const n = await OS.catDialog({ department_id: c.department_id, parent_id: c.id }); if (n) { open.add(c.id); sel = n.id; draw(); } }
      if (a === 'edit') { if (await OS.catDialog(c)) draw(); }
      if (a === 'field') { if (await OS.fieldDialog({ type_key: ctype, category_id: c.id })) drawContent(); }
      if (a === 'more') {
        const sib = OS.catChildren(c.parent_id, c.department_id), i = sib.findIndex(x => x.id === c.id);
        const swap = async j => { const o = sib[j]; const a1 = c.sort, b1 = o.sort === c.sort ? o.sort + (j > i ? 1 : -1) : o.sort; await save({ sort: b1 }, c.id); await save({ sort: a1 }, o.id); };
        OS.menu(e.target.closest('[data-a]'), [
          { label: 'نقل إلى أعلى', icon: 'up', disabled: i <= 0, onClick: () => swap(i - 1) },
          { label: 'نقل إلى أسفل', icon: 'down', disabled: i >= sib.length - 1, onClick: () => swap(i + 1) },
          { label: 'نقل إلى تصنيف أو قسم آخر', icon: 'move', onClick: () => moveDialog(c) },
          '-', { label: c.archived_at ? 'استعادة التصنيف' : 'أرشفة التصنيف', icon: c.archived_at ? 'restore' : 'archive', onClick: async () => {
            if (!c.archived_at && !await OS.confirm(`أرشفة «${c.name}»؟ السجلات المرتبطة به تبقى كما هي، ويمكن استعادته لاحقًا.`, { ok: 'أرشفة' })) return;
            if (await save({ archived_at: c.archived_at ? null : new Date().toISOString() }, c.id)) OS.toast(c.archived_at ? 'تمت الأرشفة' : 'تمت الاستعادة');
          } }
        ]);
      }
    });
    async function moveDialog(c) {
      const bad = new Set(OS.catDescendants(c.id));
      const opts = OS.activeDepts().map(d => { const out = [`<option value="root:${d.id}">— جذر قسم «${h(d.name)}»</option>`]; const walk = (p, dep) => OS.catChildren(p, d.id).forEach(x => { if (bad.has(x.id)) return; out.push(`<option value="${x.id}">${'  '.repeat(dep + 1)}${h(x.name)}</option>`); walk(x.id, dep + 1); }); walk(null, 0); return `<optgroup label="${h(d.name)}">${out.join('')}</optgroup>`; }).join('');
      const d = OS.dialog({ title: 'نقل «' + c.name + '»', body: `<label class="fld"><span>الوجهة</span><select class="inp sel" id="mv">${opts}</select></label><p class="muted sm">ينتقل التصنيف مع كل فروعه وكل السجلات المرتبطة به. لا يمكن نقله داخل أحد فروعه.</p>`, foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>نقل</button>' });
      OS.$('[data-c]', d.el).onclick = () => d.close();
      OS.$('[data-ok]', d.el).onclick = async () => { const v = OS.$('#mv', d.el).value; const patch = v.startsWith('root:') ? { parent_id: null, department_id: v.slice(5) } : { parent_id: v }; if (await save(patch, c.id)) { d.close(); OS.toast('تم النقل'); } };
    }
    draw();
  };

  OS.iconPicker = (cur) => `<div class="icons" role="radiogroup">${OS.ICONS.map(i => `<label title="${i}"><input type="radio" name="ic" value="${i}"${i === cur ? ' checked' : ''}><span>${OS.icon(i)}</span></label>`).join('')}</div>`;
  OS.catDialog = (c = {}) => new Promise(res => {
    const isNew = !c.id; let done = null;
    const d = OS.dialog({
      title: isNew ? 'تصنيف جديد' + (c.parent_id ? ' داخل «' + (OS.cat(c.parent_id)?.name || '') + '»' : '') : 'تعديل التصنيف',
      body: `<div class="row2"><label class="fld"><span>الاسم</span><input class="inp" id="cn" value="${h(c.name || '')}" required></label><label class="fld"><span>الاسم بالإنجليزية</span><input class="inp" id="ce" dir="ltr" value="${h(c.name_en || '')}"></label></div>
        <label class="fld"><span>الوصف</span><textarea class="inp" id="cd" rows="2">${h(c.description || '')}</textarea></label>
        <label class="fld"><span>رابط صورة (اختياري)</span><input class="inp" id="ci" dir="ltr" value="${h(c.image_url || '')}" placeholder="https://"></label>
        <div class="fld"><span class="lbl">الأيقونة</span>${OS.iconPicker(c.icon || 'folder')}</div>`,
      foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>حفظ</button>', onClose: () => res(done)
    });
    OS.$('[data-c]', d.el).onclick = () => d.close();
    OS.$('[data-ok]', d.el).onclick = async () => {
      const name = OS.$('#cn', d.el).value.trim(); if (!name) return OS.$('#cn', d.el).focus();
      const row = { name, name_en: OS.$('#ce', d.el).value.trim(), description: OS.$('#cd', d.el).value.trim(), image_url: OS.$('#ci', d.el).value.trim(), icon: OS.$('input[name=ic]:checked', d.el)?.value || 'folder' };
      try {
        if (isNew) { row.department_id = c.department_id; row.parent_id = c.parent_id || null; row.sort = OS.catChildren(row.parent_id, row.department_id, true).length; done = await OS.q(OS.sb.from('os_categories').insert(row).select().single()); }
        else done = await OS.q(OS.sb.from('os_categories').update(row).eq('id', c.id).select().single());
        await OS.loadMeta(); d.close(); OS.toast('تم الحفظ');
      } catch (e) { OS.fail(e); }
    };
  });

  // ───────── hubs built on the views engine ─────────
  const hub = (title, sub, tabs, def) => async (page, rt) => {
    let cur = tabs.some(t => t[0] === rt.args[0]) ? rt.args[0] : def;
    page.innerHTML = ph(title, sub) + tabsHtml(tabs.map(t => [t[0], t[1]]), cur) + '<div class="hubnote"></div><div class="tabc"></div>';
    const show = async k => {
      cur = k; history.replaceState(null, '', '#/' + rt.name + (k === def ? '' : '/' + k));
      OS.$$('[data-tab]', page).forEach(b => { b.classList.toggle('on', b.dataset.tab === k); b.setAttribute('aria-selected', b.dataset.tab === k); });
      const t = tabs.find(x => x[0] === k); OS.$('.hubnote', page).innerHTML = t[3] || '';
      const tc = OS.$('.tabc', page); tc.innerHTML = '<div class="loading"><span></span></div>';
      try { if (typeof t[2] === 'function') await t[2](tc); else await OS.collection(tc, t[2]); } catch (e) { console.error(e); tc.innerHTML = `<div class="empty bad"><p>${h(OS.errText(e))}</p></div>`; }
    };
    OS.$('.tabs', page).onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };
    show(cur);
  };
  const me = () => OS.meta.me.id;
  // R.catalog: «الكتالوج» lives in catalog.js
  // R.companies: «العلاقات التجارية» lives in network.js
  R.markets = hub('الأسواق والمصادر', 'أين نعمل، ماذا نعمل في كل سوق، ومن المسؤول، وإلى أين وصل العمل.', [
    ['hub', 'مركز الأسواق', el => OS.marketsHub(el)],
    ['sources', 'المصادر والمنصات', el => sourcesTab(el), `<div class="note">${OS.icon('alert')}<span>المنصات مثل Alibaba و1688 وMade-in-China وGlobal Sources وBaidu وQichacha وWeChat مراجع اختيارية فقط. لا يجمع النظام بياناتها آليًا ولا يرسل رسائل نيابة عنكم.</span></div>`]
  ], 'hub');
  async function sourcesTab(el) {
    el.innerHTML = '<div class="srcbar"></div><div class="sc"></div>';
    await OS.collection(OS.$('.sc', el), { type: 'source', key: 'sources' });
    if (!OS.can('create')) return;
    const known = [['Alibaba', 'https://www.alibaba.com', 'منصة تجارية'], ['1688', 'https://www.1688.com', 'منصة تجارية'], ['Made-in-China', 'https://www.made-in-china.com', 'منصة تجارية'], ['Global Sources', 'https://www.globalsources.com', 'منصة تجارية'], ['Baidu', 'https://www.baidu.com', 'مصدر إخباري'], ['Qichacha', 'https://www.qcc.com', 'دليل شركات'], ['WeChat', 'https://www.wechat.com', 'حساب تجاري']];
    const have = new Set(OS.store.list('source', { archived: true }).map(r => OS.norm(r.title)));
    const left = known.filter(k => !have.has(OS.norm(k[0])));
    if (!left.length) return;
    OS.$('.srcbar', el).innerHTML = `<button class="btn sm ghost">${OS.icon('plus')}إضافة منصات مرجعية معروفة</button>`;
    OS.$('.srcbar button', el).onclick = () => {
      const d = OS.dialog({ title: 'إضافة منصات مرجعية', body: `<p class="muted sm">اختر ما تستخدمونه فعلًا. تُضاف كسجلات مصادر يمكن تعديلها أو أرشفتها.</p><div class="checks col">${left.map((k, i) => `<label class="ck"><input type="checkbox" value="${i}"><span>${h(k[0])} <small dir="ltr">${h(k[1])}</small></span></label>`).join('')}</div>`, foot: '<button class="btn ghost" data-c>إلغاء</button><button class="btn pri" data-ok>إضافة</button>' });
      OS.$('[data-c]', d.el).onclick = () => d.close();
      OS.$('[data-ok]', d.el).onclick = async () => {
        const pick = OS.$$('input:checked', d.el).map(x => left[+x.value]); if (!pick.length) return d.close();
        try { for (const [n, u, k] of pick) await OS.saveRecord({ type_key: 'source', title: n }, { data: { url: u, source_kind: k } }); OS.toast('تمت الإضافة'); d.close(); sourcesTab(el); } catch (e) { OS.fail(e); }
      };
    };
  }
  // R.tasks and R.operations: «المهام» and «العمليات» live in work.js
  R.t = async (page, rt) => {
    const t = OS.type(rt.args[0]);
    if (!t) { page.innerHTML = `<div class="empty"><h3>نوع غير موجود</h3></div>`; return; }
    page.innerHTML = ph(h(t.name_plural), '') + '<div class="tabc"></div>';
    await OS.collection(OS.$('.tabc', page), { type: t.key, key: 't:' + t.key });
  };
})();
