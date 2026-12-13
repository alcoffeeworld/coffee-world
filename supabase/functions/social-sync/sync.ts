// Coffee OS · social-sync · talking to the platforms (no database code here, so it can be tested on its own).
// Instagram: "Instagram API with Instagram login" (graph.instagram.com), business or creator accounts.
// TikTok: Login Kit + Display API v2 (open.tiktokapis.com). Display API gives totals only, so the daily
// views of a TikTok account are the change in its videos' total views since the previous pull.

export const IG_VER = "v23.0";
export const IG_SCOPES = "instagram_business_basic,instagram_business_manage_insights";
export const TT_SCOPES = "user.info.basic,user.info.profile,user.info.stats,video.list";

export class ApiError extends Error {
  expired: boolean; status: number;
  constructor(msg: string, expired = false, status = 0) { super(msg); this.expired = expired; this.status = status; }
}
export type Http = (url: string, init?: RequestInit) => Promise<any>;

// fetch + JSON + the platforms' two error shapes, with an expired/revoked login told apart
export const makeHttp = (f: typeof fetch = fetch): Http => async (url, init) => {
  const r = await f(url, init);
  const t = await r.text();
  let j: any = {}; try { j = t ? JSON.parse(t) : {}; } catch { j = { raw: t.slice(0, 200) }; }
  const ig = j?.error && typeof j.error === "object" && j.error.message ? j.error : null;
  const tt = j?.error && typeof j.error === "object" && j.error.code && j.error.code !== "ok" ? j.error : null;
  if (!r.ok || ig || tt || j?.error_type) {
    const msg = ig?.message || tt?.message || j?.error_message || j?.error_description || j?.message || `HTTP ${r.status}`;
    const expired = ig?.code === 190 || ig?.type === "OAuthException" && /expired|session|validat/i.test(msg)
      || ["access_token_invalid", "scope_not_authorized", "invalid_grant"].includes(tt?.code || j?.error || "");
    throw new ApiError(String(msg).slice(0, 300), expired, r.status);
  }
  return j;
};

const qs = (o: Record<string, unknown>) => Object.entries(o).filter(([, v]) => v != null && v !== "").map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join("&");
const n = (v: unknown) => v == null || v === "" || !isFinite(Number(v)) ? null : Math.max(0, Number(v));
const DAY = 864e5;
// days in Riyadh time (the team's day), as YYYY-MM-DD
export const rday = (t: number | Date = Date.now()) => new Date(+t + 3 * 36e5).toISOString().slice(0, 10);
const dayStart = (d: string) => Date.parse(d + "T00:00:00+03:00") / 1000;
async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

export type Pull = {
  ext_id: string; handle: string; url: string;
  stats: Record<string, unknown>[]; posts: Record<string, unknown>[]; audience: Record<string, Record<string, number>>;
  warnings: string[]; meta?: Record<string, unknown>; calls: number;
};

// ───────────── Instagram ─────────────
export const igAuthUrl = (appId: string, redirect: string, state: string) =>
  `https://www.instagram.com/oauth/authorize?${qs({ client_id: appId, redirect_uri: redirect, response_type: "code", scope: IG_SCOPES, state })}`;

export async function igExchange(http: Http, appId: string, secret: string, redirect: string, code: string) {
  const body = new URLSearchParams({ client_id: appId, client_secret: secret, grant_type: "authorization_code", redirect_uri: redirect, code: code.replace(/#_$/, "") });
  const s = await http("https://api.instagram.com/oauth/access_token", { method: "POST", body });
  const short = s?.data?.[0] ?? s;
  const l = await http(`https://graph.instagram.com/access_token?${qs({ grant_type: "ig_exchange_token", client_secret: secret, access_token: short.access_token })}`);
  return { access_token: l.access_token as string, expires_at: new Date(Date.now() + (l.expires_in ?? 5184000) * 1000).toISOString(), user_id: String(short.user_id ?? ""), scope: String(short.permissions ?? IG_SCOPES) };
}
export async function igRefresh(http: Http, token: string) {
  const l = await http(`https://graph.instagram.com/refresh_access_token?${qs({ grant_type: "ig_refresh_token", access_token: token })}`);
  return { access_token: l.access_token as string, expires_at: new Date(Date.now() + (l.expires_in ?? 5184000) * 1000).toISOString() };
}

// days: how many past days of account numbers; postDays: posts published in that window get fresh numbers
export async function igPull(http: Http, token: string, { days = 30, postDays = 90, maxPosts = 60 } = {}): Promise<Pull> {
  const G = `https://graph.instagram.com/${IG_VER}`;
  let calls = 0; const warnings: string[] = [];
  const get = (path: string, p: Record<string, unknown>) => { calls++; return http(`${G}/${path}?${qs({ ...p, access_token: token })}`); };
  const soft = async <T>(label: string, f: () => Promise<T>): Promise<T | null> => { try { return await f(); } catch (e) { if ((e as ApiError).expired) throw e; warnings.push(`${label}: ${(e as Error).message}`); return null; } };

  const me = await get("me", { fields: "user_id,username,followers_count,media_count" });
  const id = String(me.user_id ?? me.id), today = rday();
  const byDay: Record<string, Record<string, unknown>> = {};
  const row = (d: string) => byDay[d] ??= { day: d };
  Object.assign(row(today), { followers: n(me.followers_count), posts: n(me.media_count) });

  // reach per day (time series, up to 30 days per call); today is still moving, so it stops at yesterday
  const last = rday(Date.now() - DAY), first = rday(Date.now() - days * DAY);
  await soft("reach", async () => {
    const r = await get(`${id}/insights`, { metric: "reach", period: "day", since: dayStart(first), until: dayStart(last) + 86400 });
    for (const v of r?.data?.[0]?.values ?? []) { const d = rday(Date.parse(v.end_time) - DAY); if (d >= first && d <= last) row(d).reach = n(v.value); }
  });
  // the rest are totals for a range, so one call per day
  const ds: string[] = []; for (let t = Date.parse(first + "T12:00:00Z"); rday(t - 3 * 36e5) <= last; t += DAY) ds.push(rday(t - 3 * 36e5));
  await pool(ds, 4, (d) => soft(`day ${d}`, async () => {
    const r = await get(`${id}/insights`, { metric: "views,profile_views,accounts_engaged,total_interactions,likes,comments,saves,shares", metric_type: "total_value", period: "day", since: dayStart(d), until: dayStart(d) + 86400 });
    const m: Record<string, number | null> = {}; for (const x of r?.data ?? []) m[x.name] = n(x.total_value?.value);
    Object.assign(row(d), { views: m.views, profile_views: m.profile_views, engagement: m.total_interactions ?? m.accounts_engaged, likes: m.likes, comments: m.comments, saves: m.saves, shares: m.shares });
  }));

  // posts: newest first, those inside the window get their numbers
  const posts: Record<string, unknown>[] = []; const since = Date.now() - postDays * DAY;
  let next: string | null = null, page = 0; const media: any[] = [];
  do {
    const r: any = next ? (calls++, await http(next)) : await get(`${id}/media`, { fields: "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count", limit: 50 });
    for (const m of r?.data ?? []) { if (Date.parse(m.timestamp) < since || media.length >= maxPosts) { next = null; break; } media.push(m); }
    next = media.length < maxPosts && r?.paging?.next && (r.data ?? []).length ? r.paging.next : null;
  } while (next && ++page < 10);
  await pool(media, 5, async (m) => {
    const reel = m.media_product_type === "REELS";
    const ins: Record<string, number | null> = {};
    await soft(`post ${m.id}`, async () => {
      const r = await get(`${m.id}/insights`, { metric: ["views", "reach", "saved", "shares", "total_interactions", reel ? "ig_reels_avg_watch_time" : ""].filter(Boolean).join(",") });
      for (const x of r?.data ?? []) ins[x.name] = n(x.values?.[0]?.value ?? x.total_value?.value);
    });
    posts.push({
      ext_id: String(m.id), url: m.permalink ?? "", posted_at: rday(Date.parse(m.timestamp)), title: String(m.caption ?? "").split("\n")[0].slice(0, 300),
      format: reel ? "ريل أو فيديو قصير" : m.media_type === "CAROUSEL_ALBUM" ? "كاروسيل" : m.media_type === "VIDEO" ? "فيديو طويل" : "صورة",
      views: ins.views, reach: ins.reach, engagement: ins.total_interactions, likes: n(m.like_count), comments: n(m.comments_count), saves: ins.saved, shares: ins.shares,
      watch_time: ins.ig_reels_avg_watch_time != null ? Math.round(ins.ig_reels_avg_watch_time / 100) / 10 : null,
    });
  });

  // audience: needs 100+ followers; Instagram returns nothing below that
  const audience: Record<string, Record<string, number>> = {};
  for (const b of ["country", "city", "age", "gender"]) {
    await soft(`audience ${b}`, async () => {
      const r = await get(`${id}/insights`, { metric: "follower_demographics", period: "lifetime", metric_type: "total_value", breakdown: b });
      const o: Record<string, number> = {};
      for (const x of r?.data?.[0]?.total_value?.breakdowns?.[0]?.results ?? []) o[String(x.dimension_values?.[0] ?? "")] = Number(x.value) || 0;
      if (Object.keys(o).length) audience[b] = o;
    });
  }
  await soft("online", async () => {
    const r = await get(`${id}/insights`, { metric: "online_followers", period: "lifetime" });
    const v = (r?.data?.[0]?.values ?? []).filter((x: any) => x?.value && Object.keys(x.value).length).pop()?.value;
    if (v) audience.online = Object.fromEntries(Object.entries(v).map(([h, c]) => [h, Number(c) || 0]));
  });

  return { ext_id: id, handle: me.username ?? "", url: me.username ? `https://www.instagram.com/${me.username}/` : "", stats: Object.values(byDay), posts, audience, warnings, calls };
}

// ───────────── TikTok ─────────────
export const ttAuthUrl = (clientKey: string, redirect: string, state: string) =>
  `https://www.tiktok.com/v2/auth/authorize/?${qs({ client_key: clientKey, response_type: "code", scope: TT_SCOPES, redirect_uri: redirect, state })}`;

const ttToken = (j: any) => ({
  access_token: j.access_token as string, refresh_token: j.refresh_token as string, open_id: String(j.open_id ?? ""), scope: String(j.scope ?? ""),
  expires_at: new Date(Date.now() + (j.expires_in ?? 86400) * 1000).toISOString(), refresh_expires_at: new Date(Date.now() + (j.refresh_expires_in ?? 31536000) * 1000).toISOString(),
});
const form = (o: Record<string, string>) => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(o) });
export async function ttExchange(http: Http, key: string, secret: string, redirect: string, code: string) {
  return ttToken(await http("https://open.tiktokapis.com/v2/oauth/token/", form({ client_key: key, client_secret: secret, code, grant_type: "authorization_code", redirect_uri: redirect })));
}
export async function ttRefresh(http: Http, key: string, secret: string, refresh: string) {
  return ttToken(await http("https://open.tiktokapis.com/v2/oauth/token/", form({ client_key: key, client_secret: secret, grant_type: "refresh_token", refresh_token: refresh })));
}

// prev: what the last pull saw ({day, views, likes, comments, shares}) so today's change can be worked out
export async function ttPull(http: Http, token: string, prev: Record<string, any> = {}, { maxPosts = 100 } = {}): Promise<Pull> {
  let calls = 0; const warnings: string[] = [];
  const H = { Authorization: `Bearer ${token}` };
  calls++;
  const u = (await http(`https://open.tiktokapis.com/v2/user/info/?fields=open_id,username,display_name,profile_deep_link,follower_count,likes_count,video_count`, { headers: H }))?.data?.user ?? {};
  const vids: any[] = []; let cursor: number | undefined, more = true, page = 0;
  while (more && vids.length < maxPosts && page++ < 10) {
    calls++;
    const r = await http(`https://open.tiktokapis.com/v2/video/list/?fields=id,create_time,title,video_description,share_url,duration,view_count,like_count,comment_count,share_count`,
      { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ max_count: 20, ...(cursor ? { cursor } : {}) }) });
    vids.push(...(r?.data?.videos ?? [])); cursor = r?.data?.cursor; more = !!r?.data?.has_more;
  }
  const tot = (k: string) => vids.reduce((s, v) => s + (Number(v[k]) || 0), 0);
  const now = { day: rday(), views: tot("view_count"), likes: tot("like_count"), comments: tot("comment_count"), shares: tot("share_count") };
  // change since the last pull (only when the last pull is from an earlier day and the list was complete both times)
  const delta = (k: "views" | "likes" | "comments" | "shares") => prev.day && prev.day < now.day && prev.complete && !more && prev[k] != null ? Math.max(0, now[k] - prev[k]) : null;
  const stats = [{ day: now.day, followers: n(u.follower_count), posts: n(u.video_count), views: delta("views"), likes: delta("likes"), comments: delta("comments"), shares: delta("shares"),
    engagement: delta("likes") == null ? null : (delta("likes") ?? 0) + (delta("comments") ?? 0) + (delta("shares") ?? 0) }];
  if (more) warnings.push(`only the newest ${vids.length} videos were read`);
  const posts = vids.map((v) => ({
    ext_id: String(v.id), url: v.share_url ?? "", posted_at: rday(Number(v.create_time) * 1000), title: String(v.title || v.video_description || "").split("\n")[0].slice(0, 300),
    format: "ريل أو فيديو قصير", views: n(v.view_count), likes: n(v.like_count), comments: n(v.comment_count), shares: n(v.share_count),
    engagement: (Number(v.like_count) || 0) + (Number(v.comment_count) || 0) + (Number(v.share_count) || 0), duration: n(v.duration),
  }));
  // the day's totals are kept only once per day (the first pull of the day), so several pulls a day don't shrink the change
  const meta = prev.day === now.day ? prev : { ...now, complete: !more };
  return { ext_id: String(u.open_id ?? ""), handle: u.username ?? "", url: u.username ? `https://www.tiktok.com/@${u.username}` : (u.profile_deep_link ?? ""), stats, posts, audience: {}, warnings, meta, calls };
}

// ───────────── one account, end to end (the database is passed in, so tests can use their own) ─────────────
export type Store = {
  token(account: string): Promise<Record<string, any> | null>;
  saveToken(account: string, provider: string, t: Record<string, unknown>): Promise<void>;
  ingest(p: Record<string, unknown>): Promise<unknown>;
};
export type Keys = { ig: { id: string; secret: string }; tt: { key: string; secret: string } };
export type Result = { ok: boolean; status: string; error?: string; stored?: unknown; warnings?: string[]; calls?: number; ms?: number };
export const ready = (k: Keys, p: string) => p === "instagram" ? !!(k.ig.id && k.ig.secret) : p === "tiktok" ? !!(k.tt.key && k.tt.secret) : false;

export async function runSync(db: Store, http: Http, keys: Keys, account: string, { first = false } = {}): Promise<Result> {
  const t0 = Date.now();
  const fail = async (status: "error" | "expired", msg: string): Promise<Result> => {
    await db.ingest({ account_id: account, status, error: msg });
    return { ok: false, status, error: msg, ms: Date.now() - t0 };
  };
  const tok = await db.token(account);
  if (!tok) return fail("expired", "لا يوجد ربط محفوظ، أعد الربط");
  if (!ready(keys, tok.provider)) return fail("error", "الربط غير مفعّل على الخادم");
  try {
    const cur: Record<string, any> = { ...tok };
    const left = tok.expires_at ? Date.parse(tok.expires_at) - Date.now() : Infinity;
    if (tok.provider === "instagram" && left < 10 * DAY) Object.assign(cur, await igRefresh(http, cur.access_token));   // 60-day token: renew in its last 10 days
    if (tok.provider === "tiktok" && left < 36e5) Object.assign(cur, await ttRefresh(http, keys.tt.key, keys.tt.secret, cur.refresh_token));   // 24-hour token: renew with the year-long refresh token
    if (cur.access_token !== tok.access_token) await db.saveToken(account, tok.provider, { ...pick(cur), access_token: cur.access_token, meta: cur.meta ?? {} });
    const token = cur.access_token as string;
    const p = tok.provider === "instagram"
      ? await igPull(http, token, first ? { days: 30, postDays: 90, maxPosts: 60 } : { days: 3, postDays: 60, maxPosts: 40 })
      : await ttPull(http, token, tok.meta ?? {}, { maxPosts: first ? 100 : 60 });
    const stored = await db.ingest({ account_id: account, status: "ok", error: p.warnings.length ? "ملاحظات: " + p.warnings.slice(0, 3).join(" · ") : "", ext_id: p.ext_id, handle: p.handle, url: p.url, stats: p.stats, posts: p.posts, audience: p.audience });
    if (p.meta) await db.saveToken(account, tok.provider, { ...pick(cur), access_token: token, meta: p.meta });
    return { ok: true, status: "ok", stored, warnings: p.warnings, calls: p.calls, ms: Date.now() - t0 };
  } catch (e) {
    const err = e as ApiError;
    return fail(err.expired ? "expired" : "error", err.expired ? "انتهت صلاحية الربط، أعد الربط" : String(err.message || err));
  }
}
const pick = (t: Record<string, any>) => ({ refresh_token: t.refresh_token ?? "", expires_at: t.expires_at ?? null, refresh_expires_at: t.refresh_expires_at ?? null, scope: t.scope ?? "" });
