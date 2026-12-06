from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1920, "height": 1080})
    page.goto("http://127.0.0.1:5173/lab", wait_until="networkidle")
    page.wait_for_timeout(800)

    op_select = page.locator("select").nth(2)
    for opt in op_select.locator("option").all():
        val = opt.get_attribute("value")
        op_select.select_option(val)
        page.wait_for_timeout(200)
        page.locator("button:has-text('Run computation')").click()
        page.wait_for_timeout(1200)
        page.locator("button:has-text('Payload Comparison')").click()
        page.wait_for_timeout(200)
        text = page.locator("main").inner_text()
        print(f"=== {val} ===")
        for l in text.splitlines():
            if any(k in l for k in ["B UTF-8", "Baseline", "Reduction", "Decision", "Outbound", "Saved", "0 B", "187 B", "158 B", "491 B", "%"]):
                print("  ", l.strip())
    b.close()
