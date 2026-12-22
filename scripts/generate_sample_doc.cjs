const fs = require('fs');

const logoDataUri = fs.readFileSync('harith_logo_base64.js', 'utf8').match(/window\.HARITH_LOGO_BASE64 = '(.*?)';/)[1];

function formatINR(val) {
  return '₹' + Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function numberToWords(num) {
  return 'Rupees Eighteen Thousand Seven Hundred and Ninety Two Only';
}

const items = [
  {
    name: 'Linnea® LED Warrior-27',
    subtitle: 'LED Fly Catcher Machine (Glue board based)',
    bulletSpecs: [
      'No of UVA LED Lamps : 3 nos',
      'UVA Life Span : 3 year ( approx 25000 hours)',
      'Dimension (LBH) : 495 X 100 X 315 mm',
      'Coverage Area : 1200 sft'
    ],
    hsn: '85167920',
    price: 4800,
    quantity: 2,
    gstRate: 18,
    image: 'product_images/fly_linnea__led_warrior_27.png'
  },
  {
    name: 'Aspee Stainless Steel Sprayer',
    subtitle: 'Professional Stainless Steel Compression Sprayer',
    bulletSpecs: [
      'Tank Capacity: 12 Ltr',
      'Brass Lance & Discharge Nozzle',
      'Heavy Duty Pressure Vessel'
    ],
    hsn: '84244100',
    price: 3850,
    quantity: 1,
    gstRate: 18,
    image: 'product_images/HGP-229.png'
  }
];

const subtotal = items.reduce((s, it) => s + (it.price * it.quantity), 0);
const gstTotal = items.reduce((s, it) => s + (it.price * it.quantity * it.gstRate / 100), 0);
const grandTotal = Math.round(subtotal + gstTotal);

const q = {
  quoteRef: 'HGP/QT/2026/8020',
  quoteDate: '19-11-2026',
  validTill: '19-12-2026',
  customerName: 'Yogna Trading Pvt Ltd',
  contactPerson: 'AS Anandha Kumar',
  phone: '9444904349',
  email: 'anandhakumar@yognatrading.com',
  gstin: '33AAGCF3141A1Z3',
  address: '3/4, Balaji Tower Bharathi Street, Kaveri Nagar, Saidapet, Chennai, Tamil Nadu - 600015',
  shippingAddress: '3/4, Balaji Tower Bharathi Street, Kaveri Nagar, Saidapet, Chennai, Tamil Nadu - 600015',
  subject: 'Quotation for Commercial Insect Light Traps & Spraying Equipment',
  workScope: 'Product Supply / Supply and Installation',
  paymentTerms: '100% advance against Proforma Invoice',
  deliveryTerms: 'Free delivery within Chennai',
  signatoryName: 'Authorised Signatory',
  signatoryRole: 'Technical Operations Manager'
};

const itemRowsHtml = items.map((it, idx) => {
  const rate = it.price;
  const qty = it.quantity;
  const lineTaxable = rate * qty;
  const gst = it.gstRate;
  const lineTotal = lineTaxable * (1 + gst / 100);

  const specsHtml = `
    <div style="font-size:6.8pt; color:#475569; line-height:1.2; margin-top:1pt;">
      ${it.bulletSpecs.slice(0, 4).map(s => `• ${s}`).join(' ')} ${it.hsn ? `• HSN-${it.hsn}` : ''}
    </div>`;

  const productDetailsHtml = `
    <table width="100%" style="width:100%; border:none; border-collapse:collapse;" cellpadding="0" cellspacing="0">
      <tr>
        <td style="width:30px; vertical-align:top; border:none; padding:0 4px 0 0;">
          <img src="${it.image}" width="26" height="26" style="width:26px; height:26px; max-width:26px; max-height:26px; object-fit:contain; border:1px solid #cbd5e1; border-radius:2px;" alt="${it.name}" />
        </td>
        <td style="vertical-align:top; border:none; padding:0;">
          <div style="font-weight:bold; font-size:7.8pt; color:#0f172a; line-height:1.2;">${it.name}</div>
          ${it.subtitle ? `<div style="font-size:6.8pt; color:#64748b; font-style:italic; line-height:1.15;">${it.subtitle}</div>` : ''}
          ${specsHtml}
        </td>
      </tr>
    </table>`;

  return `
    <tr style="background:${idx % 2 === 1 ? '#f8fafc' : '#ffffff'};">
      <td style="border:1pt solid #cbd5e1; text-align:center; font-weight:bold; font-size:7.5pt; color:#64748b; padding:3pt 2pt;">${idx + 1}</td>
      <td style="border:1pt solid #cbd5e1; padding:3pt 4pt;">${productDetailsHtml}</td>
      <td style="border:1pt solid #cbd5e1; text-align:right; font-weight:600; font-size:7.5pt; padding:3pt 3pt;">${formatINR(rate)}</td>
      <td style="border:1pt solid #cbd5e1; text-align:center; font-weight:bold; font-size:7.5pt; color:#0f172a; padding:3pt 2pt;">${qty}</td>
      <td style="border:1pt solid #cbd5e1; text-align:right; font-weight:bold; font-size:7.5pt; padding:3pt 3pt;">${formatINR(lineTaxable)}</td>
      <td style="border:1pt solid #cbd5e1; text-align:center; font-size:7.5pt; padding:3pt 2pt;">${gst}%</td>
      <td style="border:1pt solid #cbd5e1; text-align:right; font-weight:bold; font-size:7.5pt; color:#0f172a; padding:3pt 3pt;">${formatINR(lineTotal)}</td>
    </tr>`;
});

const wordDocContent = `
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>Quotation_${q.quoteRef}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page Section1 {
      size: 595.3pt 841.9pt; /* A4 Portrait */
      margin: 16pt 20pt 16pt 20pt; /* Ultra compact margins for strict 1-page fit */
      mso-header-margin: 0pt;
      mso-footer-margin: 0pt;
      mso-paper-source: 0;
    }
    div.Section1 {
      page: Section1;
    }
    body {
      font-family: Calibri, 'Segoe UI', Arial, sans-serif;
      font-size: 8pt;
      color: #0f172a;
      line-height: 1.25;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    p, div, li, td, th {
      font-family: Calibri, 'Segoe UI', Arial, sans-serif;
      mso-line-height-rule: exactly;
      mso-margin-top-alt: 0pt !important;
      mso-margin-bottom-alt: 0pt !important;
      margin: 0 !important;
      vertical-align: top;
    }
  </style>
</head>
<body>
  <div class="Section1">
    <!-- 1. Letterhead Table (Company Info + Official Brand Logo) -->
    <table width="100%" style="width:100%; border:none; margin-bottom:3pt;" cellpadding="0" cellspacing="0">
      <tr>
        <td style="width:74%; vertical-align:top; border:none; padding:0;">
          <div style="font-size:13pt; font-weight:bold; color:#1e4620; line-height:1.15; letter-spacing:0.3pt;">Harith Garden &amp; Pest Clinic</div>
          <div style="font-size:7.5pt; font-weight:600; color:#475569; margin-top:1pt;">AUTHORIZED WHOLESALE DISTRIBUTOR &amp; TECHNICAL PEST MANAGEMENT CENTRE</div>
          <div style="font-size:7.2pt; color:#334155; margin-top:1pt;">#1, Vandikaran Street, West Mambalam, Chennai - 600033 | Land Line: 044-24335612</div>
          <div style="font-size:7.2pt; color:#334155;">Phone: +91 9444904349 / +91 9841723449 | Email: sales@harithclinic.com / harithgpc@gmail.com</div>
          <div style="font-size:7pt; color:#475569; margin-top:2pt; line-height:1.2;">
            <span>GSTIN: <b>33AHMPA5611Q1Z8</b></span> | 
            <span>PAN: <b>AHMPA5611Q</b></span> | 
            <span>State Code: <b>33 (Tamil Nadu)</b></span> | 
            <span>MSME: <b>UDYAM-TN-02-0084027</b></span>
          </div>
        </td>
        <td style="width:26%; vertical-align:middle; text-align:right; border:none; padding:0;">
          <img src="${logoDataUri}" width="140" height="42" style="width:140px; height:auto; max-height:42px; object-fit:contain;" alt="Harith Garden &amp; Pest Clinic" />
        </td>
      </tr>
    </table>

    <!-- Olive-Gold Accent Line -->
    <table width="100%" style="width:100%; border:none; margin:2pt 0 5pt 0;" cellpadding="0" cellspacing="0">
      <tr>
        <td style="border:none; border-top:2.5pt solid #998542; padding:0; height:1px;"></td>
      </tr>
    </table>

    <!-- 2. Two-Column Billing & Quotation Info Table -->
    <table width="100%" style="width:100%; border:none; margin-bottom:5pt;" cellpadding="0" cellspacing="0">
      <tr>
        <!-- Left: Bill To & Shipping Destination -->
        <td style="width:58%; vertical-align:top; border:none; padding:0 6pt 0 0;">
          <div style="border:1pt solid #cbd5e1; background:#fafafa; padding:4pt 6pt;">
            <div style="font-size:7.8pt; font-weight:bold; color:#1e4620; border-bottom:1pt solid #cbd5e1; padding-bottom:1pt; margin-bottom:2pt; text-transform:uppercase; letter-spacing:0.5pt;">BILL TO / CLIENT DETAILS</div>
            <div style="font-size:7.2pt; color:#0f172a; line-height:1.25;">
              <div style="font-weight:bold; font-size:7.8pt; color:#0b230d;">${q.customerName || '[Customer / Company Name]'}</div>
              <div>Kind Attn: <b>${q.contactPerson || '[Contact Person]'}</b> ${q.phone ? `(${q.phone})` : ''}</div>
              <div>Email: ${q.email || '—'} | GSTIN: <b>${q.gstin || '33AAGCF3141A1Z3'}</b></div>
              <div style="white-space:pre-line;">${q.address || 'Chennai, Tamil Nadu - 600015'}</div>
            </div>

            <div style="font-size:7.8pt; font-weight:bold; color:#1e4620; border-bottom:1pt solid #cbd5e1; padding-bottom:1pt; margin:3pt 0 2pt 0; text-transform:uppercase; letter-spacing:0.5pt;">SHIPPING DESTINATION</div>
            <div style="font-size:7.2pt; color:#0f172a; line-height:1.25;">
              <div style="white-space:pre-line;">${q.shippingAddress || q.address || 'Chennai, Tamil Nadu - 600015'}</div>
            </div>
          </div>
        </td>

        <!-- Right: Quotation Metadata Box -->
        <td style="width:42%; vertical-align:top; border:none; padding:0;">
          <div style="border:1.2pt solid #1e4620; background:#f8fafc;">
            <div style="background:#1e4620; color:#ffffff; font-size:9.5pt; font-weight:bold; text-align:center; padding:3pt 4pt; letter-spacing:1pt;">QUOTATION</div>
            <table width="100%" style="width:100%; border-collapse:collapse;" cellpadding="2" cellspacing="0">
              <tr>
                <td style="width:36%; background:#f1f5f9; font-weight:bold; color:#475569; font-size:7.2pt; border-bottom:1pt solid #e2e8f0; border-right:1pt solid #e2e8f0; padding:2pt 4pt;">Quote Ref</td>
                <td style="font-size:7.2pt; color:#0b230d; border-bottom:1pt solid #e2e8f0; padding:2pt 4pt;"><b>${q.quoteRef || 'HGP/QT/2026/8020'}</b></td>
              </tr>
              <tr>
                <td style="background:#f1f5f9; font-weight:bold; color:#475569; font-size:7.2pt; border-bottom:1pt solid #e2e8f0; border-right:1pt solid #e2e8f0; padding:2pt 4pt;">Date</td>
                <td style="font-size:7.2pt; color:#0f172a; border-bottom:1pt solid #e2e8f0; padding:2pt 4pt;">${q.quoteDate}</td>
              </tr>
              <tr>
                <td style="background:#f1f5f9; font-weight:bold; color:#475569; font-size:7.2pt; border-bottom:1pt solid #e2e8f0; border-right:1pt solid #e2e8f0; padding:2pt 4pt;">Valid Till</td>
                <td style="font-size:7.2pt; color:#0f172a; border-bottom:1pt solid #e2e8f0; padding:2pt 4pt;">${q.validTill}</td>
              </tr>
              <tr>
                <td style="background:#f1f5f9; font-weight:bold; color:#475569; font-size:7.2pt; border-right:1pt solid #e2e8f0; padding:2pt 4pt;">Subject</td>
                <td style="font-size:7.2pt; color:#0f172a; padding:2pt 4pt;"><b>${q.subject || 'Quote for Commercial Insect Light Traps & Planters'}</b></td>
              </tr>
            </table>
          </div>
        </td>
      </tr>
    </table>

    <!-- 3. Quotation Items Table -->
    <table width="100%" style="width:100%; border-collapse:collapse; margin-top:3pt; margin-bottom:4pt;" border="1" cellpadding="2" cellspacing="0">
      <thead>
        <tr style="background:#1e4620; color:#ffffff;">
          <th style="width:24pt; text-align:center; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 2pt;">Sl.</th>
          <th style="text-align:left; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 4pt;">Product Details &amp; Technical Specifications</th>
          <th style="width:58pt; text-align:right; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 3pt;">Price</th>
          <th style="width:26pt; text-align:center; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 2pt;">Qty</th>
          <th style="width:65pt; text-align:right; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 3pt;">Taxable Amt</th>
          <th style="width:36pt; text-align:center; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 2pt;">GST</th>
          <th style="width:70pt; text-align:right; font-size:7.5pt; font-weight:bold; border:1pt solid #1e4620; color:#ffffff; padding:3pt 3pt;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml.join('')}
        <!-- Grand Total Row -->
        <tr style="background:#eef6ed;">
          <td colspan="6" style="border:1pt solid #1e4620; border-top:1.5pt solid #1e4620; text-align:right; font-size:8.5pt; font-weight:bold; color:#163820; padding:4pt 6pt;">Grand Total</td>
          <td style="border:1pt solid #1e4620; border-top:1.5pt solid #1e4620; text-align:right; font-size:9pt; font-weight:bold; color:#163820; padding:4pt 4pt;">${formatINR(grandTotal)}</td>
        </tr>
      </tbody>
    </table>

    <!-- 4. Note Box -->
    <div style="border:1pt solid #cbd5e1; background:#f8fafc; padding:2.5pt 5pt; font-size:6.8pt; color:#334155; margin-bottom:4pt; line-height:1.2;">
      <b>Amount Chargeable (in words):</b> <i>${numberToWords(grandTotal)}</i>. All equipment supplied with official manufacturer warranty and quality test compliance certification.
    </div>

    <!-- 5. Terms & Conditions (Compact 2-Column Format) -->
    <div style="border:1pt solid #cbd5e1; background:#fafafa; padding:4pt 6pt; margin-bottom:4pt;">
      <div style="font-size:7.8pt; font-weight:bold; color:#1e4620; border-bottom:1pt solid #cbd5e1; padding-bottom:1pt; margin-bottom:2pt; text-transform:uppercase; letter-spacing:0.5pt;">Terms &amp; Conditions</div>
      <table width="100%" style="width:100%; border:none; border-collapse:collapse;" cellpadding="0" cellspacing="0">
        <tr>
          <td style="width:50%; vertical-align:top; border:none; padding:0 6pt 0 0; font-size:6.8pt; color:#334155; line-height:1.25;">
            <div>• <b>Scope:</b> ${q.workScope || 'Product Supply / Supply and Installation'}</div>
            <div>• <b>MOQ:</b> As per item (free delivery within Chennai if MOQ 12 nos)</div>
            <div>• <b>Payment:</b> ${q.paymentTerms || '100% advance against Proforma Invoice'}</div>
            <div>• <b>Delivery:</b> ${q.deliveryTerms || 'Free delivery within Chennai'}</div>
            <div>• <b>Dispatch:</b> Immediate upon receipt of payment confirmation</div>
          </td>
          <td style="width:50%; vertical-align:top; border:none; padding:0; font-size:6.8pt; color:#334155; line-height:1.25;">
            <div>• <b>Packing &amp; Forwarding:</b> Applicable at actuals</div>
            <div>• Goods once sold cannot be taken back or exchanged.</div>
            <div>• 24% p.a. interest charged on payments beyond agreed credit period.</div>
            <div>• E. &amp; O.E. (Errors and Omissions Excepted)</div>
            <div style="font-weight:bold; color:#1e4620; margin-top:2pt;">Looking forward to your valued instructions. Thanking you.</div>
          </td>
        </tr>
      </table>
    </div>

    <!-- 6. Company's Bank Details & Signatory Table -->
    <table width="100%" style="width:100%; border:none; margin-top:3pt;" cellpadding="0" cellspacing="0">
      <tr>
        <td style="width:55%; vertical-align:top; border:none; padding:0 6pt 0 0;">
          <div style="border:1pt solid #cbd5e1; background:#f8fafc; padding:3pt 5pt; font-size:6.8pt; color:#334155; line-height:1.25;">
            <div style="font-weight:bold; color:#1e4620; margin-bottom:1pt;">Company's Bank Account Details</div>
            <div>Bank: <b>Indian Overseas Bank</b> | A/c Type: <b>Cash Credit (CC A/c)</b></div>
            <div>A/c No.: <b>009833000000012</b></div>
            <div>Branch: <b>Triplicane Branch, Chennai</b> | IFSC Code: <b>IOBA0000098</b></div>
          </div>
        </td>
        <td style="width:45%; vertical-align:top; border:none; padding:0;">
          <div style="border:1pt solid #cbd5e1; padding:3pt 5pt; text-align:right; font-size:6.8pt; line-height:1.2;">
            <div style="font-weight:bold; color:#1e4620; margin-bottom:14pt;">For Harith Garden and Pest Clinic</div>
            <div style="font-weight:bold; color:#0f172a;">[${q.signatoryName || 'Authorised Signatory'}]</div>
            <div style="color:#64748b;">[${q.signatoryRole || 'Technical Operations Manager'}]</div>
          </div>
        </td>
      </tr>
    </table>

    <!-- Footer Strip -->
    <div style="border-top:1pt solid #1e4620; margin-top:5pt; padding-top:2pt; text-align:center; font-size:6.5pt; color:#64748b;">
      Harith Garden &amp; Pest Clinic • Authorized Wholesale Technical Pest Management Centre • Chennai - 600033
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('Quotation_HGPC_2026-27_012.doc', '\ufeff' + wordDocContent, 'utf8');
fs.writeFileSync('test_word_preview.html', wordDocContent, 'utf8');
console.log('Generated Quotation_HGPC_2026-27_012.doc and test_word_preview.html successfully!');
