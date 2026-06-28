"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { EstimateData, LineItem, calculateTotal } from "@/lib/calculations";
import dynamic from "next/dynamic";

const PDFDownloadButton = dynamic(() => import("./PDFDownloadButton"), { ssr: false });

export default function EstimateEditor() {
  const router = useRouter();
  const [estimate, setEstimate] = useState<EstimateData | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("estimate");
    if (!stored) {
      router.push("/");
      return;
    }
    setEstimate(JSON.parse(stored));
  }, [router]);

  if (!estimate) return null;

  const total = calculateTotal(estimate.lineItems);
  const depositAmount = (total * estimate.depositPercent) / 100;

  function updateLineItem(id: string, field: keyof LineItem, value: string | number) {
    setEstimate((prev) => {
      if (!prev) return prev;
      const lineItems = prev.lineItems.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === "quantity" || field === "unitPrice") {
          updated.total = Number(updated.quantity) * Number(updated.unitPrice);
        }
        return updated;
      });
      return { ...prev, lineItems };
    });
  }

  function addLineItem() {
    setEstimate((prev) => {
      if (!prev) return prev;
      const newItem: LineItem = {
        id: `custom-${Date.now()}`,
        description: "Additional Item",
        quantity: 1,
        unit: "lot",
        unitPrice: 0,
        total: 0,
      };
      return { ...prev, lineItems: [...prev.lineItems, newItem] };
    });
  }

  function removeLineItem(id: string) {
    setEstimate((prev) => {
      if (!prev) return prev;
      return { ...prev, lineItems: prev.lineItems.filter((item) => item.id !== id) };
    });
  }

  function updateField<K extends keyof EstimateData>(field: K, value: EstimateData[K]) {
    setEstimate((prev) => (prev ? { ...prev, [field]: value } : prev));
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push("/")}
            className="text-sm text-slate-500 hover:text-slate-700 mb-1 flex items-center gap-1"
          >
            ← Back to form
          </button>
          <h1 className="text-2xl font-bold text-slate-900">Review & Edit Estimate</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Edit any field below, then download your PDF.
          </p>
        </div>
        <PDFDownloadButton estimate={estimate} />
      </div>

      {/* Estimate meta */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-slate-500 block">Estimate #</span>
            <span className="font-semibold text-slate-800">{estimate.estimateNumber}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Date</span>
            <span className="font-semibold text-slate-800">{estimate.date}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Valid Until</span>
            <span className="font-semibold text-slate-800">{estimate.validUntil}</span>
          </div>
        </div>
      </div>

      {/* Solar Measurement Panel */}
      {estimate.solarMeasurement && (
        <section className="bg-sky-50 border border-sky-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
            <h2 className="font-semibold text-sky-800">Satellite Roof Measurement</h2>
            <span className="text-xs text-sky-500 bg-sky-100 border border-sky-200 px-2 py-0.5 rounded-full ml-auto">
              Google Solar API · {estimate.solarMeasurement.imageryQuality}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total Roof Area", value: `${estimate.solarMeasurement.roofAreaFt2.toLocaleString()} ft²` },
              { label: "Ground Footprint", value: `${estimate.solarMeasurement.groundFootprintFt2.toLocaleString()} ft²` },
              { label: "Avg Pitch", value: `${estimate.solarMeasurement.pitchRise} (${estimate.solarMeasurement.pitchDegrees}°)` },
              { label: "Roof Segments", value: `${estimate.solarMeasurement.segmentCount}` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white rounded-xl px-4 py-3 border border-sky-100">
                <div className="text-xs text-slate-400 mb-0.5">{label}</div>
                <div className="font-bold text-slate-800">{value}</div>
              </div>
            ))}
          </div>
          {/* Property photos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-sky-500 font-medium mb-1.5">Street View</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={estimate.solarMeasurement.streetViewUrl}
                alt="Street view of property"
                className="w-full rounded-xl border border-sky-100 object-cover aspect-video"
              />
            </div>
            <div>
              <p className="text-xs text-sky-500 font-medium mb-1.5">Aerial / Satellite</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={estimate.solarMeasurement.satelliteUrl}
                alt="Satellite view of roof"
                className="w-full rounded-xl border border-sky-100 object-cover aspect-video"
              />
            </div>
          </div>
          <p className="text-xs text-sky-400">Imagery date: {estimate.solarMeasurement.imageryDate} · Used to auto-calculate roofing squares and pricing</p>
        </section>
      )}

      {/* Company Info */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="font-semibold text-slate-800 border-b border-slate-100 pb-2">Company Info</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Company Name", field: "companyName" as const },
            { label: "Phone", field: "companyPhone" as const },
            { label: "Email", field: "companyEmail" as const },
            { label: "License #", field: "licenseNumber" as const },
            { label: "Manufacturer Warranty", field: "manufacturerWarranty" as const },
            { label: "Workmanship Warranty", field: "workmanshipWarranty" as const },
          ].map(({ label, field }) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
              <input
                value={(estimate[field] as string) ?? ""}
                onChange={(e) => updateField(field, e.target.value as never)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-500 mb-1">Company Address</label>
            <input
              value={estimate.companyAddress ?? ""}
              onChange={(e) => updateField("companyAddress", e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </section>

      {/* Property */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">Property</h2>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Address</label>
          <input
            value={estimate.address}
            onChange={(e) => updateField("address", e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </section>

      {/* Line Items */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800 border-b border-slate-100 pb-2">Line Items</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 border-b border-slate-100">
                <th className="pb-2 font-medium w-[40%]">Description</th>
                <th className="pb-2 font-medium text-right">Qty</th>
                <th className="pb-2 font-medium">Unit</th>
                <th className="pb-2 font-medium text-right">Unit Price</th>
                <th className="pb-2 font-medium text-right">Total</th>
                <th className="pb-2 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {estimate.lineItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-2">
                    <input
                      value={item.description}
                      onChange={(e) => updateLineItem(item.id, "description", e.target.value)}
                      className="w-full border border-slate-200 rounded px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(item.id, "quantity", parseFloat(e.target.value) || 0)}
                      className="w-16 border border-slate-200 rounded px-2 py-1 text-right text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      value={item.unit}
                      onChange={(e) => updateLineItem(item.id, "unit", e.target.value)}
                      className="w-16 border border-slate-200 rounded px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => updateLineItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                      className="w-24 border border-slate-200 rounded px-2 py-1 text-right text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </td>
                  <td className="py-2 pr-2 text-right font-medium text-slate-800">
                    ${item.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => removeLineItem(item.id)}
                      className="text-slate-300 hover:text-red-400 transition-colors text-lg leading-none"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          onClick={addLineItem}
          className="text-sm text-orange-500 hover:text-orange-600 font-medium"
        >
          + Add line item
        </button>

        <div className="border-t border-slate-200 pt-4 flex justify-end">
          <div className="text-right space-y-1">
            <div className="text-sm text-slate-500">
              Subtotal:{" "}
              <span className="text-slate-800 font-medium">
                ${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="text-lg font-bold text-slate-900">
              Total: ${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </section>

      {/* Scope of Work */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-4">
          Scope of Work / Notes
        </h2>
        <textarea
          value={estimate.scopeOfWork}
          onChange={(e) => updateField("scopeOfWork", e.target.value)}
          rows={5}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-y"
        />
      </section>

      {/* Payment Terms */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800 border-b border-slate-100 pb-2">Payment Terms</h2>

        <div className="flex items-center gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Deposit %</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                value={estimate.depositPercent}
                onChange={(e) => updateField("depositPercent", parseInt(e.target.value) || 0)}
                className="w-20 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <span className="text-sm text-slate-500">
                = ${depositAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} due at signing
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Payment Notes</label>
          <textarea
            value={estimate.paymentNotes}
            onChange={(e) => updateField("paymentNotes", e.target.value)}
            rows={3}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-y"
          />
        </div>
      </section>

      {/* Bottom download button */}
      <div className="flex justify-center pb-10">
        <PDFDownloadButton estimate={estimate} large />
      </div>
    </div>
  );
}
