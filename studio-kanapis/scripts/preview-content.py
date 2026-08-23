import json
with open('scripts/wix-content.json', 'r', encoding='utf-8') as f:
    data = json.load(f)
print(json.dumps(data[0], ensure_ascii=False, indent=2))
print(f"\nTotal pages: {len(data)}")
