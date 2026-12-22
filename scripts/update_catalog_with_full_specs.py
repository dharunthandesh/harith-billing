import os
import re
import json
import pymupdf

def run_extraction():
    print("=== Starting Full Catalog Extraction with Rich Specifications ===")
    
    # 1. Base Catalog Extraction
    base_catalog_pdf = "Harith_Product_Catalog_With_Images.pdf"
    doc_base = pymupdf.open(base_catalog_pdf)
    
    # Directory setup
    for d in ['product_images', 'public/product_images', 'dist/product_images', 'src/data']:
        os.makedirs(d, exist_ok=True)
        
    # Extract images from base catalog
    # Page to category map
    def get_cat(idx):
        if idx <= 40:
            return 'Gardening & Planters'
        elif idx <= 151:
            return 'Pest Control Chemicals'
        elif idx <= 255:
            return 'Equipment & Machinery'
        else:
            return 'Traps & Specialized Solutions'

    # Extract all products from base catalog
    products = []
    
    # Check if we already have the base products extracted
    existing_json = 'src/data/products.json'
    base_products_raw = []
    if os.path.exists(existing_json):
        with open(existing_json, 'r', encoding='utf-8') as f:
            base_products_raw = json.load(f)
            
    # Filter to the original 263 base catalog products
    base_products = [p for p in base_products_raw if p['id'] <= 263]
    print(f"Loaded {len(base_products)} base products from catalog.")
    
    # Fix category assignments for base products (ensure 1-40 Gardening, 41-151 Chemicals, 152-255 Equipment, 256-263 Traps)
    for p in base_products:
        p['category'] = get_cat(p['id'])
        if p['category'] == 'Pest Control Chemicals':
            p['image'] = None # Strictly NO images for chemicals!
            
    # 2. Extract Flycatcher Price List (Doc 2: 18 items)
    doc_price_list = pymupdf.open("QT_New Price List For Electric Fly Killer  Fly Catcher machines (1).pdf")
    doc2_items = []
    
    for pno in range(len(doc_price_list)):
        page = doc_price_list[pno]
        text_blocks = [b for b in page.get_text("blocks") if b[6] == 0]
        text_blocks.sort(key=lambda b: (round(b[1], -1), b[0]))
        
        # Extract images on this page
        img_list = page.get_images(full=True)
        page_imgs = []
        for img_info in img_list:
            xref = img_info[0]
            base_img = doc_price_list.extract_image(xref)
            rects = page.get_image_rects(xref)
            if rects:
                page_imgs.append((rects[0], base_img))
        page_imgs.sort(key=lambda x: x[0].y0)
        
        # Find item start blocks
        item_starts = []
        for idx, b in enumerate(text_blocks):
            txt = b[4].strip()
            lines = [l.strip() for l in txt.split('\n') if l.strip()]
            if lines and lines[0].isdigit() and len(lines) >= 2:
                num = int(lines[0])
                name = lines[1]
                if any(k in name for k in ['Flycutor', 'Linnea', 'Flcutor', 'Pest']):
                    item_starts.append((idx, num, name, b[1], b))
                    
        for i, (b_idx, num, name, y0, start_b) in enumerate(item_starts):
            next_y = item_starts[i+1][3] if (i + 1 < len(item_starts)) else 9999.0
            
            # Find closest image between y0 and next_y
            matched_img = None
            for r, img in page_imgs:
                if y0 - 30 <= r.y0 < next_y + 30:
                    matched_img = img
                    break
                    
            # Gather all lines
            item_lines = []
            for b in text_blocks:
                if b[1] < y0 - 5 or b[1] >= next_y - 5:
                    continue
                if b[0] > 400 and b[1] < y0 + 35: # skip table header cols (Price, Qty, Tax)
                    continue
                btxt = b[4].strip()
                for line in btxt.split('\n'):
                    l = line.strip()
                    if l and not l.isdigit() and l != name and l != 'Product Details' and l != 'Price' and l != 'Qty' and l != 'Sl.No' and l != 'Sl.' and l != 'No' and l != 'Grand Total' and l != 'Amount' and l != 'Before Tax' and l != 'Total':
                        item_lines.append(l)
                        
            doc2_items.append({
                'num': num,
                'name': name,
                'raw_lines': item_lines,
                'img': matched_img,
                'source': 'QT_New Price List For Electric Fly Killer  Fly Catcher machines (1).pdf',
                'pno': pno + 1
            })
            
    print(f"Extracted {len(doc2_items)} items from Doc 2 (Price List).")
    
    # 3. Extract Linnea LED Quote (Doc 3: 2 items)
    doc_led_quote = pymupdf.open("QT_Quote for Linnea LED Fly Catcher (1) (2).pdf")
    doc3_items = []
    
    page = doc_led_quote[0]
    text_blocks = [b for b in page.get_text("blocks") if b[6] == 0]
    text_blocks.sort(key=lambda b: (round(b[1], -1), b[0]))
    
    img_list = page.get_images(full=True)
    page_imgs = []
    for img_info in img_list:
        xref = img_info[0]
        base_img = doc_led_quote.extract_image(xref)
        rects = page.get_image_rects(xref)
        if rects:
            page_imgs.append((rects[0], base_img))
    page_imgs.sort(key=lambda x: x[0].y0)
    
    item_starts = []
    for idx, b in enumerate(text_blocks):
        txt = b[4].strip()
        lines = [l.strip() for l in txt.split('\n') if l.strip()]
        if lines and lines[0].isdigit() and len(lines) >= 2:
            num = int(lines[0])
            name = lines[1]
            if 'Linnea' in name:
                item_starts.append((idx, num, name, b[1], b))
                
    for i, (b_idx, num, name, y0, start_b) in enumerate(item_starts):
        next_y = item_starts[i+1][3] if (i + 1 < len(item_starts)) else 9999.0
        
        matched_img = None
        for r, img in page_imgs:
            if y0 - 30 <= r.y0 < next_y + 30:
                matched_img = img
                break
                
        item_lines = []
        for b in text_blocks:
            if b[1] < y0 - 5 or b[1] >= next_y - 5:
                continue
            if b[0] > 400 and b[1] < y0 + 35:
                continue
            btxt = b[4].strip()
            for line in btxt.split('\n'):
                l = line.strip()
                if l and not l.isdigit() and l != name and l != 'Product Details' and l != 'Price' and l != 'Qty' and l != 'Sl.No' and l != 'Sl.' and l != 'No' and l != 'Grand Total' and l != 'Amount' and l != 'Before Tax' and l != 'Total':
                    item_lines.append(l)
                    
        doc3_items.append({
            'num': num,
            'name': name,
            'raw_lines': item_lines,
            'img': matched_img,
            'source': 'QT_Quote for Linnea LED Fly Catcher (1) (2).pdf',
            'pno': 1
        })
        
    print(f"Extracted {len(doc3_items)} items from Doc 3 (LED Quote).")
    
    # 4. Helper to parse lines into structured specifications
    def parse_flycatcher_item(item):
        name = item['name'].replace('Flcutor', 'Flycutor')
        lines = item['raw_lines']
        
        # Subtitle detection
        subtitle = ""
        bullet_specs = []
        detailed_specs = {}
        desc_narrative = []
        
        # Common keys
        for line in lines:
            # Clean leading bullets
            clean_l = re.sub(r'^[•\-\*I\s]+', '', line).strip()
            if not clean_l:
                continue
                
            # If line is subtitle-like
            if not subtitle and any(kw in clean_l.lower() for kw in ['glue board', 'insect zapper', 'ceiling mounting', 'trap', 'popular model', 'premium model']) and len(clean_l) < 75 and ':' not in clean_l:
                subtitle = clean_l
                continue
                
            # Check for key:value or specs
            if any(k in clean_l.lower() for k in [
                'dimension', 'lamp', 'tube', 'power consumption', 'input voltage', 'input power', 
                'input current', 'mounting', 'installation', 'colour', 'color', 'warranty', 
                'coverage', 'application', 'cabinet', 'body finish', 'outer body', 'glue board', 
                'weight', 'life span', 'hsn'
            ]):
                bullet_specs.append(clean_l)
                
                # Also populate detailed_specs dict
                lower_l = clean_l.lower()
                val = clean_l.split(':', 1)[-1].strip() if ':' in clean_l else clean_l
                if 'dimension' in lower_l:
                    detailed_specs['dimensions'] = val
                elif 'lamp' in lower_l or 'tube' in lower_l:
                    detailed_specs['lamp'] = val
                elif 'power consumption' in lower_l:
                    detailed_specs['power'] = val
                elif 'voltage' in lower_l or 'input power' in lower_l or 'input current' in lower_l:
                    detailed_specs['inputPower'] = val
                elif 'mounting' in lower_l or 'installation' in lower_l:
                    detailed_specs['mounting'] = val
                elif 'body' in lower_l or 'cabinet' in lower_l or 'finish' in lower_l:
                    detailed_specs['outerBody'] = val
                elif 'colour' in lower_l or 'color' in lower_l:
                    detailed_specs['colour'] = val
                elif 'warranty' in lower_l:
                    detailed_specs['warranty'] = val
                elif 'coverage' in lower_l:
                    detailed_specs['coverage'] = val
                elif 'application' in lower_l:
                    detailed_specs['application'] = val
                elif 'life span' in lower_l:
                    detailed_specs['lifeSpan'] = val
                elif 'glue board' in lower_l:
                    detailed_specs['glueBoard'] = val
                elif 'weight' in lower_l:
                    detailed_specs['weight'] = val
            else:
                desc_narrative.append(clean_l)
                
        # Default subtitle if not set
        if not subtitle:
            if 'zapper' in name.lower():
                subtitle = 'High Efficiency Electric Insect Zapper'
            else:
                subtitle = 'Glue Board Professional Fly Catcher Machine'
                
        # Save image
        image_path = None
        if item['img']:
            clean_slug = re.sub(r'[^a-zA-Z0-9]', '_', name.lower())[:32]
            filename = f"fly_{clean_slug}.png"
            for out_dir in ['product_images', 'public/product_images', 'dist/product_images']:
                target_path = os.path.join(out_dir, filename)
                with open(target_path, 'wb') as f:
                    f.write(item['img']['image'])
            image_path = f"product_images/{filename}"
            
        return {
            'name': name,
            'subtitle': subtitle,
            'bulletSpecs': bullet_specs,
            'detailedSpecs': detailed_specs,
            'description': " ".join(desc_narrative) if desc_narrative else f"{subtitle}. Professional fly control unit.",
            'image': image_path
        }
        
    parsed_doc2 = [parse_flycatcher_item(it) for it in doc2_items]
    parsed_doc3 = [parse_flycatcher_item(it) for it in doc3_items]
    
    # 5. Merge / Update Catalog
    # Catalog map by normalized names
    norm = lambda s: re.sub(r'[^a-zA-Z0-9]', '', s.lower())
    
    all_fly_parsed = parsed_doc2 + parsed_doc3
    
    # Check matching existing products
    updated_count = 0
    added_count = 0
    
    # Existing flycatcher products in catalog
    existing_map = {}
    for p in base_products:
        existing_map[norm(p['name'])] = p
        
    def find_match(parsed_item):
        pn = norm(parsed_item['name'])
        for k, p in existing_map.items():
            if k == pn or k in pn or pn in k:
                return p
            # Match specific models
            for code in ['fc215bg', 'fc220wh', 'fc415bg', 'fc418wh', 'fc220ss', 'fc215ss', 'fc418ss', 'nft215', 'nft315', 'lft115', 'warrior27', 'warrior18']:
                if code in pn and code in k:
                    # check SS distinction
                    if ('ss' in pn) == ('ss' in k):
                        return p
        return None
        
    new_products_to_add = []
    next_id = 264
    next_sku_num = 1
    
    for item in all_fly_parsed:
        matched = find_match(item)
        if matched:
            # Update existing
            updated_count += 1
            matched['name'] = item['name']
            matched['subtitle'] = item['subtitle']
            matched['bulletSpecs'] = item['bulletSpecs']
            matched['detailedSpecs'] = item['detailedSpecs']
            matched['specification'] = " | ".join(item['bulletSpecs'][:3]) if item['bulletSpecs'] else matched.get('specification', '')
            if item['image']:
                matched['image'] = item['image']
            matched['source'] = 'Harith Catalog (Updated with Flintron Technical Specs)'
            matched['brand'] = 'FLYCATCHERS'
            matched['category'] = 'Equipment & Machinery'
            matched['badge'] = '⚙Equipment'
            matched['hsn'] = item['detailedSpecs'].get('hsn', '85167920')
            print(f"✓ Updated existing: {matched['name']} (ID {matched['id']}) with {len(item['bulletSpecs'])} specs")
        else:
            # Add as new product under brand FLYCATCHERS
            added_count += 1
            new_prod = {
                'id': next_id,
                'sku': f"HGP-FC-{next_sku_num:03d}",
                'name': item['name'],
                'brand': 'FLYCATCHERS',
                'category': 'Equipment & Machinery',
                'badge': '⚙Equipment',
                'specType': 'Technical Specification',
                'specification': " | ".join(item['bulletSpecs'][:3]) if item['bulletSpecs'] else item['subtitle'],
                'subtitle': item['subtitle'],
                'bulletSpecs': item['bulletSpecs'],
                'detailedSpecs': item['detailedSpecs'],
                'description': item['description'],
                'priceStr': 'Enquire for Price',
                'basePrice': 0,
                'image': item['image'],
                'hsn': item['detailedSpecs'].get('hsn', '85167920'),
                'source': 'Added from Flintron Fly Catcher Price List'
            }
            next_id += 1
            next_sku_num += 1
            new_products_to_add.append(new_prod)
            print(f"+ Added new: {new_prod['name']} ({new_prod['sku']}) with {len(item['bulletSpecs'])} specs")
            
    final_products = base_products + new_products_to_add
    
    # Ensure all products have consistent fields
    for p in final_products:
        if 'bulletSpecs' not in p:
            p['bulletSpecs'] = []
        if 'detailedSpecs' not in p:
            p['detailedSpecs'] = {}
        if 'subtitle' not in p:
            p['subtitle'] = p.get('specification', '')
        if 'basePrice' not in p:
            p['basePrice'] = 0
            
    print(f"\nTotal products in final database: {len(final_products)}")
    print(f"Updated: {updated_count}, Added: {added_count}")
    
    # Save to src/data/products.json, public/products.json, dist/products.json
    with open('src/data/products.json', 'w', encoding='utf-8') as f:
        json.dump(final_products, f, indent=2, ensure_ascii=False)
        
    with open('public/products.json', 'w', encoding='utf-8') as f:
        json.dump(final_products, f, indent=2, ensure_ascii=False)
        
    with open('dist/products.json', 'w', encoding='utf-8') as f:
        json.dump(final_products, f, indent=2, ensure_ascii=False)
        
    # Write products.js with window.PRODUCTS_DATA for standalone zero-server operation!
    js_content = f"/**\n * Harith Garden & Pest Clinic Unified Database\n * Total Products: {len(final_products)}\n */\nwindow.PRODUCTS_DATA = {json.dumps(final_products, indent=2, ensure_ascii=False)};\n"
    with open('products.js', 'w', encoding='utf-8') as f:
        f.write(js_content)
        
    print("✓ Successfully saved products.json and products.js!")
    return final_products

if __name__ == '__main__':
    run_extraction()
