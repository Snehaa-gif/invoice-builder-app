import { formatMoney, lineAmount, UNITS } from "../utils/invoice.js";
import Section from "./Section.jsx";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

/**
 * Line items: every item can be edited in place or removed.
 * Each item is a small card: description on top, quantity / unit / rate / amount below.
 */
function ItemsEditor({ items, currency, onUpdate, onAdd, onRemove }) {
  const update = (id, field) => (event) => onUpdate(id, field, event.target.value);

  return (
    <Section
      title={`Items (${items.length})`}
      icon="📦"
      action={
        <button
          type="button"
          onClick={onAdd}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          + Add item
        </button>
      }
    >
      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No items yet. Click <strong>+ Add item</strong> to start.
        </p>
      )}

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={item.id} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
            <div className="flex items-end gap-2">
              <label className="flex-1">
                <span className="mb-1 block text-xs text-slate-500">Item {index + 1} description</span>
                <input
                  className={inputClass}
                  value={item.description}
                  onChange={update(item.id, "description")}
                  placeholder="e.g. Website design"
                />
              </label>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="rounded-lg px-2.5 py-2 text-sm text-red-500 hover:bg-red-50 hover:text-red-700"
                aria-label={`Remove item ${index + 1}`}
                title="Remove item"
              >
                🗑
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label>
                <span className="mb-1 block text-xs text-slate-500">Quantity</span>
                <input
                  className={`${inputClass} text-right`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.quantity}
                  onChange={update(item.id, "quantity")}
                  aria-label={`Item ${index + 1} quantity`}
                />
              </label>
              <label>
                <span className="mb-1 block text-xs text-slate-500">Unit</span>
                <select className={inputClass} value={item.unit} onChange={update(item.id, "unit")} aria-label={`Item ${index + 1} unit`}>
                  {UNITS.map((unit) => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block text-xs text-slate-500">Unit rate</span>
                <input
                  className={`${inputClass} text-right`}
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.rate}
                  onChange={update(item.id, "rate")}
                  aria-label={`Item ${index + 1} rate`}
                />
              </label>
              <div>
                <span className="mb-1 block text-xs text-slate-500">Amount</span>
                <p className="py-2 text-right text-sm font-semibold text-slate-800">{formatMoney(lineAmount(item), currency)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default ItemsEditor;
