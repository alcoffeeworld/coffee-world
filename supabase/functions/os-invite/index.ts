// Supabase Edge Function: invite a Coffee OS team member by email.
// Called from Coffee OS (Team page) with the signed-in user's session. Keep "Verify JWT" ON.
//
// Flow: the caller must hold the manage_team permission. The function makes a one-time Supabase
// invitation token (or a password-reset token when the email already has an auth account that was
// never linked), and emails a designed invitation whose button opens /os/activate.html. There the
// person confirms the invitation and chooses their own password. No password is ever sent by email.
//
// Secrets: reuses GMAIL_USER and GMAIL_APP_PASSWORD (same as send-reply). Optional SITE_URL.
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
import { createClient } from "jsr:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.14";

const GMAIL_USER = Deno.env.get("GMAIL_USER") ?? "";
const GMAIL_APP_PASSWORD = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const MAIL_FROM = Deno.env.get("MAIL_FROM") ?? "عالم القهوة <onboarding@resend.dev>";
const SITE_URL = (Deno.env.get("SITE_URL") ?? "https://alcoffeeworld.github.io/coffee-world").replace(/\/$/, "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]!));

type Invite = { name: string; email: string; inviter: string; role: string; depts: string[]; title: string; link: string; reset: boolean };

const FONT = "'IBM Plex Sans Arabic',-apple-system,'Segoe UI',Tahoma,Arial,sans-serif";
const step = (n: number, title: string, text: string) => `
  <tr><td style="padding:0 0 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="40" valign="top" style="padding-left:14px;">
        <div style="width:32px;height:32px;line-height:32px;border-radius:50%;border:1.5px solid #23382c;color:#23382c;font-weight:700;font-size:15px;text-align:center;background:#ffffff;">${n}</div>
      </td>
      <td valign="top" style="font-family:${FONT};">
        <div style="color:#1d1d1f;font-size:16px;font-weight:600;line-height:1.5;">${title}</div>
        <div style="color:#6e6a63;font-size:14px;line-height:1.8;">${text}</div>
      </td>
    </tr></table>
  </td></tr>`;

export function inviteHtml(v: Invite) {
  const where = [v.role, v.depts.length ? "في " + v.depts.join("، ") : ""].filter(Boolean).join(" ");
  const head = v.reset ? "أكمل تفعيل حسابك" : "أنت مدعو للانضمام إلى الفريق";
  const lead = v.reset
    ? `حسابك في <b>Coffee OS</b> جاهز، وبقي أن تختار كلمة مرورك لتبدأ.`
    : `${v.inviter ? `<b>${esc(v.inviter)}</b> دعاك` : "تمت دعوتك"} للانضمام إلى <b>Coffee OS</b>، نظام العمل الداخلي لعالم القهوة${where ? `، بصفة <b>${esc(where)}</b>` : ""}.`;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${head}</title></head>
<body style="margin:0;padding:0;background:#f5f5f2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">فعّل حسابك واختر كلمة مرورك في ثلاث خطوات بسيطة.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f2;"><tr><td align="center" style="padding:36px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;direction:rtl;text-align:right;font-family:${FONT};">

  <tr><td align="center" style="padding:0 0 22px;">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="width:44px;height:44px;border-radius:12px;background:#ffffff;border:1px solid #e6e4de;text-align:center;vertical-align:middle;">
        <img src="${SITE_URL}/assets/email/bean.png" width="22" height="22" alt="" style="display:inline-block;vertical-align:middle;">
      </td>
      <td style="padding-right:10px;font-family:${FONT};color:#23382c;font-size:17px;font-weight:700;">عالم القهوة <span style="color:#8a867e;font-weight:500;">· Coffee OS</span></td>
    </tr></table>
  </td></tr>

  <tr><td style="background:#ffffff;border:1px solid #e9e7e1;border-radius:20px;padding:36px 32px 30px;box-shadow:0 2px 12px rgba(29,29,31,.06);">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="font-family:${FONT};">
        <div style="color:#1d1d1f;font-size:25px;font-weight:700;line-height:1.35;letter-spacing:-.3px;margin:0 0 10px;">${head}</div>
        <div style="color:#1d1d1f;font-size:16px;line-height:1.9;margin:0 0 6px;">أهلًا ${esc(v.name || "")}،</div>
        <div style="color:#48443d;font-size:16px;line-height:1.9;">${lead}</div>
      </td></tr>

      <tr><td align="center" style="padding:28px 0 30px;">
        <a href="${esc(v.link)}" style="display:inline-block;background:#23382c;color:#ffffff;text-decoration:none;font-family:${FONT};font-size:16px;font-weight:600;padding:14px 34px;border-radius:999px;">فعّل حسابك واختر كلمة المرور</a>
      </td></tr>

      <tr><td style="border-top:1px solid #efede8;padding:24px 0 6px;font-family:${FONT};color:#8a867e;font-size:13px;font-weight:600;letter-spacing:.2px;">خطوات التفعيل</td></tr>
      <tr><td style="padding-top:12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "اضغط زر التفعيل", "يفتح صفحة آمنة في Coffee OS تتأكد من دعوتك.")}
        ${step(2, "اختر كلمة مرورك", "ثمانية أحرف على الأقل، فيها حروف وأرقام. لا يعرفها أحد غيرك، ولن نطلبها منك أبدًا.")}
        ${step(3, "ادخل وابدأ العمل", `بعدها تدخل مباشرة. وفي المرات القادمة سجّل الدخول ببريدك <span dir="ltr" style="color:#1d1d1f;">${esc(v.email)}</span> وكلمة مرورك.`)}
      </table></td></tr>

      <tr><td style="background:#fafaf8;border:1px solid #efede8;border-radius:14px;padding:14px 16px;font-family:${FONT};color:#6e6a63;font-size:13px;line-height:1.8;">
        الرابط شخصي ويعمل مرة واحدة ولمدة محدودة. إذا انتهت صلاحيته اطلب من مسؤول الفريق إرسال دعوة جديدة.
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:22px 8px 0;font-family:${FONT};color:#8a867e;font-size:12px;line-height:1.8;">
    إذا لم يعمل الزر، انسخ هذا الرابط في المتصفح:<br>
    <a href="${esc(v.link)}" dir="ltr" style="color:#23382c;word-break:break-all;">${esc(v.link)}</a>
  </td></tr>
  <tr><td style="padding:14px 8px 0;font-family:${FONT};color:#a29e96;font-size:12px;line-height:1.8;">
    وصلتك هذه الرسالة لأن مسؤولًا في عالم القهوة أضاف بريدك إلى الفريق. إن لم تكن تتوقعها فتجاهلها، ولن يُنشأ لك أي دخول.
  </td></tr>
</table></td></tr></table></body></html>`;
}

export function inviteText(v: Invite) {
  return [
    `أهلًا ${v.name || ""}،`, "",
    v.reset ? "حسابك في Coffee OS جاهز، وبقي أن تختار كلمة مرورك." : `${v.inviter || "مسؤول الفريق"} دعاك للانضمام إلى Coffee OS لدى عالم القهوة${v.role ? " بصفة " + v.role : ""}.`, "",
    "خطوات التفعيل:",
    "1) افتح رابط التفعيل أدناه.",
    "2) اختر كلمة مرورك (8 أحرف على الأقل، حروف وأرقام).",
    `3) ادخل وابدأ. لاحقًا سجّل الدخول ببريدك ${v.email} وكلمة مرورك.`, "",
    v.link, "",
    "الرابط شخصي ويعمل مرة واحدة ولمدة محدودة.",
    "فريق عالم القهوة",
  ].join("\n");
}

async function sendMail(to: string, subject: string, html: string, text: string) {
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
    const info = await t.sendMail({ from: { name: "عالم القهوة", address: GMAIL_USER }, to, replyTo: GMAIL_USER, subject, html, text, headers: { "Auto-Submitted": "auto-generated" } });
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
  try { return await handle(req); } catch (e) {
    console.error("os-invite crashed", e);
    return json({ error: String((e as Error)?.message ?? e), code: "crash" }, 500);
  }
});

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const body = await req.json().catch(() => ({}));
  // health check without secrets: says only which settings are present, so setup problems can be found
  if (body?.ping) return json({ ok: true, version: 2, gmail_user: !!GMAIL_USER, gmail_password: !!GMAIL_APP_PASSWORD, resend: !!RESEND_API_KEY, service_key: !!SERVICE_KEY, site: SITE_URL });

  // the caller, with their own permissions (RLS applies)
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: can } = await sb.rpc("os_can", { p: "manage_team" });
  if (!can) return json({ error: "not allowed", code: "forbidden" }, 403);

  const { member_id } = body;
  if (!member_id) return json({ error: "missing member" }, 400);
  const { data: m } = await sb.from("os_members").select("id,email,name,title,role,active,user_id").eq("id", member_id).maybeSingle();
  if (!m) return json({ error: "member not found", code: "not_found" }, 404);
  if (!m.active) return json({ error: "member is suspended", code: "inactive" }, 409);
  if (m.user_id) return json({ error: "member already activated", code: "active" }, 409);

  const [{ data: meId }, { data: role }, { data: dm }] = await Promise.all([
    sb.rpc("os_me"),
    sb.from("os_roles").select("name").eq("key", m.role).maybeSingle(),
    sb.from("os_department_members").select("department_id").eq("member_id", m.id),
  ]);
  const { data: me } = meId ? await sb.from("os_members").select("name").eq("id", meId).maybeSingle() : { data: null };
  const ids = (dm ?? []).map((x: { department_id: string }) => x.department_id);
  const { data: ds } = ids.length ? await sb.from("os_departments").select("name").in("id", ids) : { data: [] };

  // one-time token, made with the service role (never returned to the browser)
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const email = String(m.email).toLowerCase();
  let type: "invite" | "recovery" = "invite";
  let gen = await admin.auth.admin.generateLink({ type: "invite", email, options: { data: { name: m.name ?? "" } } });
  if (gen.error && /already|registered|exists/i.test(gen.error.message)) {
    type = "recovery"; // an auth account exists for this email but was never linked: let them set a password
    gen = await admin.auth.admin.generateLink({ type: "recovery", email });
  }
  const hashed = gen.data?.properties?.hashed_token;
  if (gen.error || !hashed) { console.error("generateLink", gen.error); return json({ error: gen.error?.message ?? "could not create invitation", code: "token" }, 500); }

  const link = `${SITE_URL}/os/activate.html?t=${encodeURIComponent(hashed)}&k=${type}`;
  const v: Invite = { name: m.name ?? "", email, inviter: me?.name ?? "", role: role?.name ?? "", depts: (ds ?? []).map((d: { name: string }) => d.name), title: m.title ?? "", link, reset: type === "recovery" };
  try {
    await sendMail(email, type === "recovery" ? "أكمل تفعيل حسابك في Coffee OS" : `${v.name ? v.name + "، " : ""}دعوة للانضمام إلى فريق عالم القهوة`, inviteHtml(v), inviteText(v));
  } catch (e) {
    console.error("send failed", e);
    const msg = String((e as Error)?.message ?? e);
    return json({ error: /Invalid login|Username and Password not accepted|535/i.test(msg) ? "gmail login failed: check GMAIL_USER and the app password" : msg, code: "mail" }, 502);
  }

  const { data: cur } = await admin.from("os_members").select("invite_count").eq("id", m.id).maybeSingle();
  await admin.from("os_members").update({ invited_at: new Date().toISOString(), invite_count: (cur?.invite_count ?? 0) + 1 }).eq("id", m.id);
  return json({ ok: true, type });
}
