import { CURRENCIES } from "../utils/invoice.js";
import Field from "./Field.jsx";
import Section from "./Section.jsx";

/** Invoice number, dates, currency, tax and discount */
function InvoiceDetails({ invoice, onChange }) {
  const update = (field) => (event) => onChange(field, event.target.value);

  return (
    <Section title="Invoice details" icon="🧾">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Field label="Invoice number *" value={invoice.number} onChange={update("number")} />
        <Field label="Invoice date *" type="date" value={invoice.date} onChange={update("date")} />
        <Field label="Due date" type="date" value={invoice.dueDate} min={invoice.date} onChange={update("dueDate")} />
        <Field label="Currency" as="select" value={invoice.currency} onChange={update("currency")}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>{c.label}</option>
          ))}
        </Field>
        <Field label="Tax (%)" type="number" min="0" max="100" step="0.01" value={invoice.taxRate} onChange={update("taxRate")} />
        <Field label="Discount (%)" type="number" min="0" max="100" step="0.01" value={invoice.discountRate} onChange={update("discountRate")} />
      </div>
    </Section>
  );
}

export default InvoiceDetails;
