// عدّاد مكتبة Civil Bites: يسجّل أحداث مجهولة (بدون IP ولا بيانات شخصية) في D1
const EV = new Set(["visit", "hash", "dl", "link", "dlall", "save", "unsave", "share", "share_site", "share_bag", "follow", "open", "search"]);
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

export function onRequest() {
  return new Response("Method Not Allowed", { status: 405 });
}
