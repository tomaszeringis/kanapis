#!/usr/bin/env python3
"""
Download all product images from Wix CDN.
Uses the extracted wix-content.json to find all image URLs.
"""

import json
import os
import urllib.request
from pathlib import Path

WIX_BASE = "https://www.kanapis.com"
UA = "Mozilla/5.0 (compatible; wix-to-astro/1.0)"
OUTPUT_DIR = Path("website/public/assets/products")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def download_image(url: str, output_path: Path) -> bool:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
            if len(data) < 1000:
                return False
            output_path.write_bytes(data)
            return True
    except Exception as e:
        print(f"  Failed: {url} -> {e}")
        return False


def main():
    with open("scripts/wix-content.json", "r", encoding="utf-8") as f:
        pages = json.load(f)

    image_urls = set()
    for page in pages:
        for img in page.get("images", []):
            src = img.get("src", "")
            if src and "wixstatic.com" in src:
                image_urls.add(src)

    print(f"Found {len(image_urls)} unique image URLs")

    downloaded = 0
    failed = 0
    for i, url in enumerate(sorted(image_urls), 1):
        parsed = urllib.parse.urlparse(url)
        filename = parsed.path.split("/")[-1]
        if not filename or "." not in filename:
            filename = f"image_{i}_{hash(url)}.jpg"

        output_path = OUTPUT_DIR / filename
        if output_path.exists() and output_path.stat().st_size > 1000:
            print(f"[{i}/{len(image_urls)}] Already exists: {filename}")
            downloaded += 1
            continue

        print(f"[{i}/{len(image_urls)}] Downloading: {filename}")
        if download_image(url, output_path):
            downloaded += 1
        else:
            failed += 1

    print(f"\nDone! Downloaded: {downloaded}, Failed: {failed}")
    print(f"Images saved to: {OUTPUT_DIR}")


if __name__ == "__main__":
    import urllib.parse
    main()
