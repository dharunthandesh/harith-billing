import os
import subprocess

artifact_dir = r"C:\Users\dasha\.gemini\antigravity\brain\248baa6d-91ce-4f8d-bd48-c56c87fe712b"
chrome_exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

test_quote_html = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Quotation Preview Test - Resized Images</title>
  <link rel="stylesheet" href="style.css">
  <style>
    body { background: #f1f5f9; padding: 20px 0; }
    #quoteModal { display: flex !important; position: static !important; background: transparent; padding: 0; }
    .quote-modal-card { width: 900px; max-width: 100%; margin: 0 auto; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-radius: 8px; overflow: visible; }
  </style>
</head>
<body>
  <div class="modal-overlay" id="quoteModal">
    <div class="quote-modal-card">
      <div class="quote-modal-topbar no-print">
        <strong style="font-size:0.9rem;">Official Harith Quotation Preview (Resized Compact Images)</strong>
      </div>
      <div class="quote-document-sheet" id="quotationDocumentSheet"></div>
    </div>
  </div>

  <div id="cartDrawer" style="display:none;"></div>
  <div id="cartDrawerOverlay" style="display:none;"></div>
  <div id="draftsModal" style="display:none;"><div id="draftsListContainer"></div></div>

  <script src="products.js"></script>
  <script>
    // Exact items from the user's test: FLYCO chemical + Aspee Stainless Steel Sprayer + Linnea Flycatcher
    const testCart = [
      {
        id: 96,
        sku: "HGP-118",
        name: "FLYCO 20% EC (Propoxur)",
        brand: "A SAJ AGRICARE",
        category: "Pest Control Chemicals",
        image: null,
        specification: "Propoxur 20% EC public health insecticide.",
        subtitle: "Public Health Insecticide",
        hsn: "38089190",
        price: 380.00,
        quantity: 5,
        gstRate: 18
      },
      {
        id: 198,
        sku: "HGP-229",
        name: "Aspee Stainless Steel Sprayer",
        brand: "ASPEE",
        category: "Equipment & Machinery",
        image: "product_images/HGP-229.png",
        specification: "Stainless Steel manual compression sprayer with brass lance and discharge nozzle.",
        subtitle: "Professional Stainless Steel Compression Sprayer",
        hsn: "84244100",
        price: 3850.00,
        quantity: 2,
        gstRate: 18
      },
      {
        id: 192,
        sku: "HGP-220",
        name: "Linnea® LED Warrior-27",
        brand: "FLYCATCHERS",
        category: "Equipment & Machinery",
        image: "product_images/fly_linnea__led_warrior_27.png",
        specification: "Dim: 495 X 100 X 315 mm | Lamp: 3 nos UVA LED | Power: 220V, 50 Hz",
        subtitle: "LED Fly Catcher Machine (Glue board based)",
        bulletSpecs: [
          "No of UVA LED Lamps : 3 nos",
          "UVA Life Span : 3 year ( approx 25000 hours)",
          "Dimension (LBH) : 495 X 100 X 315 mm",
          "Outer Body : Galvanized iron (GI) with powder coated finish",
          "Coverage Area : 1200 sft",
          "Installation : Wall mounted",
          "Warranty : One year warranty against manufacturing defects."
        ],
        hsn: "85167920",
        price: 4800.00,
        quantity: 1,
        gstRate: 18
      }
    ];

    const testMeta = {
      quoteRef: "HGPC/2026-27/001",
      quoteDate: "04/09/2026",
      validTill: "31/12/2026",
      customerName: "Yogna Trading Pvt Ltd",
      contactPerson: "AS Anandha Kumar",
      phone: "9444904349",
      email: "anandhakumar@yognatrading.com",
      gstin: "33AAGCF3141A1Z3",
      stateCode: "Tamil Nadu, Code: 33",
      address: "3/4, Balaji Tower Bharathi Street, Kaveri Nagar,\\nSaidapet, Chennai, Tamil Nadu - 600015",
      shippingAddress: "3/4, Balaji Tower Bharathi Street, Kaveri Nagar,\\nSaidapet, Chennai, Tamil Nadu - 600015",
      subject: "Quote for Equipment & Chemicals",
      workScope: "Product Supply",
      paymentTerms: "100% advance against Proforma Invoice",
      deliveryTerms: "Free delivery within Chennai",
      signatoryName: "Authorized Signatory",
      signatoryRole: "Manager - Technical Operations"
    };

    localStorage.setItem("harith_vanilla_cart", JSON.stringify(testCart));
    localStorage.setItem("harith_vanilla_quote_meta", JSON.stringify(testMeta));
  </script>
  <script src="app.js"></script>
  <script>
    window.addEventListener("DOMContentLoaded", () => {
      if (window.HarithApp) {
        window.HarithApp.renderQuotationDocument();
      }
    });
  </script>
</body>
</html>
"""

with open("test_resized_quote.html", "w", encoding="utf-8") as f:
    f.write(test_quote_html)

screenshot_quote_path = os.path.join(artifact_dir, "screenshot_resized_quote.png")
cmd = f'"{chrome_exe}" --headless --disable-gpu --virtual-time-budget=3000 --screenshot="{screenshot_quote_path}" --window-size=1050,1500 "http://localhost:8000/test_resized_quote.html"'
subprocess.run(cmd, shell=True)

if os.path.exists(screenshot_quote_path):
    print(f"✓ Screenshot saved: {screenshot_quote_path} ({os.path.getsize(screenshot_quote_path)} bytes)")
