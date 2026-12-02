import { formatDate, formatMoney, lineAmount, toNumber } from "../utils/invoice.js";
import TotalsSummary from "./TotalsSummary.jsx";

/** One party block in the preview */
function Party({ title, party }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">{title}</p>
      <p className="mt-1 font-semibold text-slate-900">{party.name || <span className="text-slate-300">Name</span>}</p>
      {party.address && <p className="whitespace-pre-line text-sm text-slate-500">{party.address}</p>}
      {party.email && <p className="text-sm text-slate-500">{party.email}</p>}
      {party.phone && <p className="text-sm text-slate-500">{party.phone}</p>}
    </div>
  );
}

/** Live, printable view of the invoice (this is the part that prints) */
function InvoicePreview({ invoice, totals }) {
  const money = (amount) => formatMoney(amount, invoice.currency);

  return (
    <article id="invoice-preview" className="print-area overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-200">
      <div className="h-2 bg-indigo-600" />
      <div className="p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">{invoice.from.name || "Your Business"}</h2>
          <div className="text-right">
            <p className="text-3xl font-extrabold tracking-tight text-indigo-600">INVOICE</p>
            <dl className="mt-2 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-sm">
              <dt className="text-slate-500">Invoice no.</dt>
              <dd className="font-medium">{invoice.number}</dd>
              <dt className="text-slate-500">Date</dt>
              <dd className="font-medium">{formatDate(invoice.date)}</dd>
              {invoice.dueDate && (
                <>
                  <dt className="text-slate-500">Due date</dt>
                  <dd className="font-medium">{formatDate(invoice.dueDate)}</dd>
                </>
              )}
            </dl>
          </div>
        </header>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <Party title="Bill from" party={invoice.from} />
          <Party title="Bill to" party={invoice.to} />
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="bg-indigo-600 text-left text-white">
                <th className="rounded-l-lg px-3 py-2 font-semibold">#</th>
                <th className="px-3 py-2 font-semibold">Description</th>
                <th className="px-3 py-2 text-right font-semibold">Qty</th>
                <th className="px-3 py-2 font-semibold">Unit</th>
                <th className="px-3 py-2 text-right font-semibold">Rate</th>
                <th className="rounded-r-lg px-3 py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, i) => (
                <tr key={item.id} className="border-b border-slate-100 even:bg-slate-50">
                  <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                  <td className="px-3 py-2">{item.description || <span className="text-slate-300">Description</span>}</td>
                  <td className="px-3 py-2 text-right">{toNumber(item.quantity)}</td>
                  <td className="px-3 py-2 text-slate-500">{item.unit}</td>
                  <td className="px-3 py-2 text-right">{money(toNumber(item.rate))}</td>
                  <td className="px-3 py-2 text-right font-medium">{money(lineAmount(item))}</td>
                </tr>
              ))}
              {invoice.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-400">No items yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6">
          <TotalsSummary totals={totals} invoice={invoice} />
        </div>

        {invoice.notes.trim() && (
          <div className="mt-8 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Notes</p>
            <p className="mt-1 whitespace-pre-line text-sm text-slate-500">{invoice.notes}</p>
          </div>
        )}
      </div>
    </article>
  );
}

export default InvoicePreview;
