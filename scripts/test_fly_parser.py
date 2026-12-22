import pymupdf
import re
import json

def parse_flycatcher_pdf(pdf_path, is_quote=False):
    doc = pymupdf.open(pdf_path)
    items = []
    
    for pno in range(len(doc)):
        page = doc[pno]
        blocks = page.get_text("blocks")
        # filter text blocks (type == 0)
        text_blocks = [b for b in blocks if b[6] == 0]
        # sort by vertical position y0
        text_blocks.sort(key=lambda b: (round(b[1], -1), b[0]))
        
        # Identify blocks that start an item: e.g. "1\nFlycutor..." or "1\nLinnea..." or "Sl.No: 1"
        item_starts = []
        for idx, b in enumerate(text_blocks):
            txt = b[4].strip()
            # Look for number followed by product name
            lines = [l.strip() for l in txt.split('\n') if l.strip()]
            if lines and lines[0].isdigit() and len(lines) >= 2:
                num = int(lines[0])
                name = lines[1]
                if any(k in name for k in ['Flycutor', 'Linnea', 'Flcutor', 'Pest']):
                    item_starts.append((idx, num, name, b[1]))
            elif lines and any(lines[0].startswith(f"{i} ") for i in range(1, 25)):
                parts = lines[0].split(' ', 1)
                if len(parts) == 2 and any(k in parts[1] for k in ['Flycutor', 'Linnea', 'Flcutor', 'Pest']):
                    item_starts.append((idx, int(parts[0]), parts[1], b[1]))
        
        # For each item, gather all text blocks between this item and next item on the same page
        for i, (b_idx, num, name, y0) in enumerate(item_starts):
            next_y = item_starts[i+1][3] if (i + 1 < len(item_starts)) else 9999.0
            
            # Collect all lines from blocks between y0 and next_y
            item_lines = []
            for b in text_blocks:
                # ignore header blocks
                if b[1] < y0 - 5 or b[1] >= next_y - 5:
                    continue
                # ignore right-column table headers (Price, Qty, Tax...)
                if b[0] > 400 and b[1] < y0 + 30:
                    continue
                btxt = b[4].strip()
                for line in btxt.split('\n'):
                    l = line.strip()
                    if l and not l.isdigit() and l != name and l != 'Product Details' and l != 'Price' and l != 'Qty' and l != 'Sl.No' and l != 'Sl.' and l != 'No' and l != 'Grand Total' and l != 'Amount':
                        item_lines.append(l)
            
            # Separate subtitle and specs
            subtitle = ""
            specs = []
            desc_parts = []
            
            for l in item_lines:
                if l.startswith('•') or l.startswith('-') or ':' in l or 'Dimension' in l or 'Lamp' in l or 'Watt' in l or 'Power' in l or 'Voltage' in l or 'Warranty' in l or 'Coverage' in l or 'Body' in l or 'Glue' in l or 'Application' in l or 'Mounting' in l or 'Weight' in l or 'Colour' in l or 'Life span' in l or 'Life Span' in l:
                    clean_spec = l.lstrip('•- ').strip()
                    if clean_spec and clean_spec not in specs:
                        specs.append(clean_spec)
                elif not subtitle and len(l) < 80:
                    subtitle = l
                else:
                    desc_parts.append(l)
                    
            items.append({
                'num': num,
                'name': name,
                'subtitle': subtitle,
                'specs': specs,
                'desc': " ".join(desc_parts),
                'pno': pno + 1
            })
            
    return items

items2 = parse_flycatcher_pdf('QT_New Price List For Electric Fly Killer  Fly Catcher machines (1).pdf')
print(f"Doc 2 parsed {len(items2)} items:")
for it in items2:
    print(f"  #{it['num']}: {it['name']} | subtitle: {it['subtitle']} | specs count: {len(it['specs'])}")
    if it['specs']:
        print(f"      spec 0: {it['specs'][0]}")

items3 = parse_flycatcher_pdf('QT_Quote for Linnea LED Fly Catcher (1) (2).pdf', is_quote=True)
print(f"\nDoc 3 parsed {len(items3)} items:")
for it in items3:
    print(f"  #{it['num']}: {it['name']} | subtitle: {it['subtitle']} | specs count: {len(it['specs'])}")
    if it['specs']:
        print(f"      spec 0: {it['specs'][0]}")
