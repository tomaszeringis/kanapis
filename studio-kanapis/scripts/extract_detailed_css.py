#!/usr/bin/env python3
"""
Detailed per-element CSS extraction from Wix header, footer, and product pages.

Extracts computed CSS for every element in key sections to enable
pixel-perfect rebuild in Astro.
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

WIX_BASE = "https://www.kanapis.com"
UA = "Mozilla/5.0 (compatible; wix-to-astro-extraction/1.0)"

KEY_PAGES = {
    "homepage": "/",
    "product": "/product-page/pergola-classic",
    "about": "/about-us",
    "contact": "/contact-6",
}


def extract_element_css(page, selector: str, limit: int = 50) -> list:
    """Extract computed CSS for elements matching selector."""
    return page.evaluate("""([sel, lim]) => {
        const results = [];
        const elements = document.querySelectorAll(sel);
        elements.forEach((el, i) => {
            if (i >= lim) return;
            const cs = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            results.push({
                tag: el.tagName.toLowerCase(),
                id: el.id || '',
                class: el.className || '',
                text: el.innerText?.trim().slice(0, 200) || '',
                rect: {
                    x: Math.round(rect.x),
                    y: Math.round(rect.y),
                    width: Math.round(rect.width),
                    height: Math.round(rect.height)
                },
                computed: {
                    fontFamily: cs.fontFamily,
                    fontSize: cs.fontSize,
                    fontWeight: cs.fontWeight,
                    fontStyle: cs.fontStyle,
                    lineHeight: cs.lineHeight,
                    letterSpacing: cs.letterSpacing,
                    color: cs.color,
                    backgroundColor: cs.backgroundColor,
                    marginTop: cs.marginTop,
                    marginBottom: cs.marginBottom,
                    marginLeft: cs.marginLeft,
                    marginRight: cs.marginRight,
                    paddingTop: cs.paddingTop,
                    paddingBottom: cs.paddingBottom,
                    paddingLeft: cs.paddingLeft,
                    paddingRight: cs.paddingRight,
                    borderTop: cs.borderTopWidth,
                    borderBottom: cs.borderBottomWidth,
                    textAlign: cs.textAlign,
                    display: cs.display,
                    position: cs.position,
                    flexDirection: cs.flexDirection,
                    justifyContent: cs.justifyContent,
                    alignItems: cs.alignItems,
                    gap: cs.gap,
                    zIndex: cs.zIndex
                }
            });
        });
        return results;
    }""", [selector, limit])


def extract_page_sections(page) -> dict:
    """Extract detailed section data from a page."""
    return page.evaluate("""() => {
        const sections = {};
        
        // Header
        const header = document.querySelector('header, #header, [data-testid="header"]');
        if (header) {
            const cs = getComputedStyle(header);
            const rect = header.getBoundingClientRect();
            sections.header = {
                tag: header.tagName.toLowerCase(),
                id: header.id || '',
                class: header.className || '',
                rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                computed: {
                    backgroundColor: cs.backgroundColor,
                    borderBottom: cs.borderBottom,
                    paddingTop: cs.paddingTop,
                    paddingBottom: cs.paddingBottom,
                    position: cs.position,
                    zIndex: cs.zIndex
                }
            };
        }
        
        // Footer
        const footer = document.querySelector('footer, #footer, [data-testid="footer"]');
        if (footer) {
            const cs = getComputedStyle(footer);
            const rect = footer.getBoundingClientRect();
            sections.footer = {
                tag: footer.tagName.toLowerCase(),
                id: footer.id || '',
                class: footer.className || '',
                rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                computed: {
                    backgroundColor: cs.backgroundColor,
                    borderTop: cs.borderTop,
                    paddingTop: cs.paddingTop,
                    paddingBottom: cs.paddingBottom
                }
            };
        }
        
        // Main content sections
        const main = document.querySelector('main, #SITE_MAIN, #main-content');
        if (main) {
            const cs = getComputedStyle(main);
            const rect = main.getBoundingClientRect();
            sections.main = {
                tag: main.tagName.toLowerCase(),
                id: main.id || '',
                class: main.className || '',
                rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
            };
        }
        
        // All sections with data-testid
        document.querySelectorAll('[data-testid="section"]').forEach((el, i) => {
            const cs = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            sections[`section_${i}`] = {
                tag: el.tagName.toLowerCase(),
                id: el.id || '',
                class: el.className || '',
                rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                computed: {
                    backgroundColor: cs.backgroundColor,
                    paddingTop: cs.paddingTop,
                    paddingBottom: cs.paddingBottom,
                    marginTop: cs.marginTop,
                    marginBottom: cs.marginBottom
                }
            };
        });
        
        return sections;
    }""")


def extract_nav_items(page) -> list:
    """Extract navigation items with exact computed styles."""
    return page.evaluate("""() => {
        const items = [];
        const nav = document.querySelector('nav, header nav, [data-testid="header"] nav');
        if (!nav) return items;
        
        nav.querySelectorAll('a, button, [role="menuitem"]').forEach(el => {
            const cs = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            items.push({
                tag: el.tagName.toLowerCase(),
                text: el.innerText?.trim() || '',
                href: el.href || '',
                rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                computed: {
                    fontFamily: cs.fontFamily,
                    fontSize: cs.fontSize,
                    fontWeight: cs.fontWeight,
                    color: cs.color,
                    backgroundColor: cs.backgroundColor,
                    paddingTop: cs.paddingTop,
                    paddingBottom: cs.paddingBottom,
                    paddingLeft: cs.paddingLeft,
                    paddingRight: cs.paddingRight,
                    marginLeft: cs.marginLeft,
                    marginRight: cs.marginRight,
                    textAlign: cs.textAlign,
                    display: cs.display
                }
            });
        });
        return items;
    }""")


def extract_footer_links(page) -> list:
    """Extract footer links with exact styles."""
    return page.evaluate("""() => {
        const links = [];
        const footer = document.querySelector('footer, [data-testid="footer"]');
        if (!footer) return links;
        
        footer.querySelectorAll('a').forEach(el => {
            const cs = getComputedStyle(el);
            links.push({
                text: el.innerText?.trim() || '',
                href: el.href || '',
                computed: {
                    fontFamily: cs.fontFamily,
                    fontSize: cs.fontSize,
                    color: cs.color,
                    textDecoration: cs.textDecorationLine
                }
            });
        });
        return links;
    }""")


def extract_product_sections(page) -> list:
    """Extract product page section structure."""
    return page.evaluate("""() => {
        const sections = [];
        const selectors = [
            '[data-testid="section"]',
            'section',
            '.section',
            '[class*="product"]',
            '[class*="configurator"]'
        ];
        
        const seen = new Set();
        for (const sel of selectors) {
            document.querySelectorAll(sel).forEach(el => {
                if (seen.has(el)) return;
                const rect = el.getBoundingClientRect();
                if (rect.width < 200 || rect.height < 50) return;
                
                seen.add(el);
                const cs = getComputedStyle(el);
                sections.push({
                    tag: el.tagName.toLowerCase(),
                    class: el.className || '',
                    id: el.id || '',
                    rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
                    computed: {
                        backgroundColor: cs.backgroundColor,
                        paddingTop: cs.paddingTop,
                        paddingBottom: cs.paddingBottom,
                        marginTop: cs.marginTop,
                        marginBottom: cs.marginBottom,
                        display: cs.display,
                        flexDirection: cs.flexDirection,
                        gap: cs.gap
                    }
                });
            });
        }
        
        return sections.sort((a, b) => a.rect.y - b.rect.y).slice(0, 30);
    }""")


def main():
    output_dir = Path("wix-extraction")
    output_dir.mkdir(exist_ok=True)

    pages_data = {}

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})

        for page_name, path in KEY_PAGES.items():
            url = f"{WIX_BASE}{path}"
            print(f"\nExtracting: {page_name} ({url})", file=sys.stderr)

            try:
                page.goto(url, wait_until="domcontentloaded", timeout=20000)
                page.wait_for_timeout(1500)

                # Extract header
                print("  Header...", file=sys.stderr)
                header_css = extract_element_css(page, "header, nav, [data-testid='header']", 30)
                nav_items = extract_nav_items(page)

                # Extract footer
                print("  Footer...", file=sys.stderr)
                footer_css = extract_element_css(page, "footer, [data-testid='footer']", 30)
                footer_links = extract_footer_links(page)

                # Extract main sections
                print("  Sections...", file=sys.stderr)
                sections = extract_page_sections(page)

                # Extract product-specific data
                if page_name == "product":
                    print("  Product sections...", file=sys.stderr)
                    product_sections = extract_product_sections(page)
                else:
                    product_sections = []

                pages_data[page_name] = {
                    "url": url,
                    "header_elements": header_css,
                    "nav_items": nav_items,
                    "footer_elements": footer_css,
                    "footer_links": footer_links,
                    "sections": sections,
                    "product_sections": product_sections
                }

                print(f"  Done: {len(header_css)} header elements, {len(footer_css)} footer elements, {len(nav_items)} nav items", file=sys.stderr)

            except Exception as e:
                print(f"  ERROR: {e}", file=sys.stderr)
                pages_data[page_name] = {"url": url, "error": str(e)}

            time.sleep(0.3)

        browser.close()

    # Save detailed extraction
    output_file = output_dir / "detailed-css-extraction.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(pages_data, f, ensure_ascii=False, indent=2)

    print(f"\nSaved detailed extraction to: {output_file}", file=sys.stderr)
    print(f"Pages extracted: {len(pages_data)}", file=sys.stderr)

    # Print summary
    for page_name, data in pages_data.items():
        if "error" in data:
            print(f"\n{page_name}: ERROR - {data['error']}", file=sys.stderr)
        else:
            print(f"\n{page_name}:", file=sys.stderr)
            print(f"  Header elements: {len(data.get('header_elements', []))}", file=sys.stderr)
            print(f"  Nav items: {len(data.get('nav_items', []))}", file=sys.stderr)
            print(f"  Footer elements: {len(data.get('footer_elements', []))}", file=sys.stderr)
            print(f"  Footer links: {len(data.get('footer_links', []))}", file=sys.stderr)
            print(f"  Sections: {len(data.get('sections', {}))}", file=sys.stderr)


if __name__ == "__main__":
    main()
