// Supabase Edge Function: send a reply to a contact-form message by email, from the admin dashboard.
// Called by the dashboard with the admin's session (supabase.functions.invoke). Keep "Verify JWT" ON.
//
// Sending: Gmail SMTP (port 465, SSL) while there is no domain. Secrets:
//   GMAIL_USER          - the Gmail address, e.g. alcoffeeworld@gmail.com
//   GMAIL_APP_PASSWORD  - a Google "App password" (16 letters), NOT the normal Gmail password
// Optional: SITE_URL. If GMAIL_* are not set, it falls back to Resend (RESEND_API_KEY + MAIL_FROM).
import { createClient } from "jsr:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.14";

const GMAIL_USER = Deno.env.get("GMAIL_USER") ?? "";
const GMAIL_APP_PASSWORD = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const MAIL_FROM = Deno.env.get("MAIL_FROM") ?? "عالم القهوة <onboarding@resend.dev>";
const SITE_URL = (Deno.env.get("SITE_URL") ?? "https://alcoffeeworld.github.io/coffee-world").replace(/\/$/, "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]!));

export function replyHtml(name: string, body: string, original: string) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#efeadf;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efeadf;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;direction:rtl;text-align:right;">
  <tr><td style="background:#23382c;border-radius:20px 20px 0 0;padding:24px 28px;color:#f5f2e9;font-size:21px;font-weight:700;">☕ عالم القهوة</td></tr>
  <tr><td style="background:#faf8f3;padding:30px 28px 10px;">
    <p style="margin:0 0 14px;color:#23382c;font-size:19px;font-weight:700;">أهلًا ${esc(name)}،</p>
    <div style="color:#2c2620;font-size:16px;line-height:2;white-space:pre-wrap;">${esc(body)}</div>
    <p style="margin:22px 0 0;color:#35271f;font-size:15px;">مع التحية،<br><b>فريق عالم القهوة</b></p>
  </td></tr>
  ${original ? `<tr><td style="background:#faf8f3;padding:16px 28px 6px;">
    <p style="margin:0 0 6px;color:#8a8273;font-size:13px;">رسالتك السابقة</p>
    <p style="margin:0;border-right:3px solid #d6c6ac;padding:6px 12px;color:#5e675c;font-size:14px;line-height:1.8;white-space:pre-wrap;">${esc(original)}</p>
  </td></tr>` : ""}
  <tr><td style="background:#faf8f3;padding:22px 28px 28px;border-radius:0 0 20px 20px;">
    <a href="${esc(SITE_URL)}" style="color:#23382c;font-size:14px;font-weight:600;text-decoration:none;border-bottom:1px solid #23382c;">زيارة موقع عالم القهوة</a>
  </td></tr>
  <tr><td align="center" style="padding:16px;color:#8a8273;font-size:12px;">للرد، اكتب ردك مباشرة على هذا الإيميل.</td></tr>
</table></td></tr></table></body></html>`;
}

async function sendMail(to: string, subject: string, html: string, text: string) {
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
    const info = await t.sendMail({ from: { name: "عالم القهوة", address: GMAIL_USER }, to, replyTo: GMAIL_USER, subject, html, text });
    return info.messageId as string;
  }
  if (!RESEND_API_KEY) throw new Error("no email sender configured: set GMAIL_USER and GMAIL_APP_PASSWORD");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: MAIL_FROM, to: [to], subject, html, text }),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(out?.message ?? "email failed");
  return out?.id as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) return json({ error: "not allowed" }, 403);

  const { message_id, body } = await req.json().catch(() => ({}));
  const text = String(body ?? "").trim();
  if (!message_id || !text) return json({ error: "missing message or text" }, 400);
  if (text.length > 5000) return json({ error: "text too long" }, 400);

  const { data: m, error } = await sb.from("messages").select("id,name,contact,via,notes,details").eq("id", message_id).single();
  if (error || !m) return json({ error: "message not found" }, 404);
  if (m.via !== "email") return json({ error: "this message has no email address" }, 400);

  const original = [m.details?.item || m.details?.cafe, m.notes].filter(Boolean).join("\n");
  let id = "";
  try {
    id = await sendMail(m.contact, "رد من عالم القهوة على استفسارك", replyHtml(m.name, text, original),
      `أهلًا ${m.name}،\n\n${text}\n\nمع التحية،\nفريق عالم القهوة\n${SITE_URL}`);
  } catch (e) {
    console.error("send failed", e);
    const msg = String((e as Error)?.message ?? e);
    return json({ error: /Invalid login|Username and Password not accepted|535/i.test(msg) ? "gmail login failed: check GMAIL_USER and the app password" : msg }, 502);
  }
  await sb.from("replies").insert({ message_id, body: text, channel: "email" });
  await sb.from("messages").update({ replied_at: new Date().toISOString(), is_read: true }).eq("id", message_id);
  return json({ ok: true, id });
});
