// Supabase Edge Function: emails every new contact-form message through Resend.
// Triggered by a Database Webhook on INSERT into public.messages.
// Secrets (Supabase > Edge Functions > Secrets):
//   RESEND_API_KEY  - from resend.com > API Keys (keep it secret)
//   WEBHOOK_SECRET  - any long random text; the webhook must send it in the x-webhook-secret header
//   ADMIN_EMAIL     - where messages go (default alcoffeeworld@gmail.com)
//   MAIL_FROM       - sender; until you verify a domain in Resend keep "عالم القهوة <onboarding@resend.dev>"
//   SITE_URL        - the live site (default https://alcoffeeworld.github.io/coffee-world)

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET") ?? "";
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") ?? "alcoffeeworld@gmail.com";
const MAIL_FROM = Deno.env.get("MAIL_FROM") ?? "عالم القهوة <onboarding@resend.dev>";
const SITE_URL = (Deno.env.get("SITE_URL") ?? "https://alcoffeeworld.github.io/coffee-world").replace(/\/$/, "");

type Msg = {
  id: string; purpose: string; name: string; contact: string; via: string;
  details: Record<string, string>; notes: string | null; created_at: string; site?: string | null;
};

const PURPOSE: Record<string, string> = { supply: "طلب توريد", export: "عرض محصول أو منتج للتصدير", content: "طلب محتوى لمقهى" };
const KIND: Record<string, string> = { crops: "محاصيل البن", products: "منتجات المقاهي", packaging: "تغليف", hospitality: "ضيافة" };
// which of the three sites sent it (the database tags each row; older rows fall back to the form's own tag)
const SITES: Record<string, [string, string]> = { coffee: ["☕", "عالم القهوة"], packaging: ["📦", "التغليف"], hospitality: ["🛎️", "الضيافة"] };
const siteOf = (m: Msg) => {
  const d = m.details ?? {};
  const k = m.site || (d.kind === "packaging" || d.source === "packaging-landing" ? "packaging" : d.kind === "hospitality" || d.source === "hospitality-landing" ? "hospitality" : "coffee");
  return SITES[k] ?? SITES.coffee;
};
const VIA: Record<string, string> = { email: "البريد الإلكتروني", phone: "اتصال هاتفي", whatsapp: "واتساب" };

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]!));

export function buildEmail(m: Msg) {
  const d = m.details ?? {};
  const unit = d.unit ? ` ${d.unit}` : "";
  const when = new Date(m.created_at || Date.now()).toLocaleString("ar-EG-u-nu-latn", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Riyadh" });
  const title = PURPOSE[m.purpose] ?? "رسالة جديدة";
  const [icon, siteName] = siteOf(m);
  const inbox = `${SITE_URL}/os/#/inbox`;
  const isEmail = m.via === "email";
  const phoneDigits = m.contact.replace(/[^\d]/g, "");

  const rows: [string, string][] = [
    ["الشركة أو المنشأة", d.company ?? ""],
    ["نوع التوريد", KIND[d.kind] ?? ""],
    ["المحصول أو المنتج", d.item ?? ""],
    ["الكمية المطلوبة", d.qty ? d.qty + unit : ""],
    ["الكمية المتاحة", d.avail ? d.avail + unit : ""],
    ["بلد ومدينة التسليم", d.dest ?? ""],
    ["السوق المستهدف", d.market ?? ""],
    ["اسم المقهى", d.cafe ?? ""],
    ["المدينة", d.city ?? ""],
    ["حساب المقهى", d.url ?? ""],
    ["الهدف", d.goal ?? ""],
    ["نوع النشاط", d.business ?? ""],
    ["نوع المنشأة", d.facility_type ?? ""],
    ["عدد الغرف", d.rooms ?? ""],
    ["نوع التوريد المطلوب", d.supply_type ?? ""],
    ["الموعد المستهدف", d.target_date ?? ""],
    ["التخصيص", d.customization ?? ""],
    ["طباعة الهوية", d.branding ?? ""],
    ["الهاتف", d.phone ?? ""],
    ["ملفات مذكورة", d.files ?? ""],
  ].filter(([, v]) => v) as [string, string][];

  const row = (k: string, v: string, last = false) => `
          <tr>
            <td style="padding:12px 0;${last ? "" : "border-bottom:1px solid #ece5d6;"}color:#5e675c;font-size:14px;width:42%;vertical-align:top;">${esc(k)}</td>
            <td style="padding:12px 0;${last ? "" : "border-bottom:1px solid #ece5d6;"}color:#1e1a16;font-size:15px;font-weight:600;vertical-align:top;">${esc(v)}</td>
          </tr>`;

  const replyHref = isEmail
    ? `mailto:${encodeURIComponent(m.contact)}?subject=${encodeURIComponent("بخصوص طلبك")}`
    : m.via === "whatsapp" ? `https://wa.me/${phoneDigits}` : `tel:+${phoneDigits}`;
  const replyLabel = isEmail ? `الرد على ${m.name}` : m.via === "whatsapp" ? `مراسلة ${m.name} على واتساب` : `الاتصال بـ ${m.name}`;

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#efeadf;">
  <div style="display:none;max-height:0;overflow:hidden;">${esc(title)} من ${esc(m.name)}${d.item ? " · " + esc(d.item) : ""}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efeadf;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;direction:rtl;text-align:right;">
        <tr><td style="background:#23382c;border-radius:22px 22px 0 0;padding:26px 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="color:#f5f2e9;font-size:22px;font-weight:700;">${icon} ${esc(siteName)}</td>
            <td align="left" style="color:#a4ad87;font-size:13px;">طلب جديد من موقع ${esc(siteName)}</td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#faf8f3;padding:30px 28px 8px;">
          <span style="display:inline-block;background:#b8473218;color:#b84732;font-size:13px;font-weight:700;border-radius:99px;padding:4px 14px;">${esc(title)}</span>
          <h1 style="margin:14px 0 6px;font-size:26px;line-height:1.35;color:#23382c;">${esc(m.name)}</h1>
          <p style="margin:0;color:#5e675c;font-size:14px;">${esc(when)}</p>
        </td></tr>
        <tr><td style="background:#faf8f3;padding:18px 28px 6px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e3dccb;border-radius:16px;">
            <tr><td style="padding:16px 18px;">
              <p style="margin:0 0 4px;color:#5e675c;font-size:13px;">${esc(VIA[m.via] ?? m.via)}</p>
              <p style="margin:0;color:#23382c;font-size:18px;font-weight:700;direction:ltr;text-align:right;">${esc(m.contact)}</p>
            </td></tr>
          </table>
        </td></tr>
        ${rows.length ? `<tr><td style="background:#faf8f3;padding:14px 28px 4px;">
          <p style="margin:0 0 4px;color:#35271f;font-size:15px;font-weight:700;">تفاصيل الطلب</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(([k, v], i) => row(k, v, i === rows.length - 1)).join("")}
          </table>
        </td></tr>` : ""}
        ${m.notes ? `<tr><td style="background:#faf8f3;padding:14px 28px 4px;">
          <p style="margin:0 0 8px;color:#35271f;font-size:15px;font-weight:700;">ملاحظات</p>
          <p style="margin:0;background:#f1ebdd;border-right:4px solid #b84732;border-radius:12px;padding:14px 16px;color:#35271f;font-size:15px;line-height:1.9;white-space:pre-wrap;">${esc(m.notes)}</p>
        </td></tr>` : ""}
        <tr><td style="background:#faf8f3;padding:26px 28px 30px;border-radius:0 0 22px 22px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="background:#23382c;border-radius:99px;"><a href="${esc(replyHref)}" style="display:inline-block;padding:13px 26px;color:#f5f2e9;font-size:15px;font-weight:700;text-decoration:none;">${esc(replyLabel)}</a></td>
            <td style="width:10px;"></td>
            <td style="border:1px solid #c9bfab;border-radius:99px;"><a href="${esc(inbox)}" style="display:inline-block;padding:12px 22px;color:#23382c;font-size:15px;font-weight:600;text-decoration:none;">الطلبات الواردة</a></td>
          </tr></table>
        </td></tr>
        <tr><td align="center" style="padding:18px 10px;color:#8a8273;font-size:12px;line-height:1.8;">
          وصلتك هذه الرسالة من نموذج موقع ${esc(siteName)}.<br>الطلب محفوظ أيضًا في Coffee OS تحت «<a href="${esc(inbox)}" style="color:#5e675c;">الطلبات الواردة</a>».
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    `${title} · ${siteName} — ${m.name}`, when, "",
    `${VIA[m.via] ?? m.via}: ${m.contact}`,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    m.notes ? `\nملاحظات:\n${m.notes}` : "",
    "", `الطلبات الواردة: ${inbox}`,
  ].join("\n");

  return { subject: `${icon} ${title} · ${siteName} — ${m.name}`, html, text, replyTo: isEmail ? m.contact : undefined };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  if (!WEBHOOK_SECRET || req.headers.get("x-webhook-secret") !== WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
  if (!RESEND_API_KEY) return new Response("RESEND_API_KEY is not set", { status: 500 });

  const payload = await req.json().catch(() => null);
  if (!payload || payload.type !== "INSERT" || payload.table !== "messages" || !payload.record) {
    return new Response("ignored", { status: 200 });
  }
  const mail = buildEmail(payload.record as Msg);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: MAIL_FROM, to: [ADMIN_EMAIL], subject: mail.subject, html: mail.html, text: mail.text, ...(mail.replyTo ? { reply_to: mail.replyTo } : {}) }),
  });
  const out = await r.text();
  if (!r.ok) {
    console.error("resend error", r.status, out);
    return new Response("email failed", { status: 502 });
  }
  return new Response(out, { status: 200, headers: { "Content-Type": "application/json" } });
});
