// Supabase Edge Function: refresh coffee production on the map from USDA FAS (PSD Online, commodity 0711100).
// Runs on a schedule (Supabase Cron) and on demand from the dashboard ("تحديث الآن").
// Turn "Verify JWT" OFF: the function checks either the cron secret or an admin session itself.
// Secrets:
//   USDA_API_KEY  - free key from the USDA FAS Open Data portal (apps.fas.usda.gov/opendatawebV2)
//   SYNC_SECRET   - any long random text; the cron job sends it in the x-sync-secret header
// Provided automatically by Supabase: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from "jsr:@supabase/supabase-js@2";

const API = "https://apps.fas.usda.gov/OpenData/api/psd";
const COFFEE = "0711100";
const USDA_API_KEY = Deno.env.get("USDA_API_KEY") ?? "";
const SYNC_SECRET = Deno.env.get("SYNC_SECRET") ?? "";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sync-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// USDA field names vary in letter case between endpoints, so read them case-insensitively.
const pick = (o: Record<string, unknown>, ...names: string[]) => {
  for (const k of Object.keys(o)) if (names.includes(k.toLowerCase())) return o[k];
  return undefined;
};
async function usda(path: string) {
  const r = await fetch(API + path, { headers: { API_KEY: USDA_API_KEY, "X-Api-Key": USDA_API_KEY, Accept: "application/json" } });
  if (!r.ok) throw new Error(`USDA ${path} → HTTP ${r.status}`);
  return await r.json() as Record<string, unknown>[];
}

async function run() {
  if (!USDA_API_KEY) throw new Error("USDA_API_KEY is not set");
  // 1. which attribute id means "Production", and which USDA country code is which ISO country
  const attrs = await usda("/commodityAttributes");
  const prod = attrs.find((a) => String(pick(a, "attributename") ?? "").trim().toLowerCase() === "production");
  const prodId = Number(pick(prod ?? {}, "attributeid") ?? 28);
  const countries = await usda("/countries");
  const codeToIso3: Record<string, string> = {};
  for (const c of countries) {
    const code = String(pick(c, "countrycode") ?? "").trim();
    const iso = String(pick(c, "genccode", "isocode", "iso3") ?? "").trim().toUpperCase();
    if (code && iso) codeToIso3[code] = iso;
  }
  // 2. newest market year that has production for enough countries
  const now = new Date().getUTCFullYear();
  let year = 0, byIso: Record<string, number> = {};
  for (const y of [now + 1, now, now - 1, now - 2]) {
    let rows: Record<string, unknown>[] = [];
    try { rows = await usda(`/commodity/${COFFEE}/country/all/year/${y}`); } catch { continue; }
    const out: Record<string, number> = {};
    for (const r of rows) {
      if (Number(pick(r, "attributeid")) !== prodId) continue;
      const iso = codeToIso3[String(pick(r, "countrycode") ?? "").trim()];
      const v = Number(pick(r, "value"));
      if (iso && Number.isFinite(v) && v > 0) out[iso] = v / 1000; // thousand bags → million bags
    }
    if (Object.keys(out).length >= 10 && out.BRA) { year = y; byIso = out; break; }
  }
  // 3. safety: never write data that looks wrong
  if (!year) throw new Error("USDA returned no usable production data; nothing was changed");
  if (byIso.BRA < 20 || byIso.BRA > 120) throw new Error(`Brazil value looks wrong (${byIso.BRA}); nothing was changed`);

  const season = `${year}/${String((year + 1) % 100).padStart(2, "0")}`;
  const admin = createClient(URL_, SERVICE);
  const { data: rows, error } = await admin.from("countries").select("id,iso3,bags,bags_locked");
  if (error) throw error;
  let updated = 0, locked = 0, missing: string[] = [];
  for (const c of rows ?? []) {
    const v = byIso[c.iso3];
    if (v == null) { missing.push(c.iso3); continue; }
    if (c.bags_locked) { locked++; continue; }
    const bags = Math.round(v * 100) / 100;
    const { error: e } = await admin.from("countries").update({ bags, season, source: "USDA FAS · PSD" }).eq("id", c.id);
    if (!e) updated++;
  }
  const meta = { ok: true, season, market_year: year, updated, locked, missing, synced_at: new Date().toISOString(), source: "USDA FAS · PSD Online (0711100)" };
  await admin.from("data_meta").upsert({ key: "coffee_sync", value: meta, updated_at: new Date().toISOString() });
  await admin.from("data_meta").delete().eq("key", "coffee_sync_error");
  return meta;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  // allowed: the cron job (secret header) or a signed-in admin from the dashboard
  let allowed = !!SYNC_SECRET && req.headers.get("x-sync-secret") === SYNC_SECRET;
  if (!allowed) {
    const user = createClient(URL_, ANON, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data } = await user.rpc("is_admin");
    allowed = !!data;
  }
  if (!allowed) return json({ error: "not allowed" }, 403);
  try {
    return json(await run());
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    console.error("sync failed", msg);
    const admin = createClient(URL_, SERVICE);
    await admin.from("data_meta").upsert({ key: "coffee_sync_error", value: { ok: false, error: msg, at: new Date().toISOString() }, updated_at: new Date().toISOString() });
    return json({ ok: false, error: msg }, 502);
  }
});
