import json

with open('src/data/products.json', 'r', encoding='utf-8') as f:
    products = json.load(f)

fly = [p for p in products if p['category'] == 'Traps & Specialized Solutions' or 'fly' in p['name'].lower() or 'linnea' in p['name'].lower() or 'flycutor' in p['name'].lower()]
print(f'Total flycatcher/trap products: {len(fly)}')
for p in fly:
    specs = p.get('detailedSpecs', [])
    print(f"ID {p['id']}: {p['name']} | brand: {p['brand']} | img: {p.get('image')} | specs_count: {len(specs)}")
    if specs:
        print("   Specs sample:", specs[:2])
    else:
        print("   No detailedSpecs! Desc:", p.get('description', '')[:100])
