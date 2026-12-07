"""Draws assets/og-card.jpg - the 1200x630 picture that shows up when a link
to the site is pasted into Slack, WhatsApp, LinkedIn and the rest.

Rendered through a headless browser rather than drawn with PIL, because the
card has to be set in Inter at the same weights the site uses and getting that
right by hand-placing glyphs is a lot of work for a worse result. The browser
already has the font and the text engine.

Run it from the project root:

    python tools-draw-og-card.py

Needs playwright (pip install playwright && playwright install chromium).
The ground is the same wash as the hero, so a shared link and the page it
opens look like the same site.
"""
import base64
import pathlib
import re

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / 'assets' / 'og-card.jpg'

W, H = 1200, 630

# Inlined rather than linked, so the card renders the same whether or not the
# machine drawing it can reach the asset folder over a file:// relative path.
def data_uri(rel, mime):
    return 'data:%s;base64,%s' % (
        mime, base64.b64encode((ROOT / rel).read_bytes()).decode())


HTML = """<!doctype html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{
    width:%(W)dpx; height:%(H)dpx; overflow:hidden;
    font-family:Inter,system-ui,sans-serif;
    background:#fff url("%(wash)s") center/cover no-repeat;
    display:flex; flex-direction:column; justify-content:center;
    padding:0 84px; gap:40px;
  }
  .lockup{display:flex; align-items:center; gap:16px}
  .lockup img{width:56px; height:56px; display:block}
  .lockup span{font-size:40px; font-weight:800; color:#17191E; letter-spacing:-.022em}

  h1{font-size:76px; line-height:1.06; font-weight:800; color:#17191E; letter-spacing:-.032em}
  h1 em{font-style:normal; color:#CE332C}

  .pills{display:flex; gap:16px}
  .pill{
    background:#fff; border:1px solid #E4E5E8; border-radius:999px;
    padding:16px 26px; font-size:23px; font-weight:500; color:#5C5B5E;
    box-shadow:0 6px 24px rgba(18,18,20,.06); white-space:nowrap;
  }
  .pill b{font-weight:700; color:#CE332C}
</style></head>
<body>
  <div class="lockup">
    <img src="%(mark)s" alt="">
    <span>Gavenze</span>
  </div>
  <h1>Share your opinion<br>and <em>win rewards.</em></h1>
  <div class="pills">
    <span class="pill"><b>5&ndash;30</b> points a survey</span>
    <span class="pill"><b>275</b> points gets you a reward</span>
    <span class="pill">Free to join</span>
  </div>
</body></html>"""


def main():
    html = HTML % {
        'W': W, 'H': H,
        'wash': data_uri('assets/hero-wave-bg.svg', 'image/svg+xml'),
        'mark': data_uri('assets/logo-mark.png', 'image/png'),
    }
    with sync_playwright() as p:
        b = p.chromium.launch()
        # 1x on purpose. The og:image:width / og:image:height tags on every
        # page say 1200x630, and a scraper that finds a different size either
        # complains or re-scales it.
        pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1)
        pg.set_content(html, wait_until='networkidle')
        pg.wait_for_timeout(900)          # let the webfont swap in
        pg.screenshot(path=str(OUT), type='jpeg', quality=92)
        b.close()
    print('%s  %dx%d  %d KB' % (OUT.name, W, H, OUT.stat().st_size // 1024))


if __name__ == '__main__':
    main()
