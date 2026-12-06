import os
import shutil
from playwright.sync_api import sync_playwright

ROOT = os.getcwd()
REC_DIR = os.path.join(ROOT, "DataShadow_Video_Project", "recordings")
TMP_DIR = os.path.join(REC_DIR, "_tmp")
os.makedirs(REC_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

CURSOR_JS = """
(() => {
  if (window.__dsCursorInit) return;
  window.__dsCursorInit = true;
  const cursor = document.createElement('div');
  cursor.id = '__ds-cursor';
  Object.assign(cursor.style, {
    position: 'fixed',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    background: 'rgba(8, 127, 117, 0.35)',
    border: '2.5px solid #087F75',
    boxShadow: '0 0 12px rgba(8, 127, 117, 0.45)',
    pointerEvents: 'none',
    zIndex: '2147483647',
    transform: 'translate(-50%, -50%)',
    transition: 'transform 0.12s ease-out, background 0.15s ease',
    left: '960px',
    top: '540px'
  });
  document.body.appendChild(cursor);
  window.__moveCursor = (x, y) => {
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
  };
  window.__clickPulse = () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1.65)';
    cursor.style.background = 'rgba(8, 127, 117, 0.65)';
    setTimeout(() => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.background = 'rgba(8, 127, 117, 0.35)';
    }, 180);
  };
  window.__highlightEl = (el) => {
    if (!el) return;
    const prev = el.style.outline;
    const prevOff = el.style.outlineOffset;
    el.style.outline = '3px solid #087F75';
    el.style.outlineOffset = '4px';
    el.style.transition = 'outline 0.25s ease';
    setTimeout(() => {
      el.style.outline = prev;
      el.style.outlineOffset = prevOff;
    }, 2600);
  };
})();
"""

def smooth_move_and_click(page, locator, pause_after=400):
    page.evaluate(CURSOR_JS)
    box = locator.bounding_box()
    if box:
        tx = box["x"] + box["width"] * 0.5
        ty = box["y"] + box["height"] * 0.5
        page.mouse.move(tx, ty, steps=18)
        page.evaluate(f"window.__moveCursor && window.__moveCursor({tx}, {ty})")
        page.wait_for_timeout(150)
        page.evaluate("window.__clickPulse && window.__clickPulse()")
    locator.click()
    page.wait_for_timeout(pause_after)

def smooth_scroll(page, target_y, duration_ms=1200):
    steps = max(10, duration_ms // 33)
    start_y = page.evaluate("window.scrollY")
    for i in range(1, steps + 1):
        t = i / steps
        # ease-in-out
        eased = t * t * (3 - 2 * t)
        y = start_y + (target_y - start_y) * eased
        page.evaluate(f"window.scrollTo(0, {y})")
        page.wait_for_timeout(33)

def highlight_selector(page, selector):
    page.evaluate(CURSOR_JS)
    page.evaluate("""(sel) => {
      const el = document.querySelector(sel);
      if (el && window.__highlightEl) window.__highlightEl(el);
    }""", selector)

def record_clip(name, fn):
    out_path = os.path.join(REC_DIR, f"{name}.webm")
    for f in os.listdir(TMP_DIR):
        os.remove(os.path.join(TMP_DIR, f))
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=TMP_DIR,
            record_video_size={"width": 1920, "height": 1080},
        )
        page = context.new_page()
        fn(page)
        page.close()
        context.close()
        browser.close()
    vids = [f for f in os.listdir(TMP_DIR) if f.endswith(".webm")]
    if vids:
        shutil.move(os.path.join(TMP_DIR, vids[0]), out_path)
        print("Recorded:", out_path)

# Clip 1: Homepage intro (00:03.50 - 00:16.10, ~13s)
def clip_home_intro(page):
    page.goto("http://127.0.0.1:5173/", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(2500)
    smooth_scroll(page, 280, 1800)
    page.wait_for_timeout(3500)
    smooth_scroll(page, 0, 1400)
    page.wait_for_timeout(4000)

# Clip 2: Architecture & Classifications & Backend (01:06.12 - 01:40.90, ~36s)
def clip_arch_and_class(page):
    page.goto("http://127.0.0.1:5173/architecture", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(3200)
    page.goto("http://127.0.0.1:5173/classifications", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(2000)
    smooth_scroll(page, 380, 1800)
    page.wait_for_timeout(6500)
    page.goto("http://127.0.0.1:5173/architecture", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(1500)
    smooth_scroll(page, 420, 2200)
    page.wait_for_timeout(8000)
    smooth_scroll(page, 900, 2200)
    page.wait_for_timeout(8500)

# Clip 3: Website Walkthrough: Home -> Classifications -> Policies -> Lab Intro (01:40.90 - 01:59.56, ~20s)
def clip_walkthrough(page):
    page.goto("http://127.0.0.1:5173/", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(1800)
    smooth_scroll(page, 520, 1600)
    page.wait_for_timeout(1500)
    page.goto("http://127.0.0.1:5173/classifications", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(2200)
    page.goto("http://127.0.0.1:5173/policies", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(2800)
    page.goto("http://127.0.0.1:5173/lab", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(2500)
    smooth_scroll(page, 380, 1600)
    page.wait_for_timeout(5500)

# Clip 4: Privacy Lab Demo 1 — Local Eligibility (01:59.56 - 02:21.88, ~24s)
def clip_lab_local(page):
    page.goto("http://127.0.0.1:5173/lab", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(1000)
    op_select = page.locator("select").nth(2)
    op_select.select_option("local-eligibility")
    page.wait_for_timeout(1800)
    smooth_move_and_click(page, page.locator("button:has-text('New synthetic profile')"), 2000)
    smooth_scroll(page, 520, 1200)
    page.wait_for_timeout(2500)
    smooth_move_and_click(page, page.locator("button:has-text('Run computation')"), 2200)
    smooth_scroll(page, 1050, 1400)
    page.wait_for_timeout(3500)
    smooth_move_and_click(page, page.locator("button:has-text('Network Inspector')"), 4500)
    page.wait_for_timeout(3000)

# Clip 5: Privacy Lab Demo 2 — Minimized Remote (02:21.88 - 02:45.30, ~25s)
def clip_lab_remote(page):
    page.goto("http://127.0.0.1:5173/lab", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(1000)
    op_select = page.locator("select").nth(2)
    op_select.select_option("resource-recommendations")
    page.wait_for_timeout(2500)
    smooth_scroll(page, 520, 1200)
    page.wait_for_timeout(3500)
    smooth_move_and_click(page, page.locator("button:has-text('Run computation')"), 2500)
    smooth_scroll(page, 1050, 1400)
    page.wait_for_timeout(3500)
    smooth_move_and_click(page, page.locator("button:has-text('Payload Comparison')"), 4500)
    smooth_move_and_click(page, page.locator("button:has-text('Result & Receipt')"), 4500)

# Clip 6: Privacy Lab Demo 3 — Hybrid Computation (02:45.30 - 03:05.06, ~21s)
def clip_lab_hybrid(page):
    page.goto("http://127.0.0.1:5173/lab", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(1000)
    op_select = page.locator("select").nth(2)
    op_select.select_option("hybrid-estimate")
    page.wait_for_timeout(2200)
    smooth_scroll(page, 520, 1200)
    page.wait_for_timeout(2500)
    smooth_move_and_click(page, page.locator("button:has-text('Run computation')"), 2500)
    smooth_scroll(page, 1050, 1400)
    page.wait_for_timeout(4500)
    smooth_move_and_click(page, page.locator("button:has-text('Trust Boundary')"), 4500)

# Clip 7: Offline Mode & Blocked Policy Guard (03:05.06 - 03:21.34, ~18s)
def clip_offline_blocked(page):
    page.goto("http://127.0.0.1:5173/offline", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(3500)
    smooth_scroll(page, 350, 1200)
    page.wait_for_timeout(3500)
    page.goto("http://127.0.0.1:5173/lab", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(800)
    op_select = page.locator("select").nth(2)
    op_select.select_option("raw-profile-export")
    page.wait_for_timeout(1200)
    smooth_move_and_click(page, page.locator("button:has-text('Run computation')"), 2000)
    smooth_scroll(page, 1050, 1200)
    page.wait_for_timeout(4000)

# Clip 8: Security Page (03:21.34 - 03:48.54, ~29s)
def clip_security(page):
    page.goto("http://127.0.0.1:5173/security", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(4000)
    smooth_scroll(page, 380, 2000)
    page.wait_for_timeout(8000)
    smooth_scroll(page, 780, 2000)
    page.wait_for_timeout(8000)
    smooth_scroll(page, 0, 1500)
    page.wait_for_timeout(4000)

# Clip 9: Docs & SDK & Finale (04:14.84 - 04:46.46, ~33s)
def clip_docs_finale(page):
    page.goto("http://127.0.0.1:5173/docs", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(4500)
    smooth_scroll(page, 400, 2000)
    page.wait_for_timeout(8000)
    smooth_scroll(page, 850, 2000)
    page.wait_for_timeout(6500)
    page.goto("http://127.0.0.1:5173/", wait_until="networkidle")
    page.evaluate(CURSOR_JS)
    page.wait_for_timeout(10000)

if __name__ == "__main__":
    record_clip("clip_01_home_intro", clip_home_intro)
    record_clip("clip_02_arch_class", clip_arch_and_class)
    record_clip("clip_03_walkthrough", clip_walkthrough)
    record_clip("clip_04_lab_local", clip_lab_local)
    record_clip("clip_05_lab_remote", clip_lab_remote)
    record_clip("clip_06_lab_hybrid", clip_lab_hybrid)
    record_clip("clip_07_offline_blocked", clip_offline_blocked)
    record_clip("clip_08_security", clip_security)
    record_clip("clip_09_docs_finale", clip_docs_finale)
    print("ALL WEBSITE DEMOS RECORDED!")
