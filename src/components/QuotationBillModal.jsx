import React, { useRef } from 'react';
import { Printer, Download, X, Copy, Check, ArrowLeft, Building2, Phone, Mail, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { formatINR, numberToWords } from '../utils/numberToWords';
import { exportQuotationPDF } from '../utils/pdfExport';

export default function QuotationBillModal({
  isOpen,
  onClose,
  onEditCart,
  cartItems = [],
  quoteMeta = {}
}) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)),
    0
  );

  const gstAmount = cartItems.reduce((sum, item) => {
    const rate = Number(item.price || 0) * Number(item.quantity || 1);
    const gst = Number(item.gstRate ?? 18);
    return sum + (rate * (gst / 100));
  }, 0);

  const grandTotal = Math.round(subtotal + gstAmount);
  const roundOff = (grandTotal - (subtotal + gstAmount)).toFixed(2);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    exportQuotationPDF({
      ...quoteMeta,
      items: cartItems
    });
  };

  const handleCopyWhatsApp = () => {
    let msg = `*QUOTATION FROM HARITH GARDEN & PEST CLINIC*\n`;
    msg += `Ref: ${quoteMeta.quoteRef || 'HGP/QT/2026/01'} | Date: ${quoteMeta.quoteDate}\n`;
    msg += `To: ${quoteMeta.customerName || 'Valued Client'}\n`;
    if (quoteMeta.contactPerson) msg += `Attn: ${quoteMeta.contactPerson}\n`;
    msg += `------------------------------------\n`;
    cartItems.forEach((it, i) => {
      const lineTotal = Number(it.price || 0) * Number(it.quantity || 1);
      msg += `${i + 1}. ${it.name} (${it.brand})\n   Qty: ${it.quantity} x Rs.${it.price} = Rs.${lineTotal.toLocaleString('en-IN')}\n`;
    });
    msg += `------------------------------------\n`;
    msg += `Subtotal: ${formatINR(subtotal)}\n`;
    msg += `GST: ${formatINR(gstAmount)}\n`;
    msg += `*Grand Total: ${formatINR(grandTotal)}*\n`;
    msg += `(${numberToWords(grandTotal)})\n\n`;
    msg += `Terms: 100% Advance | Delivery: Ex-Chennai | Warranty: 1 Year.\n`;
    msg += `Thank you for your business!`;

    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportCSV = () => {
    let csv = "Sl No,Product Name,Brand,SKU,HSN,Quantity,Unit Rate,Taxable Amount,GST %,Total with GST\n";
    cartItems.forEach((it, idx) => {
      const rate = Number(it.price || 0);
      const qty = Number(it.quantity || 1);
      const taxable = rate * qty;
      const gst = it.gstRate ?? 18;
      const total = taxable * (1 + gst / 100);
      csv += `"${idx + 1}","${it.name.replace(/"/g, '""')}","${it.brand}","${it.sku}","${it.hsn || ''}","${qty}","${rate}","${taxable}","${gst}%","${total}"\n`;
    });
    csv += `\n,,,,,"Subtotal Before Tax","${subtotal.toFixed(2)}"\n`;
    csv += `,,,,,"GST Total","${gstAmount.toFixed(2)}"\n`;
    csv += `,,,,,"Grand Total","${grandTotal.toFixed(2)}"\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `Quotation_${quoteMeta.quoteRef || 'Harith'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-center p-2 sm:p-6 print:p-0 print:bg-white">
      {/* Container */}
      <div className="relative w-full max-w-5xl bg-white shadow-2xl rounded-2xl print:rounded-none print:shadow-none flex flex-col my-auto border border-slate-300 print:border-none">
        
        {/* Modal Top Control Bar (Hidden on print) */}
        <div className="no-print p-4 bg-slate-900 text-white rounded-t-2xl flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={onEditCart}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition text-emerald-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Cart</span>
            </button>
            <span className="text-sm font-bold text-slate-200 hidden sm:inline">
              Official Quotation Preview
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyWhatsApp}
              className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-xs font-semibold flex items-center gap-1.5 transition"
              title="Copy formatted quotation for WhatsApp or Email"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
              title="Export quote as CSV spreadsheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden md:inline">CSV</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-3 py-1.5 rounded-lg bg-harith-700 hover:bg-harith-800 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              title="Download official PDF document"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
              title="Print document or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Quotation Sheet */}
        <div className="quotation-sheet p-6 sm:p-10 bg-white text-slate-900 print:p-0">
          
          {/* 1. Official Header & Letterhead */}
          <div className="border-b-2 border-harith-800 pb-5">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl bg-harith-800 text-white flex items-center justify-center font-extrabold text-2xl shadow-sm border border-harith-900 print:border print:border-black">
                  HG
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight">
                    HARITH GARDEN &amp; PEST CLINIC
                  </h1>
                  <p className="text-xs font-semibold text-harith-800 uppercase tracking-wide">
                    Authorized Wholesale Distributor &amp; Technical Pest Management Centre
                  </p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    No. 12/4, Bharathi Street, Saidapet, Chennai, Tamil Nadu - 600015
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Phone: +91 94449 04349 / +91 82964 36663 • Email: sales@harithclinic.com
                  </p>
                </div>
              </div>

              {/* Quotation Badge Box */}
              <div className="text-left sm:text-right bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 min-w-[200px] print:bg-transparent print:border-slate-300">
                <div className="text-base font-extrabold text-harith-900 tracking-wider uppercase">
                  QUOTATION
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  <span className="font-semibold">Ref No:</span>{' '}
                  <span className="font-mono font-bold text-slate-900">
                    {quoteMeta.quoteRef || 'HGP/QT/2026/0142'}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-semibold">Date:</span>{' '}
                  <span className="font-medium text-slate-900">
                    {quoteMeta.quoteDate || new Date().toLocaleDateString('en-IN')}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-semibold">Valid Till:</span>{' '}
                  <span className="font-medium text-slate-900">
                    {quoteMeta.validTill || '31/12/2026'}
                  </span>
                </div>
              </div>
            </div>

            {/* GSTIN & PAN bar */}
            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-mono mt-3 pt-2 border-t border-slate-100">
              <span>GST No: <strong>33AAACH1234F1Z5</strong></span>
              <span>PAN: <strong>AAACH1234F</strong></span>
              <span>State Code: <strong>33 (Tamil Nadu)</strong></span>
            </div>
          </div>

          {/* 2. Bill To & Shipping To Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5 text-xs">
            {/* Bill To */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 print:bg-transparent print:border-slate-300">
              <span className="text-[10px] font-bold text-harith-800 uppercase tracking-wider block mb-1">
                Bill To:
              </span>
              <div className="font-bold text-sm text-slate-900">
                {quoteMeta.customerName || 'Valued Customer / Client'}
              </div>
              {quoteMeta.contactPerson && (
                <div className="text-slate-700 mt-0.5">
                  <strong>Kind Attn:</strong> {quoteMeta.contactPerson}
                </div>
              )}
              {quoteMeta.phone && (
                <div className="text-slate-600">
                  <strong>Mobile:</strong> {quoteMeta.phone}
                </div>
              )}
              {quoteMeta.email && (
                <div className="text-slate-600">
                  <strong>Email:</strong> {quoteMeta.email}
                </div>
              )}
              {quoteMeta.gstin && (
                <div className="text-slate-700 font-mono font-medium mt-0.5">
                  <strong>GSTIN:</strong> {quoteMeta.gstin}
                </div>
              )}
              {quoteMeta.address && (
                <div className="text-slate-600 mt-1 whitespace-pre-line leading-relaxed">
                  {quoteMeta.address}
                </div>
              )}
            </div>

            {/* Subject & Shipping Info */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 print:bg-transparent print:border-slate-300 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-harith-800 uppercase tracking-wider block mb-1">
                  Quotation Subject:
                </span>
                <div className="font-semibold text-slate-900 text-xs">
                  {quoteMeta.subject || 'Supply of Commercial Insect Light Traps & Gardening Equipment'}
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Shipping Destination:
                </span>
                <div className="text-slate-600 text-xs">
                  {quoteMeta.address ? quoteMeta.address.split('\n')[0] : 'As per client purchase order instructions'}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Items Table */}
          <div className="overflow-x-auto my-5">
            <table className="w-full text-left border-collapse border border-slate-300">
              <thead>
                <tr className="bg-harith-900 text-white text-xs font-bold print:bg-slate-800">
                  <th className="py-2.5 px-2 text-center w-10 border border-slate-400">Sl. No</th>
                  <th className="py-2.5 px-3 min-w-[200px] border border-slate-400">Product Details &amp; Technical Specifications</th>
                  <th className="py-2.5 px-2 text-center w-20 border border-slate-400">HSN/SAC</th>
                  <th className="py-2.5 px-2 text-center w-14 border border-slate-400">Qty</th>
                  <th className="py-2.5 px-3 text-right w-24 border border-slate-400">Price (₹)</th>
                  <th className="py-2.5 px-3 text-right w-28 border border-slate-400">Taxable Amt (₹)</th>
                  <th className="py-2.5 px-2 text-center w-16 border border-slate-400">Tax</th>
                  <th className="py-2.5 px-3 text-right w-28 border border-slate-400">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-slate-200">
                {cartItems.map((item, idx) => {
                  const rate = Number(item.price || 0);
                  const qty = Number(item.quantity || 1);
                  const lineTaxable = rate * qty;
                  const gst = item.gstRate ?? 18;
                  const lineTotal = lineTaxable * (1 + gst / 100);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-2 text-center font-bold text-slate-600 border border-slate-300">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 border border-slate-300">
                        <div className="font-bold text-slate-900">{item.name}</div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          Brand: <strong className="text-slate-700">{item.brand}</strong> • SKU: <span className="font-mono">{item.sku}</span>
                        </div>
                        {item.specification && (
                          <div className="text-[10px] text-slate-600 mt-0.5 italic">
                            {item.specification}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-600 border border-slate-300">
                        {item.hsn || '85167920'}
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold text-slate-900 border border-slate-300">
                        {qty}
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-800 border border-slate-300">
                        {formatINR(rate)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900 border border-slate-300">
                        {formatINR(lineTaxable)}
                      </td>
                      <td className="py-2.5 px-2 text-center font-medium text-slate-600 border border-slate-300">
                        {gst}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-slate-900 border border-slate-300">
                        {formatINR(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4. Financial Calculation Summary & Amount in Words */}
          <div className="my-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start page-break-inside-avoid">
            {/* Amount in words & Bank Details */}
            <div className="sm:col-span-7 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 print:border-slate-300 print:bg-transparent text-xs">
                <span className="font-bold text-slate-600 uppercase text-[10px] block mb-0.5">
                  Amount Chargeable (in words):
                </span>
                <div className="font-bold text-slate-900 italic text-xs leading-relaxed">
                  {numberToWords(grandTotal)}
                </div>
              </div>

              {/* Bank Details for NEFT / RTGS */}
              <div className="p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-harith-900 text-[11px] uppercase tracking-wide">
                  Bank Details for Electronic Remittance (NEFT / RTGS / IMPS):
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-700">
                  <div>Bank Name: <strong>HDFC Bank Ltd.</strong></div>
                  <div>Account Type: <strong>Current Account</strong></div>
                  <div>Account Name: <strong>Harith Garden &amp; Pest Clinic</strong></div>
                  <div>Account No: <strong>50200084729103</strong></div>
                  <div>IFSC Code: <strong>HDFC0001248</strong></div>
                  <div>Branch: <strong>Saidapet, Chennai</strong></div>
                </div>
              </div>
            </div>

            {/* Totals Table */}
            <div className="sm:col-span-5">
              <div className="border border-slate-300 rounded-xl overflow-hidden divide-y divide-slate-200 text-xs">
                <div className="p-2.5 flex justify-between bg-slate-50 print:bg-transparent">
                  <span className="text-slate-600 font-medium">Total Amount Before Tax:</span>
                  <span className="font-bold text-slate-900">{formatINR(subtotal)}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-600 font-medium">CGST @ 9%:</span>
                  <span className="font-bold text-slate-900">{formatINR(gstAmount / 2)}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-600 font-medium">SGST @ 9%:</span>
                  <span className="font-bold text-slate-900">{formatINR(gstAmount / 2)}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-600 font-medium">Round Off:</span>
                  <span className="font-bold text-slate-900">{formatINR(roundOff)}</span>
                </div>
                <div className="p-3 flex justify-between items-center bg-emerald-100/70 text-slate-900 print:bg-slate-100">
                  <span className="text-sm font-extrabold text-harith-900">Grand Total (INR):</span>
                  <span className="text-base font-extrabold text-harith-900">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Terms & Conditions and Signature (Modeled exactly from reference quote PDFs) */}
          <div className="border-t-2 border-slate-200 pt-5 mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-end page-break-inside-avoid">
            {/* Terms and conditions */}
            <div className="sm:col-span-8 text-[11px] text-slate-600 space-y-1">
              <h4 className="font-bold text-harith-900 uppercase tracking-wider text-xs mb-1">
                Commercial Terms &amp; Conditions:
              </h4>
              <p>• <strong>Work Scope:</strong> Product Supply as per agreed specifications.</p>
              <p>• <strong>Payment Terms:</strong> 100% advance against Proforma Invoice before dispatch.</p>
              <p>• <strong>MOQ:</strong> As indicated model-wise (minimum 12 units for commercial discount rates).</p>
              <p>• <strong>Delivery Terms:</strong> Free delivery within Chennai city limits if MOQ is met.</p>
              <p>• <strong>Warranty:</strong> 1-Year Warranty against manufacturing defects (excluding consumable UVA lamps &amp; glue boards).</p>
              <p>• <strong>Dispatch:</strong> Immediate dispatch within 1-2 business days upon confirmation of remittance.</p>
              <p className="text-slate-500 font-semibold">* Goods once sold cannot be returned or exchanged.</p>
            </div>

            {/* Authorized Signatory */}
            <div className="sm:col-span-4 text-center sm:text-right flex flex-col items-center sm:items-end justify-between min-h-[100px]">
              <div className="text-xs font-bold text-slate-900">
                For HARITH GARDEN &amp; PEST CLINIC
              </div>
              <div className="mt-12 pt-1 border-t border-slate-400 w-44 text-center">
                <span className="text-[11px] font-bold text-slate-700 block">
                  Authorized Signatory
                </span>
                <span className="text-[9px] text-slate-400">
                  (Signature &amp; Official Seal)
                </span>
              </div>
            </div>
          </div>

          {/* Footer Thank You */}
          <div className="mt-8 pt-3 border-t border-slate-100 text-center text-xs text-slate-400 italic">
            Thank you for choosing Harith Garden &amp; Pest Clinic as your trusted hygiene &amp; landscape partner.
          </div>
        </div>
      </div>
    </div>
  );
}
