#!/usr/bin/env python3
"""
Import extracted Wix content into Sanity CMS.

Usage:
    python import_wix_to_sanity.py wix-content.json --token SANITY_API_TOKEN
    python import_wix_to_sanity.py wix-content.json --dry-run

This script:
1. Reads extracted Wix content from JSON
2. Maps Wix pages to Sanity product documents
3. Downloads product images and uploads to Sanity
4. Updates product titles, descriptions, and metadata
"""

import argparse
import json
import os
import re
import sys
import urllib.request
from pathlib import Path
from typing import Optional

try:
    from sanity_client import createClient
except ImportError:
    print("ERROR: Sanity client not available.", file=sys.stderr)
    sys.exit(1)


def slugify(text: str) -> str:
    """Convert text to URL-safe slug."""
    text = text.lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_]+', '-', text)
    return text.strip('-')


def extract_product_slug(url: str) -> str:
    """Extract product slug from Wix URL."""
    # Handle /product-page/slug format
    if '/product-page/' in url:
        return url.split('/product-page/')[-1].strip('/')
    # Handle /products/slug format
    if '/products/' in url:
        return url.split('/products/')[-1].strip('/')
    # Handle root-level pages
    return url.strip('/').split('/')[-1]


def map_wix_to_sanity_product(page_data: dict) -> Optional[dict]:
    """Map a Wix page to a Sanity product document."""
    url = page_data.get('url', '')
    title = page_data.get('title', '')
    body_text = page_data.get('body_text', '')
    page_type = page_data.get('page_type', '')
    
    # Only process product pages
    if page_type != 'product':
        return None
    
    # Extract product name from title (remove " | Kanapis" suffix)
    product_name = title.replace(' | Kanapis', '').strip()
    if not product_name:
        return None
    
    # Extract slug
    slug = extract_product_slug(url)
    
    # Extract first paragraph as short description
    paragraphs = [p.strip() for p in body_text.split('\n\n') if p.strip()]
    short_description = paragraphs[0] if paragraphs else ''
    
    # Extract remaining paragraphs as description
    description_blocks = []
    for p in paragraphs[1:]:
        if len(p) > 20:  # Skip very short fragments
            description_blocks.append({
                '_type': 'block',
                'children': [{
                    '_type': 'span',
                    'text': p
                }]
            })
    
    # Extract primary image (first wixstatic image)
    images = page_data.get('images', [])
    hero_image = None
    for img in images:
        if 'wixstatic.com' in img.get('src', ''):
            hero_image = img['src']
            break
    
    return {
        'productId': slug,
        'modelId': f"{slug}-v1",
        'title_lt': product_name,
        'title_en': product_name,  # Default to same, can be translated later
        'short_description_lt': short_description[:200] if short_description else '',
        'short_description_en': short_description[:200] if short_description else '',
        'description_lt': description_blocks,
        'description_en': description_blocks,
        'slug_lt': slug,
        'slug_en': slug,
        'hero_image_url': hero_image,
        'page_type': page_type,
    }


def download_image(url: str, output_path: str) -> bool:
    """Download image from URL."""
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as resp:
            with open(output_path, 'wb') as f:
                f.write(resp.read())
        return True
    except Exception as e:
        print(f"  Failed to download {url}: {e}", file=sys.stderr)
        return False


def import_to_sanity(pages: list[dict], token: str, dry_run: bool = False):
    """Import extracted pages to Sanity."""
    client = createClient({
        'projectId': '5rpf7hcb',
        'dataset': 'production',
        'apiVersion': '2024-01-01',
        'token': token,
        'useCdn': False,
    })
    
    # Map pages to products
    products = []
    for page in pages:
        product = map_wix_to_sanity_product(page)
        if product:
            products.append(product)
    
    print(f"Found {len(products)} products to import", file=sys.stderr)
    
    if dry_run:
        print("\nDry run - would import these products:", file=sys.stderr)
        for p in products[:5]:
            print(f"  - {p['productId']}: {p['title_lt']}", file=sys.stderr)
        if len(products) > 5:
            print(f"  ... and {len(products) - 5} more", file=sys.stderr)
        return
    
    # Import each product
    for product in products:
        try:
            # Check if product already exists
            existing = client.fetch(
                f'*[_type == "product" && productId == "{product["productId"]}"][0]'
            )
            
            if existing:
                print(f"Updating: {product['productId']}", file=sys.stderr)
                patch = client.patch(existing['_id'])
                
                # Update translations
                patch.set({
                    'translations': [
                        {
                            '_type': 'translation',
                            'language': 'lt',
                            'title': product['title_lt'],
                            'shortDescription': product['short_description_lt'],
                            'description': product['description_lt'],
                            'slug': {
                                '_type': 'slug',
                                'current': product['slug_lt']
                            }
                        },
                        {
                            '_type': 'translation',
                            'language': 'en',
                            'title': product['title_en'],
                            'shortDescription': product['short_description_en'],
                            'description': product['description_en'],
                            'slug': {
                                '_type': 'slug',
                                'current': product['slug_en']
                            }
                        }
                    ]
                })
                
                result = patch.commit()
                print(f"  Updated: {result['productId']}", file=sys.stderr)
            else:
                print(f"Creating: {product['productId']}", file=sys.stderr)
                doc = {
                    '_type': 'product',
                    'productId': product['productId'],
                    'modelId': product['modelId'],
                    'translations': [
                        {
                            '_type': 'translation',
                            'language': 'lt',
                            'title': product['title_lt'],
                            'shortDescription': product['short_description_lt'],
                            'description': product['description_lt'],
                            'slug': {
                                '_type': 'slug',
                                'current': product['slug_lt']
                            }
                        },
                        {
                            '_type': 'translation',
                            'language': 'en',
                            'title': product['title_en'],
                            'shortDescription': product['short_description_en'],
                            'description': product['description_en'],
                            'slug': {
                                '_type': 'slug',
                                'current': product['slug_en']
                            }
                        }
                    ]
                }
                
                result = client.create(doc)
                print(f"  Created: {result['productId']}", file=sys.stderr)
                
        except Exception as e:
            print(f"  Error importing {product['productId']}: {e}", file=sys.stderr)
    
    print("\nImport complete!", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser(description="Import Wix content to Sanity")
    ap.add_argument("input", help="Input JSON file from extract_wix_content.py")
    ap.add_argument("--token", help="Sanity API token (or set SANITY_API_TOKEN env var)")
    ap.add_argument("--dry-run", action="store_true", help="Preview without importing")
    args = ap.parse_args()
    
    # Load extracted content
    with open(args.input, "r", encoding="utf-8") as f:
        pages = json.load(f)
    
    print(f"Loaded {len(pages)} pages from {args.input}", file=sys.stderr)
    
    # Get token
    token = args.token or os.environ.get('SANITY_API_TOKEN')
    if not token and not args.dry_run:
        print("ERROR: Sanity API token required. Use --token or set SANITY_API_TOKEN.", file=sys.stderr)
        sys.exit(1)
    
    if args.dry_run:
        import_to_sanity(pages, token or 'dummy', dry_run=True)
    else:
        import_to_sanity(pages, token)


if __name__ == "__main__":
    main()
