#!/usr/bin/env python3
"""
Side-by-side verification: compare Astro dev build against live Wix site.
Takes screenshots of key pages from both and saves for comparison.
"""

import json
import sys
import time
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("ERROR: Playwright not installed.", file=sys.stderr)
    sys.exit(1)

ASTRO_BASE = "http://localhost:4322"
WIX_BASE = "https://www.kanapis.com"
UA = "Mozilla/5.0 (compatible; verification/1.0)"
OUTPUT_DIR = Path("wix-extraction/screenshots")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

PAGES = [
    ("homepage", "/", "/"),
    ("product", "/lt/produktai/pergola-classic/", "/product-page/pergola-classic"),
    ("about", "/lt/apie-mus/", "/about-us"),
    ("contact", "/lt/kontaktai/", "/contact-6"),
    ("help", "/lt/pagalba/", "/help-center"),
]


def screenshot_page(page, url, output_path, label):
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=20000)
        page.wait_for_timeout(2000)
        page.screenshot(path=str(output_path), full_page=False)
        print(f"  {label}: {url} -> {output_path.name}")
        return True
    except Exception as e:
        print(f"  {label} ERROR: {e}", file=sys.stderr)
        return False


def main():
    results = {}

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})

        for page_name, astro_path, wix_path in PAGES:
            print(f"\n{page_name}:", file=sys.stderr)

            astro_url = f"{ASTRO_BASE}{astro_path}"
            wix_url = f"{WIX_BASE}{wix_path}"

            astro_file = OUTPUT_DIR / f"{page_name}-astro.png"
            wix_file = OUTPUT_DIR / f"{page_name}-wix.png"

            astro_ok = screenshot_page(page, astro_url, astro_file, "Astro")
            time.sleep(0.5)
            wix_ok = screenshot_page(page, wix_url, wix_file, "Wix")

            results[page_name] = {
                "astro_url": astro_url,
                "wix_url": wix_url,
                "astro_screenshot": str(astro_file),
                "wix_screenshot": str(wix_file),
                "astro_ok": astro_ok,
                "wix_ok": wix_ok
            }

        browser.close()

    output_file = OUTPUT_DIR / "verification-results.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    print(f"\nScreenshots saved to: {OUTPUT_DIR}", file=sys.stderr)
    print(f"Results saved to: {output_file}", file=sys.stderr)

    for page_name, data in results.items():
        status = "OK" if data["astro_ok"] and data["wix_ok"] else "FAIL"
        print(f"  {page_name}: {status}", file=sys.stderr)


if __name__ == "__main__":
    main()
