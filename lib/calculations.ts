export type RoofType = "asphalt-3tab" | "architectural" | "metal" | "tile" | "slate";
export type RoofPitch = "low" | "medium" | "steep" | "very-steep";
export type RoofComplexity = "simple" | "moderate" | "complex";
export type ExistingLayers = "1" | "2+";

export interface FormInputs {
  address: string;
  squareFootage: number;
  roofType: RoofType;
  pitch: RoofPitch;
  existingLayers: ExistingLayers;
  complexity: RoofComplexity;
  tearOff: boolean;
  includePermit: boolean;
  permitFee: number;
  companyName: string;
  companyPhone: string;
  companyEmail: string;
  companyAddress: string;
  licenseNumber: string;
  manufacturerWarranty: string;
  workmanshipWarranty: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface SolarMeasurement {
  roofAreaFt2: number;
  groundFootprintFt2: number;
  pitchDegrees: number;
  pitchRise: string;
  segmentCount: number;
  imageryDate: string;
  imageryQuality: string;
  latitude: number;
  longitude: number;
  streetViewUrl: string;
  satelliteUrl: string;
}

export interface EstimateData {
  estimateNumber: string;
  date: string;
  validUntil: string;
  address: string;
  companyName: string;
  companyPhone: string;
  companyEmail: string;
  companyAddress: string;
  licenseNumber: string;
  manufacturerWarranty: string;
  workmanshipWarranty: string;
  roofType: RoofType;
  roofSquares: number;
  lineItems: LineItem[];
  scopeOfWork: string;
  depositPercent: number;
  paymentNotes: string;
  solarMeasurement?: SolarMeasurement;
}

const PITCH_MULTIPLIERS: Record<RoofPitch, number> = {
  "low": 1.03,
  "medium": 1.12,
  "steep": 1.25,
  "very-steep": 1.41,
};

const WASTE_FACTORS: Record<RoofPitch, number> = {
  "low": 0.06,
  "medium": 0.11,
  "steep": 0.17,
  "very-steep": 0.22,
};

const COMPLEXITY_WASTE: Record<RoofComplexity, number> = {
  "simple": 0,
  "moderate": 0.05,
  "complex": 0.10,
};

const MATERIAL_PRICE_PER_SQUARE: Record<RoofType, number> = {
  "asphalt-3tab": 400,
  "architectural": 480,
  "metal": 850,
  "tile": 900,
  "slate": 1100,
};

export const ROOF_TYPE_LABELS: Record<RoofType, string> = {
  "asphalt-3tab": "Asphalt 3-Tab",
  "architectural": "Architectural / Dimensional",
  "metal": "Metal",
  "tile": "Tile",
  "slate": "Slate",
};

export const PITCH_LABELS: Record<RoofPitch, string> = {
  "low": "Low (3/12) — Nearly flat",
  "medium": "Medium (6/12) — Moderate slope",
  "steep": "Steep (9/12) — Visible slope",
  "very-steep": "Very Steep (12/12+) — Sharp angle",
};

export const COMPLEXITY_LABELS: Record<RoofComplexity, string> = {
  "simple": "Simple — Basic gable, few features",
  "moderate": "Moderate — Some hips, valleys, or dormers",
  "complex": "Complex — Multiple hips, valleys, skylights, chimneys",
};

function generateEstimateNumber(): string {
  const date = new Date();
  const rand = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `EST-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, "0")}${date.getDate().toString().padStart(2, "0")}-${rand}`;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function calculateEstimate(inputs: FormInputs, solarMeasurement?: SolarMeasurement): EstimateData {
  const pitchMultiplier = PITCH_MULTIPLIERS[inputs.pitch];
  const wasteFactor = WASTE_FACTORS[inputs.pitch] + COMPLEXITY_WASTE[inputs.complexity];
  const roofSquares = Math.ceil(((inputs.squareFootage * pitchMultiplier) * (1 + wasteFactor)) / 100);

  const materialPricePerSq = MATERIAL_PRICE_PER_SQUARE[inputs.roofType];
  const laborPerSq = 300;
  const underlaymentPerSq = 40;
  const tearOffPerSq = inputs.existingLayers === "1" ? 125 : 200;
  const disposalPerSq = 50;

  const lineItems: LineItem[] = [];

  lineItems.push({
    id: "materials",
    description: `${ROOF_TYPE_LABELS[inputs.roofType]} Roofing Materials`,
    quantity: roofSquares,
    unit: "sq",
    unitPrice: materialPricePerSq,
    total: roofSquares * materialPricePerSq,
  });

  lineItems.push({
    id: "underlayment",
    description: "Synthetic Underlayment",
    quantity: roofSquares,
    unit: "sq",
    unitPrice: underlaymentPerSq,
    total: roofSquares * underlaymentPerSq,
  });

  lineItems.push({
    id: "labor",
    description: "Installation Labor",
    quantity: roofSquares,
    unit: "sq",
    unitPrice: laborPerSq,
    total: roofSquares * laborPerSq,
  });

  lineItems.push({
    id: "flashing",
    description: "Flashing & Drip Edge",
    quantity: 1,
    unit: "lot",
    unitPrice: 350,
    total: 350,
  });

  if (inputs.tearOff) {
    lineItems.push({
      id: "tearoff",
      description: `Tear-Off & Removal (${inputs.existingLayers} layer${inputs.existingLayers === "1" ? "" : "s"})`,
      quantity: roofSquares,
      unit: "sq",
      unitPrice: tearOffPerSq,
      total: roofSquares * tearOffPerSq,
    });

    lineItems.push({
      id: "disposal",
      description: "Debris Disposal & Hauling",
      quantity: roofSquares,
      unit: "sq",
      unitPrice: disposalPerSq,
      total: roofSquares * disposalPerSq,
    });
  }

  if (inputs.includePermit && inputs.permitFee > 0) {
    lineItems.push({
      id: "permit",
      description: "Building Permit",
      quantity: 1,
      unit: "lot",
      unitPrice: inputs.permitFee,
      total: inputs.permitFee,
    });
  }

  const today = new Date();
  const validUntil = new Date(today);
  validUntil.setDate(validUntil.getDate() + 30);

  const scopeLines = [
    `Supply and install ${roofSquares} squares of ${ROOF_TYPE_LABELS[inputs.roofType].toLowerCase()} roofing at ${inputs.address}.`,
    inputs.tearOff ? `Remove and dispose of existing ${inputs.existingLayers === "1" ? "single" : "double"}-layer roof.` : null,
    "Install synthetic underlayment, flashing, and drip edge per manufacturer specifications.",
    "Clean up job site and remove all debris upon completion.",
    inputs.manufacturerWarranty ? `${inputs.manufacturerWarranty} manufacturer warranty on materials.` : null,
    inputs.workmanshipWarranty ? `${inputs.workmanshipWarranty} workmanship warranty on labor.` : null,
  ].filter(Boolean).join(" ");

  return {
    estimateNumber: generateEstimateNumber(),
    date: formatDate(today),
    validUntil: formatDate(validUntil),
    address: inputs.address,
    companyName: inputs.companyName,
    companyPhone: inputs.companyPhone,
    companyEmail: inputs.companyEmail,
    companyAddress: inputs.companyAddress,
    licenseNumber: inputs.licenseNumber,
    manufacturerWarranty: inputs.manufacturerWarranty,
    workmanshipWarranty: inputs.workmanshipWarranty,
    roofType: inputs.roofType,
    roofSquares,
    lineItems,
    scopeOfWork: scopeLines,
    depositPercent: 50,
    paymentNotes: "50% deposit required to schedule. Remaining balance due upon project completion.",
    solarMeasurement,
  };
}

export function calculateTotal(lineItems: LineItem[]): number {
  return lineItems.reduce((sum, item) => sum + item.total, 0);
}
