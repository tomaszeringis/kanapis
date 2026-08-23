#!/usr/bin/env python3
"""
Migrate content from Wix to Sanity CMS.

This script:
1. Discovers all Wix pages from sitemap.xml
2. Scrapes each page using Playwright (Wix is client-side rendered)
3. Extracts structured content (titles, descriptions, body text, images)
4. Maps content to Sanity schema
5. Imports into Sanity CMS

Usage:
    python migrate_wix_to_sanity.py --sitemap https://www.kanapis.com/sitemap.xml --output wix-content.json
    python migrate_wix_to_sanity.py --sitemap https://www.kanapis.com/sitemap.xml --import-to-sanity

Requirements:
    pip install playwright
    playwright install chromium
    export SANITY_API_TOKEN=your_token
"""

import argparse
import json
import re
import sys
import time
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Optional

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("ERROR: Playwright not installed. Run: pip install playwright && playwright install chromium", file=sys.stderr)
    sys.exit(1)


NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
UA = "Mozilla/5.0 (compatible; wix-to-sanity-migration/1.0)"


@dataclass
class WixPage:
    url: str
    title: str = ""
    meta_description: str = ""
    body_text: str = ""
    headings: list = field(default_factory=list)
    images: list = field(default_factory=list)
    links: list = field(default_factory=list)
    page_type: str = "unknown"  # home, product, category, static
    error: Optional[str] = None


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="replace")


def extract_locs(xml_text: str) -> list[str]:
    root = ET.fromstring(xml_text)
    locs = []
    for loc in root.iter():
        if loc.tag.endswith("}loc") or loc.tag == "loc":
            if loc.text:
                locs.append(loc.text.strip())
    return locs


def discover_pages(base_url: str) -> list[str]:
    base_url = base_url.rstrip("/")
    if not base_url.endswith(".xml"):
        sitemap_url = f"{base_url}/sitemap.xml"
    else:
        sitemap_url = base_url
    print(f"Fetching {sitemap_url}", file=sys.stderr)
    
    top_level = extract_locs(fetch(sitemap_url))
    sub_sitemaps = [u for u in top_level if u.endswith(".xml")]
    all_pages = []
    
    if sub_sitemaps:
        print(f"Found sitemap index with {len(sub_sitemaps)} sub-sitemaps", file=sys.stderr)
        for sub_url in sub_sitemaps:
            print(f"  Fetching {sub_url}", file=sys.stderr)
            try:
                all_pages.extend(extract_locs(fetch(sub_url)))
            except Exception as e:
                print(f"  WARNING: failed to fetch {sub_url}: {e}", file=sys.stderr)
    else:
        all_pages = top_level
    
    # Filter to only HTML pages (not images, PDFs, etc.)
    html_pages = []
    for url in all_pages:
        # Skip image files, static assets, API endpoints
        if any(ext in url.lower() for ext in ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.pdf', '.woff', '.woff2', '.css', '.js']):
            continue
        # Skip Wix static CDN URLs
        if 'static.wixstatic.com' in url or 'static.parastorage.com' in url:
            continue
        # Skip API endpoints
        if '/_api/' in url or '/_serverless/' in url:
            continue
        html_pages.append(url)
    
    # De-dupe while preserving order.
    seen = set()
    deduped = []
    for u in html_pages:
        if u not in seen:
            seen.add(u)
            deduped.append(u)
    
    print(f"Total HTML pages discovered: {len(deduped)}", file=sys.stderr)
    return deduped


def classify_page(url: str, title: str = "") -> str:
    """Classify page type based on URL patterns and title."""
    url_lower = url.lower()
    title_lower = title.lower()
    
    if any(x in url_lower for x in ["/product-page/", "/products/"]):
        return "product"
    if any(x in url_lower for x in ["/category/", "/categories/", "/kategorijos/"]):
        return "category"
    if any(x in url_lower for x in ["/shop", "/parduotuvė"]):
        return "shop"
    if any(x in url_lower for x in ["/about", "/apie-mus"]):
        return "about"
    if any(x in url_lower for x in ["/contact", "/kontaktai"]):
        return "contact"
    if any(x in url_lower for x in ["/terms", "/terms-and-conditions"]):
        return "terms"
    if any(x in url_lower for x in ["/shipping", "/atsijungimas"]):
        return "shipping"
    if any(x in url_lower for x in ["/help", "/pagalba"]):
        return "help"
    if any(x in url_lower for x in ["/deals", "/akcijos"]):
        return "deals"
    if any(x in url_lower for x in ["/ideas", "/idejos"]):
        return "ideas"
    if any(x in url_lower for x in ["/trending"]):
        return "trending"
    if any(x in url_lower for x in ["/services", "/paslaugos"]):
        return "services"
    if url_lower.endswith("/") or url_lower.endswith("/lt/") or url_lower.endswith("/en/"):
        return "home"
    
    return "static"


def extract_page_content(page, url: str, delay: float = 0.5) -> WixPage:
    """Extract structured content from a rendered Wix page."""
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=15000)
        page.wait_for_timeout(500)  # Minimal wait for JS
        
        title = page.title()
        
        # Extract meta description
        meta_description = page.evaluate("""() => {
            const m = document.querySelector('meta[name="description"], meta[property="og:description"]');
            return m ? m.getAttribute('content') : '';
        }""")
        
        # Extract body text (fast - just get text content)
        body_text = page.evaluate("""() => {
            const el = document.querySelector('article, main, #SITE_MAIN, .site-main, body');
            return el ? el.innerText.trim() : '';
        }""")
        
        # Extract headings (limit to 10)
        headings = page.evaluate("""() => {
            const h = [];
            document.querySelectorAll('h1, h2, h3').forEach(el => {
                const text = el.innerText.trim();
                if (text) h.push({ level: el.tagName.toLowerCase(), text: text });
            });
            return h.slice(0, 10);
        }""")
        
        # Extract product images only
        images = page.evaluate("""() => {
            const imgs = [];
            document.querySelectorAll('img').forEach(img => {
                const src = img.src || img.getAttribute('data-src') || '';
                if (src && src.includes('wixstatic.com')) {
                    imgs.push({ src: src, alt: img.alt || '' });
                }
            });
            return imgs.slice(0, 10);
        }""")
        
        page_type = classify_page(url, title)
        
        return WixPage(
            url=url,
            title=title,
            meta_description=meta_description,
            body_text=body_text[:5000],  # Limit body text
            headings=headings,
            images=images,
            page_type=page_type,
        )
    except Exception as e:
        return WixPage(url=url, error=str(e))


def scrape_all_pages(urls: list[str], delay: float = 0.5) -> list[WixPage]:
    """Scrape all pages using Playwright."""
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        
        for i, url in enumerate(urls, 1):
            print(f"  [{i}/{len(urls)}] {url}", file=sys.stderr)
            result = extract_page_content(page, url, delay)
            results.append(result)
            time.sleep(delay)
        
        browser.close()
    
    return results


def save_to_json(pages: list[WixPage], output_path: str):
    """Save extracted content to JSON."""
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump([asdict(p) for p in pages], f, ensure_ascii=False, indent=2)
    print(f"Saved {len(pages)} pages to {output_path}", file=sys.stderr)


def load_from_json(input_path: str) -> list[WixPage]:
    """Load extracted content from JSON."""
    with open(input_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return [WixPage(**item) for item in data]


def main():
    ap = argparse.ArgumentParser(description="Migrate Wix content to Sanity")
    ap.add_argument("--sitemap", help="Wix sitemap URL (e.g., https://www.kanapis.com/sitemap.xml)")
    ap.add_argument("--urls-file", help="Text file with one URL per line")
    ap.add_argument("-o", "--output", default="wix-content.json", help="Output JSON file")
    ap.add_argument("--delay", type=float, default=0.5, help="Seconds between page loads")
    ap.add_argument("--import-to-sanity", action="store_true", help="Import extracted content to Sanity")
    ap.add_argument("--dry-run", action="store_true", help="Preview what would be imported")
    args = ap.parse_args()
    
    # Discover URLs
    if args.sitemap:
        urls = discover_pages(args.sitemap)
    elif args.urls_file:
        with open(args.urls_file, "r", encoding="utf-8") as f:
            urls = [line.strip() for line in f if line.strip()]
    else:
        # Default to known Wix URLs from our migration
        urls = [
            "https://www.kanapis.com/",
            "https://www.kanapis.com/about-us",
            "https://www.kanapis.com/contact-6",
            "https://www.kanapis.com/help-center",
            "https://www.kanapis.com/terms-and-conditions",
            "https://www.kanapis.com/shipping-and-returns",
            "https://www.kanapis.com/deals-and-offers",
            "https://www.kanapis.com/diy-project-and-ideas",
            "https://www.kanapis.com/shop",
            "https://www.kanapis.com/services",
            "https://www.kanapis.com/pergola",
            "https://www.kanapis.com/product-page/pergola-classic",
            "https://www.kanapis.com/product-page/bioclimatic-pergola",
            "https://www.kanapis.com/product-page/u-form-60-blind",
        ]
    
    print(f"Extracting content from {len(urls)} pages...", file=sys.stderr)
    pages = scrape_all_pages(urls, args.delay)
    
    # Save to JSON
    save_to_json(pages, args.output)
    
    # Print summary
    print(f"\nExtraction complete:", file=sys.stderr)
    print(f"  Total pages: {len(pages)}", file=sys.stderr)
    print(f"  Successful: {sum(1 for p in pages if not p.error)}", file=sys.stderr)
    print(f"  Failed: {sum(1 for p in pages if p.error)}", file=sys.stderr)
    print(f"  By type:", file=sys.stderr)
    types = {}
    for p in pages:
        types[p.page_type] = types.get(p.page_type, 0) + 1
    for t, c in sorted(types.items()):
        print(f"    {t}: {c}", file=sys.stderr)
    
    # Import to Sanity if requested
    if args.import_to_sanity:
        print("\nImporting to Sanity...", file=sys.stderr)
        try:
            import os
            sys.path.insert(0, str(Path(__file__).parent.parent))
            from scripts.seed_products_from_wix import import_to_sanity
            import_to_sanity(pages)
        except Exception as e:
            print(f"Import failed: {e}", file=sys.stderr)
            print("Use the JSON output to manually import.", file=sys.stderr)


if __name__ == "__main__":
    main()
