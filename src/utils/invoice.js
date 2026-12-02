/**
 * Invoice helpers: blank invoices, totals, number formatting and validation.
 * All money maths is rounded to 2 decimal places.
 */

export const CURRENCIES = [
  { code: "INR", label: "INR - Indian Rupee", pdfSymbol: "Rs. " },
  { code: "USD", label: "USD - US Dollar", pdfSymbol: "$" },
  { code: "EUR", label: "EUR - Euro", pdfSymbol: "EUR " },
  { code: "GBP", label: "GBP - British Pound", pdfSymbol: "GBP " },
];

export const UNITS = ["pcs", "hrs", "days", "kg", "m", "box", "service"];

/** Round to 2 decimals without floating point surprises */
export const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/** Turn any input into a non-negative number (empty or invalid becomes 0) */
export const toNumber = (value) => {
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** Unique id for invoices and items */
export const makeId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

/** Today's date as YYYY-MM-DD in the user's time zone */
export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** A new empty line item */
export const blankItem = () => ({ id: makeId(), description: "", quantity: 1, unit: "pcs", rate: 0 });

/** Next invoice number after the highest saved one, e.g. INV-0007 */
export function nextInvoiceNumber(savedInvoices = []) {
  const highest = savedInvoices.reduce((max, inv) => {
    const n = parseInt(String(inv.number).replace(/\D/g, ""), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `INV-${String(highest + 1).padStart(4, "0")}`;
}

/** A fresh invoice; business details are copied from the last one so they don't need retyping */
export function createInvoice(savedInvoices = [], previous) {
  return {
    id: makeId(),
    number: nextInvoiceNumber(savedInvoices),
    date: todayISO(),
    dueDate: todayISO(15),
    currency: previous?.currency || "INR",
    taxRate: previous?.taxRate ?? 18,
    discountRate: 0,
    from: previous?.from || { name: "", email: "", phone: "", address: "" },
    to: { name: "", email: "", phone: "", address: "" },
    items: [blankItem()],
    notes: previous?.notes || "Thank you for your business! Payment is due within 15 days.",
  };
}

/** Amount for one line */
export const lineAmount = (item) => round2(toNumber(item.quantity) * toNumber(item.rate));

/** Subtotal, discount, tax and grand total for an invoice */
export function calculateTotals(invoice) {
  const subtotal = round2(invoice.items.reduce((sum, item) => sum + lineAmount(item), 0));
  const discount = round2((subtotal * Math.min(toNumber(invoice.discountRate), 100)) / 100);
  const taxable = round2(subtotal - discount);
  const tax = round2((taxable * toNumber(invoice.taxRate)) / 100);
  const total = round2(taxable + tax);
  return { subtotal, discount, taxable, tax, total };
}

/** Format money for the screen, e.g. ₹1,250.00 */
export function formatMoney(amount, currency = "INR") {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

/** Format money for the PDF (the built-in PDF font has no ₹ sign, so INR shows as "Rs.") */
export function formatMoneyPdf(amount, currency = "INR") {
  const symbol = CURRENCIES.find((c) => c.code === currency)?.pdfSymbol || `${currency} `;
  const number = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
  return `${symbol}${number}`;
}

/** Show a YYYY-MM-DD date as e.g. "03 Dec 2026" */
export function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/**
 * Check an invoice before it is saved or exported.
 * Returns a list of readable problems (empty when everything is fine).
 */
export function validateInvoice(invoice) {
  const errors = [];
  if (!invoice.number.trim()) errors.push("Add an invoice number.");
  if (!invoice.date) errors.push("Add the invoice date.");
  if (invoice.dueDate && invoice.date && invoice.dueDate < invoice.date) {
    errors.push("The due date can't be before the invoice date.");
  }
  if (!invoice.from.name.trim()) errors.push("Add your business name (Bill from).");
  if (!invoice.to.name.trim()) errors.push("Add the client's name (Bill to).");
  if (invoice.to.email && !/^\S+@\S+\.\S+$/.test(invoice.to.email)) errors.push("The client's email doesn't look right.");
  if (invoice.from.email && !/^\S+@\S+\.\S+$/.test(invoice.from.email)) errors.push("Your email doesn't look right.");

  if (invoice.items.length === 0) errors.push("Add at least one item.");
  invoice.items.forEach((item, i) => {
    const row = `Item ${i + 1}`;
    if (!item.description.trim()) errors.push(`${row}: add a description.`);
    if (!(parseFloat(item.quantity) > 0)) errors.push(`${row}: quantity must be more than 0.`);
    if (!(parseFloat(item.rate) >= 0) || item.rate === "") errors.push(`${row}: add a unit rate.`);
  });

  if (toNumber(invoice.taxRate) > 100) errors.push("Tax can't be more than 100%.");
  if (toNumber(invoice.discountRate) > 100) errors.push("Discount can't be more than 100%.");
  return errors;
}
