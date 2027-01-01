// يولّد صفحة ثابتة لكل ملف (f/<sl>.html) وsitemap.xml من مصفوفة FILES في index.html، ومعها about.html وprivacy.html و404.html.
// lastmod بالـsitemap = حقل up تبع الملف (آخر تعديل فعلي)، مش تاريخ التشغيل.
// تشغيل: node tools/gen-pages.mjs   ثم ارفع مجلد f/ وsitemap.xml والصفحات التلاتة. الصور من tools/gen-images.py.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const FILES = (0, eval)(src.match(/const FILES = (\[[\s\S]*?\n\]);/)[1]);
const between = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) throw new Error("missing " + a); return src.slice(src.indexOf("\n", i) + 1, j); };
// نص المشاركة والروابط والتاريخ من نفس كود الرئيسية
const { SITE, pageUrl, waHref, arDate, PD_TXT } = new Function(between("/* @shared", "/* @/shared */") + "\nreturn { SITE, pageUrl, waHref, arDate, PD_TXT };")();
const SESS_JS = between("/* @sess", "/* @/sess */").trim();
const CATS = (0, eval)(src.match(/const CATS = (\[.*?\]);/)[1]);
const FM = Object.fromEntries(FILES.map(x => [x.id, x]));
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// صفحات ثابتة غير الملفات: غيّر التاريخ بس لما يتغير نصها
const STATIC = [{ p: "about", up: "2027-01-01" }, { p: "privacy", up: "2027-01-01" }];
const fmtName = x => (x.f === "xlsx" ? "Excel" : x.f.toUpperCase());
const mime = x => (x.f === "xlsx" ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "application/pdf");
const size = x => (x.kb >= 1000 ? (x.kb / 1000).toFixed(1) + " MB" : x.kb + " KB");
const cut = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…");
const newest = [...FILES].sort((a, b) => ((b.a || "") + b.id).localeCompare((a.a || "") + a.id));

const LOGO = (w) => `<svg width="${w}" height="${w}" viewBox="0 0 108 108" aria-hidden="true"><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="108" height="108"><rect width="108" height="108" fill="#fff"/><ellipse cx="30.5" cy="55.5" rx="5" ry="7.5" fill="#000"/><rect x="30" y="52.3" width="17" height="6.4" fill="#000"/><ellipse cx="64" cy="55.7" rx="7" ry="7.5" fill="#000"/></mask></defs><rect width="108" height="108" rx="14" fill="#fff"/><g mask="url(#m)" fill="#111"><ellipse cx="30" cy="55.5" rx="14.5" ry="15.5"/><rect x="48.8" y="32" width="7.7" height="38.5"/><ellipse cx="65.5" cy="55.5" rx="15.5" ry="15.5"/></g><circle cx="89.2" cy="65.6" r="4.5" fill="#FFD60A"/></svg>`;
const WA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2z"/><path class="f" d="M9 8.3c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.6.7c-.1.2-.2.3 0 .6.6 1 1.6 1.9 2.7 2.4.3.1.4.1.6-.1l.7-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.2 1.2-.8 1.6-.6.4-1.5.6-2.6.2a9.4 9.4 0 0 1-5.3-4.6c-.6-1.2-.5-2.5.1-3.5z"/></svg>`;

const CSS = `@font-face{font-family:"Noto Sans Arabic";src:url(/fonts/noto-sans-arabic-arabic-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Noto Sans Arabic";src:url(/fonts/noto-sans-arabic-arabic-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Noto Sans Arabic";src:url(/fonts/noto-sans-arabic-arabic-900-normal.woff2) format("woff2");font-weight:900;font-display:swap}
@font-face{font-family:"Noto Sans";src:url(/fonts/noto-sans-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Noto Sans";src:url(/fonts/noto-sans-latin-900-normal.woff2) format("woff2");font-weight:900;font-display:swap}
:root{--y:#FFD60A;--k:#111;--g:#5f5f5f;--mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;color-scheme:light}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;font-family:"Noto Sans Arabic","Noto Sans",system-ui,sans-serif;color:var(--k);background:#fff;background-image:linear-gradient(#EFEFEF 1px,transparent 1px),linear-gradient(90deg,#EFEFEF 1px,transparent 1px);background-size:28px 28px;-webkit-tap-highlight-color:transparent}
a,button{color:inherit;font:inherit;-webkit-appearance:none;appearance:none;touch-action:manipulation}
.dl:active,.wa:active,.follow:active,.all:active,.list a:active,.cta a:active,button:active{transform:scale(.97)}
button,.dl,.wa,.follow,.all,.cta a{user-select:none;-webkit-user-select:none}
:focus-visible{outline:3px solid var(--k);outline-offset:2px;box-shadow:0 0 0 6px var(--y)}
.wrap{max-width:760px;margin:0 auto;padding:0 16px;padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}
.hdr{background:var(--k);color:#fff}
.row{display:flex;justify-content:space-between;align-items:center;padding:12px 0}
.wm{display:flex;align-items:center;gap:10px;text-decoration:none;direction:ltr}.wm svg{flex:none;display:block}
.wm b{display:block;font-family:"Noto Sans",sans-serif;font-weight:900;font-size:20px;letter-spacing:-.5px;line-height:1;color:#fff}.wm span{font-size:12px;color:#bdbdbd;font-weight:700}
.follow{background:var(--y);color:var(--k);text-decoration:none;font-weight:900;font-size:14px;padding:10px 14px;border-radius:10px;min-height:44px;display:inline-flex;align-items:center}
.crumb{font-size:13px;font-weight:700;padding:14px 0 0;color:var(--g)}.crumb a{color:var(--k)}
.tags{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0 6px}
.code{font-family:var(--mono);font-weight:700;font-size:13px;background:var(--y);border:2px solid var(--k);border-radius:6px;padding:1px 8px;direction:ltr;unicode-bidi:isolate}
.cat{font-size:13px;font-weight:700;color:var(--g)}
.fmt{font-family:var(--mono);font-weight:700;font-size:11px;color:var(--g);border:1.5px solid #ccc;border-radius:6px;padding:2px 6px;direction:ltr;unicode-bidi:isolate;background:#fff}
h1{font-size:clamp(26px,7.4vw,40px);font-weight:900;line-height:1.35;margin:4px 0 8px}
.lead{font-size:16px;line-height:1.75;color:#333;margin:0 0 14px}
.box{background:#fff;border:2px solid var(--k);border-radius:16px;padding:14px;margin:0 0 14px}
.when h2{margin:0 0 4px;font-size:14px;font-weight:900}.when p{margin:0;font-size:15px;line-height:1.7}
.fm{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:12px 0 0;font-size:13px;font-weight:700;color:var(--g)}
.fm .fmt{font-size:12px;color:var(--k);border-color:var(--k)}
.acts{display:flex;gap:8px;margin-top:10px}
.dl{position:relative;overflow:hidden;flex:1;display:flex;align-items:center;justify-content:center;gap:8px;background:var(--y);color:var(--k);border:2px solid var(--k);text-decoration:none;font-weight:900;font-size:17px;min-height:52px;border-radius:12px;isolation:isolate}
.dl .fill{position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--k);transform:scaleX(0);transform-origin:right;z-index:-1}
.dl.busy .fill{animation:fillin .7s ease-out forwards}@keyframes fillin{to{transform:scaleX(1)}}
.dl.done{background:var(--k);color:#fff}
.wa{flex:none;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 14px;min-height:52px;border:2px solid var(--k);border-radius:12px;background:#fff;text-decoration:none;font-weight:900;font-size:15px}
.wa svg{width:24px;height:24px;fill:none;stroke:#111;stroke-width:1.8;stroke-linejoin:round}.wa svg .f{fill:#1FA855;stroke:none}
.iab{display:none;margin:10px 0 0;background:#FFF8D6;border:2px solid var(--k);border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.7}.iab.on{display:block}
h2.s{font-size:18px;font-weight:900;margin:0 0 8px}
ul.in{margin:0;padding-inline-start:20px;line-height:1.9;font-size:15px}
.bigw{display:flex;align-items:center;gap:14px;text-decoration:none}
.big{flex:none;display:block;width:150px;height:auto;border:2px solid var(--k);border-radius:10px;background:#fff}
.bigw span{font-size:14px;line-height:1.7;color:var(--g);font-weight:700}
.list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.list a{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 12px;border:2px solid var(--k);border-radius:12px;background:#fff;text-decoration:none;font-weight:700;font-size:15px;line-height:1.5}
.list a .code{flex:none}
.cta{background:var(--k);color:#fff;border-radius:16px;padding:16px;margin:0 0 16px}
.cta b{display:block;font-size:17px;font-weight:900}.cta span{display:block;color:#ddd;font-size:14px;line-height:1.7;margin:4px 0 12px}
.cta .bt{display:flex;gap:8px;flex-wrap:wrap}
.cta a{flex:1 1 140px;display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:12px;font-weight:900;font-size:15px;text-decoration:none;border:2px solid #fff;color:#fff;text-align:center;padding:0 10px}
.cta a.y{background:var(--y);color:var(--k);border-color:var(--y)}
.all{display:flex;align-items:center;justify-content:center;min-height:52px;border:2px solid var(--k);border-radius:12px;background:var(--y);font-weight:900;font-size:16px;text-decoration:none;margin:0 0 16px}
footer{border-top:2px solid var(--k);padding:14px 0 calc(24px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13px;color:#555}
footer a{color:var(--k);font-weight:900;text-decoration:none;direction:ltr}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.pro{margin:10px 0 0;font-size:12.5px;line-height:1.7;color:var(--g);font-weight:700}
.pd{display:none;margin:10px 0 0;background:#FFF8D6;border:2px solid var(--k);border-radius:12px;padding:8px 10px 10px}
.pd.on{display:grid;gap:8px}
.pdh{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14.5px;line-height:1.6}
.pdx{flex:none;width:44px;height:44px;margin:-4px 0;margin-inline-end:-8px;display:grid;place-items:center;background:none;border:0;cursor:pointer}.pdx svg{width:18px;height:18px;fill:none;stroke:var(--k);stroke-width:2.6;stroke-linecap:round}
.pd .wa{width:100%;min-height:46px}.pd small{font-size:13px;font-weight:700;color:#444}
footer{align-items:center}footer .fl{display:flex;gap:16px}footer .fl a{display:inline-block;padding:6px 0}
.txt p{margin:0 0 10px;font-size:15.5px;line-height:1.9}.txt p:last-child{margin:0}
.sf{display:flex;gap:8px;margin:0 0 14px}.sf input{flex:1;min-width:0;min-height:52px;border:2px solid var(--k);border-radius:12px;padding:0 14px;font:inherit;font-size:16px;background:#fff;color:var(--k)}
.sf button{flex:none;min-height:52px;padding:0 20px;border:2px solid var(--k);border-radius:12px;background:var(--y);font-weight:900;font-size:16px;cursor:pointer}
.cats{display:flex;flex-wrap:wrap;gap:8px}.cats a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:2px solid var(--k);border-radius:10px;background:#fff;text-decoration:none;font-weight:900;font-size:14px}`;
const ICON = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 108 108'%3E%3Crect width='108' height='108' rx='22' fill='%23111'/%3E%3Ctext x='46' y='72' font-family='Arial' font-weight='900' font-size='52' fill='%23fff' text-anchor='middle'%3Ecb%3C/text%3E%3Ccircle cx='88' cy='66' r='7' fill='%23FFD60A'/%3E%3C/svg%3E">`;
const IG = "https://www.instagram.com/civilbites.ar";
const HEADER = `<header class="hdr"><div class="wrap"><div class="row">
  <a class="wm" href="/" aria-label="مكتبة Civil Bites">${LOGO(36)}<span><b>civil bites</b><span>@civilbites.ar</span></span></a>
  <a class="follow" href="${IG}" target="_blank" rel="noopener">تابع الحساب</a>
</div></div></header>`;
const FOOTER = `<footer><span>ملفات تعليمية، والمواصفات المعتمدة للمشروع هي المرجع.</span><span class="fl"><a href="/about">عن المكتبة</a><a href="/privacy">الخصوصية</a></span><a href="${IG}" target="_blank" rel="noopener">@civilbites.ar</a></footer>`;

function simple({ p, title, desc, robots, body }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light only">
<meta name="theme-color" content="#111111">
<title>${title} | Civil Bites</title>
<meta name="description" content="${desc}">
<meta name="robots" content="${robots}">
${p ? `<link rel="canonical" href="${SITE}/${p}">
<meta property="og:title" content="${title} | Civil Bites">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}/${p}">
<meta property="og:image" content="${SITE}/og.png">
` : ""}<link rel="apple-touch-icon" href="/icon-180.png">
${ICON}
<style>${CSS}</style>
</head>
<body>
${HEADER}
<main class="wrap">
${body}
  ${FOOTER}
</main>
</body>
</html>
`;
}
const PAGES = {
  "about.html": simple({ p: "about", title: "عن المكتبة", desc: "مكتبة Civil Bites: ملفات هندسة مدنية مجانية لمهندس الموقع.", robots: "index, follow", body: `  <nav class="crumb" aria-label="مسار الصفحة"><a href="/">مكتبة الملفات</a> ‹ <span>عن المكتبة</span></nav>
  <h1>عن المكتبة</h1>
  <section class="box txt"><p>مكتبة Civil Bites ملفات هندسة مدنية مجانية بالعربي: فحوصات، وجداول، ونماذج جاهزة للموقع.</p><p>معمولة لمهندس الموقع والمهندس الجديد، بتحمّلها مباشرة وبلا تسجيل.</p></section>
  <a class="all" href="/">افتح المكتبة</a>` }),
  "privacy.html": simple({ p: "privacy", title: "الخصوصية", desc: "شو بتسجّل مكتبة Civil Bites وشو ما بتسجّل: أحداث إحصائية مجهولة، بلا حسابات وبلا إيميلات.", robots: "index, follow", body: `  <nav class="crumb" aria-label="مسار الصفحة"><a href="/">مكتبة الملفات</a> ‹ <span>الخصوصية</span></nav>
  <h1>الخصوصية</h1>
  <section class="box txt"><h2 class="s">شو منسجّل؟</h2><p>أحداث إحصائية مجهولة لنحسّن المكتبة: الصفحات والملفات يلي بتنفتح أو بتتحمّل أو بتنشارك، كلمات البحث، الطلبات والتصويت، من وين إجت الزيارة، الدولة، ونوع الجهاز.</p><p>متصفحك بيحفظ رقم عشوائي لنعرف إذا الزيارة راجعة، وما بيدل على اسمك. بتقدر تمسحه بمسح بيانات الموقع. ومنستعمل كمان إحصائيات الزيارات من Cloudflare، الشركة يلي بتستضيف الموقع.</p></section>
  <section class="box txt"><h2 class="s">شو ما منجمع؟</h2><p>ما في حسابات ولا تسجيل، وما منطلب اسمك ولا إيميلك ولا رقمك، وما منحفظ عنوان الـ IP بإحصائياتنا.</p><p>خانة البحث وخانة طلب الملف بيوصلونا متل ما كتبتهم، فلا تكتب فيهم معلومات شخصية.</p></section>
  <section class="box txt"><h2 class="s">للتواصل</h2><p>عندك سؤال؟ راسلنا على إنستغرام: <a href="${IG}" target="_blank" rel="noopener"><b dir="ltr">@civilbites.ar</b></a></p></section>` }),
  "404.html": simple({ title: "الصفحة مش موجودة", desc: "الرابط غلط أو الصفحة انتقلت. دوّر بالمكتبة.", robots: "noindex", body: `  <div class="tags"><span class="code">404</span></div>
  <h1>هالصفحة مش موجودة</h1>
  <p class="lead">يمكن الرابط ناقص أو انكتب غلط. دوّر على الملف من هون:</p>
  <form class="sf" action="/" method="get" role="search"><input type="search" name="q" placeholder="مثلاً: هبوط" aria-label="بحث في الملفات" autocomplete="off" required><button type="submit">دوّر</button></form>
  <section class="box"><h2 class="s">أقسام المكتبة</h2><div class="cats">${CATS.filter(c => c !== "الكل").map(c => `<a href="/?cat=${encodeURIComponent(c)}">${c}</a>`).join("")}</div></section>
  <a class="all" href="/">الرئيسية: كل ملفات المكتبة</a>` })
};

function page(x) {
  const url = pageUrl(x), fileHref = `/files/${x.id}.${x.f}`, viewHref = `/view/${x.id}.${x.f}`;
  const title = `${x.t}: ملف ${fmtName(x)} مجاني لمهندس الموقع | Civil Bites`;
  const desc = cut(`${x.d} ${x.w ? "متى تستخدمه: " + x.w : ""} ملف مجاني بدون تسجيل.`.replace(/\s+/g, " ").trim(), 158);
  const rel = FM[x.r[0]];
  const others = [...FILES.filter(o => o.id !== x.id && o.id !== x.r[0] && o.cat && o.cat === x.cat), ...newest.filter(o => o.id !== x.id && o.id !== x.r[0])]
    .filter((o, i, a) => a.indexOf(o) === i).slice(0, 6);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource", "@id": url + "#file", name: x.t, description: x.d, url, inLanguage: "ar",
        isAccessibleForFree: true, encodingFormat: mime(x), image: `${SITE}/og/${x.id}.jpg`,
        keywords: (x.aliases || []).slice(0, 12).join(", "), audience: { "@type": "Audience", audienceType: "مهندسو الموقع، الهندسة المدنية" },
        ...(x.i && x.i.length ? { teaches: x.i } : {}),
        ...(x.a ? { datePublished: x.a } : {}), dateModified: x.up,
        associatedMedia: { "@type": "MediaObject", contentUrl: SITE + fileHref, encodingFormat: mime(x) },
        publisher: { "@type": "Organization", name: "Civil Bites", url: SITE + "/", logo: SITE + "/icon-180.png", sameAs: ["https://www.instagram.com/civilbites.ar"] }
      },
      {
        "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "مكتبة Civil Bites", item: SITE + "/" },
          { "@type": "ListItem", position: 2, name: x.t, item: url }
        ]
      }
    ]
  };
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light only">
<meta name="theme-color" content="#111111">
<meta name="format-detection" content="telephone=no">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="article">
<meta property="og:site_name" content="مكتبة Civil Bites">
<meta property="og:title" content="${esc(x.t)} (ملف مجاني)">
<meta property="og:description" content="${esc(x.w || x.d)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og/${x.id}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(x.t)}">
<meta property="og:locale" content="ar_AR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/og/${x.id}.jpg">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 108 108'%3E%3Crect width='108' height='108' rx='22' fill='%23111'/%3E%3Ctext x='46' y='72' font-family='Arial' font-weight='900' font-size='52' fill='%23fff' text-anchor='middle'%3Ecb%3C/text%3E%3Ccircle cx='88' cy='66' r='7' fill='%23FFD60A'/%3E%3C/svg%3E">
<link rel="preload" href="/fonts/noto-sans-arabic-arabic-900-normal.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>${CSS}</style>
</head>
<body>
${HEADER}
<main class="wrap">
  <nav class="crumb" aria-label="مسار الصفحة"><a href="/">مكتبة الملفات</a> ‹ <span>${esc(x.t)}</span></nav>
  <div class="tags"><span class="code">${x.id}</span><span class="cat">${esc(x.cat || "ملف موقع")}</span></div>
  <h1>${esc(x.t)}</h1>
  <p class="lead">${esc(x.d)}</p>
  <section class="box" aria-label="تحميل الملف">
    <div class="when"><h2>متى تستخدمه؟</h2><p>${esc(x.w || x.d)}</p></div>
    <p class="fm"><span class="fmt">${fmtName(x)} · ${size(x)}</span><span>مجاني، بدون تسجيل</span><span>آخر تحديث: <time datetime="${x.up}">${arDate(x.up)}</time></span></p>
    <div class="acts">
      <a class="dl" id="dl" href="${fileHref}" download="${x.id}.${x.f}" data-view="${viewHref}"><span class="fill"></span><span class="lb">حمّل مجاناً</span></a>
      <a class="wa" id="wa" href="${waHref(x)}" target="_blank" rel="noopener" aria-label="ابعت الملف لزميل عالواتساب">${WA}<span>واتساب</span></a>
    </div>
    <p class="iab" id="iab">الملف بيفتح هون لتقرأه. لتحفظه على جهازك: اضغط على النقاط فوق (⋯) واختار «فتح بالمتصفح»، وبعدين «حمّل».</p>
    <div class="pd" id="pd" role="status"></div>
    <template id="pdT"><div class="pdh"><b>${PD_TXT}</b><button class="pdx" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
      <a class="wa" href="${waHref(x)}" target="_blank" rel="noopener">${WA}<span>ابعته عالواتساب</span></a>
      <small>لنفس الشغل:</small><div class="list">${x.r.map(r => `<a class="rl2" href="/f/${FM[r].sl}" data-id="${r}"><span class="code">${r}</span><span>${esc(FM[r].t)}</span></a>`).join("")}</div></template>
    <p class="pro">مرجع مساعد بالموقع، راجع المخططات والمواصفات المعتمدة بمشروعك قبل التنفيذ</p>
  </section>
  ${x.i && x.i.length ? `<section class="box"><h2 class="s">شو داخل الملف؟</h2><ul class="in">${x.i.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
  <section class="box"><h2 class="s">أول صفحة من الملف</h2><a class="bigw" href="/pv/${x.id}.webp" target="_blank" rel="noopener"><img class="big" src="/pv/${x.id}.webp" alt="معاينة أول صفحة: ${esc(x.t)}" width="150" height="212" loading="lazy" decoding="async"><span>اضغط على الصورة لتشوفها بحجم كامل.</span></a></section>
  ${rel ? `<section class="box"><h2 class="s">ملف مرتبط</h2><ul class="list"><li><a href="/f/${rel.sl}"><span class="code">${rel.id}</span><span>${esc(rel.t)}</span></a></li></ul></section>` : ""}
  <section class="box"><h2 class="s">ملفات تانية من المكتبة</h2><ul class="list">${others.map(o => `<li><a href="/f/${o.sl}"><span class="code">${o.id}</span><span>${esc(o.t)}</span></a></li>`).join("")}</ul></section>
  <a class="all" href="/">كل ملفات المكتبة (${FILES.length} ملف)</a>
  <section class="cta"><b>بدك ملف مش موجود؟</b><span>اكتبلنا الموضوع، ومنشتغل على الأكتر طلباً. الملفات كلها مجانية وبدون تسجيل.</span>
    <div class="bt"><a class="y" href="/#req">اطلب ملف</a><a href="https://www.instagram.com/civilbites.ar" target="_blank" rel="noopener">تابع الحساب</a></div></section>
  ${FOOTER}
</main>
<script>
document.addEventListener("touchstart",()=>{},{passive:true}); // iOS Safari: بدون مستمع لمس ما بيشتغل ‎:active
(() => {
  const ID = ${JSON.stringify(x.id)}, SL = ${JSON.stringify(x.sl)};
  const IAB = /Instagram|FBAN|FBAV|FB_IAB|Messenger/i.test(navigator.userAgent);
  ${SESS_JS}
  const rid = n => Math.random().toString(36).slice(2, 2 + n);
  let vid = ""; try { vid = localStorage.getItem("cbV") || ""; if (!vid){ vid = rid(10); localStorage.setItem("cbV", vid); } } catch(_){}
  const sid = rid(8); let ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch(_){}
  const track = (ev, id, v) => { try { const body = JSON.stringify({ev, id: id || "", v: v == null ? "" : String(v), vid, sid, ref, iab: IAB ? 1 : 0, ...SESS.extra(ev)});
    if (navigator.sendBeacon && navigator.sendBeacon("/api/e", new Blob([body], {type:"text/plain"}))) return;
    fetch("/api/e", {method:"POST", body, keepalive:true}).catch(()=>{}); } catch(_){} };
  track("visit", "f/" + SL, ID);
  const a = document.getElementById("dl");
  if (IAB){ document.getElementById("iab").classList.add("on"); a.href = a.dataset.view; a.removeAttribute("download"); a.target = "_blank"; a.rel = "noopener"; a.querySelector(".lb").textContent = "افتح الملف"; }
  const LB = IAB ? ["افتح الملف", "انفتح الملف"] : ["حمّل مجاناً", "تم التحميل"];
  const pd = document.getElementById("pd");
  const showPd = () => { if (SESS.pdSeen(ID)) return; pd.replaceChildren(document.getElementById("pdT").content.cloneNode(true)); pd.classList.add("on"); };
  pd.addEventListener("click", e => {
    if (e.target.closest(".pdx")){ SESS.pdOff(); pd.classList.remove("on"); pd.replaceChildren(); }
    else if (e.target.closest(".wa")) track("wa", ID, "after");
    else { const l = e.target.closest(".rl2"); if (l) track("open", l.dataset.id, "after"); }
  });
  const done = () => { a.classList.remove("busy"); a.classList.add("done"); a.querySelector(".lb").textContent = LB[1]; showPd();
    setTimeout(() => { a.classList.remove("done"); a.querySelector(".lb").textContent = LB[0]; }, 6000); };
  a.addEventListener("click", async e => {
    track("dl", ID, "page");
    if (IAB){ setTimeout(done, 900); return; }
    e.preventDefault(); if (a.classList.contains("busy")) return; a.classList.add("busy"); const t0 = performance.now();
    try { const r = await fetch(a.href, {cache:"no-store"}); if (!r.ok) throw 0;
      const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], {type:"application/octet-stream"})), t = document.createElement("a");
      t.href = url; t.download = a.getAttribute("download"); document.body.appendChild(t); t.click(); t.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch(_) { location.href = a.href; }
    setTimeout(done, Math.max(0, 720 - (performance.now() - t0)));
  });
  document.getElementById("wa").addEventListener("click", () => track("wa", ID, "page"));
  document.querySelectorAll('a[href*="instagram.com/civilbites.ar"]').forEach(l => l.addEventListener("click", () => track("follow", "", "page")));
  document.querySelectorAll('a[href="/#req"]').forEach(l => l.addEventListener("click", () => track("open", ID, "req")));
})();
</script>
</body>
</html>
`;
}

for (const x of FILES) {
  if (!/^\d{4}-\d\d-\d\d$/.test(x.up || "")) throw new Error("missing up (date) for " + x.id);
  if (!Array.isArray(x.r) || x.r.length !== 2 || x.r.some(r => !FM[r] || r === x.id)) throw new Error("r must be two other files: " + x.id);
  const real = Math.round(fs.statSync(path.join(ROOT, "files", `${x.id}.${x.f}`)).size / 1024);
  if (real !== x.kb) console.warn(`size mismatch ${x.id}: kb:${x.kb} but the file is ${real} KB`);
}
fs.mkdirSync(path.join(ROOT, "f"), { recursive: true });
for (const x of FILES) {
  if (!x.sl) throw new Error("missing sl for " + x.id);
  fs.writeFileSync(path.join(ROOT, "f", x.sl + ".html"), page(x));
}
for (const [f, html] of Object.entries(PAGES)) fs.writeFileSync(path.join(ROOT, f), html);
const last = FILES.map(x => x.up).sort().pop();
const urls = [`  <url><loc>${SITE}/</loc><lastmod>${last}</lastmod></url>`,
  ...FILES.map(x => `  <url><loc>${pageUrl(x)}</loc><lastmod>${x.up}</lastmod><image:image><image:loc>${SITE}/pv/${x.id}.webp</image:loc></image:image></url>`),
  ...STATIC.map(x => `  <url><loc>${SITE}/${x.p}</loc><lastmod>${x.up}</lastmod></url>`)];
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`);
console.log("pages:", FILES.length, "sitemap urls:", urls.length);
