"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import EstimatePDF from "./EstimatePDF";
import { EstimateData } from "@/lib/calculations";

interface Props {
  estimate: EstimateData;
  large?: boolean;
}

export default function PDFDownloadButton({ estimate, large }: Props) {
  const fileName = `estimate-${estimate.estimateNumber}.pdf`;

  return (
    <PDFDownloadLink document={<EstimatePDF estimate={estimate} />} fileName={fileName}>
      {({ loading }) => (
        <button
          disabled={loading}
          className={
            large
              ? "bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-10 py-4 rounded-xl transition-colors shadow-sm text-base"
              : "bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm text-sm whitespace-nowrap"
          }
        >
          {loading ? "Preparing PDF…" : "Download PDF"}
        </button>
      )}
    </PDFDownloadLink>
  );
}
