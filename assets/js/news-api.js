/* Shared data layer for news: Supabase when configured, built-in sample stories otherwise. */
(function () {
  const cfg = window.SITE_CONFIG || {};
  const ready = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const client = ready ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const P = 'assets/photography/';

  /* shown until the database is connected */
  const SAMPLE = [
    { id: 'sample-processing', category: 'من المنشأ', title: 'كيف تغيّر المعالجة طعم البن قبل ما يدخل المحمصة؟',
      excerpt: 'مغسول، طبيعي، أو عسلي: قرار يُتخذ في المزرعة ويظهر في الكوب.',
      body: 'مغسول، طبيعي، أو عسلي: قرار يُتخذ في المزرعة ويظهر في الكوب.\n\nهذا خبر تجريبي يظهر حتى تُربط قاعدة البيانات. أضف أخبارك الحقيقية من لوحة التحكم.',
      cover_url: P + 'origin-processing.webp', cover_alt: 'ثمار بن على أسرّة التجفيف', published_at: '2026-11-20' },
    { id: 'sample-switzerland', category: 'من السوق', title: 'كيف تفوّقت سويسرا على إيطاليا في قيمة صادرات القهوة المحمّصة؟',
      excerpt: 'حسب بيانات OEC لعام 2024، صدّرت سويسرا قهوة محمّصة بـ 3.58 مليار دولار مقابل 2.53 مليار لإيطاليا، مع أن إيطاليا تتقدّم بالكمية.',
      body: 'حسب بيانات OEC لعام 2024، صدّرت سويسرا قهوة محمّصة بـ 3.58 مليار دولار مقابل 2.53 مليار لإيطاليا، مع أن إيطاليا تتقدّم بالكمية. السر في الكبسولات والقيمة اللي تنضاف بعد التحميص.\n\nهذا خبر تجريبي يظهر حتى تُربط قاعدة البيانات.',
      cover_url: P + 'market-roasted.webp', cover_alt: 'تعبئة البن المحمص للتصدير', published_at: '2026-11-18' },
    { id: 'sample-cafe', category: 'من داخل المقهى', title: 'كيف تتحوّل قهوة اليوم إلى سبب يخلي العميل يرجع؟',
      excerpt: 'تفصيلة صغيرة في تجربة الطلب، وكيف تتحوّل إلى عادة.',
      body: 'تفصيلة صغيرة في تجربة الطلب، وكيف تتحوّل إلى عادة.\n\nهذا خبر تجريبي يظهر حتى تُربط قاعدة البيانات.',
      cover_url: P + 'cafe-order.webp', cover_alt: 'عميل يطلب قهوته في المقهى', published_at: '2026-11-15' }
  ];

  const COLS = 'id,title,category,excerpt,cover_url,cover_alt,published_at';

  async function latest(n) {
    if (!client) return SAMPLE.slice(0, n);
    const { data, error } = await client.from('news').select(COLS).eq('status', 'published')
      .lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }).limit(n);
    if (error) throw error;
    return data;
  }
  async function all() {
    if (!client) return SAMPLE;
    const { data, error } = await client.from('news').select(COLS).eq('status', 'published')
      .lte('published_at', new Date().toISOString()).order('published_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  async function one(id) {
    if (!client || String(id).startsWith('sample-')) return SAMPLE.find(s => s.id === id) || null;
    const { data, error } = await client.from('news').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function categories() {
    if (!client) return [...new Set(SAMPLE.map(s => s.category))];
    const { data, error } = await client.from('categories').select('name').order('sort').order('name');
    if (error) return null;
    return data.map(c => c.name);
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtDate = d => { try { return new Date(d).toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return String(d).slice(0, 10); } };
  /* only allow http(s) or site-relative image urls */
  const safeUrl = u => { u = String(u || ''); return /^(https:\/\/|assets\/)/.test(u) ? u : ''; };
  const readMins = t => Math.max(1, Math.round(String(t || '').split(/\s+/).length / 180));

  window.NewsAPI = { ready, client, latest, all, one, categories, esc, fmtDate, safeUrl, readMins, SAMPLE };
})();
