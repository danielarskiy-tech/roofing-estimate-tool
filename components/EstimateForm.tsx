"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  FormInputs,
  PITCH_LABELS,
  COMPLEXITY_LABELS,
  ROOF_TYPE_LABELS,
} from "@/lib/calculations";

const WEBHOOK_URL = process.env.NEXT_PUBLIC_WEBHOOK_URL ?? "/api/webhook";

export default function EstimateForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [webhookError, setWebhookError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormInputs>({
    defaultValues: {
      roofType: "architectural",
      pitch: "medium",
      existingLayers: "1",
      complexity: "simple",
      tearOff: true,
      includePermit: false,
      permitFee: 250,
      manufacturerWarranty: "30-year",
      workmanshipWarranty: "10-year",
    },
  });

  const includePermit = watch("includePermit");
  const tearOff = watch("tearOff");

  async function onSubmit(data: FormInputs) {
    setSubmitting(true);
    setWebhookError(null);
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error ?? "Webhook error");
      sessionStorage.setItem("estimate", JSON.stringify(json.estimate));
      router.push("/estimate");
    } catch (err) {
      setWebhookError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
      {/* Job Info */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">
          Job Information
        </h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Property Address
          </label>
          <input
            {...register("address", { required: "Address is required" })}
            placeholder="123 Main St, Houston, TX 77001"
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
          {errors.address && (
            <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Roof Square Footage
              <span className="text-slate-400 font-normal ml-1">(ground footprint)</span>
            </label>
            <input
              type="number"
              {...register("squareFootage", {
                required: "Square footage is required",
                min: { value: 100, message: "Must be at least 100 sq ft" },
                valueAsNumber: true,
              })}
              placeholder="2000"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            {errors.squareFootage && (
              <p className="text-red-500 text-xs mt-1">{errors.squareFootage.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Existing Layers
            </label>
            <select
              {...register("existingLayers")}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="1">1 layer</option>
              <option value="2+">2 or more layers</option>
            </select>
          </div>
        </div>
      </section>

      {/* Roof Specs */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">
          Roof Specifications
        </h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Roof Type</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.entries(ROOF_TYPE_LABELS) as [keyof typeof ROOF_TYPE_LABELS, string][]).map(
              ([value, label]) => (
                <label
                  key={value}
                  className="flex items-center gap-3 border border-slate-200 rounded-lg px-4 py-3 cursor-pointer hover:border-orange-400 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50 transition-colors"
                >
                  <input
                    type="radio"
                    value={value}
                    {...register("roofType")}
                    className="accent-orange-500"
                  />
                  <span className="text-sm text-slate-700">{label}</span>
                </label>
              )
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Roof Pitch</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.entries(PITCH_LABELS) as [keyof typeof PITCH_LABELS, string][]).map(
              ([value, label]) => (
                <label
                  key={value}
                  className="flex items-center gap-3 border border-slate-200 rounded-lg px-4 py-3 cursor-pointer hover:border-orange-400 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50 transition-colors"
                >
                  <input
                    type="radio"
                    value={value}
                    {...register("pitch")}
                    className="accent-orange-500"
                  />
                  <span className="text-sm text-slate-700">{label}</span>
                </label>
              )
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Roof Complexity</label>
          <div className="grid grid-cols-1 gap-3">
            {(Object.entries(COMPLEXITY_LABELS) as [keyof typeof COMPLEXITY_LABELS, string][]).map(
              ([value, label]) => (
                <label
                  key={value}
                  className="flex items-center gap-3 border border-slate-200 rounded-lg px-4 py-3 cursor-pointer hover:border-orange-400 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50 transition-colors"
                >
                  <input
                    type="radio"
                    value={value}
                    {...register("complexity")}
                    className="accent-orange-500"
                  />
                  <span className="text-sm text-slate-700">{label}</span>
                </label>
              )
            )}
          </div>
        </div>
      </section>

      {/* Additional Options */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">
          Additional Options
        </h2>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            {...register("tearOff")}
            className="w-4 h-4 accent-orange-500"
          />
          <span className="text-sm text-slate-700">Include tear-off & disposal of existing roof</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            {...register("includePermit")}
            className="w-4 h-4 accent-orange-500"
          />
          <span className="text-sm text-slate-700">Include building permit fee</span>
        </label>

        {includePermit && (
          <div className="ml-7">
            <label className="block text-sm font-medium text-slate-700 mb-1">Permit Fee ($)</label>
            <input
              type="number"
              {...register("permitFee", { valueAsNumber: true })}
              className="w-48 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        )}
      </section>

      {/* Company Info */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">
          Your Company Info
        </h2>
        <p className="text-sm text-slate-500 -mt-2">
          This appears on the estimate. You can edit it again before downloading.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
            <input
              {...register("companyName", { required: "Company name is required" })}
              placeholder="Apex Roofing LLC"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            {errors.companyName && (
              <p className="text-red-500 text-xs mt-1">{errors.companyName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <input
              {...register("companyPhone")}
              placeholder="(555) 123-4567"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              {...register("companyEmail")}
              placeholder="info@apexroofing.com"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">License #</label>
            <input
              {...register("licenseNumber")}
              placeholder="ROC-123456"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Address</label>
            <input
              {...register("companyAddress")}
              placeholder="456 Business Ave, Houston, TX 77002"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturer Warranty</label>
            <input
              {...register("manufacturerWarranty")}
              placeholder="30-year"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Workmanship Warranty</label>
            <input
              {...register("workmanshipWarranty")}
              placeholder="10-year"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>
      </section>

      {webhookError && (
        <p className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {webhookError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold text-base py-4 rounded-xl transition-colors shadow-sm"
      >
        {submitting ? "Generating…" : "Generate Estimate →"}
      </button>
    </form>
  );
}
