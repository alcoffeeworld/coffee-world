/* عالم القهوة: idea bank, content calendar and organisations (dashboard module). */
(function () {
  const A = window.NewsAPI, sb = A && A.client;
  if (!sb) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = A.esc;
  const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600) };
  const ask = t => new Promise(res => { const d = document.createElement('div'); d.className = 'confirm'; d.innerHTML = `<div><p>${esc(t)}</p><div class="ract"><button class="btn" type="button">نعم، احذف</button><button class="link muted" type="button">إلغاء</button></div></div>`; document.body.appendChild(d); const [y, n] = $$('button', d); y.onclick = () => { d.remove(); res(true) }; n.onclick = () => { d.remove(); res(false) } });

  /* ---------- vocabulary ---------- */
  const STAGES = ['فكرة', 'بحث', 'سكربت', 'إنتاج', 'جاهز', 'منشور'];
  const STAGE_HINT = { 'فكرة': 'فكرة مكتوبة', 'بحث': 'نجمع التفاصيل', 'سكربت': 'نكتب السكربت', 'إنتاج': 'تصوير وتصميم', 'جاهز': 'جاهز للنشر', 'منشور': 'تم' };
  const ICON = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.4 2.6 2.2 4.3 5 4.5"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.2M12 16v-5.5M12 13c0-1.6 1-2.6 2.3-2.6S16.5 11.2 16.5 13v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 4l14 16M19 4 5 20"/></svg>',
    outreach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 12a8 8 0 1 1 3.3 6.5L4 20l1.4-3.4A8 8 0 0 1 4 12z"/><path d="M9 11h6M9 14h4"/></svg>'
  };
  const LI = {
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-3.9A8.2 8.2 0 1 1 8 18.8z"/><path d="M9 8.6c0 3.4 2.9 6.4 6.3 6.4l1-1.5-1.8-1-1 .8a4.4 4.4 0 0 1-2.4-2.4l.8-1-1-1.8z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 7.5H16V4.2h-2c-2.4 0-3.7 1.5-3.7 3.8V10H8v3.2h2.3V20h3.3v-6.8H16l.4-3.2h-2.8V8.4c0-.6.3-.9.9-.9z"/></svg>',
    snapchat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c2.8 0 4.6 2 4.6 4.6v2.2l1.8-.5c.5.1.6.6.1.9l-1.8.9c.6 1.8 2 3.1 3.3 3.5-.3.7-1.4 1-2.5 1.1l-.4 1.3-1.8-.2c-1 .1-1.9 1.4-3.3 1.4s-2.3-1.3-3.3-1.4l-1.8.2-.4-1.3c-1.1-.1-2.2-.4-2.5-1.1 1.3-.4 2.7-1.7 3.3-3.5l-1.8-.9c-.5-.3-.4-.8.1-.9l1.8.5V8.6C7.4 6 9.2 4 12 4z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3.5"/><path d="m10.5 9.5 4 2.5-4 2.5z"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 10.8c-.6-2.6-2.4-3.8-4.6-3.8-3 0-4.9 2.3-4.9 5s1.8 5 5.1 5c2.6 0 4.6-1.4 4.6-3.6 0-1.9-1.7-3-3.9-3-1.9 0-3 .9-3 2.1 0 1.1 1 1.8 2.2 1.8 2.2 0 3.3-1.9 3.1-5.3"/></svg>'
  };
  const SOC = { instagram: ['إنستغرام', 'instagram.com/'], tiktok: ['تيك توك', 'tiktok.com/@'], x: ['إكس', 'x.com/'], facebook: ['فيسبوك', 'facebook.com/'], linkedin: ['لينكدإن', 'linkedin.com/company/'], snapchat: ['سناب شات', 'snapchat.com/add/'], youtube: ['يوتيوب', 'youtube.com/@'], threads: ['ثريدز', 'threads.net/@'] };
  const ic = k => ICON[k] || LI[k] || '';
  const socUrl = (k, v) => /^https?:\/\//i.test(v) ? v : 'https://' + (/^[\w-]+\.[a-z]{2,}\//i.test(v) ? v : SOC[k][1] + v.replace(/^@/, ''));
  const webUrl = v => /^https?:\/\//i.test(v) ? v : 'https://' + v;
  const waUrl = v => 'https://wa.me/' + v.replace(/\D/g, '').replace(/^00/, '');
  function tSocials(t) { const o = Object.assign({}, t.socials || {}); if (t.instagram && !o.instagram) o.instagram = t.instagram; return o }
  function tLinks(t) {
    const L = [];
    if (t.website) L.push(['web', 'الموقع', webUrl(t.website)]);
    const em = t.email || (/@.+\./.test(t.contact || '') ? t.contact : '');
    if (em) L.push(['email', em, 'mailto:' + em]);
    const wa = t.whatsapp || (t.contact && !/@/.test(t.contact) ? t.contact : '');
    if (wa) L.push(['whatsapp', 'واتساب ' + wa, waUrl(wa)]);
    Object.entries(tSocials(t)).forEach(([k, v]) => { if (v && SOC[k]) L.push([k, SOC[k][0] + ' ' + v, socUrl(k, v)]) });
    return L;
  }
  const linkIcons = t => tLinks(t).map(([k, title, href]) => `<a class="lic" data-k="${k}" href="${esc(href)}" target="_blank" rel="noopener" title="${esc(title)}" aria-label="${esc(title)}">${ic(k)}</a>`).join('');
  const logo = (t, cls) => t.logo_url ? `<img class="${cls}" src="${esc(t.logo_url)}" alt="">` : `<span class="${cls} nologo">${esc((t.name || '؟').trim().charAt(0))}</span>`;
  const PLAT = { instagram: ['إنستغرام', '#b5367a'], tiktok: ['تيك توك', '#1f2937'], linkedin: ['لينكدإن', '#0a66c2'], x: ['إكس', '#3f3f46'], outreach: ['تواصل مباشر', '#b84732'] };
  const LIMIT = { x: 280, linkedin: 3000, instagram: 2200, tiktok: 2200 };
  const FORMATS = ['ريل', 'فيديو تيك توك', 'بوست صورة', 'كاروسيل', 'ستوري', 'منشور لينكدإن', 'مقال لينكدإن', 'تغريدة', 'ثريد', 'رسالة تواصل', 'زيارة', 'اتصال'];
  const PILLARS = ['من المنشأ', 'من السوق', 'داخل المقهى', 'قصص الناس', 'تعليمي', 'عروض وأخبار'];
  const KINDS = ['مقهى', 'محمصة', 'شركة', 'مزرعة', 'مورد', 'علامة تجارية', 'فعالية', 'أخرى'];
  const TSTAT = ['للبحث', 'جاهز للتواصل', 'تم التواصل', 'مهتم', 'شريك', 'غير مهتم'];
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const TEMPLATES = {
    'قصة مشروب': { format: 'ريل', hook: 'هذا المشروب ما انولد بالصدفة… خلّينا نوريك كيف يطلع كل يوم.', scenes: [['لقطة قريبة للمكونات على البار', 'كل شي يبدأ من هنا…', 'المكونات', 3], ['الباريستا يحضّر خطوة بخطوة', 'التفصيلة اللي تفرق هي…', 'سر التحضير', 6], ['اللقطة النهائية للكوب', '', 'اسم المشروب', 3], ['أول رشفة وردّة فعل العميل', 'والنتيجة؟', '', 3]], cta: 'جرّبه وقلنا رأيك في التعليقات' },
    'من وراء البار': { format: 'ريل', hook: 'طلب واحد… شوف وش يصير له في دقيقتين وقت الزحمة.', scenes: [['العميل يطلب عند الكاشير', '', 'الساعة 8:00 صباحًا', 3], ['الطلب يوصل للباريستا', 'هنا يبدأ السباق…', '', 4], ['تحضير سريع بلقطات متتابعة', '', '', 6], ['تسليم الطلب بابتسامة', 'وكل هذا في دقيقتين', '', 3]], cta: 'تابعنا لقصص أكثر من وراء البار' },
    'تعريف بمنشأ أو محصول': { format: 'كاروسيل', hook: 'من وين جت قهوتك اليوم؟', scenes: [['خريطة أو علم بلد المنشأ', 'هذا المحصول جاي من…', 'البلد والمنطقة', 3], ['المزرعة والارتفاع', '', 'الارتفاع والسلالة', 3], ['طريقة المعالجة', '', 'مغسولة / طبيعية / عسلية', 3], ['النكهات في الكوب', 'والنتيجة في كوبك…', 'النكهات', 3]], cta: 'احفظ المنشور لما تختار قهوتك الجاية' },
    'معلومة سريعة': { format: 'ريل', hook: 'معلومة عن القهوة أغلب الناس ما يعرفونها:', scenes: [['وجه للكاميرا مع نص كبير', 'هل تعرف إن…', 'السؤال', 3], ['لقطات توضيحية', 'السبب هو…', 'الجواب', 6], ['خلاصة', '', 'الخلاصة بجملة', 3]], cta: 'شاركها مع شخص يحب القهوة' },
    'منشور لينكدإن': { format: 'منشور لينكدإن', hook: 'جملة افتتاحية قوية تلخص الفكرة بسطر واحد.', scenes: [], cta: 'شاركنا رأيك في التعليقات', caption: 'جملة افتتاحية قوية.\n\nالسياق: ما المشكلة أو الملاحظة؟\n\nما تعلمناه:\n• نقطة أولى\n• نقطة ثانية\n• نقطة ثالثة\n\nالخلاصة وسؤال للنقاش.' },
    'رسالة تواصل أولى': { format: 'رسالة تواصل', goal: 'تواصل', hook: '', scenes: [], cta: '', message: 'أهلًا فريق {name}،\n\nمعكم عالم القهوة. تابعنا {name} ولفتنا {detail}.\n\nنشتغل مع المقاهي في {city} على محتوى يحكي قصة المقهى ويوصل للناس القريبين منه، من الفكرة والسكربت إلى التصوير والنشر.\n\nيسعدنا نزوركم ونعرض عليكم فكرة أولية بدون أي التزام. متى يناسبكم؟\n\nمع التحية،\nفريق عالم القهوة' }
  };

  let IDEAS = [], TARGETS = [], PLAN = {}, READY = false, ERR = '';
  let flt = { plat: '', target: '', q: '' }, backTo = null, cur = null, step = 0, calMonth = new Date(), dragId = null;
  const tName = id => (TARGETS.find(t => t.id === id) || {}).name || '';
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fmtDT = s => s ? new Date(s).toLocaleString('ar-EG-u-nu-latn', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  const toLocal = s => { if (!s) return ''; const x = new Date(s); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16) };
  const dots = ps => (ps || []).map(p => PLAT[p] ? `<i class="pd" style="color:${PLAT[p][1]}" title="${PLAT[p][0]}">${ICON[p]}</i>` : '').join('');

  /* Organisation extras (email, WhatsApp, logo, socials) live in their own columns once
     005_target_links.sql has run; until then they are kept as JSON in the private `contact` field. */
  let COLS = true;
  function unpack(t) {
    if (!('socials' in t)) COLS = false;
    if (typeof t.contact === 'string' && t.contact.charAt(0) === '{') {
      try { const x = JSON.parse(t.contact); ['email', 'whatsapp', 'logo_url'].forEach(k => { if (!t[k] && x[k]) t[k] = x[k] }); if (x.socials && !(t.socials && Object.keys(t.socials).length)) t.socials = x.socials } catch (e) { }
      t.contact = '';
    }
    return t;
  }
  async function load() {
    const [t, i, m] = await Promise.all([
      sb.from('targets').select('*').order('name'),
      sb.from('ideas').select('*').order('updated_at', { ascending: false }),
      sb.from('data_meta').select('value').eq('key', 'content_plan').maybeSingle()
    ]);
    if (t.error || i.error) { READY = false; ERR = (t.error || i.error).message; return }
    READY = true; TARGETS = t.data.map(unpack); IDEAS = i.data; PLAN = (m.data && m.data.value) || { instagram: 3, tiktok: 3, linkedin: 2, x: 4, outreach: 5 };
  }
  const missing = el => { el.innerHTML = `<p class="msg bad">جداول بنك الأفكار غير موجودة بعد. شغّل ملف <b>004_content.sql</b> في Supabase.${ERR ? '<br><small>' + esc(ERR) + '</small>' : ''}</p>` };

  async function saveIdea(v, id) {
    const q = id ? sb.from('ideas').update(v).eq('id', id).select('*').single() : sb.from('ideas').insert(v).select('*').single();
    const { data, error } = await q;
    if (error) { toast('تعذّر الحفظ: ' + error.message); return null }
    const k = IDEAS.findIndex(x => x.id === data.id); if (k >= 0) IDEAS[k] = data; else IDEAS.unshift(data);
    return data;
  }

  /* ================= idea bank (board) ================= */
  function renderBank() {
    const el = $('#v-ideas');
    el.innerHTML = `<div class="head"><div><h1>بنك الأفكار</h1><p>اكتب الفكرة بسطر، وكمّلها خطوة خطوة: البحث، السكربت، ثم الكابشن ووقت النشر.</p></div><button class="btn" type="button" id="ibNew">فكرة جديدة</button></div>
      <form class="qadd" id="qadd"><input class="inp" id="qtitle" maxlength="200" placeholder="اكتب فكرة سريعة واضغط Enter…" aria-label="فكرة سريعة"><select class="inp" id="qtarget" aria-label="الجهة"><option value="">بدون جهة</option>${TARGETS.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select><button class="btn" type="submit">إضافة</button></form>
      <div class="ftr2"><div class="tabs" id="pfil"><button type="button" data-p="" class="${flt.plat ? '' : 'on'}">كل المنصات</button>${Object.entries(PLAT).map(([k, v]) => `<button type="button" data-p="${k}" class="${flt.plat === k ? 'on' : ''}">${v[0]}</button>`).join('')}</div>
        <select class="inp sm" id="tfil" aria-label="فلترة حسب الجهة"><option value="">كل الجهات</option>${TARGETS.map(t => `<option value="${t.id}"${flt.target === t.id ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
        <input class="inp sm" id="sfil" type="search" placeholder="بحث" value="${esc(flt.q)}" aria-label="بحث في الأفكار"></div>
      <div class="board" id="board"></div>`;
    if (!READY) { missing($('#board')); return }
    renderBoard();
    $('#ibNew').onclick = () => openIdea(null);
    $('#qadd').onsubmit = async e => { e.preventDefault(); const t = $('#qtitle').value.trim(); if (!t) return; const d = await saveIdea({ title: t, target_id: $('#qtarget').value || null }); if (d) { $('#qtitle').value = ''; toast('أضيفت الفكرة'); renderBoard() } };
    $$('#pfil button').forEach(b => b.onclick = () => { flt.plat = b.dataset.p; $$('#pfil button').forEach(x => x.classList.toggle('on', x === b)); renderBoard() });
    $('#tfil').onchange = e => { flt.target = e.target.value; renderBoard() };
    $('#sfil').oninput = e => { flt.q = e.target.value.trim(); renderBoard() };
  }
  function filtered() {
    return IDEAS.filter(i => (!flt.plat || (i.platforms || []).includes(flt.plat)) && (!flt.target || i.target_id === flt.target) && (!flt.q || (i.title + ' ' + i.research + ' ' + i.caption).includes(flt.q)));
  }
  function card(i) {
    const steps = [i.title, i.research || i.refs.length, i.hook || (i.scenes || []).length || i.message, i.caption || i.scheduled_at].filter(Boolean).length;
    return `<article class="icard p${i.priority}" draggable="true" data-i="${i.id}">
      <div class="it">${i.goal === 'تواصل' ? '<span class="goal">تواصل</span>' : ''}<b>${esc(i.title)}</b></div>
      ${i.target_id ? `<span class="tg">${esc(tName(i.target_id))}</span>` : ''}
      <div class="im"><span class="pds">${dots(i.platforms)}</span>${i.format ? `<span>${esc(i.format)}</span>` : ''}</div>
      <div class="ib"><span class="prog" title="اكتمال الخطوات"><i style="width:${steps * 25}%"></i></span>${i.scheduled_at ? `<span class="when">${fmtDT(i.scheduled_at)}</span>` : ''}</div>
    </article>`;
  }
  function renderBoard() {
    const list = filtered();
    $('#board').innerHTML = STAGES.map(s => { const its = list.filter(i => i.stage === s); return `<section class="col" data-s="${s}"><header><b>${s}</b><span>${its.length}</span><small>${STAGE_HINT[s]}</small></header><div class="drop">${its.map(card).join('') || '<p class="none">اسحب فكرة هنا</p>'}</div></section>` }).join('');
    $$('#board .icard').forEach(c => {
      c.onclick = () => openIdea(c.dataset.i);
      c.ondragstart = e => { dragId = c.dataset.i; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move' };
      c.ondragend = () => { c.classList.remove('drag'); $$('#board .col').forEach(x => x.classList.remove('over')) };
    });
    $$('#board .col').forEach(col => {
      col.ondragover = e => { e.preventDefault(); col.classList.add('over') };
      col.ondragleave = () => col.classList.remove('over');
      col.ondrop = async e => { e.preventDefault(); col.classList.remove('over'); const i = IDEAS.find(x => x.id === dragId); if (!i || i.stage === col.dataset.s) return; i.stage = col.dataset.s; renderBoard(); await saveIdea({ stage: col.dataset.s }, i.id) };
    });
  }

  /* ================= idea editor: a guided sequence ================= */
  const STEPS = ['الفكرة', 'البحث والتفاصيل', 'السكربت', 'النشر'];
  const LAST = STEPS.length - 1;
  function openIdea(id, preset) {
    const base = { title: '', goal: 'محتوى', target_id: null, stage: 'فكرة', pillar: '', format: '', platforms: [], priority: 2, angle: '', research: '', refs: [], hook: '', scenes: [], cta: '', caption: '', hashtags: '', message: '', scheduled_at: null, published_url: '' };
    cur = id ? JSON.parse(JSON.stringify(IDEAS.find(i => i.id === id))) : Object.assign(base, preset || {});
    step = 0; window.__showView('idea'); renderIdea();
  }
  function collect() {
    const v = k => { const e = $('#ie-' + k); return e ? e.value : undefined };
    if (step === 0) {
      Object.assign(cur, { title: v('title').trim(), goal: $('[name=ie-goal]:checked').value, target_id: v('target') || null, pillar: v('pillar'), format: v('format'), priority: +v('priority'), angle: v('angle'), platforms: $$('[name=ie-plat]:checked').map(x => x.value) });
    } else if (step === 1) {
      cur.research = v('research'); if ($('#rf-url') && $('#rf-url').value.trim()) addRef();
    } else if (step === 2) {
      cur.hook = v('hook') ?? cur.hook; cur.cta = v('cta') ?? cur.cta; if ($('#ie-message')) cur.message = v('message');
      cur.scenes = $$('#scenes .srow').map(r => ({ shot: $('[data-f=shot]', r).value, voice: $('[data-f=voice]', r).value, onscreen: $('[data-f=onscreen]', r).value, secs: +$('[data-f=secs]', r).value || 0 })).filter(s => s.shot || s.voice || s.onscreen);
    } else if (step === 3) {
      cur.caption = v('caption'); cur.hashtags = v('hashtags');
      const d = v('date'), t = v('time') || '10:00'; cur.scheduled_at = d ? new Date(d + 'T' + t).toISOString() : null;
    }
  }
  function renderIdea() {
    const i = cur, el = $('#v-idea');
    const tgt = TARGETS.find(t => t.id === i.target_id);
    const stepper = STEPS.map((s, k) => `<button type="button" class="${k === step ? 'on' : ''}${doneStep(k) ? ' done' : ''}" data-k="${k}"><span>${k + 1}</span>${s}</button>`).join('');
    let body = '';
    if (step === 0) body = `
      <div class="fld"><label for="ie-title">الفكرة *</label><input class="inp big" id="ie-title" value="${esc(i.title)}" maxlength="200" placeholder="مثال: قصة أول كوب في فرع المقهى الجديد"></div>
      <div class="grid2">
        <div class="fld"><label>الهدف</label><div class="radio"><label><input type="radio" name="ie-goal" value="محتوى"${i.goal !== 'تواصل' ? ' checked' : ''}>محتوى للسوشيال</label><label><input type="radio" name="ie-goal" value="تواصل"${i.goal === 'تواصل' ? ' checked' : ''}>تواصل مع جهة</label></div></div>
        <div class="fld"><label for="ie-target">الجهة</label><div class="row2"><select class="inp" id="ie-target"><option value="">بدون جهة</option>${TARGETS.map(t => `<option value="${t.id}"${t.id === i.target_id ? ' selected' : ''}>${esc(t.name)} · ${esc(t.kind)}</option>`).join('')}</select><button class="link" type="button" id="ie-newt">جهة جديدة</button></div></div>
        <div class="fld"><label for="ie-pillar">محور المحتوى</label><select class="inp" id="ie-pillar"><option value="">اختر</option>${PILLARS.map(p => `<option${p === i.pillar ? ' selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="fld"><label for="ie-format">الشكل</label><select class="inp" id="ie-format"><option value="">اختر</option>${FORMATS.map(p => `<option${p === i.format ? ' selected' : ''}>${p}</option>`).join('')}</select></div>
      </div>
      <div class="fld"><label>المنصات</label><div class="plats">${Object.entries(PLAT).map(([k, v]) => `<label class="pl"><input type="checkbox" name="ie-plat" value="${k}"${(i.platforms || []).includes(k) ? ' checked' : ''}><i style="color:${v[1]}">${ICON[k]}</i>${v[0]}</label>`).join('')}</div></div>
      <div class="grid2"><div class="fld"><label for="ie-angle">الزاوية: ليش الفكرة مهمة؟</label><textarea class="inp" id="ie-angle" rows="3" placeholder="وش اللي يخلي الناس يتوقفون عندها؟">${esc(i.angle)}</textarea></div>
        <div class="fld"><label for="ie-priority">الأولوية</label><select class="inp" id="ie-priority"><option value="1"${i.priority === 1 ? ' selected' : ''}>عالية</option><option value="2"${i.priority === 2 ? ' selected' : ''}>متوسطة</option><option value="3"${i.priority === 3 ? ' selected' : ''}>منخفضة</option></select></div></div>`;
    if (step === 1) body = `
      ${tgt ? `<div class="tcard">${logo(tgt, 'tlogo')}<b>${esc(tgt.name)}</b><span>${esc([tgt.kind, tgt.city, tgt.country].filter(Boolean).join(' · '))}</span><span class="lics">${linkIcons(tgt)}</span>${tgt.notes ? `<p>${esc(tgt.notes)}</p>` : ''}</div>` : ''}
      <div class="fld"><label for="ie-research">التفاصيل والمعلومات</label><textarea class="inp" id="ie-research" rows="12" placeholder="اكتب كل اللي تعرفه عن الفكرة: معلومات عن الجهة، أرقام، أسماء المنتجات، أشخاص نصورهم، ملاحظات من الزيارة…">${esc(i.research)}</textarea><small>ابدأ كل نقطة بسطر جديد. تقدر ترجع وتضيف في أي وقت.</small></div>
      <div class="fld"><label for="rf-name">روابط ومراجع</label>
        <div class="refadd"><input class="inp" id="rf-name" placeholder="اسم الرابط"><input class="inp" id="rf-url" dir="ltr" placeholder="https://"><button class="btn sm" type="button" id="rfadd">إضافة</button><button class="link muted" type="button" id="rfcan" hidden>إلغاء</button></div>
        <ul class="reflist" id="reflist"></ul></div>`;
    if (step === 2) {
      const total = (i.scenes || []).reduce((a, s) => a + (+s.secs || 0), 0);
      body = `<div class="tpl"><span>ابدأ من قالب:</span>${Object.keys(TEMPLATES).map(k => `<button class="link" type="button" data-t="${k}">${k}</button>`).join('')}</div>
      ${i.goal === 'تواصل' ? `<div class="fld"><label for="ie-message">رسالة التواصل</label><textarea class="inp" id="ie-message" rows="12">${esc(i.message)}</textarea><div class="row2"><small>${i.message.length} حرف</small><button class="link" type="button" id="cpymsg">نسخ الرسالة</button></div></div>` : ''}
      <div class="fld"><label for="ie-hook">الافتتاحية (أول 3 ثواني)</label><input class="inp" id="ie-hook" value="${esc(i.hook)}" placeholder="جملة توقف المشاهد عن التمرير"></div>
      <div class="fld"><label>المشاهد</label>
        <div class="stbl"><div class="shead"><span>#</span><span>اللقطة</span><span>الكلام / الصوت</span><span>النص على الشاشة</span><span>ث</span><span></span></div>
        <div id="scenes">${(i.scenes.length ? i.scenes : [{}]).map((s, k) => srow(s, k)).join('')}</div></div>
        <div class="row2"><button class="link" type="button" id="addscene">+ مشهد</button><small>المدة التقريبية: <b id="tsecs">${total}</b> ثانية</small></div></div>
      <div class="fld"><label for="ie-cta">الدعوة للتفاعل</label><input class="inp" id="ie-cta" value="${esc(i.cta)}" placeholder="مثال: احفظ المنشور وشاركه"></div>`;
    }
    if (step === 3) { const lw = toLocal(i.scheduled_at); body = `
      <div class="grid2"><div class="fld"><label for="ie-caption">الكابشن</label><textarea class="inp" id="ie-caption" rows="10" placeholder="النص اللي ينشر مع المحتوى">${esc(i.caption)}</textarea><div class="counts" id="counts"></div></div>
      <div class="fld"><label>معاينة</label><div class="cpv" id="pv"></div></div></div>
      <div class="fld"><label for="ie-hashtags">الهاشتاقات</label><input class="inp" id="ie-hashtags" value="${esc(i.hashtags)}" placeholder="#قهوة_مختصة #مقاهي_الرياض"></div>
      <div class="fld"><label for="ie-date">وقت النشر</label><div class="whenrow"><input class="inp" id="ie-date" type="date" dir="ltr" value="${lw.slice(0, 10)}" aria-label="اليوم"><input class="inp" id="ie-time" type="time" dir="ltr" value="${lw.slice(11, 16)}" aria-label="الساعة"><button class="link muted" type="button" id="ie-clr">بدون موعد</button></div><small>تظهر الفكرة في التقويم بهذا اليوم والساعة.</small></div>`; }
    el.innerHTML = `<div class="head"><div><button class="link muted" type="button" id="ieBack">← بنك الأفكار</button><h1>${esc(i.title) || 'فكرة جديدة'}</h1></div><div class="ract">${i.id ? '<button class="link danger" type="button" id="ieDel">حذف</button>' : ''}<button class="btn" type="button" id="ieSave">حفظ</button></div></div>
      <nav class="stepper" aria-label="خطوات الفكرة">${stepper}</nav>
      <div class="ecard">${body}<div class="enav">${step > 0 ? '<button class="link muted" type="button" id="iePrev">السابق</button>' : '<span></span>'}${step < LAST ? `<button class="btn" type="button" id="ieNext">التالي: ${STEPS[step + 1]}</button>` : '<button class="btn" type="button" id="ieDone">حفظ وإغلاق</button>'}</div></div>`;
    bindIdea();
  }
  function doneStep(k) { const i = cur; return [i.title, i.research || (i.refs || []).length, i.hook || (i.scenes || []).length || i.message, i.caption || i.scheduled_at][k] ? true : false }
  const srow = (s, k) => `<div class="srow"><span class="n">${k + 1}</span><textarea class="inp" data-f="shot" rows="2" placeholder="وش نصوّر؟">${esc(s.shot || '')}</textarea><textarea class="inp" data-f="voice" rows="2" placeholder="وش ينقال؟">${esc(s.voice || '')}</textarea><textarea class="inp" data-f="onscreen" rows="2" placeholder="نص على الشاشة">${esc(s.onscreen || '')}</textarea><input class="inp" data-f="secs" type="number" min="0" max="120" value="${s.secs || ''}"><div class="sact"><button type="button" class="link muted" data-up aria-label="لفوق">↑</button><button type="button" class="link danger" data-rm aria-label="حذف">×</button></div></div>`;
  function bindIdea() {
    $('#ieBack').onclick = () => { collect(); window.__showView('ideas'); renderBank() };
    $$('.stepper button').forEach(b => b.onclick = () => { collect(); step = +b.dataset.k; renderIdea() });
    const advanceStage = () => { const want = ['فكرة', 'بحث', 'سكربت', 'سكربت'][step]; if (want && STAGES.indexOf(cur.stage) < STAGES.indexOf(want)) cur.stage = want };
    $('#ieNext') && ($('#ieNext').onclick = async () => { collect(); if (step === 0 && !cur.title) { toast('اكتب الفكرة أولًا'); return } step++; advanceStage(); await persist(true); renderIdea() });
    $('#iePrev') && ($('#iePrev').onclick = () => { collect(); step--; renderIdea() });
    $('#ieSave').onclick = async () => { collect(); if (await persist()) renderIdea() };
    $('#ie-clr') && ($('#ie-clr').onclick = () => { $('#ie-date').value = ''; $('#ie-time').value = '' });
    $('#ieDone') && ($('#ieDone').onclick = async () => { collect(); if (cur.caption && cur.scheduled_at && STAGES.indexOf(cur.stage) < STAGES.indexOf('جاهز')) cur.stage = 'جاهز'; if (await persist()) { window.__showView('ideas'); renderBank() } });
    $('#ieDel') && ($('#ieDel').onclick = async () => { if (!await ask(`حذف الفكرة «${cur.title}»؟`)) return; await sb.from('ideas').delete().eq('id', cur.id); IDEAS = IDEAS.filter(x => x.id !== cur.id); window.__showView('ideas'); renderBank() });
    $('#ie-newt') && ($('#ie-newt').onclick = () => { collect(); backTo = { idea: cur, step }; window.__showView('targets'); renderTargets(); tedit = {}; tform() });
    if ($('#reflist')) {
      refEdit = -1; drawRefs();
      $('#rfadd').onclick = addRef; $('#rfcan').onclick = () => { refEdit = -1; resetRef(); drawRefs() };
      ['#rf-name', '#rf-url'].forEach(s => $(s).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addRef() } });
    }
    const recount = () => { const t = $$('[data-f=secs]').reduce((a, i) => a + (+i.value || 0), 0); if ($('#tsecs')) $('#tsecs').textContent = t };
    const bindScenes = () => { $$('#scenes .srow').forEach((r, k) => { $('.n', r).textContent = k + 1; $('[data-rm]', r).onclick = () => { r.remove(); bindScenes(); recount() }; $('[data-up]', r).onclick = () => { const p = r.previousElementSibling; if (p) { r.parentNode.insertBefore(r, p); bindScenes() } }; $('[data-f=secs]', r).oninput = recount }) };
    if ($('#scenes')) { bindScenes(); $('#addscene').onclick = () => { $('#scenes').insertAdjacentHTML('beforeend', srow({}, $$('#scenes .srow').length)); bindScenes() } }
    $$('.tpl [data-t]').forEach(b => b.onclick = () => { collect(); const t = TEMPLATES[b.dataset.t], tg = TARGETS.find(x => x.id === cur.target_id) || {};
      const hasScript = cur.hook || (cur.scenes || []).length || cur.message; if (hasScript && !confirm('القالب بيستبدل الافتتاحية والمشاهد الحالية. متأكد؟')) return;
      Object.assign(cur, { hook: t.hook, scenes: t.scenes.map(s => ({ shot: s[0], voice: s[1], onscreen: s[2], secs: s[3] })), cta: t.cta });
      if (!cur.format) cur.format = t.format; if (t.goal) cur.goal = t.goal; if (t.caption && !cur.caption) cur.caption = t.caption;
      if (t.message) cur.message = t.message.replaceAll('{name}', tg.name || '[اسم الجهة]').replaceAll('{city}', tg.city || '[المدينة]').replaceAll('{detail}', '[تفصيلة لفتتنا عندكم]');
      renderIdea() });
    $('#cpymsg') && ($('#cpymsg').onclick = () => copy($('#ie-message').value));
    if ($('#ie-caption')) { const upd = () => { const t = $('#ie-caption').value + ($('#ie-hashtags').value ? '\n\n' + $('#ie-hashtags').value : ''); const ps = (cur.platforms || []).filter(p => LIMIT[p]); $('#counts').innerHTML = (ps.length ? ps : ['instagram']).map(p => `<span class="${t.length > LIMIT[p] ? 'over' : ''}"><i style="color:${PLAT[p][1]}">${ICON[p]}</i>${t.length} / ${LIMIT[p]}</span>`).join(''); $('#pv').innerHTML = `<div class="pvh"><img src="../assets/coffee/beans/roasted-bean-34.svg" alt=""><b>alcoffeeworld</b></div><p>${esc(t) || '<span class="meta">اكتب الكابشن لتشوف المعاينة</span>'}</p>` }; $('#ie-caption').oninput = upd; $('#ie-hashtags').oninput = upd; upd() }
    $('#cpyall') && ($('#cpyall').onclick = () => copy(fullText(cur)));
  }
  /* reference links: stored as text[]; each item is JSON {name,url} (older items are plain URLs) */
  let refEdit = -1;
  const refOf = x => { if (typeof x === 'string' && x.charAt(0) === '{') { try { const o = JSON.parse(x); return { name: o.name || '', url: o.url || '' } } catch (e) { } } return { name: '', url: String(x || '') } };
  const host = u => { try { return decodeURI(new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, '')) } catch (e) { return u } };
  const hrefOf = u => /^https?:\/\//i.test(u) ? u : 'https://' + u;
  const LINK_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
  const EDIT_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>';
  const DEL_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const COPY_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>';
  function resetRef() { $('#rf-name').value = ''; $('#rf-url').value = ''; $('#rfadd').textContent = 'إضافة'; $('#rfcan').hidden = true }
  function addRef() {
    const url = $('#rf-url').value.trim(), name = $('#rf-name').value.trim();
    if (!url) { $('#rf-url').focus(); return }
    const item = JSON.stringify({ name: name || host(url), url });
    cur.refs = (cur.refs || []).slice(); if (refEdit >= 0) cur.refs[refEdit] = item; else cur.refs.push(item);
    refEdit = -1; resetRef(); drawRefs(); $('#rf-name').focus();
  }
  function drawRefs() {
    const L = $('#reflist'); if (!L) return;
    L.innerHTML = (cur.refs || []).map((x, k) => { const r = refOf(x); return `<li${k === refEdit ? ' class="on"' : ''}><i>${LINK_I}</i><a href="${esc(hrefOf(r.url))}" target="_blank" rel="noopener"><b>${esc(r.name || host(r.url))}</b><small dir="ltr">${esc(host(r.url))}</small></a><button type="button" class="ib" data-rc="${k}" title="نسخ الرابط" aria-label="نسخ الرابط">${COPY_I}</button><button type="button" class="ib" data-re="${k}" title="تعديل" aria-label="تعديل">${EDIT_I}</button><button type="button" class="ib danger" data-rx="${k}" title="حذف" aria-label="حذف">${DEL_I}</button></li>` }).join('');
    $$('[data-rc]', L).forEach(b => b.onclick = () => copy(refOf(cur.refs[+b.dataset.rc]).url));
    $$('[data-re]', L).forEach(b => b.onclick = () => { refEdit = +b.dataset.re; const r = refOf(cur.refs[refEdit]); $('#rf-name').value = r.name; $('#rf-url').value = r.url; $('#rfadd').textContent = 'حفظ'; $('#rfcan').hidden = false; drawRefs(); $('#rf-name').focus() });
    $$('[data-rx]', L).forEach(b => b.onclick = () => { const k = +b.dataset.rx; cur.refs = cur.refs.filter((_, j) => j !== k); if (refEdit === k) { refEdit = -1; resetRef() } else if (refEdit > k) refEdit--; drawRefs() });
  }
  function fullText(i) {
    const sc = (i.scenes || []).map((s, k) => `${k + 1}. ${s.shot}${s.voice ? '\n   الكلام: ' + s.voice : ''}${s.onscreen ? '\n   على الشاشة: ' + s.onscreen : ''}${s.secs ? ' (' + s.secs + ' ث)' : ''}`).join('\n');
    return [`الفكرة: ${i.title}`, i.target_id ? `الجهة: ${tName(i.target_id)}` : '', i.hook ? `\nالافتتاحية: ${i.hook}` : '', sc ? `\nالمشاهد:\n${sc}` : '', i.cta ? `\nالدعوة للتفاعل: ${i.cta}` : '', i.message ? `\nرسالة التواصل:\n${i.message}` : '', i.caption ? `\nالكابشن:\n${i.caption}` : '', i.hashtags ? `\n${i.hashtags}` : ''].filter(Boolean).join('\n');
  }
  function copy(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('تم النسخ')).catch(() => toast('ما قدرنا ننسخ تلقائيًا')) }
  async function persist(quiet) {
    if (!cur.title) { toast('اكتب الفكرة أولًا'); return false }
    const { id, created_at, updated_at, ...v } = cur;
    const d = await saveIdea(v, id); if (!d) return false;
    cur = JSON.parse(JSON.stringify(d)); if (!quiet) toast('تم الحفظ'); return true;
  }

  /* ================= calendar ================= */
  function renderCal() {
    const el = $('#v-calendar');
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    el.innerHTML = `<div class="head"><div><h1>تقويم المحتوى</h1><p>اسحب الأفكار لأي يوم، أو اضغط على يوم لإضافة فكرة فيه.</p></div><div class="calnav"><button class="link muted" type="button" id="cPrev" aria-label="الشهر السابق">→</button><b>${MONTHS[m]} ${y}</b><button class="link muted" type="button" id="cNext" aria-label="الشهر التالي">←</button><button class="link" type="button" id="cToday">اليوم</button></div></div>
      <div class="plan" id="plan"></div>
      <div class="calwrap"><div class="cal" id="cal"></div><aside class="unsched"><h3>بدون موعد</h3><p class="meta">اسحبها للتقويم</p><div id="uns"></div></aside></div>`;
    if (!READY) { missing($('#cal')); return }
    $('#cPrev').onclick = () => { calMonth = new Date(y, m - 1, 1); renderCal() };
    $('#cNext').onclick = () => { calMonth = new Date(y, m + 1, 1); renderCal() };
    $('#cToday').onclick = () => { calMonth = new Date(); renderCal() };
    renderPlan(); renderGrid(y, m); renderUns();
  }
  function weekStart(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const off = (x.getDay() + 1) % 7; x.setDate(x.getDate() - off); return x }
  function renderPlan() {
    const ws = weekStart(new Date()), we = new Date(ws); we.setDate(we.getDate() + 7);
    const inWeek = IDEAS.filter(i => i.scheduled_at && new Date(i.scheduled_at) >= ws && new Date(i.scheduled_at) < we);
    $('#plan').innerHTML = `<span class="ph">خطة هذا الأسبوع</span>${Object.entries(PLAT).map(([k, v]) => { const n = inWeek.filter(i => (i.platforms || []).includes(k)).length, goal = +PLAN[k] || 0; return `<div class="pq"><i style="color:${v[1]}">${ICON[k]}</i><span>${v[0]}</span><b class="${goal && n >= goal ? 'ok' : ''}">${n}<small>/${goal}</small></b><span class="pbar"><i style="width:${goal ? Math.min(100, n / goal * 100) : 0}%;background:${v[1]}"></i></span></div>` }).join('')}<button class="link muted" type="button" id="editPlan">تعديل الخطة</button>`;
    $('#editPlan').onclick = () => {
      $('#plan').innerHTML = `<span class="ph">كم منشور بالأسبوع؟</span>${Object.entries(PLAT).map(([k, v]) => `<label class="pq"><i style="color:${v[1]}">${ICON[k]}</i><span>${v[0]}</span><input class="cin" type="number" min="0" max="50" value="${+PLAN[k] || 0}" data-pk="${k}"></label>`).join('')}<button class="btn" type="button" id="savePlan">حفظ الخطة</button>`;
      $('#savePlan').onclick = async () => { $$('[data-pk]').forEach(i => PLAN[i.dataset.pk] = +i.value || 0); const { error } = await sb.from('data_meta').upsert({ key: 'content_plan', value: PLAN, updated_at: new Date().toISOString() }); if (error) toast('تعذّر الحفظ: ' + error.message); else toast('حُفظت الخطة'); renderPlan() };
    };
  }
  function chip(i) { const c = (PLAT[(i.platforms || [])[0]] || ['', '#8a8273'])[1]; return `<button type="button" class="chip${i.stage === 'منشور' ? ' pub' : ''}" draggable="true" data-i="${i.id}" style="--c:${c}"><span class="pds">${dots(i.platforms)}</span><span class="ct">${esc(i.title)}</span>${i.scheduled_at ? `<small>${new Date(i.scheduled_at).toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' })}</small>` : ''}</button>` }
  function renderGrid(y, m) {
    const first = new Date(y, m, 1), start = weekStart(first), today = dayKey(new Date());
    const byDay = {}; IDEAS.forEach(i => { if (i.scheduled_at) (byDay[dayKey(new Date(i.scheduled_at))] = byDay[dayKey(new Date(i.scheduled_at))] || []).push(i) });
    Object.values(byDay).forEach(a => a.sort((p, q) => new Date(p.scheduled_at) - new Date(q.scheduled_at)));
    let cells = '';
    for (let k = 0; k < 42; k++) {
      const d = new Date(start); d.setDate(start.getDate() + k); const key = dayKey(d), its = byDay[key] || [];
      if (k >= 35 && d.getMonth() !== m) break;
      cells += `<div class="day${d.getMonth() !== m ? ' out' : ''}${key === today ? ' today' : ''}" data-d="${key}"><span class="dn">${d.getDate()}<em>${DAYS[k % 7]}</em></span><div class="its">${its.map(chip).join('')}</div><button type="button" class="addd" aria-label="فكرة في هذا اليوم">+</button></div>`;
    }
    $('#cal').innerHTML = `<div class="dow">${DAYS.map(d => `<span>${d}</span>`).join('')}</div><div class="days">${cells}</div>`;
    bindCal();
  }
  function renderUns() {
    const list = IDEAS.filter(i => !i.scheduled_at && i.stage !== 'منشور');
    $('#uns').innerHTML = list.map(chip).join('') || '<p class="meta">كل الأفكار لها موعد.</p>';
    bindCal();
  }
  function bindCal() {
    $$('#v-calendar .chip').forEach(c => { c.onclick = e => { e.stopPropagation(); openIdea(c.dataset.i) }; c.ondragstart = e => { dragId = c.dataset.i; e.dataTransfer.effectAllowed = 'move' } });
    $$('#v-calendar .day').forEach(d => {
      d.ondragover = e => { e.preventDefault(); d.classList.add('over') };
      d.ondragleave = () => d.classList.remove('over');
      d.ondrop = async e => { e.preventDefault(); d.classList.remove('over'); const i = IDEAS.find(x => x.id === dragId); if (!i) return;
        const old = i.scheduled_at ? new Date(i.scheduled_at) : null, [yy, mm, dd] = d.dataset.d.split('-').map(Number);
        const nd = new Date(yy, mm - 1, dd, old ? old.getHours() : 10, old ? old.getMinutes() : 0);
        i.scheduled_at = nd.toISOString(); renderCal(); await saveIdea({ scheduled_at: i.scheduled_at }, i.id) };
      $('.addd', d).onclick = () => { const [yy, mm, dd] = d.dataset.d.split('-').map(Number); openIdea(null, { scheduled_at: new Date(yy, mm - 1, dd, 10, 0).toISOString() }) };
    });
    const u = $('#uns'); if (u) { u.ondragover = e => e.preventDefault(); u.ondrop = async e => { e.preventDefault(); const i = IDEAS.find(x => x.id === dragId); if (!i || !i.scheduled_at) return; i.scheduled_at = null; renderCal(); await saveIdea({ scheduled_at: null }, i.id) } }
  }

  /* ================= organisations ================= */
  let tedit = null;
  function renderTargets() {
    const el = $('#v-targets');
    el.innerHTML = `<div class="head"><div><h1>الجهات</h1><p>المقاهي والشركات والمحامص اللي نصنع لها محتوى أو نتواصل معها.</p></div><button class="btn" type="button" id="tNew">جهة جديدة</button></div><div id="tform"></div><div class="tblw"><table class="tbl"><thead><tr><th>الجهة</th><th>النوع</th><th>المدينة</th><th>روابط</th><th>الحالة</th><th>الأفكار</th><th></th></tr></thead><tbody id="trows"></tbody></table></div>`;
    if (!READY) { missing($('#trows').parentNode.parentNode); return }
    $('#tNew').onclick = () => { tedit = {}; tform() };
    $('#trows').innerHTML = TARGETS.map(t => { const n = IDEAS.filter(i => i.target_id === t.id).length; return `<tr><td><div class="tname">${logo(t, 'tlogo')}<b>${esc(t.name)}</b></div></td><td>${esc(t.kind)}</td><td>${esc([t.city, t.country].filter(Boolean).join('، '))}</td><td><span class="lics">${linkIcons(t) || '<span class="meta">—</span>'}</span></td><td><select class="inp sm" data-ts="${t.id}">${TSTAT.map(s => `<option${s === t.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td><td><button class="link" data-tf="${t.id}">${n} فكرة</button></td><td><div class="acts"><button class="link" data-ti="${t.id}">فكرة لها</button><button class="link muted" data-te="${t.id}">تعديل</button><button class="link danger" data-td="${t.id}">حذف</button></div></td></tr>` }).join('') || '<tr><td colspan="7" class="empty">ما في جهات بعد. أضف أول مقهى أو شركة.</td></tr>';
    $$('[data-ts]').forEach(s => s.onchange = async () => { const t = TARGETS.find(x => x.id === s.dataset.ts); t.status = s.value; const { error } = await sb.from('targets').update({ status: s.value }).eq('id', t.id); toast(error ? 'تعذّر الحفظ' : 'تم تحديث الحالة') });
    $$('[data-tf]').forEach(b => b.onclick = () => { flt = { plat: '', target: b.dataset.tf, q: '' }; window.__showView('ideas'); renderBank() });
    $$('[data-ti]').forEach(b => b.onclick = () => openIdea(null, { target_id: b.dataset.ti }));
    $$('[data-te]').forEach(b => b.onclick = () => { tedit = TARGETS.find(x => x.id === b.dataset.te); tform() });
    $$('[data-td]').forEach(b => b.onclick = async () => { const t = TARGETS.find(x => x.id === b.dataset.td); if (!await ask(`حذف «${t.name}»؟ الأفكار المرتبطة تبقى بدون جهة.`)) return; await sb.from('targets').delete().eq('id', t.id); TARGETS = TARGETS.filter(x => x.id !== t.id); IDEAS.forEach(i => { if (i.target_id === t.id) i.target_id = null }); renderTargets() });
  }
  function backToIdea(id) {
    const b = backTo; backTo = null; cur = b.idea; step = b.step; if (id) cur.target_id = id;
    window.__showView('idea'); renderIdea();
  }
  function tform() {
    const t = tedit || {};
    let soc = tSocials(t), logoUrl = t.logo_url || '';
    const em0 = t.email || (/@/.test(t.contact || '') ? t.contact : ''), wa0 = t.whatsapp || (t.contact && !/@/.test(t.contact) ? t.contact : '');
    const ifld = (id, k, label, val, ph, type) => `<div class="fld"><label for="${id}">${label}</label><div class="iin"><i>${ic(k)}</i><input class="inp" id="${id}" dir="ltr" type="${type || 'text'}" value="${esc(val || '')}" placeholder="${ph}"></div></div>`;
    $('#tform').innerHTML = `<div class="ecard tf">${backTo ? `<p class="tfback">جهة جديدة للفكرة «${esc(backTo.idea.title || 'فكرة جديدة')}». بعد الحفظ ترجع للفكرة والجهة مختارة.</p>` : ''}
      <div class="tftop"><div class="lup"><div id="lprev"></div><label class="link" for="tf-logo" id="lpick">رفع اللوقو</label><input type="file" id="tf-logo" accept="image/*" hidden><button class="link danger" type="button" id="lrm" hidden>إزالة</button></div>
      <div class="grid3">
      <div class="fld"><label for="tf-name">الاسم *</label><input class="inp" id="tf-name" value="${esc(t.name || '')}"></div>
      <div class="fld"><label for="tf-kind">النوع</label><select class="inp" id="tf-kind">${KINDS.map(k => `<option${k === t.kind ? ' selected' : ''}>${k}</option>`).join('')}</select></div>
      <div class="fld"><label for="tf-status">الحالة</label><select class="inp" id="tf-status">${TSTAT.map(s => `<option${s === t.status ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="fld"><label for="tf-city">المدينة</label><input class="inp" id="tf-city" value="${esc(t.city || '')}"></div>
      <div class="fld"><label for="tf-country">الدولة</label><input class="inp" id="tf-country" value="${esc(t.country || '')}"></div></div></div>
      <h3 class="tfh">التواصل</h3>
      <div class="grid3">${ifld('tf-web', 'web', 'الموقع الإلكتروني', t.website, 'example.com')}${ifld('tf-email', 'email', 'الإيميل', em0, 'name@example.com', 'email')}${ifld('tf-wa', 'whatsapp', 'واتساب', wa0, '+962 7X XXX XXXX', 'tel')}</div>
      <h3 class="tfh">السوشال ميديا</h3>
      <div class="socadd"><div class="dd"><button type="button" class="ddb" id="sdd" aria-haspopup="listbox" aria-expanded="false"><i id="sddi"></i><span id="sddn">اختر المنصة</span><svg class="car" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></button><div class="ddm" id="sddm" role="listbox" hidden></div></div>
        <input class="inp" id="tf-sv" dir="ltr" placeholder="@اسم_الحساب أو الرابط"><button class="btn sm" type="button" id="sadd">إضافة</button><button class="link muted" type="button" id="scan" hidden>إلغاء</button></div>
      <ul class="soclist" id="soclist"></ul>
      <div class="fld"><label for="tf-notes">ملاحظات</label><textarea class="inp" id="tf-notes" rows="3">${esc(t.notes || '')}</textarea></div>
      <div class="ract"><button class="btn" type="button" id="tfSave">حفظ</button><button class="link muted" type="button" id="tfCancel">${backTo ? 'إلغاء والرجوع للفكرة' : 'إلغاء'}</button></div></div>`;
    let sk = '', editing = '';
    const free = () => Object.keys(SOC).filter(k => !(k in soc) || k === editing);
    const pick = k => { sk = k; $('#sddi').innerHTML = k ? ic(k) : ''; $('#sddn').textContent = k ? SOC[k][0] : 'اختر المنصة'; $('#sddm').hidden = true; $('#sdd').setAttribute('aria-expanded', 'false') };
    const resetAdd = () => { editing = ''; $('#tf-sv').value = ''; $('#sadd').textContent = 'إضافة'; $('#scan').hidden = true; pick(free()[0] || '') };
    const drawSoc = () => {
      $('#sddm').innerHTML = free().map(k => `<button type="button" role="option" data-k="${k}"><i>${ic(k)}</i>${SOC[k][0]}</button>`).join('') || '<span class="meta">كل المنصات مضافة</span>';
      $$('#sddm [data-k]').forEach(b => b.onclick = () => { pick(b.dataset.k); $('#tf-sv').focus() });
      $('#soclist').innerHTML = Object.keys(SOC).filter(k => soc[k]).map(k => `<li${k === editing ? ' class="on"' : ''}><i title="${SOC[k][0]}" aria-label="${SOC[k][0]}">${ic(k)}</i><a dir="ltr" href="${esc(socUrl(k, soc[k]))}" target="_blank" rel="noopener">${esc(soc[k])}</a><button type="button" class="ib" data-se="${k}" title="تعديل" aria-label="تعديل"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg></button><button type="button" class="ib danger" data-sx="${k}" title="حذف" aria-label="حذف"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></li>`).join('');
      $$('[data-se]').forEach(b => b.onclick = () => { editing = b.dataset.se; drawSoc(); pick(editing); $('#tf-sv').value = soc[editing]; $('#sadd').textContent = 'حفظ'; $('#scan').hidden = false; $('#tf-sv').focus() });
      $$('[data-sx]').forEach(b => b.onclick = () => { const k = b.dataset.sx; delete soc[k]; const was = editing; if (was === k) editing = ''; drawSoc(); if (!editing) resetAdd() });
    };
    const addSoc = () => {
      const v = $('#tf-sv').value.trim();
      if (!sk) { toast('اختر المنصة'); return } if (!v) { $('#tf-sv').focus(); return }
      if (editing && editing !== sk) delete soc[editing];
      soc[sk] = v; editing = ''; drawSoc(); resetAdd();
    };
    $('#sdd').onclick = () => { const m = $('#sddm'); m.hidden = !m.hidden; $('#sdd').setAttribute('aria-expanded', String(!m.hidden)) };
    document.addEventListener('click', e => { const m = $('#sddm'); if (m && !m.hidden && !e.target.closest('.dd')) { m.hidden = true; $('#sdd').setAttribute('aria-expanded', 'false') } });
    $('#sadd').onclick = addSoc; $('#tf-sv').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addSoc() } };
    $('#scan').onclick = () => { editing = ''; drawSoc(); resetAdd() };
    const drawLogo = () => { $('#lprev').innerHTML = logo({ logo_url: logoUrl, name: $('#tf-name').value }, 'lbig'); $('#lpick').textContent = logoUrl ? 'تغيير اللوقو' : 'رفع اللوقو'; $('#lrm').hidden = !logoUrl };
    $('#tf-name').addEventListener('input', () => { if (!logoUrl) drawLogo() });
    $('#tf-logo').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 3 * 1024 * 1024) { toast('الصورة أكبر من 3 ميجا'); return }
      $('#lpick').textContent = 'نرفع…';
      const path = 'logos/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + ((f.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png');
      const { error } = await sb.storage.from((window.SITE_CONFIG || {}).newsBucket || 'news').upload(path, f, { cacheControl: '31536000', contentType: f.type });
      if (error) { toast('تعذّر رفع اللوقو: ' + error.message); drawLogo(); return }
      logoUrl = sb.storage.from((window.SITE_CONFIG || {}).newsBucket || 'news').getPublicUrl(path).data.publicUrl; drawLogo();
    };
    $('#lrm').onclick = () => { logoUrl = ''; $('#tf-logo').value = ''; drawLogo() };
    drawSoc(); resetAdd(); drawLogo();
    $('#tf-name').focus();
    $('#tfCancel').onclick = () => { tedit = null; if (backTo) { backToIdea(); return } $('#tform').innerHTML = '' };
    $('#tfSave').onclick = async () => {
      if ($('#tf-sv').value.trim() && sk) addSoc(); const socials = {}; Object.entries(soc).forEach(([k, v]) => { if (v) socials[k] = v });
      const email = $('#tf-email').value.trim(), whatsapp = $('#tf-wa').value.trim();
      const base = { name: $('#tf-name').value.trim(), kind: $('#tf-kind').value, status: $('#tf-status').value, city: $('#tf-city').value.trim(), country: $('#tf-country').value.trim(), website: $('#tf-web').value.trim(), instagram: socials.instagram || '', contact: email || whatsapp, notes: $('#tf-notes').value.trim() };
      if (!base.name) { toast('اكتب اسم الجهة'); return }
      const run = v => t.id ? sb.from('targets').update(v).eq('id', t.id).select('*').single() : sb.from('targets').insert(v).select('*').single();
      const extra = { email, whatsapp, logo_url: logoUrl, socials };
      const packed = () => run(Object.assign({}, base, { contact: JSON.stringify(extra) }));
      let { data, error } = COLS ? await run(Object.assign({}, base, extra)) : await packed();
      if (error && COLS && /column|schema cache/i.test(error.message || '')) { COLS = false; ({ data, error } = await packed()) }
      if (!error) data = unpack(data);
      if (error) { toast('تعذّر الحفظ: ' + error.message); return }
      const k = TARGETS.findIndex(x => x.id === data.id); if (k >= 0) TARGETS[k] = data; else TARGETS.push(data);
      tedit = null; toast('حُفظت الجهة'); if (backTo && !t.id) { backToIdea(data.id); return } renderTargets();
    };
  }

  /* ---------- entry point used by the dashboard navigation ---------- */
  window.Content = {
    async open(v) {
      if (!READY) await load();
      backTo = null;
      if (v === 'ideas') renderBank(); else if (v === 'calendar') renderCal(); else if (v === 'targets') renderTargets();
    }
  };
})();
