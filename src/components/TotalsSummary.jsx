import { formatMoney, toNumber } from "../utils/invoice.js";

/** Subtotal, discount, tax and grand total rows (used in the preview) */
function TotalsSummary({ totals, invoice }) {
  const money = (amount) => formatMoney(amount, invoice.currency);
  return (
    <dl className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
      <div className="flex justify-between">
        <dt className="text-slate-500">Subtotal</dt>
        <dd className="font-medium">{money(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 && (
        <div className="flex justify-between">
          <dt className="text-slate-500">Discount ({toNumber(invoice.discountRate)}%)</dt>
          <dd className="font-medium text-emerald-600">- {money(totals.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-slate-500">Tax ({toNumber(invoice.taxRate)}%)</dt>
        <dd className="font-medium">{money(totals.tax)}</dd>
      </div>
      <div className="mt-2 flex justify-between rounded-lg bg-indigo-50 px-3 py-2 text-base font-bold text-indigo-700">
        <dt>Total</dt>
        <dd>{money(totals.total)}</dd>
      </div>
    </dl>
  );
}

export default TotalsSummary;
