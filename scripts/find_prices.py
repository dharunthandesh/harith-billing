import pymupdf

def find_prices(pdf_path):
    print(f"=== Prices in {pdf_path} ===")
    doc = pymupdf.open(pdf_path)
    for pno, page in enumerate(doc):
        text = page.get_text()
        for line in text.split('\n'):
            line = line.strip()
            if any(char.isdigit() for char in line) and any(kw in line.lower() for kw in ['inr', 'rs', 'price', 'total', 'tax']):
                print(f"  P{pno+1}: {line}")
            elif line.replace(',', '').replace('.', '').isdigit() and len(line) >= 4:
                print(f"  P{pno+1} [numeric]: {line}")

find_prices("QT_Quote for Linnea LED Fly Catcher (1) (2).pdf")
find_prices("QT_New Price List For Electric Fly Killer  Fly Catcher machines (1).pdf")
