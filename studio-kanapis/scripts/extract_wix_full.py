#!/usr/bin/env python3
"""
Fast Wix-to-Astro extraction - representative pages only.

Extracts computed CSS, fonts, colors, animations from key Wix pages.
Optimized for speed: 5 representative pages, minimal wait times.
"""

import argparse
import json
import os
import sys
import time
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Optional, List, Dict, Any

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("ERROR: Playwright not installed.", file=sys.stderr)
    sys.exit(1)

WIX_BASE = "https://www.kanapis.com"
UA = "Mozilla/5.0 (compatible; wix-to-astro-extraction/1.0)"

# 5 representative pages covering all major layouts
REPRESENTATIVE_PAGES = [
    ("homepage", "/"),
    ("product", "/product-page/pergola-classic"),
    ("category", "/category/all-products"),
    ("about", "/about-us"),
    ("contact", "/contact-6"),
]


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="replace")


def extract_locs(xml_text: str) -> List[str]:
    root = ET.fromstring(xml_text)
    locs = []
    for loc in root.iter():
        if loc.tag.endswith("}loc") or loc.tag == "loc":
            if loc.text:
                locs.append(loc.text.strip())
    return locs


def discover_wix_pages() -> List[str]:
    sitemap_url = f"{WIX_BASE}/sitemap.xml"
    top_level = extract_locs(fetch(sitemap_url))
    sub_sitemaps = [u for u in top_level if u.endswith(".xml")]
    all_pages = []
    
    for sub_url in sub_sitemaps:
        try:
            all_pages.extend(extract_locs(fetch(sub_url)))
        except Exception as e:
            print(f"  WARNING: {e}", file=sys.stderr)
    
    html_pages = []
    for url in all_pages:
        if any(ext in url.lower() for ext in ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.pdf', '.woff', '.woff2', '.css', '.js']):
            continue
        if 'static.wixstatic.com' in url or 'static.parastorage.com' in url:
            continue
        if '/_api/' in url or '/_serverless/' in url:
            continue
        html_pages.append(url)
    
    seen = set()
    deduped = []
    for u in html_pages:
        if u not in seen:
            seen.add(u)
            deduped.append(u)
    
    return deduped


def extract_page(page, url: str, output_dir: Path) -> Dict:
    """Extract all data from a single Wix page - optimized for speed."""
    print(f"  Extracting: {url}", file=sys.stderr)
    
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=15000)
        page.wait_for_timeout(800)  # Minimal wait for JS
        
        title = page.title()
        
        # Extract sections (lightweight)
        sections = page.evaluate("""() => {
            const sections = [];
            document.querySelectorAll('#SITE_MAIN > div, [data-testid="section"], section').forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.width > 200 && rect.height > 50) {
                    const cs = getComputedStyle(el);
                    sections.push({
                        tag: el.tagName.toLowerCase(),
                        class: el.className || '',
                        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                        bg: cs.backgroundColor,
                        padding: { top: cs.paddingTop, bottom: cs.paddingBottom }
                    });
                }
            });
            return sections.sort((a,b) => a.rect.y - b.rect.y).slice(0, 20);
        }""")
        
        # Extract fonts (lightweight)
        fonts = page.evaluate("""() => {
            const fonts = new Map();
            document.querySelectorAll('h1, h2, h3, p, span, a, button').forEach(el => {
                const cs = getComputedStyle(el);
                const key = `${cs.fontFamily}|${cs.fontWeight}|${cs.fontStyle}`;
                if (!fonts.has(key)) {
                    fonts.set(key, {
                        family: cs.fontFamily,
                        size: cs.fontSize,
                        weight: cs.fontWeight,
                        style: cs.fontStyle,
                        lineHeight: cs.lineHeight,
                        letterSpacing: cs.letterSpacing,
                        color: cs.color
                    });
                }
            });
            return Array.from(fonts.values());
        }""")
        
        # Extract colors
        colors = page.evaluate("""() => {
            const colors = [];
            const roles = [
                { role: 'heading', sel: 'h1, h2, h3' },
                { role: 'body', sel: 'p, span' },
                { role: 'link', sel: 'a' },
                { role: 'button', sel: 'button' },
                { role: 'bg', sel: 'body, #SITE_MAIN' }
            ];
            for (const r of roles) {
                const el = document.querySelector(r.sel);
                if (!el) continue;
                const cs = getComputedStyle(el);
                colors.push({ role: r.role, color: cs.color, bg: cs.backgroundColor });
            }
            return colors;
        }""")
        
        # Extract animations
        animations = page.evaluate("""() => {
            const recipes = new Map();
            document.getAnimations().forEach(a => {
                const t = a.effect.getComputedTiming();
                const kf = a.effect.getKeyframes();
                if (!kf || kf.length < 2) return;
                const props = Object.keys(kf[0]).filter(k => !['offset','easing','composite','computedOffset'].includes(k));
                const key = `dur=${t.duration} props=${props.join(',')}`;
                recipes.set(key, (recipes.get(key) || 0) + 1);
            });
            return Array.from(recipes.entries()).map(([k,v]) => ({recipe: k, count: v}));
        }""")
        
        # Extract parallax
        parallax = page.evaluate("""() => {
            const imgs = Array.from(document.querySelectorAll('img')).filter(el => 
                el.getBoundingClientRect().width > 40
            );
            if (imgs.length === 0) return { detected: false };
            const start = window.scrollY;
            const before = imgs.map(el => el.getBoundingClientRect().top);
            window.scrollTo(0, start + 300);
            return new Promise(r => setTimeout(() => {
                const after = imgs.map(el => el.getBoundingClientRect().top);
                window.scrollTo(0, start);
                const nonMatching = before.map((b,i) => Math.round(b - after[i]) - 300).filter(d => Math.abs(d) > 3);
                r({ detected: nonMatching.length > 0, checked: imgs.length });
            }, 150));
        }""")
        
        # Download images
        images = page.evaluate("""() => {
            const imgs = [];
            document.querySelectorAll('img').forEach(img => {
                const src = img.src || img.getAttribute('data-src') || '';
                if (src && src.includes('wixstatic.com')) {
                    imgs.push({ src, alt: img.alt || '' });
                }
            });
            return imgs.slice(0, 15);
        }""")
        
        downloaded = []
        for img in images:
            try:
                parsed = urllib.parse.urlparse(img['src'])
                fname = parsed.path.split('/')[-1] or f"img_{hash(img['src'])}.jpg"
                out_path = output_dir / fname
                if not out_path.exists():
                    req = urllib.request.Request(img['src'], headers={"User-Agent": UA})
                    with urllib.request.urlopen(req, timeout=10) as resp:
                        data = resp.read()
                        if len(data) > 1000:
                            out_path.write_bytes(data)
                            downloaded.append(str(out_path))
            except Exception as e:
                pass
        
        return {
            'url': url,
            'title': title,
            'sections': sections,
            'fonts': fonts,
            'colors': colors,
            'animations': animations,
            'parallax': parallax if isinstance(parallax, dict) else {'detected': False},
            'images_downloaded': len(downloaded),
            'image_paths': downloaded
        }
    except Exception as e:
        return {'url': url, 'error': str(e)}


def main():
    ap = argparse.ArgumentParser(description="Fast Wix extraction")
    ap.add_argument("--output", default="wix-extraction-fast.json")
    ap.add_argument("--output-dir", default="wix-assets")
    ap.add_argument("--delay", type=float, default=0.2)
    args = ap.parse_args()
    
    output_dir = Path(args.output_dir)
    output_dir.mkdir(exist_ok=True)
    
    urls = [f"{WIX_BASE}{path}" for _, path in REPRESENTATIVE_PAGES]
    pages = []
    
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        
        for i, url in enumerate(urls, 1):
            print(f"\n[{i}/{len(urls)}]", file=sys.stderr)
            result = extract_page(page, url, output_dir)
            pages.append(result)
            time.sleep(args.delay)
        
        browser.close()
    
    report = {
        'extraction_date': __import__('datetime').datetime.now().isoformat(),
        'pages': pages
    }
    
    with open(args.output, 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    
    print(f"\nSaved: {args.output}", file=sys.stderr)
    print(f"Images: {sum(len(p.get('image_paths', [])) for p in pages)}", file=sys.stderr)
    
    for p in pages:
        print(f"\n{p.get('url', 'error')}:", file=sys.stderr)
        print(f"  Title: {p.get('title', 'N/A')}", file=sys.stderr)
        print(f"  Sections: {len(p.get('sections', []))}", file=sys.stderr)
        print(f"  Fonts: {len(p.get('fonts', []))}", file=sys.stderr)
        print(f"  Animations: {len(p.get('animations', []))}", file=sys.stderr)
        print(f"  Images: {p.get('images_downloaded', 0)}", file=sys.stderr)


if __name__ == "__main__":
    main()
