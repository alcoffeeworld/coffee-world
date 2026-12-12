/* Coffee OS: field engine (23 kinds: input, read, display, compare) */
(function () {
  'use strict';
  const OS = window.OS, h = OS.h;

  const KINDS = {
    text: 'نص قصير', longtext: 'نص طويل', int: 'رقم صحيح', decimal: 'رقم عشري', money: 'مبلغ مالي', percent: 'نسبة مئوية', unit: 'كمية بوحدة قياس',
    date: 'تاريخ', datetime: 'تاريخ ووقت', select: 'اختيار واحد', multiselect: 'اختيارات متعددة', bool: 'نعم / لا',
    url: 'رابط', email: 'بريد إلكتروني', phone: 'هاتف', country: 'دولة', city: 'مدينة',
    images: 'صور', files: 'ملفات', user: 'ربط بمستخدم', product: 'ربط بمنتج', company: 'ربط بشركة', record: 'ربط بسجل', department: 'ربط بقسم'
  };
  const CURRENCIES = ['USD', 'EUR', 'CNY', 'SAR', 'AED', 'JOD', 'EGP', 'KWD', 'QAR', 'OMR', 'BHD', 'TRY', 'GBP', 'JPY', 'ETB', 'BRL', 'COP', 'VND', 'INR', 'IDR', 'KES'];
  const UNITS = ['قطعة', 'كغ', 'طن', 'غرام', 'كرتون', 'كيس', 'لتر', 'متر', 'م²', 'م³', 'حاوية 20', 'حاوية 40', 'طقم', 'وحدة', 'واط', 'كيلوواط', 'فولت', 'ساعة', 'يوم'];
  const COUNTRIES = ['الصين', 'إثيوبيا', 'كولومبيا', 'البرازيل', 'اليمن', 'كينيا', 'فيتنام', 'إندونيسيا', 'الهند', 'بيرو', 'هندوراس', 'غواتيمالا', 'كوستاريكا', 'رواندا', 'بوروندي', 'أوغندا', 'تنزانيا', 'بنما', 'المكسيك', 'السلفادور', 'نيكاراغوا', 'جامايكا',
    'إيطاليا', 'ألمانيا', 'إسبانيا', 'فرنسا', 'هولندا', 'سويسرا', 'المملكة المتحدة', 'تركيا', 'اليابان', 'كوريا الجنوبية', 'تايوان', 'الولايات المتحدة', 'كندا', 'أستراليا',
    'الأردن', 'السعودية', 'الإمارات', 'الكويت', 'قطر', 'البحرين', 'عُمان', 'مصر', 'العراق', 'سوريا', 'لبنان', 'فلسطين', 'المغرب', 'الجزائر', 'تونس', 'ليبيا', 'السودان'];
  const OPS = {
    text: [['has', 'يحتوي'], ['eq', 'يساوي'], ['empty', 'فارغ'], ['full', 'غير فارغ']],
    num: [['eq', '='], ['gt', 'أكبر من'], ['lt', 'أصغر من'], ['empty', 'فارغ'], ['full', 'غير فارغ']],
    date: [['on', 'في يوم'], ['after', 'بعد'], ['before', 'قبل'], ['empty', 'فارغ'], ['full', 'غير فارغ']],
    pick: [['is', 'هو'], ['not', 'ليس'], ['empty', 'فارغ'], ['full', 'غير فارغ']],
    multi: [['has', 'يتضمن'], ['empty', 'فارغ'], ['full', 'غير فارغ']],
    bool: [['yes', 'نعم'], ['no', 'لا']]
  };
  const group = k => ({ int: 'num', decimal: 'num', money: 'num', percent: 'num', unit: 'num', date: 'date', datetime: 'date', select: 'pick', user: 'pick', product: 'pick', company: 'pick', record: 'pick', department: 'pick', multiselect: 'multi', bool: 'bool' })[k] || 'text';
  const isRef = k => ['product', 'company', 'record'].includes(k);
  const refType = f => f.kind === 'record' ? (f.config?.target || null) : f.kind;
  const multi = f => f.kind === 'multiselect' || f.kind === 'images' || f.kind === 'files' || !!f.config?.multi;
  const opts = f => (Array.isArray(f.options) ? f.options : []).map(o => typeof o === 'string' ? o : o.label).filter(Boolean);
  const empty = v => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && ('amount' in v ? v.amount === '' || v.amount == null : 'value' in v ? v.value === '' || v.value == null : !Object.keys(v).length));
  const arr = v => v == null || v === '' ? [] : Array.isArray(v) ? v : [v];

  // a number usable for sorting and filtering
  const num = (f, v) => {
    if (empty(v)) return null;
    if (f.kind === 'money') return Number(v.amount);
    if (f.kind === 'unit') return Number(v.value);
    if (f.kind === 'date' || f.kind === 'datetime') return new Date(v).getTime();
    if (f.kind === 'bool') return v ? 1 : 0;
    return isNaN(v) ? null : Number(v);
  };

  // plain text (export, search, sort)
  const text = (f, v) => {
    if (empty(v)) return '';
    switch (f.kind) {
      case 'money': return OS.fmt.money(v.amount, v.currency);
      case 'unit': return OS.fmt.num(v.value, 3) + ' ' + (v.unit || f.unit || '');
      case 'percent': return OS.fmt.num(v) + '%';
      case 'date': return OS.fmt.date(v);
      case 'datetime': return OS.fmt.datetime(v);
      case 'bool': return v ? 'نعم' : 'لا';
      case 'user': return arr(v).map(OS.memberName).join('، ');
      case 'department': return arr(v).map(id => OS.dept(id)?.name || '').join('، ');
      case 'product': case 'company': case 'record': return arr(v).map(id => OS.recLabel(id) || '').filter(Boolean).join('، ');
      case 'images': case 'files': return arr(v).map(x => x.name || '').join('، ');
      default: return arr(v).join('، ');
    }
  };

  const host = u => { try { return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch { return u; } };
  const href = u => /^https?:\/\//i.test(u) ? u : 'https://' + u;

  // rich display
  const show = (f, v, { compact = false } = {}) => {
    if (empty(v)) return '<span class="nil">—</span>';
    switch (f.kind) {
      case 'longtext': return `<div class="prose">${h(v).replace(/\n/g, '<br>')}</div>`;
      case 'url': return arr(v).map(u => `<a class="ext" href="${h(href(u))}" target="_blank" rel="noopener noreferrer">${OS.icon('link')}${h(host(u))}</a>`).join(' ');
      case 'email': return `<a href="mailto:${h(v)}">${h(v)}</a>`;
      case 'phone': return `<a href="tel:${h(String(v).replace(/[^\d+]/g, ''))}" dir="ltr">${h(v)}</a>`;
      case 'bool': return v ? `<span class="tag ok">نعم</span>` : `<span class="tag">لا</span>`;
      case 'select': return `<span class="tag">${h(v)}</span>`;
      case 'multiselect': return arr(v).map(x => `<span class="tag">${h(x)}</span>`).join(' ');
      case 'user': return arr(v).map(id => `<span class="who">${OS.avatar(id, 'xs')}${compact ? '' : h(OS.memberName(id))}</span>`).join(' ');
      case 'department': return arr(v).map(id => { const d = OS.dept(id); return d ? `<span class="chip" style="--c:${h(d.color)}">${h(d.name)}</span>` : ''; }).join(' ');
      case 'product': case 'company': case 'record': return arr(v).map(id => { const r = OS.store.get(id); return r ? `<a class="ref" href="#/r/${r.id}">${h(r.title)}</a>` : `<span class="nil">سجل غير متاح</span>`; }).join(' ');
      case 'images': return `<div class="thumbs">${arr(v).map(x => `<button type="button" class="thumb" data-open="${h(x.path)}" title="${h(x.name)}"><img data-sp="${h(x.path)}" alt="${h(x.name)}"></button>`).join('')}</div>`;
      case 'files': return arr(v).map(x => `<button type="button" class="fileref" data-open="${h(x.path)}">${OS.icon('file')}${h(x.name)}</button>`).join(' ');
      case 'money': return `<span class="num">${h(OS.fmt.money(v.amount))}</span> <small>${h(v.currency || '')}</small>`;
      case 'int': case 'decimal': case 'percent': case 'unit': return `<span class="num">${h(text(f, v))}</span>`;
      default: return h(text(f, v));
    }
  };

  // signed previews for private images/files inside a container
  const hydrate = root => {
    OS.$$('img[data-sp]', root).forEach(async img => { try { img.src = await OS.files.url(img.dataset.sp); img.removeAttribute('data-sp'); } catch { } });
    OS.$$('[data-open]', root).forEach(b => b.onclick = async e => { e.preventDefault(); e.stopPropagation(); try { window.open(await OS.files.url(b.dataset.open), '_blank', 'noopener'); } catch (er) { OS.fail(er); } });
  };

  // ───────── inputs ─────────
  const id = f => 'f_' + f.key + '_' + Math.random().toString(36).slice(2, 7);
  const input = (f, v, { name } = {}) => {
    const i = id(f), req = f.required ? ' required' : '';
    if (v === undefined && f.default_value != null) v = f.default_value;
    let ctl;
    switch (f.kind) {
      case 'longtext': ctl = `<textarea class="inp" id="${i}" rows="4"${req}>${h(v ?? '')}</textarea>`; break;
      case 'int': ctl = `<input class="inp" id="${i}" type="number" step="1" inputmode="numeric" value="${h(v ?? '')}"${req}>`; break;
      case 'decimal': ctl = `<input class="inp" id="${i}" type="number" step="any" inputmode="decimal" value="${h(v ?? '')}"${req}>`; break;
      case 'percent': ctl = `<div class="affix"><input class="inp" id="${i}" type="number" step="any" min="0" max="1000" value="${h(v ?? '')}"${req}><span>%</span></div>`; break;
      case 'money': {
        const c = v?.currency || f.config?.currency || 'USD';
        ctl = `<div class="pair"><input class="inp" id="${i}" type="number" step="any" inputmode="decimal" value="${h(v?.amount ?? '')}"${req} placeholder="المبلغ"><select class="inp sel" data-part="currency" aria-label="العملة">${CURRENCIES.concat(CURRENCIES.includes(c) ? [] : [c]).map(x => `<option${x === c ? ' selected' : ''}>${x}</option>`).join('')}</select></div>`; break;
      }
      case 'unit': {
        const u = v?.unit || f.unit || '';
        ctl = `<div class="pair"><input class="inp" id="${i}" type="number" step="any" value="${h(v?.value ?? '')}"${req} placeholder="الكمية"><input class="inp" data-part="unit" list="units-dl" value="${h(u)}" placeholder="الوحدة" aria-label="الوحدة"></div>`; break;
      }
      case 'date': ctl = `<input class="inp" id="${i}" type="date" value="${h(v ? String(v).slice(0, 10) : '')}"${req}>`; break;
      case 'datetime': { let s = ''; if (v) { const d = new Date(v); s = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); } ctl = `<input class="inp" id="${i}" type="datetime-local" value="${s}"${req}>`; break; }
      case 'select': ctl = `<select class="inp sel" id="${i}"${req}><option value="">—</option>${opts(f).concat(v && !opts(f).includes(v) ? [v] : []).map(o => `<option${o === v ? ' selected' : ''}>${h(o)}</option>`).join('')}</select>`; break;
      case 'multiselect': ctl = `<div class="checks" id="${i}">${opts(f).concat(arr(v).filter(x => !opts(f).includes(x))).map(o => `<label class="ck"><input type="checkbox" value="${h(o)}"${arr(v).includes(o) ? ' checked' : ''}><span>${h(o)}</span></label>`).join('') || '<span class="nil">لا توجد خيارات. أضفها من إعدادات الحقل</span>'}</div>`; break;
      case 'bool': ctl = `<label class="switch"><input type="checkbox" id="${i}"${v ? ' checked' : ''}><span></span><em>${v ? 'نعم' : 'لا'}</em></label>`; break;
      case 'url': ctl = f.config?.multi ? listInput(i, arr(v), 'https://') : `<input class="inp" id="${i}" type="url" dir="ltr" value="${h(v ?? '')}" placeholder="https://"${req}>`; break;
      case 'email': ctl = `<input class="inp" id="${i}" type="email" dir="ltr" value="${h(v ?? '')}"${req}>`; break;
      case 'phone': ctl = `<input class="inp" id="${i}" type="tel" dir="ltr" value="${h(v ?? '')}"${req}>`; break;
      case 'country': ctl = `<input class="inp" id="${i}" list="countries-dl" value="${h(v ?? '')}"${req}>`; break;
      case 'images': case 'files': ctl = `<div class="up" id="${i}"><input type="hidden" class="fv" value="${h(JSON.stringify(arr(v)))}"><div class="uplist"></div><label class="btn sm ghost">${OS.icon('upload')}<span>${f.kind === 'images' ? 'إضافة صور' : 'إرفاق ملفات'}</span><input type="file" multiple ${f.kind === 'images' ? 'accept="image/*"' : ''} hidden></label></div>`; break;
      case 'user': ctl = f.config?.multi
        ? `<div class="checks" id="${i}">${OS.meta.members.filter(m => m.active || arr(v).includes(m.id)).map(m => `<label class="ck"><input type="checkbox" value="${m.id}"${arr(v).includes(m.id) ? ' checked' : ''}><span>${h(m.name || m.email)}</span></label>`).join('')}</div>`
        : `<select class="inp sel" id="${i}"${req}><option value="">—</option>${OS.meta.members.filter(m => m.active || m.id === v).map(m => `<option value="${m.id}"${m.id === v ? ' selected' : ''}>${h(m.name || m.email)}</option>`).join('')}</select>`; break;
      case 'department': ctl = `<select class="inp sel" id="${i}"${req}><option value="">—</option>${OS.activeDepts().map(d => `<option value="${d.id}"${d.id === v ? ' selected' : ''}>${h(d.name)}</option>`).join('')}</select>`; break;
      case 'product': case 'company': case 'record': ctl = `<div class="refpick" id="${i}" data-type="${h(refType(f) || '')}" data-multi="${multi(f) ? 1 : ''}"><input type="hidden" class="fv" value="${h(JSON.stringify(arr(v)))}"><div class="refs"></div><button type="button" class="btn sm ghost" data-pick>${OS.icon('link')}<span>${multi(f) ? 'إضافة ربط' : 'اختيار'}</span></button></div>`; break;
      default: ctl = `<input class="inp" id="${i}" value="${h(v ?? '')}"${req}>`;
    }
    return `<div class="fld fi" data-key="${h(f.key)}" data-kind="${f.kind}"${name ? ` data-name="${h(name)}"` : ''}>
      <label for="${i}">${h(f.label)}${f.required ? '<b class="req" aria-label="مطلوب">*</b>' : ''}${f.sensitive ? `<span class="lockd" title="معلومة تجارية محمية">${OS.icon('lock')}</span>` : ''}</label>${ctl}${f.description ? `<small>${h(f.description)}</small>` : ''}</div>`;
  };
  const listInput = (i, items, ph) => `<div class="mlist" id="${i}"><input type="hidden" class="fv" value="${h(JSON.stringify(items))}"><div class="mitems"></div><div class="madd"><input class="inp" dir="ltr" placeholder="${h(ph)}"><button type="button" class="btn sm ghost" data-add>${OS.icon('plus')}</button></div></div>`;

  // read a value back from a rendered input
  const read = (f, root) => {
    const w = OS.$(`.fi[data-key="${CSS.escape(f.key)}"]`, root); if (!w) return undefined;
    const el = OS.$('[id^="f_"]', w);
    switch (f.kind) {
      case 'int': return el.value === '' ? null : parseInt(el.value, 10);
      case 'decimal': case 'percent': return el.value === '' ? null : Number(el.value);
      case 'money': return el.value === '' ? null : { amount: Number(el.value), currency: OS.$('[data-part=currency]', w).value };
      case 'unit': return el.value === '' ? null : { value: Number(el.value), unit: OS.$('[data-part=unit]', w).value.trim() };
      case 'datetime': return el.value ? new Date(el.value).toISOString() : null;
      case 'bool': return el.checked;
      case 'multiselect': return OS.$$('input:checked', el).map(x => x.value);
      case 'user': return f.config?.multi ? OS.$$('input:checked', el).map(x => x.value) : el.value || null;
      case 'url': if (f.config?.multi) { const p = OS.$('.madd input', w).value.trim(); const a = JSON.parse(OS.$('.fv', w).value); if (p && !a.includes(p)) a.push(p); return a; } return el.value.trim() || null;
      case 'images': case 'files': return JSON.parse(OS.$('.fv', w).value);
      case 'product': case 'company': case 'record': { const a = JSON.parse(OS.$('.fv', w).value); return multi(f) ? a : (a[0] || null); }
      default: return el.value.trim() === '' ? null : el.value.trim();
    }
  };

  const validate = (f, v) => {
    if (f.required && empty(v)) return `الحقل «${f.label}» مطلوب`;
    if (empty(v)) return null;
    if (f.kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `«${f.label}»: بريد غير صحيح`;
    if (f.kind === 'url') for (const u of arr(v)) if (!/^(https?:\/\/)?[^\s.]+\.[^\s]+$/i.test(u)) return `«${f.label}»: رابط غير صحيح`;
    if (f.kind === 'int' && !Number.isInteger(v)) return `«${f.label}»: يجب أن يكون رقمًا صحيحًا`;
    return null;
  };

  // wire the interactive widgets inside a form
  const bind = root => {
    OS.$$('.switch input', root).forEach(c => c.onchange = () => { c.parentElement.querySelector('em').textContent = c.checked ? 'نعم' : 'لا'; });
    OS.$$('.mlist', root).forEach(w => {
      const fv = OS.$('.fv', w), box = OS.$('.mitems', w), inp = OS.$('.madd input', w);
      const draw = () => { const a = JSON.parse(fv.value); box.innerHTML = a.map((u, k) => `<span class="mi"><a href="${h(href(u))}" target="_blank" rel="noopener noreferrer" dir="ltr">${h(host(u))}</a><button type="button" data-k="${k}" aria-label="حذف">${OS.icon('x')}</button></span>`).join(''); };
      const add = () => { const u = inp.value.trim(); if (!u) return; const a = JSON.parse(fv.value); if (!a.includes(u)) a.push(u); fv.value = JSON.stringify(a); inp.value = ''; draw(); };
      OS.$('[data-add]', w).onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
      box.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const a = JSON.parse(fv.value); a.splice(+b.dataset.k, 1); fv.value = JSON.stringify(a); draw(); };
      draw();
    });
    OS.$$('.up', root).forEach(w => {
      const fv = OS.$('.fv', w), list = OS.$('.uplist', w), file = OS.$('input[type=file]', w), isImg = w.closest('.fi').dataset.kind === 'images';
      const draw = () => {
        const a = JSON.parse(fv.value);
        list.innerHTML = a.map((x, k) => isImg ? `<span class="upi img"><img data-sp="${h(x.path)}" alt=""><button type="button" data-k="${k}" aria-label="حذف">${OS.icon('x')}</button></span>` : `<span class="upi">${OS.icon('file')}<span>${h(x.name)}</span><button type="button" data-k="${k}" aria-label="حذف">${OS.icon('x')}</button></span>`).join('');
        hydrate(list);
      };
      list.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const a = JSON.parse(fv.value); a.splice(+b.dataset.k, 1); fv.value = JSON.stringify(a); draw(); };
      file.onchange = async () => {
        const lab = file.closest('label'); lab.classList.add('busy');
        try {
          for (const fl of file.files) {
            const row = await OS.files.upload(fl, { kind: isImg ? 'صورة' : 'أخرى' });
            const a = JSON.parse(fv.value); a.push({ path: row.path, name: row.name, size: row.size, file_id: row.id }); fv.value = JSON.stringify(a);
          }
          draw();
        } catch (e) { OS.fail(e); } finally { lab.classList.remove('busy'); file.value = ''; }
      };
      draw();
    });
    OS.$$('.refpick', root).forEach(w => {
      const fv = OS.$('.fv', w), box = OS.$('.refs', w), t = w.dataset.type, many = !!w.dataset.multi;
      const draw = () => { const a = JSON.parse(fv.value); box.innerHTML = a.map((rid, k) => `<span class="mi"><a href="#/r/${h(rid)}" target="_blank">${h(OS.recLabel(rid) || 'سجل')}</a><button type="button" data-k="${k}" aria-label="إزالة">${OS.icon('x')}</button></span>`).join(''); OS.$('[data-pick] span', w).textContent = a.length && !many ? 'تغيير' : many ? 'إضافة ربط' : 'اختيار'; };
      box.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); const a = JSON.parse(fv.value); a.splice(+b.dataset.k, 1); fv.value = JSON.stringify(a); draw(); };
      OS.$('[data-pick]', w).onclick = async () => {
        const picked = await OS.pickRecord({ type: t || null, exclude: JSON.parse(fv.value) });
        if (!picked) return;
        const a = many ? JSON.parse(fv.value) : []; if (!a.includes(picked.id)) a.push(picked.id); fv.value = JSON.stringify(a); draw();
      };
      draw();
    });
  };

  // load the record types that a set of fields points to, so titles resolve
  const refTypes = fields => [...new Set(fields.filter(f => isRef(f.kind)).map(refType).filter(Boolean))];

  // shared datalists
  const lists = () => {
    if (OS.$('#countries-dl')) return;
    const d = document.createElement('div'); d.hidden = true;
    d.innerHTML = `<datalist id="countries-dl">${COUNTRIES.map(c => `<option value="${c}">`).join('')}</datalist><datalist id="units-dl">${UNITS.map(c => `<option value="${c}">`).join('')}</datalist>`;
    document.body.append(d);
  };

  OS.F = { KINDS, OPS, CURRENCIES, UNITS, COUNTRIES, group, isRef, refType, multi, opts, empty, arr, num, text, show, input, read, validate, bind, hydrate, refTypes, lists, host, href };
})();
