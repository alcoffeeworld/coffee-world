// Supabase Edge Function: connect a department's Instagram / TikTok account and pull its numbers.
// Deploy with "Verify JWT" OFF: the platforms send the person back here without a Supabase session,
// so this function checks the caller itself (the department-manager rule lives in the database).
//
//   POST {action:'ping'}                       which settings are present (no secrets returned)
//   POST {action:'start', account_id}          signed-in manager → the platform's login page URL
//   GET  ?code&state                           the platform sends the person back → token saved, first pull, back to Coffee OS
//   POST {action:'sync', account_id}           signed-in manager → pull now
//   POST {action:'sync_all'} + x-cron-secret   the daily job → pull every connected account
//
// Secrets (Supabase → Edge Functions → Secrets): IG_APP_ID, IG_APP_SECRET, TT_CLIENT_KEY, TT_CLIENT_SECRET, CRON_SECRET,
// optional SITE_URL. SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
// Tokens are stored in public.os_social_tokens, which only the service role can read (migration 025).
import { createClient } from "jsr:@supabase/supabase-js@2";
import { igAuthUrl, igExchange, makeHttp, ready as isReady, runSync, ttAuthUrl, ttExchange, type Keys, type Store } from "./sync.ts";

const env = (k: string) => Deno.env.get(k) ?? "";
const SUPABASE_URL = env("SUPABASE_URL"), ANON = env("SUPABASE_ANON_KEY"), SERVICE = env("SUPABASE_SERVICE_ROLE_KEY");
const SITE_URL = (env("SITE_URL") || "https://alcoffeeworld.github.io/coffee-world").replace(/\/$/, "");
const KEYS: Keys = { ig: { id: env("IG_APP_ID"), secret: env("IG_APP_SECRET") }, tt: { key: env("TT_CLIENT_KEY"), secret: env("TT_CLIENT_SECRET") } };
const IG = KEYS.ig, TT = KEYS.tt;
const CRON_SECRET = env("CRON_SECRET");
const REDIRECT = `${SUPABASE_URL}/functions/v1/social-sync`;
const http = makeHttp();
const admin = createClient(SUPABASE_URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const back = (dept: string, linked: string) => Response.redirect(`${SITE_URL}/os/#/d/${dept}/saccts?linked=${linked}`, 302);
const ready = (p: string) => isReady(KEYS, p);
// the database, through the service role (tokens never leave the server)
const store: Store = {
  token: async (id) => (await admin.from("os_social_tokens").select("*").eq("account_id", id).maybeSingle()).data,
  saveToken: async (id, provider, t) => saveToken(id, provider, t),
  ingest: async (p) => { const { data, error } = await admin.rpc("os_social_ingest", { p }); if (error) throw new Error(error.message); return data; },
};
const syncOne = (id: string, o: { first?: boolean } = {}) => runSync(store, http, KEYS, id, o);


Deno.serve(async (req) => {
  try { return await handle(req); } catch (e) {
    console.error("social-sync crashed", e);
    return json({ error: String((e as Error)?.message ?? e), code: "crash" }, 500);
  }
});

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  if (req.method === "GET" && (u.searchParams.has("state") || u.searchParams.has("error"))) return callback(u);
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const body = await req.json().catch(() => ({}));

  if (body.action === "ping") return json({ ok: true, version: 1, instagram: ready("instagram"), tiktok: ready("tiktok"), cron: !!CRON_SECRET, redirect: REDIRECT });

  if (body.action === "sync_all") {
    if (!CRON_SECRET || req.headers.get("x-cron-secret") !== CRON_SECRET) return json({ error: "not allowed", code: "forbidden" }, 403);
    const { data } = await admin.from("os_social_accounts").select("id").eq("link_mode", "api").is("archived_at", null);
    const out: unknown[] = [];
    for (const a of data ?? []) out.push({ id: a.id, ...(await syncOne(a.id)) });   // one at a time: gentle on the platforms' limits
    return json({ ok: true, accounts: out });
  }

  // the caller, with their own permissions (RLS decides what they can see)
  const user = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const id = String(body.account_id ?? "");
  const { data: a } = await user.from("os_social_accounts").select("id,department_id,platform,link_mode,watch_id").eq("id", id).maybeSingle();
  if (!a) return json({ error: "not allowed", code: "forbidden" }, 403);

  if (body.action === "start") {
    if (!ready(a.platform)) return json({ error: `${a.platform} connection is not set up on the server yet`, code: "not_configured" }, 503);
    const { data: state, error } = await user.rpc("os_social_connect_start", { p_account: id });
    if (error || !state) return json({ error: error?.message ?? "not allowed", code: "forbidden" }, 403);
    return json({ url: a.platform === "instagram" ? igAuthUrl(IG.id, REDIRECT, state) : ttAuthUrl(TT.key, REDIRECT, state) });
  }
  if (body.action === "sync") {
    if (a.link_mode !== "api") return json({ error: "account is not connected", code: "not_connected" }, 409);
    const r = await syncOne(id);
    return json(r, r.ok ? 200 : r.status === "expired" ? 401 : 502);
  }
  return json({ error: "unknown action" }, 400);
}

// the platform sends the person back here
async function callback(u: URL): Promise<Response> {
  const state = u.searchParams.get("state") ?? "", code = u.searchParams.get("code") ?? "";
  const { data: st } = await admin.from("os_social_oauth").select("account_id,created_at").eq("state", state).maybeSingle();
  if (st) await admin.from("os_social_oauth").delete().eq("state", state);   // one use only
  const { data: a } = st ? await admin.from("os_social_accounts").select("id,department_id,platform").eq("id", st.account_id).maybeSingle() : { data: null };
  if (!a || Date.now() - Date.parse(st!.created_at) > 3600e3) return Response.redirect(`${SITE_URL}/os/#/departments`, 302);
  if (!code || u.searchParams.get("error")) return back(a.department_id, "denied");
  try {
    if (a.platform === "instagram") {
      const t = await igExchange(http, IG.id, IG.secret, REDIRECT, code);
      await saveToken(a.id, "instagram", { access_token: t.access_token, expires_at: t.expires_at, scope: t.scope, meta: {} });
    } else {
      const t = await ttExchange(http, TT.key, TT.secret, REDIRECT, code);
      await saveToken(a.id, "tiktok", { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at, refresh_expires_at: t.refresh_expires_at, scope: t.scope, meta: {} });
    }
  } catch (e) {
    console.error("token exchange", e);
    await admin.rpc("os_social_ingest", { p: { account_id: a.id, status: "error", error: "تعذر إكمال الربط: " + (e as Error).message } });
    return back(a.department_id, "error");
  }
  const r = await syncOne(a.id, { first: true });
  return back(a.department_id, r.ok ? "ok" : "error");
}

async function saveToken(account: string, provider: string, t: Record<string, unknown>) {
  const { error } = await admin.from("os_social_tokens").upsert({ account_id: account, provider, refresh_token: "", ...t, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
