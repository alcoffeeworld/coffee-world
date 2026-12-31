/* Coffee OS · Quotation / proforma invoice document («عرض السعر» · «فاتورة مبدئية»)
   One A4 page built from the offer: our company (Settings ← مساحة العمل), the customer and their contact,
   the items, totals and terms. Arabic or English. «تحميل PDF» uses the browser's print → Save as PDF,
   so Arabic text stays real text (searchable, sharp) in the file.
   Costs and margins never appear here; the page needs view_costs because it shows our prices. */
(() => {
  const OS = window.OS, h = OS.h, R = OS.routes;
  const arr = v => (v == null || v === '' ? [] : Array.isArray(v) ? v : [v]);
  const Q = OS.quote = {};
  const num = v => v === '' || v == null || isNaN(Number(v)) ? null : Number(v);
  const f2 = v => v == null ? '—' : Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fq = v => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 });
  Q.profile = () => OS.meta.workspace?.profile || {};
  Q.brand = () => Q.profile().name || 'عالم القهوة';
  Q.logo = () => Q.profile().logo || '../assets/coffee/beans/roasted-bean-34.svg';

  const L = {
    ar: {
      q: 'عرض سعر', qEn: 'QUOTATION', pi: 'فاتورة مبدئية', piEn: 'PROFORMA INVOICE', no: 'الرقم', date: 'التاريخ', valid: 'صالح حتى', ref: 'المرجع', by: 'أعدّه',
      from: 'من', to: 'إلى', attn: 'عناية', desc: 'الوصف', qty: 'الكمية', unit: 'الوحدة', price: 'سعر الوحدة', amount: 'المبلغ', sub: 'المجموع', total: 'الإجمالي',
      terms: 'الشروط', inc: 'شروط التسليم', lead: 'مدة التسليم', pay: 'شروط الدفع', validity: 'صلاحية العرض', days: 'يوم', priced: 'الأسعار بشروط',
      bank: 'بيانات التحويل البنكي', notes: 'ملاحظات', signUs: 'التوقيع والختم', signThem: 'موافقة العميل', signThemSub: 'الاسم والتوقيع والتاريخ', for: 'عن',
      cr: 'السجل التجاري', vat: 'الرقم الضريبي', none: '—', piNote: 'هذه فاتورة مبدئية لأغراض الدفع والاستيراد، وليست فاتورة ضريبية.', thanks: 'شكرًا لثقتكم.'
    },
    en: {
      q: 'Quotation', qEn: 'عرض سعر', pi: 'Proforma Invoice', piEn: 'فاتورة مبدئية', no: 'No.', date: 'Date', valid: 'Valid until', ref: 'Reference', by: 'Prepared by',
      from: 'From', to: 'Bill to', attn: 'Attn', desc: 'Description', qty: 'Qty', unit: 'Unit', price: 'Unit price', amount: 'Amount', sub: 'Subtotal', total: 'Total',
      terms: 'Terms', inc: 'Delivery terms', lead: 'Lead time', pay: 'Payment terms', validity: 'Offer validity', days: 'days', priced: 'Prices are',
      bank: 'Bank details', notes: 'Notes', signUs: 'Signature & stamp', signThem: 'Customer acceptance', signThemSub: 'Name, signature & date', for: 'For',
      cr: 'CR No.', vat: 'VAT No.', none: '—', piNote: 'This proforma invoice is issued for payment and import purposes and is not a tax invoice.', thanks: 'Thank you for your business.'
    }
  };
  const dateIn = (v, lang) => { if (!v) return '—'; const d = new Date(v); return isNaN(d) ? '—' : lang === 'en' ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : OS.fmt.date(v); };
  Q.number = (r, kind) => kind === 'pi' ? String(r.code || '').replace(/^[A-Z]+/, 'PI') : r.code;

  // the document itself (pure: everything it shows comes from the offer, its customer and Settings)
  Q.html = (r, { kind = 'q', lang = 'ar', contact = null } = {}) => {
    const t = L[lang], P = Q.profile(), O = OS.offers, S = O.sum(r), cu = S.cu, d = r.data || {};
    const c = OS.store.get(arr(d.customer)[0]), src = OS.store.get(arr(d.sourcing)[0]);
    const ct = contact ? OS.store.get(contact) : null;
    const name = lang === 'en' ? P.name_en || Q.brand() : Q.brand(), name2 = lang === 'en' ? (P.name_en ? Q.brand() : '') : P.name_en || '';
    const addr = lang === 'en' ? P.address_en || P.address : P.address;
    const cName = lang === 'en' ? c?.title_en || c?.data?.legal_name || c?.title : c?.data?.legal_name || c?.title;
    const cName2 = lang === 'en' ? (c?.title_en ? c?.title : '') : c?.title_en || (c?.data?.legal_name && c.data.legal_name !== c.title ? c.title : '');
    const place = [c?.data?.address, c?.data?.city, c?.data?.country].filter(Boolean).join('، ');
    const issued = d.sent_on || r.created_at;
    const inc = d.incoterm ? `${d.incoterm}${d.incoterm_place ? ' · ' + d.incoterm_place : ''}` : '';
    const notes = [d.notes, ...(String(P.terms || '').split('\n'))].map(x => (x || '').trim()).filter(Boolean);
    const line = (k, v) => v ? `<div><dt>${t[k] || k}</dt><dd>${v}</dd></div>` : '';
    const contactLine = [P.phone && `<span dir="ltr">${h(P.phone)}</span>`, P.email && `<span dir="ltr">${h(P.email)}</span>`, P.website && `<span dir="ltr">${h(P.website)}</span>`].filter(Boolean).join('<i>·</i>');
    const regs = [P.cr && `${t.cr}: <span dir="ltr">${h(P.cr)}</span>`, P.vat && `${t.vat}: <span dir="ltr">${h(P.vat)}</span>`].filter(Boolean).join('<i>·</i>');
    return `<article class="qdoc ${kind === 'pi' ? 'is-pi' : ''}" dir="${lang === 'en' ? 'ltr' : 'rtl'}" lang="${lang}">
      <header class="qd-h">
        <div class="qd-brand"><img src="${h(Q.logo())}" alt=""><div><b>${h(name)}</b>${name2 ? `<small dir="auto">${h(name2)}</small>` : ''}</div></div>
        <div class="qd-title"><h1>${kind === 'pi' ? t.pi : t.q}</h1><small>${kind === 'pi' ? t.piEn : t.qEn}</small></div>
      </header>
      <dl class="qd-meta">
        ${line('no', `<b dir="ltr">${h(Q.number(r, kind))}</b>`)}${line('date', h(dateIn(issued, lang)))}${line('valid', d.valid_until ? h(dateIn(d.valid_until, lang)) : '')}
        ${line('ref', src?.code ? `<span dir="ltr">${h(src.code)}</span>` : '')}${line('by', r.owner_id ? `<bdi>${h(OS.memberName(r.owner_id))}</bdi>` : '')}
      </dl>
      <section class="qd-parties">
        <div class="qd-p"><h4>${t.from}</h4><b>${h(name)}</b>${addr ? `<p dir="auto">${h(addr).replace(/\n/g, '<br>')}</p>` : ''}${contactLine ? `<p class="qd-c">${contactLine}</p>` : ''}${regs ? `<p class="qd-c">${regs}</p>` : ''}</div>
        <div class="qd-p"><h4>${t.to}</h4><b dir="auto">${h(cName || t.none)}</b>${cName2 ? `<small dir="auto">${h(cName2)}</small>` : ''}${place ? `<p dir="auto">${h(place)}</p>` : ''}
          ${ct ? `<p>${t.attn}: <bdi>${h(ct.title)}</bdi>${ct.data?.job_title ? ` · <bdi>${h(ct.data.job_title)}</bdi>` : ''}</p>${[ct.data?.phone || ct.data?.whatsapp, ct.data?.email].filter(Boolean).length ? `<p class="qd-c">${[ct.data?.phone || ct.data?.whatsapp, ct.data?.email].filter(Boolean).map(x => `<span dir="ltr">${h(x)}</span>`).join('<i>·</i>')}</p>` : ''}` : ''}
          ${c?.data?.registration_no ? `<p class="qd-c">${t.cr}: <span dir="ltr">${h(c.data.registration_no)}</span></p>` : ''}</div>
      </section>
      <div class="qd-tw"><table class="qd-t">
        <thead><tr><th class="qd-i">#</th><th>${t.desc}</th><th class="qd-n">${t.qty}</th><th>${t.unit}</th><th class="qd-n">${t.price}<small>${h(cu)}</small></th><th class="qd-n">${t.amount}<small>${h(cu)}</small></th></tr></thead>
        <tbody>${S.lines.length ? S.lines.map((l, i) => `<tr><td class="qd-i">${i + 1}</td><td><b dir="auto">${h(l.desc || t.none)}</b>${l.note ? `<small dir="auto">${h(l.note)}</small>` : ''}</td><td class="qd-n">${fq(num(l.qty))}</td><td><span dir="auto">${h(l.unit || '')}</span></td><td class="qd-n">${f2(num(l.price))}</td><td class="qd-n">${num(l.price) != null && num(l.qty) != null ? f2(num(l.price) * num(l.qty)) : t.none}</td></tr>`).join('') : `<tr><td colspan="6" class="qd-empty">${t.none}</td></tr>`}</tbody>
      </table></div>
      <div class="qd-foot">
        <div class="qd-inc">${inc ? `${t.priced} <b dir="ltr">${h(inc)}</b>` : ''}</div>
        <dl class="qd-sum">${S.lines.length > 1 ? `<div><dt>${t.sub}</dt><dd>${f2(S.total)}</dd></div>` : ''}<div class="qd-tot"><dt>${t.total} <small>${h(cu)}</small></dt><dd>${f2(S.total)}</dd></div></dl>
      </div>
      <section class="qd-terms"><h4>${t.terms}</h4><dl>
        ${line('inc', inc ? `<span dir="ltr">${h(inc)}</span>` : t.none)}${line('lead', d.lead_time ? `${h(d.lead_time)} ${t.days}` : t.none)}
        ${line('pay', d.payment_terms ? `<span dir="auto">${h(d.payment_terms)}</span>` : t.none)}${line('validity', d.valid_until ? h(dateIn(d.valid_until, lang)) : t.none)}</dl></section>
      ${kind === 'pi' && P.bank ? `<section class="qd-bank"><h4>${t.bank}</h4><p dir="auto">${h(P.bank).replace(/\n/g, '<br>')}</p></section>` : ''}
      ${notes.length ? `<section class="qd-notes"><h4>${t.notes}</h4><ol>${notes.map(x => `<li dir="auto">${h(x)}</li>`).join('')}</ol></section>` : ''}
      ${kind === 'pi' ? `<p class="qd-pinote">${t.piNote}</p>` : ''}
      <section class="qd-sign">
        <div><span>${t.for} ${h(name)}</span><i></i><small>${t.signUs}</small></div>
        <div><span>${t.signThem}</span><i></i><small>${t.signThemSub}</small></div>
      </section>
      <footer class="qd-f"><span>${t.thanks}</span>${contactLine ? `<span>${contactLine}</span>` : ''}</footer>
    </article>`;
  };

  // what is still missing from Settings for a complete document (shown on screen only)
  Q.missing = kind => { const P = Q.profile(); return [!P.address && 'العنوان', !P.phone && 'الهاتف', !P.email && 'البريد', kind === 'pi' && !P.bank && 'بيانات البنك'].filter(Boolean); };

  // ───────── #/quote/<offerId> ─────────
  R.quote = async (page, rt) => {
    const id = rt.args[0];
    await OS.store.ensure(['offer', 'company', 'contact', 'product', 'sourcing'].filter(t => OS.type(t)));
    let r = OS.store.get(id) || await OS.store.fetch?.(id).catch(() => null);
    if (!r || r.type_key !== 'offer') { page.innerHTML = OS.ph('عرض السعر', '') + '<div class="empty"><h3>لم يُعثر على العرض</h3><a class="btn" href="#/sourcing/offers">العروض</a></div>'; return; }
    if (!OS.can('view_costs')) { page.innerHTML = OS.ph('عرض السعر', '') + `<div class="empty">${OS.icon('lock')}<h3>عرض السعر يحتوي أسعارنا</h3><p>يفتحه من يملك صلاحية «رؤية الأسعار والتكاليف».</p><a class="btn" href="#/r/${r.id}">العودة للعرض</a></div>`; return; }
    const c = OS.store.get(arr(r.data?.customer)[0]);
    const contacts = c && OS.network?.contacts ? OS.network.contacts(c) : c ? OS.store.list('contact').filter(x => !x.archived_at && arr(x.data?.company).includes(c.id)) : [];
    const key = 'qdoc:' + r.id, st = OS.local.get(key) || {};
    let kind = rt.args[1] === 'pi' ? 'pi' : rt.args[1] === 'q' ? 'q' : st.kind || (OS.status(r.status_id)?.name === 'مقبول' ? 'pi' : 'q');
    let lang = st.lang || 'ar', contact = contacts.some(x => x.id === st.contact) ? st.contact : contacts[0]?.id || null;
    document.body.classList.add('qmode');
    const leave = () => { if (!location.hash.startsWith('#/quote/')) { document.body.classList.remove('qmode'); removeEventListener('hashchange', leave); } };
    addEventListener('hashchange', leave);
    const draw = () => {
      r = OS.store.get(r.id) || r;
      OS.local.set(key, { kind, lang, contact });
      const miss = Q.missing(kind);
      page.innerHTML = `<div class="qbar">
          <a class="btn ghost sm" href="#/r/${r.id}">${OS.icon('chev', 'sm')}العودة إلى العرض</a>
          <div class="qseg" role="group" aria-label="نوع المستند"><button data-k="q" class="${kind === 'q' ? 'on' : ''}" aria-pressed="${kind === 'q'}">عرض سعر</button><button data-k="pi" class="${kind === 'pi' ? 'on' : ''}" aria-pressed="${kind === 'pi'}">فاتورة مبدئية</button></div>
          <div class="qseg" role="group" aria-label="لغة المستند"><button data-l="ar" class="${lang === 'ar' ? 'on' : ''}" aria-pressed="${lang === 'ar'}">العربية</button><button data-l="en" class="${lang === 'en' ? 'on' : ''}" aria-pressed="${lang === 'en'}">English</button></div>
          ${contacts.length ? `<label class="qsel">${OS.icon('user', 'sm')}<select class="inp sel sm" id="q-ct" aria-label="عناية"><option value="">بدون اسم شخص</option>${contacts.map(x => `<option value="${x.id}"${x.id === contact ? ' selected' : ''}>${h(x.title)}</option>`).join('')}</select></label>` : ''}
          <span class="qgrow"></span>
          ${OS.can('edit') || r.owner_id === OS.meta.me.id ? `<button class="btn ghost sm" data-q="lines">${OS.icon('edit')}البنود والأسعار</button>` : ''}
          <button class="btn pri" data-q="pdf">${OS.icon('download')}تحميل PDF</button>
        </div>
        ${miss.length ? `<p class="qhint">${OS.icon('info', 'sm')}<span>ينقص المستند: ${miss.join('، ')}. ${OS.can('manage_settings') ? '<a href="#/settings/workspace">أكملها من الإعدادات ← مساحة العمل</a>' : 'يضيفها من يدير الإعدادات.'}</span></p>` : ''}
        <div class="qpaper">${Q.html(r, { kind, lang, contact })}</div>
        <p class="qtip muted sm">${OS.icon('download', 'sm')} عند «تحميل PDF» تفتح نافذة الطباعة: اختر «حفظ بتنسيق PDF» (Save as PDF).</p>`;
    };
    draw();
    page.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { kind = b.dataset.k; return draw(); }
      if (b.dataset.l) { lang = b.dataset.l; return draw(); }
      if (b.dataset.q === 'lines') { if (await OS.offers.editLines(r)) draw(); return; }
      if (b.dataset.q === 'pdf') {
        const old = document.title, cn = c?.title || '';
        document.title = `${kind === 'pi' ? 'فاتورة مبدئية' : 'عرض سعر'} ${Q.number(r, kind)}${cn ? ' - ' + cn : ''}`;
        const back = () => { document.title = old; removeEventListener('afterprint', back); };
        addEventListener('afterprint', back);
        window.print();
        setTimeout(back, 1500);
      }
    };
    page.onchange = e => { if (e.target.id === 'q-ct') { contact = e.target.value || null; draw(); } };
  };
})();
