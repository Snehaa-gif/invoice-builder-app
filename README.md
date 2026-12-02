# Billora - Invoice Builder

A responsive invoice generator built with **React**, **Tailwind CSS** and **React Hooks**. Enter your business and client details, add line items, and the subtotal, discount, tax and total update as you type. Download the invoice as a PDF or print it.

- **Live app:** https://gleeful-granita-8c1dad.netlify.app

## Features

**Invoice creation**
- Bill from (your business) and Bill to (client): name, email, phone and address
- Invoice number (auto-numbered INV-0001, INV-0002, ... and editable), invoice date and due date (editable)
- Any number of line items with description, quantity, unit (pcs, hrs, days, ...) and unit rate; the amount for each line is worked out for you
- Subtotal, discount (%), tax (%) and grand total recalculate in real time
- Currency: INR, USD, EUR or GBP
- Notes shown at the bottom of the invoice

**Editing and deletion**
- Every item can be edited in place or removed at any time
- Invoice number and dates can be changed whenever needed

**PDF export and printing**
- **Download PDF** builds an A4 PDF with jsPDF and jspdf-autotable: real, selectable text, a clean table, totals box and notes, and page numbers if it runs onto more pages
- **Print** prints only the invoice (the editor and buttons are hidden by the print stylesheet)

**Saving**
- The invoice you're working on is saved in the browser automatically, so a reload doesn't lose it
- **Save** keeps a copy in the Saved list; open any saved invoice to edit it, or delete it
- Your business details carry over to each new invoice
- Warns before discarding unsaved changes

**Checks before save / export**
- Business and client name required, valid emails, due date not before the invoice date
- Every item needs a description, a quantity above 0 and a rate; tax and discount between 0 and 100%
- Duplicate invoice numbers are blocked

**Responsive**
- Wide screens: editor on the left, live preview on the right
- Phones: switch between Edit and Preview with the tabs at the top

## How totals are calculated

```
line amount = quantity x rate
subtotal    = sum of line amounts
discount    = subtotal x discount %
tax         = (subtotal - discount) x tax %
total       = subtotal - discount + tax
```
Every step is rounded to 2 decimal places. Example: items of 25,000 + 12.5 x 1,500.40 + 2 x 999.99 = 45,754.98; 10% discount = 4,575.50; 18% tax = 7,412.31; total = 48,591.79.

## Tech stack

- React 19 with Vite
- Tailwind CSS v4
- React Hooks: `useState`, `useEffect`, `useMemo`, and a custom `useLocalStorage` hook
- jsPDF + jspdf-autotable for the PDF
- localStorage for saved invoices

## Project structure

```
src/
  App.jsx                 Page layout, toolbar actions (save, new, print, PDF), saved list
  components/
    InvoiceDetails.jsx    Number, dates, currency, tax, discount
    PartyForm.jsx         Bill from / Bill to details
    ItemsEditor.jsx       Add, edit and remove line items
    InvoicePreview.jsx    Live printable invoice
    TotalsSummary.jsx     Subtotal, discount, tax, total
    SavedInvoices.jsx     Saved invoices panel
    ConfirmDialog.jsx     In-page confirmation box
    Field.jsx, Section.jsx  Small form building blocks
  hooks/useLocalStorage.js  State that is kept in localStorage
  utils/invoice.js        Totals, formatting, numbering and validation
  utils/pdf.js            PDF layout with jsPDF
```

## Run locally

```bash
npm install
npm run dev
```
Build for production with `npm run build` (output in `dist/`).

The PDF uses the standard PDF font, which has no ₹ symbol, so rupee amounts appear as "Rs." in the PDF (the screen shows ₹).
