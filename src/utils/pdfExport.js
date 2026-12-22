import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { numberToWords } from './numberToWords';

export function exportQuotationPDF(quoteData) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryColor = [20, 83, 45]; // Dark Forest Green
  const textColor = [30, 41, 59];

  // Header Banner
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 26, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('HARITH GARDEN & PEST CLINIC', 14, 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Authorized Wholesale Distributor & Technical Pest Management Centre', 14, 17);
  doc.text('Phone: +91 9444904349 | Email: sales@harithclinic.com | GSTIN: 33AAACH1234F1Z5', 14, 22);

  // Document Title Badge
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('OFFICIAL QUOTATION', 196, 13, { align: 'right' });
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Ref: ${quoteData.quoteRef || 'HGP/QT/2026/01'}`, 196, 19, { align: 'right' });

  // Metadata boxes
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 30, 88, 32, 2, 2, 'FD');
  doc.roundedRect(108, 30, 88, 32, 2, 2, 'FD');

  // Bill To
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BILL TO / CLIENT DETAILS', 18, 36);

  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(quoteData.customerName || 'Valued Customer', 18, 41);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  if (quoteData.contactPerson) doc.text(`Kind Attn: ${quoteData.contactPerson}`, 18, 46);
  if (quoteData.phone) doc.text(`Phone: ${quoteData.phone}`, 18, 50);
  if (quoteData.email) doc.text(`Email: ${quoteData.email}`, 18, 54);
  if (quoteData.gstin) doc.text(`GSTIN: ${quoteData.gstin}`, 18, 58);

  // Quote Info Box
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('QUOTATION DETAILS', 112, 36);

  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Quote Date:`, 112, 42);
  doc.setFont('helvetica', 'bold');
  doc.text(quoteData.quoteDate || new Date().toLocaleDateString('en-IN'), 145, 42);

  doc.setFont('helvetica', 'normal');
  doc.text(`Valid Till:`, 112, 47);
  doc.setFont('helvetica', 'bold');
  doc.text(quoteData.validTill || '30 Days from date', 145, 47);

  doc.setFont('helvetica', 'normal');
  doc.text(`Subject:`, 112, 52);
  doc.setFont('helvetica', 'bold');
  const subject = quoteData.subject || 'Supply of Pest Control / Garden Equipment';
  doc.text(doc.splitTextToSize(subject, 48), 145, 52);

  // Table Items
  const tableData = quoteData.items.map((item, idx) => {
    const specs = item.specification ? `\nSpecs: ${item.specification.substring(0, 60)}` : '';
    const hsn = item.hsn || '-';
    const rate = Number(item.price || 0).toFixed(2);
    const qty = Number(item.quantity || 1);
    const amount = (rate * qty).toFixed(2);
    const gstRate = item.gstRate !== undefined ? `${item.gstRate}%` : '18%';
    const totalWithGst = (rate * qty * (1 + (item.gstRate ?? 18) / 100)).toFixed(2);

    return [
      idx + 1,
      `${item.name} (${item.brand})${specs}`,
      hsn,
      qty,
      `INR ${rate}`,
      `INR ${amount}`,
      gstRate,
      `INR ${totalWithGst}`
    ];
  });

  doc.autoTable({
    startY: 66,
    head: [['#', 'Product Details & Specification', 'HSN/SAC', 'Qty', 'Unit Rate', 'Taxable Amt', 'GST', 'Total Amt']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center'
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [30, 41, 59]
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 8 },
      1: { cellWidth: 70 },
      2: { halign: 'center', cellWidth: 16 },
      3: { halign: 'center', cellWidth: 12 },
      4: { halign: 'right', cellWidth: 20 },
      5: { halign: 'right', cellWidth: 20 },
      6: { halign: 'center', cellWidth: 14 },
      7: { halign: 'right', cellWidth: 22 }
    },
    styles: {
      overflow: 'linebreak',
      cellPadding: 2
    }
  });

  const finalY = doc.lastAutoTable.finalY + 6;

  // Calculation totals
  const subtotal = quoteData.items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
  const gstAmount = quoteData.items.reduce((sum, item) => {
    const rate = Number(item.price || 0) * Number(item.quantity || 1);
    return sum + (rate * ((item.gstRate ?? 18) / 100));
  }, 0);
  const grandTotal = Math.round(subtotal + gstAmount);

  // Total Summary Box
  const summaryX = 120;
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(summaryX, finalY, 76, 30, 1, 1, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Taxable Amount:', summaryX + 4, finalY + 6);
  doc.text(`INR ${subtotal.toFixed(2)}`, 192, finalY + 6, { align: 'right' });

  doc.text('GST Total (CGST + SGST):', summaryX + 4, finalY + 12);
  doc.text(`INR ${gstAmount.toFixed(2)}`, 192, finalY + 12, { align: 'right' });

  doc.text('Round Off:', summaryX + 4, finalY + 18);
  const roundOff = (grandTotal - (subtotal + gstAmount)).toFixed(2);
  doc.text(`INR ${roundOff}`, 192, finalY + 18, { align: 'right' });

  doc.setFillColor(220, 252, 231);
  doc.rect(summaryX, finalY + 21, 76, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...primaryColor);
  doc.text('Grand Total:', summaryX + 4, finalY + 27);
  doc.text(`INR ${grandTotal.toLocaleString('en-IN')}.00`, 192, finalY + 27, { align: 'right' });

  // Amount in Words
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Amount in Words:', 14, finalY + 6);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  const wordsText = numberToWords(grandTotal);
  doc.text(doc.splitTextToSize(wordsText, 100), 14, finalY + 11);

  // Terms and conditions
  const termsY = finalY + 36;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...primaryColor);
  doc.text('TERMS & CONDITIONS:', 14, termsY);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const terms = [
    '• Payment Terms: 100% advance against Proforma Invoice.',
    '• Delivery Terms: Free delivery up to Chennai office if MOQ meets requirements.',
    '• Warranty: 1-Year Manufacturer Warranty on units (excluding UVA lamps/tubes).',
    '• Dispatch: Immediate dispatch upon receipt of payment confirmation.',
    '• Goods once sold cannot be returned or exchanged.'
  ];
  terms.forEach((t, i) => {
    doc.text(t, 14, termsY + 5 + (i * 4));
  });

  // Signatory
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...textColor);
  doc.text('For HARITH GARDEN & PEST CLINIC', 145, termsY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Authorized Signatory', 145, termsY + 22);

  // Save PDF
  const filename = `Quotation_${quoteData.quoteRef || 'Harith'}.pdf`.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(filename);
}
