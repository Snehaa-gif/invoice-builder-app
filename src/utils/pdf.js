import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { calculateTotals, formatDate, formatMoneyPdf, lineAmount, toNumber } from "./invoice.js";

const BRAND = [79, 70, 229]; // indigo
const DARK = [15, 23, 42];
const MUTED = [100, 116, 139];

/**
 * Build the invoice as an A4 PDF with real (selectable) text.
 * Returns the jsPDF document so it can be saved or opened for printing.
 */
export function buildInvoicePdf(invoice) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  const money = (amount) => formatMoneyPdf(amount, invoice.currency);
  const totals = calculateTotals(invoice);

  // Coloured top band
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, pageWidth, 8, "F");

  // Business name (left) and INVOICE title (right)
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(invoice.from.name || "Your Business", margin, 52);
  doc.setFontSize(26);
  doc.setTextColor(...BRAND);
  doc.text("INVOICE", pageWidth - margin, 52, { align: "right" });

  // Invoice number and dates under the title
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  const meta = [
    ["Invoice no.", invoice.number],
    ["Date", formatDate(invoice.date)],
    ...(invoice.dueDate ? [["Due date", formatDate(invoice.dueDate)]] : []),
  ];
  meta.forEach(([label, value], i) => {
    const y = 72 + i * 14;
    doc.setTextColor(...MUTED);
    doc.text(label, pageWidth - margin - 90, y, { align: "right" });
    doc.setTextColor(...DARK);
    doc.text(String(value), pageWidth - margin, y, { align: "right" });
  });

  // Bill from / Bill to blocks
  const block = (title, party, x, y) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BRAND);
    doc.text(title, x, y);
    doc.setFontSize(11);
    doc.setTextColor(...DARK);
    doc.text(party.name || "-", x, y + 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...MUTED);
    const lines = [
      ...doc.splitTextToSize(party.address || "", 220),
      party.email,
      party.phone,
    ].filter(Boolean);
    doc.text(lines, x, y + 30);
    return y + 30 + lines.length * 12;
  };
  const blockTop = 130;
  const endFrom = block("BILL FROM", invoice.from, margin, blockTop);
  const endTo = block("BILL TO", invoice.to, pageWidth / 2 + 10, blockTop);

  // Items table
  autoTable(doc, {
    startY: Math.max(endFrom, endTo) + 20,
    margin: { left: margin, right: margin },
    head: [[
      { content: "#", styles: { halign: "center" } },
      "Description",
      { content: "Qty", styles: { halign: "right" } },
      "Unit",
      { content: "Rate", styles: { halign: "right" } },
      { content: "Amount", styles: { halign: "right" } },
    ]],
    body: invoice.items.map((item, i) => [
      i + 1,
      item.description,
      toNumber(item.quantity),
      item.unit,
      money(toNumber(item.rate)),
      money(lineAmount(item)),
    ]),
    styles: { font: "helvetica", fontSize: 9.5, cellPadding: 7, textColor: DARK, lineColor: [226, 232, 240] },
    headStyles: { fillColor: BRAND, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 26, halign: "center" },
      2: { halign: "right", cellWidth: 45 },
      3: { cellWidth: 50 },
      4: { halign: "right", cellWidth: 85 },
      5: { halign: "right", cellWidth: 95 },
    },
  });

  // Totals box (right aligned)
  let y = doc.lastAutoTable.finalY + 20;
  if (y > doc.internal.pageSize.getHeight() - 160) {
    doc.addPage();
    y = 60;
  }
  const rows = [
    ["Subtotal", money(totals.subtotal)],
    ...(totals.discount ? [[`Discount (${toNumber(invoice.discountRate)}%)`, `- ${money(totals.discount)}`]] : []),
    [`Tax (${toNumber(invoice.taxRate)}%)`, money(totals.tax)],
  ];
  const labelX = pageWidth - margin - 120;
  doc.setFontSize(10);
  rows.forEach(([label, value]) => {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...MUTED);
    doc.text(label, labelX, y, { align: "right" });
    doc.setTextColor(...DARK);
    doc.text(value, pageWidth - margin, y, { align: "right" });
    y += 16;
  });
  doc.setFillColor(238, 242, 255);
  doc.roundedRect(labelX - 110, y - 4, pageWidth - margin - labelX + 110, 28, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...BRAND);
  doc.text("Total", labelX, y + 14, { align: "right" });
  doc.text(money(totals.total), pageWidth - margin - 8, y + 14, { align: "right" });

  // Notes
  if (invoice.notes.trim()) {
    y += 56;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BRAND);
    doc.text("NOTES", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...MUTED);
    doc.text(doc.splitTextToSize(invoice.notes, pageWidth - margin * 2), margin, y + 14);
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`${invoice.number} · Page ${p} of ${pages}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 20, { align: "center" });
  }

  return doc;
}

/** Safe file name like "INV-0001-Acme-Corp.pdf" */
export function pdfFileName(invoice) {
  const client = (invoice.to.name || "client").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  return `${invoice.number || "invoice"}-${client}.pdf`;
}

/** Download the invoice as a PDF file */
export function downloadInvoicePdf(invoice) {
  buildInvoicePdf(invoice).save(pdfFileName(invoice));
}
