import { calculateTotals, formatDate, formatMoney } from "../utils/invoice.js";

/** Slide-over list of saved invoices: open one to edit it, or delete it */
function SavedInvoices({ open, invoices, currentId, onOpen, onDelete, onClose }) {
  if (!open) return null;

  const sorted = [...invoices].sort((a, b) => (b.savedAt || "").localeCompare(a.savedAt || ""));

  return (
    <div className="no-print fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Saved invoices">
      <button type="button" className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-label="Close saved invoices" />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-bold">Saved invoices ({invoices.length})</h2>
          <button type="button" onClick={onClose} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {sorted.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No saved invoices yet. Click “Save” to keep one here.</p>
          ) : (
            <ul className="space-y-2">
              {sorted.map((inv) => (
                <li
                  key={inv.id}
                  className={`rounded-xl p-3 ring-1 ${inv.id === currentId ? "bg-indigo-50 ring-indigo-300" : "ring-slate-200"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold">{inv.number}</p>
                      <p className="truncate text-sm text-slate-500">{inv.to.name || "No client"} · {formatDate(inv.date)}</p>
                    </div>
                    <p className="shrink-0 font-semibold text-indigo-700">{formatMoney(calculateTotals(inv).total, inv.currency)}</p>
                  </div>
                  <div className="mt-2 flex gap-3 text-sm">
                    <button type="button" onClick={() => onOpen(inv)} className="font-medium text-indigo-600 hover:underline">
                      {inv.id === currentId ? "Editing" : "Open"}
                    </button>
                    <button type="button" onClick={() => onDelete(inv.id)} className="text-red-500 hover:underline">
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default SavedInvoices;
