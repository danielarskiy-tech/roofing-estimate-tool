import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import { EstimateData, calculateTotal } from "@/lib/calculations";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1e293b",
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 48,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
    paddingBottom: 24,
    borderBottom: "2px solid #f97316",
  },
  companyName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  companyDetail: {
    color: "#64748b",
    fontSize: 9,
    lineHeight: 1.6,
  },
  estimateMeta: {
    textAlign: "right",
  },
  estimateTitle: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: "#f97316",
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginBottom: 2,
  },
  metaLabel: {
    color: "#94a3b8",
    fontSize: 9,
    width: 70,
    textAlign: "right",
  },
  metaValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#334155",
    width: 110,
    textAlign: "right",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  solarBox: {
    backgroundColor: "#f0f9ff",
    borderRadius: 4,
    padding: "10 12",
    borderLeft: "3px solid #0ea5e9",
    marginBottom: 20,
  },
  solarTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#0369a1",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  solarGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 6,
  },
  solarCell: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 3,
    padding: "5 8",
  },
  solarCellLabel: {
    fontSize: 7,
    color: "#94a3b8",
    marginBottom: 2,
  },
  solarCellValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#1e293b",
  },
  solarFootnote: {
    fontSize: 7.5,
    color: "#7dd3fc",
    marginTop: 4,
  },
  photoRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  photoBlock: {
    flex: 1,
  },
  photoLabel: {
    fontSize: 7,
    color: "#0ea5e9",
    fontFamily: "Helvetica-Bold",
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  propertyPhoto: {
    width: "100%",
    height: 120,
    objectFit: "cover",
    borderRadius: 4,
  },
  propertyBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 4,
    padding: "8 12",
    borderLeft: "3px solid #f97316",
  },
  propertyAddress: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    padding: "6 8",
    borderRadius: 4,
    marginBottom: 2,
  },
  tableHeaderCell: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#64748b",
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    padding: "5 8",
    borderBottom: "1px solid #f1f5f9",
  },
  tableRowAlt: {
    backgroundColor: "#fafafa",
  },
  colDescription: { flex: 3 },
  colQty: { flex: 0.8, textAlign: "right" },
  colUnit: { flex: 0.8, textAlign: "center" },
  colUnitPrice: { flex: 1.2, textAlign: "right" },
  colTotal: { flex: 1.2, textAlign: "right" },
  cellText: { fontSize: 9.5, color: "#334155" },
  cellBold: { fontFamily: "Helvetica-Bold" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
    paddingTop: 8,
    borderTop: "2px solid #e2e8f0",
  },
  totalLabel: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    marginRight: 16,
  },
  totalAmount: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: "#f97316",
  },
  depositRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 4,
  },
  depositText: {
    fontSize: 9,
    color: "#64748b",
  },
  scopeBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 4,
    padding: "10 12",
    lineHeight: 1.7,
  },
  scopeText: {
    fontSize: 9.5,
    color: "#475569",
  },
  paymentBox: {
    backgroundColor: "#fff7ed",
    borderRadius: 4,
    padding: "10 12",
    borderLeft: "3px solid #f97316",
  },
  paymentText: {
    fontSize: 9.5,
    color: "#78350f",
    lineHeight: 1.6,
  },
  warrantyRow: {
    flexDirection: "row",
    gap: 20,
    marginTop: 12,
  },
  warrantyBox: {
    flex: 1,
    backgroundColor: "#f0fdf4",
    borderRadius: 4,
    padding: "8 10",
    borderLeft: "3px solid #22c55e",
  },
  warrantyLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#15803d",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  warrantyValue: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#166534",
  },
  signatureLine: {
    marginTop: 32,
    flexDirection: "row",
    gap: 32,
  },
  signatureBlock: {
    flex: 1,
    borderTop: "1px solid #cbd5e1",
    paddingTop: 6,
  },
  signatureLabel: {
    fontSize: 8,
    color: "#94a3b8",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTop: "1px solid #e2e8f0",
    paddingTop: 8,
  },
  footerText: {
    fontSize: 8,
    color: "#94a3b8",
  },
});

interface Props {
  estimate: EstimateData;
}

export default function EstimatePDF({ estimate }: Props) {
  const total = calculateTotal(estimate.lineItems);
  const depositAmount = (total * estimate.depositPercent) / 100;

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>{estimate.companyName || "Your Company"}</Text>
            {estimate.companyAddress && (
              <Text style={styles.companyDetail}>{estimate.companyAddress}</Text>
            )}
            {estimate.companyPhone && (
              <Text style={styles.companyDetail}>{estimate.companyPhone}</Text>
            )}
            {estimate.companyEmail && (
              <Text style={styles.companyDetail}>{estimate.companyEmail}</Text>
            )}
            {estimate.licenseNumber && (
              <Text style={styles.companyDetail}>License: {estimate.licenseNumber}</Text>
            )}
          </View>
          <View style={styles.estimateMeta}>
            <Text style={styles.estimateTitle}>ESTIMATE</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Estimate #</Text>
              <Text style={styles.metaValue}>{estimate.estimateNumber}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{estimate.date}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Valid Until</Text>
              <Text style={styles.metaValue}>{estimate.validUntil}</Text>
            </View>
          </View>
        </View>

        {/* Solar Measurement */}
        {estimate.solarMeasurement && (
          <View style={styles.solarBox}>
            <Text style={styles.solarTitle}>Satellite Roof Measurement · Google Solar API</Text>
            <View style={styles.solarGrid}>
              <View style={styles.solarCell}>
                <Text style={styles.solarCellLabel}>Total Roof Area</Text>
                <Text style={styles.solarCellValue}>{estimate.solarMeasurement.roofAreaFt2.toLocaleString()} ft²</Text>
              </View>
              <View style={styles.solarCell}>
                <Text style={styles.solarCellLabel}>Ground Footprint</Text>
                <Text style={styles.solarCellValue}>{estimate.solarMeasurement.groundFootprintFt2.toLocaleString()} ft²</Text>
              </View>
              <View style={styles.solarCell}>
                <Text style={styles.solarCellLabel}>Avg Pitch</Text>
                <Text style={styles.solarCellValue}>{estimate.solarMeasurement.pitchRise} ({estimate.solarMeasurement.pitchDegrees}°)</Text>
              </View>
              <View style={styles.solarCell}>
                <Text style={styles.solarCellLabel}>Roof Segments</Text>
                <Text style={styles.solarCellValue}>{estimate.solarMeasurement.segmentCount}</Text>
              </View>
            </View>
            {/* Property photos */}
            <View style={styles.photoRow}>
              <View style={styles.photoBlock}>
                <Text style={styles.photoLabel}>Street View</Text>
                <Image src={estimate.solarMeasurement.streetViewUrl} style={styles.propertyPhoto} />
              </View>
              <View style={styles.photoBlock}>
                <Text style={styles.photoLabel}>Aerial / Satellite</Text>
                <Image src={estimate.solarMeasurement.satelliteUrl} style={styles.propertyPhoto} />
              </View>
            </View>
            <Text style={styles.solarFootnote}>
              Imagery date: {estimate.solarMeasurement.imageryDate} · Quality: {estimate.solarMeasurement.imageryQuality}
            </Text>
          </View>
        )}

        {/* Property */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property</Text>
          <View style={styles.propertyBox}>
            <Text style={styles.propertyAddress}>{estimate.address}</Text>
          </View>
        </View>

        {/* Line Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Itemized Costs</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colDescription]}>Description</Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.colUnit]}>Unit</Text>
            <Text style={[styles.tableHeaderCell, styles.colUnitPrice]}>Unit Price</Text>
            <Text style={[styles.tableHeaderCell, styles.colTotal]}>Total</Text>
          </View>
          {estimate.lineItems.map((item, index) => (
            <View
              key={item.id}
              style={[styles.tableRow, index % 2 === 1 ? styles.tableRowAlt : {}]}
            >
              <Text style={[styles.cellText, styles.colDescription]}>{item.description}</Text>
              <Text style={[styles.cellText, styles.colQty]}>{item.quantity}</Text>
              <Text style={[styles.cellText, styles.colUnit]}>{item.unit}</Text>
              <Text style={[styles.cellText, styles.colUnitPrice]}>
                ${item.unitPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </Text>
              <Text style={[styles.cellText, styles.cellBold, styles.colTotal]}>
                ${item.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalAmount}>
              ${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={styles.depositRow}>
            <Text style={styles.depositText}>
              Deposit ({estimate.depositPercent}%): $
              {depositAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} due at signing
            </Text>
          </View>
        </View>

        {/* Scope */}
        {estimate.scopeOfWork && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Scope of Work</Text>
            <View style={styles.scopeBox}>
              <Text style={styles.scopeText}>{estimate.scopeOfWork}</Text>
            </View>
          </View>
        )}

        {/* Payment */}
        {estimate.paymentNotes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Terms</Text>
            <View style={styles.paymentBox}>
              <Text style={styles.paymentText}>{estimate.paymentNotes}</Text>
            </View>
          </View>
        )}

        {/* Warranties */}
        {(estimate.manufacturerWarranty || estimate.workmanshipWarranty) && (
          <View style={styles.warrantyRow}>
            {estimate.manufacturerWarranty && (
              <View style={styles.warrantyBox}>
                <Text style={styles.warrantyLabel}>Manufacturer Warranty</Text>
                <Text style={styles.warrantyValue}>{estimate.manufacturerWarranty}</Text>
              </View>
            )}
            {estimate.workmanshipWarranty && (
              <View style={styles.warrantyBox}>
                <Text style={styles.warrantyLabel}>Workmanship Warranty</Text>
                <Text style={styles.warrantyValue}>{estimate.workmanshipWarranty}</Text>
              </View>
            )}
          </View>
        )}

        {/* Signature */}
        <View style={styles.signatureLine}>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLabel}>Customer Signature / Date</Text>
          </View>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLabel}>Contractor Signature / Date</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>{estimate.companyName}</Text>
          <Text style={styles.footerText}>
            Estimate {estimate.estimateNumber} · Valid until {estimate.validUntil}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
