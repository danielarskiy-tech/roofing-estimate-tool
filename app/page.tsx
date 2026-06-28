import EstimateForm from "@/components/EstimateForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-semibold text-orange-500 tracking-wide uppercase">
              Roofing Estimate Tool
            </span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Generate a Professional Estimate
          </h1>
          <p className="text-slate-500">
            Fill in the job details below and we&apos;ll build a complete, itemized estimate in seconds.
            You can edit every line before downloading.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <EstimateForm />
        </div>
      </div>
    </main>
  );
}
