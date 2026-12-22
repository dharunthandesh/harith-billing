import os
import re
import io
import json
import fitz
from PIL import Image

def clean_text(t):
    if not t:
        return ''
    return t.strip()

def parse_price(price_str):
    if not price_str:
        return 0
    m = re.search(r'₹\s*([0-9,]+)', price_str)
    if m:
        return float(m.group(1).replace(',', ''))
    return 0

def extract_all():
    os.makedirs('public/product_images', exist_ok=True)
    os.makedirs('src/data', exist_ok=True)
    
    doc1 = fitz.open('Harith_Product_Catalog_With_Images.pdf')
    products = []
    
    print(f"Parsing Harith Catalog ({len(doc1)} pages)...")
    
    for pno in range(1, len(doc1)):
        page = doc1[pno]
        text = page.get_text()
        
        skus = re.findall(r'SKU:\s*(HGP-[0-9]+)', text)
        imgs = page.get_images()
        img_rects = []
        for img in imgs:
            xref = img[0]
            rects = page.get_image_rects(xref)
            if rects:
                img_rects.append((xref, rects[0]))
                
        for sku in skus:
            s_rect = page.search_for(f'SKU: {sku}')[0]
            col_is_left = s_rect.x0 < 300
            
            x_min = 30 if col_is_left else 305
            x_max = 295 if col_is_left else 575
            y_min = s_rect.y0 - 68
            y_max = s_rect.y1 + 10
            card_rect = fitz.Rect(x_min, y_min, x_max, y_max)
            
            card_text = page.get_text('text', clip=card_rect)
            lines = [l.strip() for l in card_text.split('\n') if l.strip()]
            
            # Find matched image xref
            matched_img = None
            for xref, ir in img_rects:
                if (ir.x0 < 300) == col_is_left and abs(ir.y0 - (s_rect.y0 - 60)) < 30:
                    matched_img = xref
                    break
                    
            # Parse catalog ID #num
            num_match = [l for l in lines if l.startswith('#') and l[1:].isdigit()]
            num_str = num_match[0] if num_match else f"#{len(products)+1}"
            catalog_id = int(num_str.replace('#', ''))
            
            # Exact Category by official Catalog Index
            if catalog_id <= 40:
                category = 'Gardening & Planters'
            elif catalog_id <= 151:
                category = 'Pest Control Chemicals'
            elif catalog_id <= 255:
                category = 'Equipment & Machinery'
            else:
                category = 'Traps & Specialized Solutions'
                
            brand = lines[0] if lines else 'HARITH'
            if brand.startswith('#'):
                brand = lines[1] if len(lines) > 1 else 'HARITH'
                
            badge = '⚙Equipment' if category != 'Pest Control Chemicals' else '🔷Blue Label'
            badge_candidates = [l for l in lines if any(b in l for b in ['⚙Equipment', 'Blue Label', 'Green Label', 'Yellow Label', 'Red Label', 'Equipment'])]
            if badge_candidates:
                badge = badge_candidates[0]
                
            spec_line = ''
            spec_type = 'Specification'
            for l in lines:
                for prefix in ['Material / Type:', 'Active Ingr / Formulation:', 'Equipment Specification:', 'Mechanism / Type:']:
                    if prefix in l:
                        spec_type = prefix.replace(':', '').strip()
                        spec_line = l.split(prefix)[-1].strip()
                        break
                if spec_line:
                    break
                    
            # Product name is line before specification or line after badge
            name = ''
            for i, l in enumerate(lines):
                if any(k in l for k in ['Material / Type:', 'Active Ingr / Formulation:', 'Equipment Specification:', 'Mechanism / Type:']):
                    if i > 0 and lines[i-1] != badge and lines[i-1] != brand:
                        name = lines[i-1]
                    break
            if not name:
                if len(lines) > 2 and lines[1] == badge:
                    name = lines[2]
                elif len(lines) > 1:
                    name = lines[1]
                    
            # Price line
            price_str = 'Enquire for Price'
            for l in lines:
                if '₹' in l or 'Enquire for Price' in l:
                    price_str = l
                    break
            base_price = parse_price(price_str)
            
            # Description
            desc_lines = []
            capture = False
            for l in lines:
                if any(k in l for k in ['Material / Type:', 'Active Ingr / Formulation:', 'Equipment Specification:', 'Mechanism / Type:']):
                    capture = True
                    continue
                if l == price_str or l.startswith('SKU:') or l.startswith('#'):
                    capture = False
                elif capture:
                    desc_lines.append(l)
            description = ' '.join(desc_lines).strip()
            
            # Extract Image: ONLY for equipments and gardening; NOT for chemicals!
            image_path = None
            if category != 'Pest Control Chemicals' and matched_img:
                img_filename = f"{sku}.png"
                img_filepath = os.path.join('public/product_images', img_filename)
                try:
                    base_img = doc1.extract_image(matched_img)
                    img_bytes = base_img['image']
                    with open(img_filepath, 'wb') as f:
                        f.write(img_bytes)
                    image_path = f"product_images/{img_filename}"
                except Exception as e:
                    print(f"Error extracting image for {sku}: {e}")
                    
            products.append({
                'id': catalog_id,
                'sku': sku,
                'name': name,
                'brand': brand,
                'category': category,
                'badge': badge,
                'specType': spec_type,
                'specification': spec_line,
                'description': description,
                'priceStr': price_str,
                'basePrice': base_price,
                'image': image_path,
                'source': 'Harith Catalog'
            })
            
    print(f"Extracted {len(products)} products from Harith Catalog.")
    
    # 2. Parse QT_New Price List (Flintron Tech / Flycutor & Linnea)
    doc2 = fitz.open('QT_New Price List For Electric Fly Killer  Fly Catcher machines (1).pdf')
    fly_items = []
    for pno in range(len(doc2)):
        page = doc2[pno]
        blocks = page.get_text('blocks')
        imgs = page.get_images()
        img_rects = []
        for img in imgs:
            xref = img[0]
            base_img = doc2.extract_image(xref)
            if base_img['width'] > 500:
                continue
            rects = page.get_image_rects(xref)
            if rects:
                img_rects.append((xref, rects[0], base_img))
        img_rects.sort(key=lambda x: x[1].y0)
        
        # Sort blocks by y0
        prod_blocks = []
        for b in blocks:
            txt = b[4].strip()
            if any(k in txt for k in ['Flycutor®', 'Flcutor®', 'Linnea®']):
                prod_blocks.append(b)
        prod_blocks.sort(key=lambda x: x[1])
        
        for idx, b in enumerate(prod_blocks):
            matched_img_data = img_rects[idx][2] if idx < len(img_rects) else None
            fly_items.append({
                'pno': pno + 1,
                'text': b[4].strip(),
                'img_data': matched_img_data
            })
                
    # 3. Parse QT_Quote for Linnea LED
    doc3 = fitz.open('QT_Quote for Linnea LED Fly Catcher (1) (2).pdf')
    led_items = []
    for pno in range(len(doc3)):
        page = doc3[pno]
        blocks = page.get_text('blocks')
        imgs = page.get_images()
        img_rects = []
        for img in imgs:
            xref = img[0]
            base_img = doc3.extract_image(xref)
            if base_img['width'] > 500:
                continue
            rects = page.get_image_rects(xref)
            if rects:
                img_rects.append((xref, rects[0], base_img))
        img_rects.sort(key=lambda x: x[1].y0)
        
        prod_blocks = []
        for b in blocks:
            txt = b[4].strip()
            if 'Linnea® LED' in txt:
                prod_blocks.append(b)
        prod_blocks.sort(key=lambda x: x[1])
        
        for idx, b in enumerate(prod_blocks):
            matched_img_data = img_rects[idx][2] if idx < len(img_rects) else None
            led_items.append({
                'pno': pno + 1,
                'text': b[4].strip(),
                'img_data': matched_img_data
            })

    def parse_quote_text(raw_text):
        lines = [l.strip() for l in raw_text.split('\n') if l.strip()]
        name_line = lines[0]
        if name_line.isdigit() and len(lines) > 1:
            name_line = lines[1]
        
        clean_name = re.sub(r'^[0-9]+\s*', '', name_line).strip()
        specs = {}
        for l in lines:
            if '• Dimension :' in l or '• Dimension:' in l or 'Dimension (LBH)' in l or 'Dimension :' in l:
                specs['dimensions'] = l.split(':')[-1].strip()
            elif 'UVa Lamp :' in l or 'UVA Lamp :' in l or 'No of UVA LED Lamps' in l or 'No of tubes' in l:
                specs['lamp'] = l.split(':')[-1].strip()
            elif 'Power Consumption' in l:
                specs['power'] = l.split(':')[-1].strip()
            elif 'Input current :' in l or 'Input current:' in l or 'Input Voltage' in l or 'Input voltage' in l:
                specs['inputPower'] = l.split(':')[-1].strip()
            elif 'Mounting Option' in l or 'Mounting Options' in l or 'Installation' in l:
                specs['mounting'] = l.split(':')[-1].strip()
            elif 'Colour :' in l or 'Colour:' in l or 'Colour -' in l:
                specs['colour'] = l.split(':')[-1].split('-')[-1].strip()
            elif 'Warranty' in l:
                specs['warranty'] = l.split(':')[-1].split('-')[-1].strip()
            elif 'Coverage Area' in l:
                specs['coverage'] = l.split(':')[-1].strip()
            elif 'Application Area' in l or 'Application-' in l:
                specs['application'] = l.split(':')[-1].split('-')[-1].strip()
            elif 'HSN-' in l or 'HSN:' in l:
                specs['hsn'] = l.split('-')[-1].split(':')[-1].strip()
                
        model_type = 'Insect Zapper' if 'Zapper' in clean_name else 'Insect Trap (Glue Board)'
        return clean_name, model_type, specs, '\n'.join(lines)

    catalog_map = {}
    for p in products:
        norm_name = re.sub(r'[^a-zA-Z0-9]', '', p['name'].lower())
        catalog_map[norm_name] = p
        
    def find_existing_product(name):
        n = re.sub(r'[^a-zA-Z0-9]', '', name.lower())
        for k, prod in catalog_map.items():
            if k == n or k in n or n in k:
                return prod
            if 'fc215bg' in n and 'fc215bg' in k: return prod
            if 'fc220wh' in n and 'fc220wh' in k: return prod
            if 'fc415bg' in n and 'fc415bg' in k: return prod
            if 'fc418wh' in n and 'fc418wh' in k: return prod
            if 'lft115' in n and 'lft115' in k: return prod
            if 'nft215' in n and 'nft215' in k and 'ss' not in n and 'ss' not in k: return prod
            if 'nft315' in n and 'nft315' in k and 'ss' not in n and 'ss' not in k: return prod
            if 'warrior27' in n and 'warrior27' in k: return prod
        return None

    added_count = 0
    updated_count = 0
    next_id = max([p['id'] for p in products]) + 1
    next_fc_idx = 1
    
    all_quote_items = fly_items + led_items
    for item in all_quote_items:
        clean_name, model_type, specs, full_desc = parse_quote_text(item['text'])
        existing = find_existing_product(clean_name)
        
        image_path = None
        if item['img_data']:
            slug = re.sub(r'[^a-zA-Z0-9]', '_', clean_name.lower())[:30]
            img_filename = f"fly_{slug}.png"
            img_filepath = os.path.join('public/product_images', img_filename)
            try:
                with open(img_filepath, 'wb') as f:
                    f.write(item['img_data']['image'])
                image_path = f"product_images/{img_filename}"
            except Exception as e:
                print(f"Error saving image for {clean_name}: {e}")
                
        if existing:
            updated_count += 1
            existing['description'] = full_desc
            existing['detailedSpecs'] = specs
            if specs.get('hsn'):
                existing['hsn'] = specs['hsn']
            if image_path:
                existing['image'] = image_path
            existing['source'] = 'Harith Catalog (Updated with Flintron Specs)'
            print(f"Updated existing: {existing['name']}")
        else:
            added_count += 1
            brand_name = 'FLYCATCHERS'
            new_sku = f"HGP-FC-{next_fc_idx:03d}"
            next_fc_idx += 1
            
            spec_summary = []
            if specs.get('dimensions'): spec_summary.append(f"Dim: {specs['dimensions']}")
            if specs.get('lamp'): spec_summary.append(f"Lamp: {specs['lamp']}")
            if specs.get('power'): spec_summary.append(f"Power: {specs['power']}")
            spec_str = ' | '.join(spec_summary) if spec_summary else model_type
            
            new_product = {
                'id': next_id,
                'sku': new_sku,
                'name': clean_name,
                'brand': brand_name,
                'category': 'Equipment & Machinery',
                'badge': '⚙Equipment',
                'specType': 'Equipment Specification',
                'specification': spec_str,
                'description': full_desc,
                'priceStr': 'Enquire for Price',
                'basePrice': 0,
                'image': image_path,
                'detailedSpecs': specs,
                'hsn': specs.get('hsn', '85167920'),
                'source': 'Added from Flintron Price List'
            }
            next_id += 1
            products.append(new_product)
            print(f"Added new: {clean_name} ({new_sku})")
            
    print(f"\nFinal Summary:")
    print(f"Total products: {len(products)}")
    print(f"Updated: {updated_count}, Added: {added_count}")
    
    with open('src/data/products.json', 'w', encoding='utf-8') as f:
        json.dump(products, f, indent=2, ensure_ascii=False)
        
    with open('public/products.json', 'w', encoding='utf-8') as f:
        json.dump(products, f, indent=2, ensure_ascii=False)
        
    print("Done writing JSON datasets!")
    return products

if __name__ == '__main__':
    extract_all()
