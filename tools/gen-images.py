"""صور صفحات الملفات: pv/CB-XX.webp (أول صفحة بعرض 720) و og/CB-XX.jpg (صورة المشاركة 1200x630).
تشغيل: python3 tools/gen-images.py [CB-22 ...]   (بدون أرقام = كل الملفات). يحتاج pdftoppm وPillow وplaywright."""
import json, os, re, subprocess, sys, tempfile, asyncio
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
arr = re.search(r"const FILES = (\[.*?\n\]);", src, re.S).group(1)
FILES = json.loads(subprocess.check_output(["node", "-e", "process.stdout.write(JSON.stringify(eval(require('fs').readFileSync(0,'utf8'))))"], input=arr.encode()))
want = set(sys.argv[1:])
todo = [x for x in FILES if not want or x["id"] in want]

def preview(x):
    out = os.path.join(ROOT, "pv", x["id"] + ".webp")
    if x["f"] == "pdf":
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-png", "-scale-to-x", "720", "-scale-to-y", "-1", os.path.join(ROOT, "files", x["id"] + ".pdf"), os.path.join(d, "p")], check=True)
            im = Image.open(os.path.join(d, sorted(os.listdir(d))[0])).convert("RGB")
    else:
        im = Image.open(os.path.join(ROOT, "thumb-" + x["id"] + ".webp")).convert("RGB")
    im.save(out, "WEBP", quality=78, method=6)
    return out

OG = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:A;src:url(file://%(root)s/fonts/noto-sans-arabic-arabic-900-normal.woff2);font-weight:900}
@font-face{font-family:A;src:url(file://%(root)s/fonts/noto-sans-arabic-arabic-700-normal.woff2);font-weight:700}
@font-face{font-family:L;src:url(file://%(root)s/fonts/noto-sans-latin-900-normal.woff2);font-weight:900}
@font-face{font-family:L;src:url(file://%(root)s/fonts/noto-sans-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:A,L,sans-serif;color:#111;background:#fff;
 background-image:linear-gradient(#EFEFEF 2px,transparent 2px),linear-gradient(90deg,#EFEFEF 2px,transparent 2px);background-size:42px 42px;position:relative}
.bar{position:absolute;top:0;left:0;right:0;height:22px;background:#FFD60A}
.pg{position:absolute;left:64px;top:70px;width:330px;height:500px;border:4px solid #111;border-radius:16px;overflow:hidden;background:#fff;box-shadow:14px 14px 0 #FFD60A}
.pg img{width:100%%;display:block}
.t{position:absolute;right:64px;top:70px;width:690px}
.wm{font-family:L;font-weight:900;font-size:40px;direction:ltr;text-align:right;letter-spacing:-1px}
.wm i{font-style:normal;color:#111}.wm s{text-decoration:none;color:#FFD60A}
.row{display:flex;gap:14px;align-items:center;margin-top:38px}
.code{font-family:L;font-weight:700;font-size:28px;background:#FFD60A;border:3px solid #111;border-radius:10px;padding:2px 14px;direction:ltr}
.cat{font-weight:700;font-size:28px;color:#555}
h1{font-weight:900;font-size:%(fs)spx;line-height:1.3;margin-top:22px}
h1 span{background:linear-gradient(transparent 62%%,#FFD60A 62%%)}
.free{position:absolute;right:64px;bottom:62px;display:flex;gap:14px;align-items:center}
.b{background:#111;color:#fff;font-weight:900;font-size:30px;padding:12px 24px;border-radius:14px}
.u{font-family:L;font-weight:700;font-size:26px;color:#444;direction:ltr}
</style></head><body><div class="bar"></div>
<div class="pg"><img src="file://%(pv)s"></div>
<div class="t"><div class="wm">civil bites<s>.</s></div>
<div class="row"><span class="code">%(id)s</span><span class="cat">%(cat)s</span></div>
<h1><span>%(t)s</span></h1></div>
<div class="free"><span class="u">civilbites.pages.dev</span><span class="b">ملف مجاني · %(fmt)s</span></div>
</body></html>"""

async def og_all(items):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome") if os.path.exists("/usr/bin/google-chrome") else await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1200, "height":630})
        for x, pv in items:
            t = x["t"]; fs = 76 if len(t) <= 14 else 64 if len(t) <= 22 else 54
            html = OG % {"root": ROOT, "pv": pv, "id": x["id"], "cat": x.get("cat") or "ملف موقع", "t": t, "fs": fs, "fmt": "Excel" if x["f"] == "xlsx" else "PDF"}
            tmp = os.path.join(ROOT, "tools", "_og.html"); open(tmp, "w", encoding="utf-8").write(html)
            await pg.goto("file://" + tmp); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(150)
            await pg.screenshot(path=os.path.join(ROOT, "og", x["id"] + ".jpg"), type="jpeg", quality=84)
        os.remove(os.path.join(ROOT, "tools", "_og.html"))
        await b.close()

items = [(x, preview(x)) for x in todo]
asyncio.run(og_all(items))
print("done", len(items))
