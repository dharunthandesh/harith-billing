import fitz # PyMuPDF

def inspect_pdf(pdf_path):
    print(f"=== Inspecting {pdf_path} ===")
    doc = fitz.open(pdf_path)
    for pno in range(len(doc)):
        page = doc[pno]
        text_blocks = page.get_text("blocks")
        print(f"\n--- Page {pno+1} ({len(text_blocks)} blocks) ---")
        for b in text_blocks:
            # b: (x0, y0, x1, y1, text, block_no, block_type)
            txt = b[4].strip().replace('\n', ' // ')
            if len(txt) > 0 and ('Linnea' in txt or 'Flycutor' in txt or 'Dimension' in txt or 'Lamp' in txt or 'Power' in txt or 'Warranty' in txt or 'Price' in txt or 'Flcutor' in txt):
                print(f"  [y0={b[1]:.1f}, x0={b[0]:.1f}] {txt[:120]}")

inspect_pdf("QT_Quote for Linnea LED Fly Catcher (1) (2).pdf")
inspect_pdf("QT_New Price List For Electric Fly Killer  Fly Catcher machines (1).pdf")
