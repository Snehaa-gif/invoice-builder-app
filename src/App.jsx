import { useEffect, useMemo, useState } from "react";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import Field from "./components/Field.jsx";
import InvoiceDetails from "./components/InvoiceDetails.jsx";
import InvoicePreview from "./components/InvoicePreview.jsx";
import ItemsEditor from "./components/ItemsEditor.jsx";
import PartyForm from "./components/PartyForm.jsx";
import SavedInvoices from "./components/SavedInvoices.jsx";
import Section from "./components/Section.jsx";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import { blankItem, calculateTotals, createInvoice, formatMoney, validateInvoice } from "./utils/invoice.js";
import { downloadInvoicePdf } from "./utils/pdf.js";

/** Compare two invoices ignoring the saved timestamp */
const sameInvoice = (a, b) => {
  if (!a || !b) return false;
  const strip = ({ savedAt: _savedAt, ...rest }) => rest;
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
};

function App() {
  // All saved invoices, and the one being edited (both kept in localStorage)
  const [saved, setSaved] = useLocalStorage("billora-invoices", []);
  const [invoice, setInvoice] = useLocalStorage("billora-draft", () => createInvoice([]));

  const [errors, setErrors] = useState([]);
  const [toast, setToast] = useState("");
  const [showSaved, setShowSaved] = useState(false);
  const [confirm, setConfirm] = useState(null); // { title, message, label, action }
  const [mobileView, setMobileView] = useState("edit");

  const totals = useMemo(() => calculateTotals(invoice), [invoice]);
  const savedVersion = saved.find((inv) => inv.id === invoice.id);
  const hasUnsavedChanges = !sameInvoice(savedVersion, invoice);

  // Hide the toast after a moment
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  /* ---------- editing ---------- */
  const setField = (field, value) => setInvoice((current) => ({ ...current, [field]: value }));
  const updateItem = (id, field, value) =>
    setInvoice((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  const addItem = () => setInvoice((current) => ({ ...current, items: [...current.items, blankItem()] }));
  const removeItem = (id) => setInvoice((current) => ({ ...current, items: current.items.filter((item) => item.id !== id) }));

  /** Run the checks; show problems and return false if there are any */
  const check = () => {
    const problems = validateInvoice(invoice);
    setErrors(problems);
    if (problems.length) {
      setMobileView("edit");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return problems.length === 0;
  };

  /* ---------- actions ---------- */
  const saveInvoice = () => {
    if (!check()) return;
    const duplicate = saved.find((inv) => inv.id !== invoice.id && inv.number.trim() === invoice.number.trim());
    if (duplicate) {
      setErrors([`Invoice number ${invoice.number} is already used by another saved invoice.`]);
      return;
    }
    const record = { ...invoice, savedAt: new Date().toISOString() };
    setSaved((current) => (current.some((inv) => inv.id === invoice.id)
      ? current.map((inv) => (inv.id === invoice.id ? record : inv))
      : [...current, record]));
    setToast(`${invoice.number} saved`);
  };

  const exportPdf = () => {
    if (!check()) return;
    downloadInvoicePdf(invoice);
    setToast("PDF downloaded");
  };

  const printInvoice = () => {
    if (!check()) return;
    window.print();
  };

  const startNew = () => {
    const create = () => {
      setInvoice(createInvoice(saved, invoice));
      setErrors([]);
      setConfirm(null);
      setToast("New invoice started");
    };
    if (hasUnsavedChanges) {
      setConfirm({
        title: "Start a new invoice?",
        message: "This invoice has changes that aren't saved. They will be lost.",
        label: "Discard and start new",
        action: create,
      });
    } else {
      create();
    }
  };

  const openInvoice = (inv) => {
    const open = () => {
      const { savedAt: _savedAt, ...rest } = inv;
      setInvoice(rest);
      setErrors([]);
      setShowSaved(false);
      setConfirm(null);
    };
    if (hasUnsavedChanges && inv.id !== invoice.id) {
      setConfirm({
        title: `Open ${inv.number}?`,
        message: "The invoice you're editing has unsaved changes. They will be lost.",
        label: "Discard and open",
        action: open,
      });
    } else {
      open();
    }
  };

  const deleteInvoice = (id) => {
    const target = saved.find((inv) => inv.id === id);
    setConfirm({
      title: `Delete ${target?.number}?`,
      message: "This removes the saved invoice from this browser. It can't be undone.",
      label: "Delete",
      action: () => {
        setSaved((current) => current.filter((inv) => inv.id !== id));
        setConfirm(null);
        setToast(`${target?.number} deleted`);
      },
    });
  };

  const buttonBase = "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition";

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <img src="/favicon.svg" alt="" className="h-8 w-8" />
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight">Billora</p>
              <p className="text-xs text-slate-500">
                {invoice.number} · {hasUnsavedChanges ? <span className="text-amber-600">Unsaved changes</span> : <span className="text-emerald-600">Saved</span>}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setShowSaved(true)} className={`${buttonBase} text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50`}>
              📂 Saved ({saved.length})
            </button>
            <button type="button" onClick={startNew} className={`${buttonBase} text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50`}>
              ＋ New
            </button>
            <button type="button" onClick={saveInvoice} className={`${buttonBase} text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50`}>
              💾 Save
            </button>
            <button type="button" onClick={printInvoice} className={`${buttonBase} text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50`}>
              🖨 Print
            </button>
            <button type="button" onClick={exportPdf} className={`${buttonBase} bg-indigo-600 text-white shadow-sm hover:bg-indigo-700`}>
              ⬇ Download PDF
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Problems found when saving or exporting */}
        {errors.length > 0 && (
          <div className="no-print mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
            <p className="font-semibold">Please fix these before saving or exporting:</p>
            <ul className="mt-2 list-disc space-y-0.5 pl-5">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Edit / Preview switch on small screens */}
        <div className="no-print mb-4 grid grid-cols-2 rounded-xl bg-slate-200 p-1 lg:hidden" role="tablist">
          {["edit", "preview"].map((view) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={mobileView === view}
              onClick={() => setMobileView(view)}
              className={`rounded-lg py-2 text-sm font-semibold capitalize ${mobileView === view ? "bg-white shadow" : "text-slate-600"}`}
            >
              {view === "edit" ? "✏️ Edit" : `👁 Preview · ${formatMoney(totals.total, invoice.currency)}`}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Editor */}
          <div className={`no-print space-y-6 ${mobileView === "edit" ? "" : "hidden lg:block"}`}>
            <InvoiceDetails invoice={invoice} onChange={setField} />
            <div className="grid gap-6">
              <PartyForm title="Bill from" icon="🏢" party={invoice.from} onChange={(v) => setField("from", v)} namePlaceholder="Your business name" />
              <PartyForm title="Bill to" icon="👤" party={invoice.to} onChange={(v) => setField("to", v)} namePlaceholder="Client name" />
            </div>
            <ItemsEditor items={invoice.items} currency={invoice.currency} onUpdate={updateItem} onAdd={addItem} onRemove={removeItem} />
            <Section title="Notes" icon="📝">
              <Field label="Shown at the bottom of the invoice" as="textarea" rows={3} value={invoice.notes} onChange={(e) => setField("notes", e.target.value)} />
            </Section>
          </div>

          {/* Live preview (this is what prints) */}
          <div className={`${mobileView === "preview" ? "" : "hidden lg:block"} print-area`}>
            <div className="lg:sticky lg:top-24">
              <p className="no-print mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Live preview</p>
              <InvoicePreview invoice={invoice} totals={totals} />
            </div>
          </div>
        </div>
      </main>

      <SavedInvoices
        open={showSaved}
        invoices={saved}
        currentId={invoice.id}
        onOpen={openInvoice}
        onDelete={deleteInvoice}
        onClose={() => setShowSaved(false)}
      />
      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.label}
        onConfirm={() => confirm?.action()}
        onCancel={() => setConfirm(null)}
      />

      {toast && (
        <div className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
