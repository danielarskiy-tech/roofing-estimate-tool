# Roofing Estimate Tool

## What It Is
A reusable, sellable web tool for roofing contractors. A roofer enters job details into a form, the app instantly calculates a professional itemized estimate using industry-standard pricing formulas, the roofer edits it as needed, then downloads a PDF to send to their client.

## Goal
Sell this as a template/tool to roofing companies. Fast, self-contained, no external services required.

## Tech Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- react-hook-form (form state)
- @react-pdf/renderer (in-browser PDF generation)

## Structure
```
app/
  page.tsx              ← Step 1: estimate form
  estimate/page.tsx     ← Step 2: editable estimate + PDF download
  layout.tsx
components/
  EstimateForm.tsx      ← all form fields
  EstimateEditor.tsx    ← editable line items, company info, notes, payment terms
  EstimatePDF.tsx       ← PDF layout/template
lib/
  calculations.ts       ← all pricing logic and formulas
```

## How It Works
1. Roofer fills out form: address, square footage, roof type, pitch, layers, complexity, tear-off, permit
2. App calculates roofing squares with pitch multiplier + waste factor
3. Line items are generated: materials, labor, underlayment, tear-off, flashing, permit
4. Roofer edits any line item, company info, notes, or payment terms
5. Download PDF — a clean, professional estimate ready to send to the homeowner

## Deployment
- GitHub: danielarskiy-tech/roofing-estimate-tool
- Vercel: auto-deploys from main branch
