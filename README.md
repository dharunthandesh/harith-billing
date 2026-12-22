# Harith Garden & Pest Clinic — Wholesale Catalog & Quotation Automation Engine

**Pure HTML5, CSS3, and Vanilla JavaScript** — zero build tools, zero npm packages, and zero server dependencies required!

---

## 🌟 Quick Start (How to Run)

### Method 1: Direct Double Click
Simply double-click **[`index.html`](file:///e:/freelancing/HARITH%20AUTOMATION/index.html)** in this folder. It opens immediately in any web browser (Chrome, Edge, Firefox, Safari) and works 100% offline.

### Method 2: One-Click Windows Launcher
Double-click **[`start_website.bat`](file:///e:/freelancing/HARITH%20AUTOMATION/start_website.bat)**.

### Method 3: Built-in Python HTTP Server (Optional)
```powershell
cd "E:\freelancing\HARITH AUTOMATION"
python -m http.server 8000
```
Then visit: **http://localhost:8000**

---

## 📋 Features & Implementation Highlights

### 1. Catalog & Reference Image Alignment
- **Vertical Table List**: Modeled after your reference image with dark green category/brand headers (`#166534`), clean row striping, and standard columns:
  - `Select` (Checkbox to add/remove item from quote)
  - `#` (Sequential Catalog Number 1–275)
  - `Product Name` (Title, Model, SKU, Base Price)
  - `Brand` (Pill badge)
  - `Active Ingredient / Specification` (Detailed formulation or technical spec)
  - `Toxicity / Classification` (Color-coded badges: Equipment, Blue Label, Green Label, Yellow Label, Red Label)
  - `Action` (Add to Quote toggle & Info modal)
- **Strict Image Display Rules**:
  - 🪴 **Gardening & Planters** (40 products): High-res photos extracted and displayed with click-to-zoom lightbox modal.
  - ⚙️ **Equipment & Machinery** (116 products) & 🪤 **Traps** (8 products): Machine/trap photos extracted and displayed.
  - 🧪 **Pest Control Chemicals** (111 products): **Strictly NO images** (no empty image boxes, keeping the table clean and dense).

---

### 2. Multi-PDF Data Integration & Merging
- **Catalog Source**: `Harith_Product_Catalog_With_Images.pdf` (263 products).
- **Price List / Quote PDFs**:
  - `QT_New Price List For Electric Fly Killer Fly Catcher machines (1).pdf` (18 items)
  - `QT_Quote for Linnea LED Fly Catcher (1) (2).pdf` (2 items)
- **Merge Results**:
  - **8 Existing Products Updated**: Updated with complete dimensions, UV/LED tubes, wattage, voltages, mounting options, warranty, and application areas:
    - *Flycutor® FC215BG*, *FC220WH*, *FC415BG*, *FC418WH*
    - *Linnea® LFT115*, *NFT215*, *NFT315*
    - *Linnea® LED Warrior-27*
  - **12 New Products Added** under Brand **`FLYCATCHERS`**:
    - *Flycutor® FC220SS*, *FC215SS*, *FC418SS* (SS 304 Grade)
    - *Linnea® NFT215SS*, *NFT315SS* (SS 304 Grade)
    - *Linnea® FL Warrior 30 (White)*, *FL Warrior 45 (White)*
    - *Linnea® FL Warrior 30SS*, *FL Warrior 45SS* (SS 304 Grade)
    - *Linnea® Pro-Catch SS*, *Linnea® Pro-Catch Silver*
    - *Linnea® LED Fly Trap Warrior 18*
- **Total Database**: **275 Products** across **23 Brands**.

---

### 3. Cart & Custom Pricing Flow
- Select any products by clicking **"+ Add"** or checking the box.
- The **Quotation Builder / Cart Drawer** allows:
  - **Custom Amount Input**: Enter any custom unit rate (`₹`) per product.
  - **Quantity Controls**: Adjust quantity using `+` / `-` steppers or direct typing.
  - **GST Rate Selector**: Configurable per item (18%, 12%, 5%, 0%, 28%).
  - **Live Calculations**: Subtotal Before Tax, GST Amount, and Grand Total update live.
  - **Customer Details Form**: Quotation Ref, Date, Valid Till, Customer Name, Contact Person, Phone, Email, GSTIN, Address, and Subject.

---

### 4. Official Quotation Bill Generator
Click **"Generate Quotation Bill"** to display the official wholesale document:
- **Official Letterhead**: *HARITH GARDEN & PEST CLINIC*, Authorized Distributor subtitle, Saidapet address, contact numbers, email, GSTIN (`33AAACH1234F1Z5`), PAN (`AAACH1234F`), and State Code (`33`).
- **Bill To & Ship To Details**: Fully itemized client and project blocks.
- **Itemized Table**: Sl. No, Product Details with technical specs (dimensions, tubes, power), HSN/SAC code (`85167920`), Qty, Unit Rate, Taxable Amount, GST %, and Total with GST.
- **Financial Breakdown & Amount in Words**: Subtotal before tax, CGST @ 9%, SGST @ 9%, round-off, Grand Total, and Indian Rupee words (e.g., *"Rupees Forty-Five Thousand Two Hundred Only"*).
- **Commercial Terms & Conditions**: Modeled on the provided quote PDFs (100% advance against PI, MOQ terms, 1-year warranty on units, delivery ex-Chennai, non-returnable clause).
- **Electronic Remittance Details**: Pre-filled HDFC Bank Current Account details and IFSC code.
- **Authorized Signatory Stamp & Signature Area**.
- **Export Actions**:
  - 🖨️ **Print / Save PDF**: Formatted with custom `@media print` for standard A4 paper with zero browser UI artifacts.
  - 📊 **Export CSV**: Download structured quotation spreadsheets.
  - 📋 **Copy WhatsApp Summary**: One-click formatted summary ready to paste into WhatsApp or Email.

---

## 📁 File Structure

```
HARITH AUTOMATION/
├── index.html            # Main HTML document
├── style.css             # Complete modern styling & A4 print stylesheet
├── products.js           # 275 products data (window.PRODUCTS_DATA)
├── app.js                # Vanilla JavaScript engine (cart, search, quotation)
├── product_images/       # 182 extracted product images for equipment & gardening
├── start_website.bat     # One-click Windows starter script
└── README.md
```
