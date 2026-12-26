// عدّاد مكتبة Civil Bites: يسجّل أحداث مجهولة (بدون IP ولا بيانات شخصية) في D1
// v2 (26/12/2026): أحداث wa وreq وvote، وGET /api/e?votes=1 يرجع عدد الأصوات (زائر واحد = صوت واحد لكل خيار)
const EV = new Set(["visit", "hash", "dl", "link", "dlall", "save", "unsave", "share", "share_site", "share_bag", "follow", "open", "search", "wa", "req", "vote"]);
const clip = (s, n) => String(s ?? "").slice(0, n);
const ok = () => new Response(null, { status: 204 });

export async function onRequestPost({ request, env }) {
  try {
    const ua = request.headers.get("user-agent") || "";
    if (/bot|crawl|spider|preview|facebookexternalhit/i.test(ua)) return ok();
    const d = JSON.parse(await request.text());
    if (!EV.has(d.ev)) return ok();
    const dev = /iPhone|iPad/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "other";
    await env.DB.prepare(
      "INSERT INTO ev (ts, ev, id, v, vid, sid, ref, iab, country, dev) VALUES (?,?,?,?,?,?,?,?,?,?)"
    ).bind(
      Date.now(), d.ev, clip(d.id, 60), clip(d.v, 300), clip(d.vid, 16), clip(d.sid, 12),
      clip(d.ref, 60), d.iab ? 1 : 0, (request.cf && request.cf.country) || "", dev
    ).run();
  } catch (e) {}
  return ok();
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (!url.searchParams.has("votes")) return new Response("Method Not Allowed", { status: 405 });
  const out = {};
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, COUNT(DISTINCT vid) n FROM ev WHERE ev='vote' AND id LIKE 'v-%' GROUP BY id"
    ).all();
    (results || []).forEach(r => { out[r.id] = r.n; });
  } catch (e) {}
  return new Response(JSON.stringify(out), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=30" }
  });
}

export function onRequest() {
  return new Response("Method Not Allowed", { status: 405 });
}
