export interface CupDimensions {
  topDiaMm: number;
  bottomDiaMm: number;
  heightMm: number;
}

export interface CupSpec {
  id: string;
  name: string;
  shortName: string;
  capacityOz: number;
  capacityMl: number;
  unitPriceUsd: number;
  cbmPer50k: number;
  weightKgPer50k: number;
  pcsPerCarton: number;
  dimensions: CupDimensions;
  paperGsm: string;
  description: string;
  cartonDimensionsCm: { length: number; width: number; height: number };
  grossWeightKgPerCarton: number;
  popularFor: string;
  colorAccent: string;
}

export interface SupplierInfo {
  name: string;
  address: string;
  contact: string;
  email?: string;
  phone?: string;
  bankName?: string;
  swiftCode?: string;
  beneficiaryName?: string;
  accountNumber?: string;
}

export interface ClientInfo {
  company: string;
  destination: string;
  country: string;
  contactPerson?: string;
  contactEmail?: string;
}

export interface ShippingConfig {
  seaFreightRatePerCbmUsd: number;
  originPort: string;
  destinationPort: string;
  transitTimeDaysMin: number;
  transitTimeDaysMax: number;
  transitType: string;
}

export interface ProductionConfig {
  leadTimeWorkingDays: number;
  depositRequirementPercent: number;
  balanceRequirementPercent: number;
  storageFreeDays: number;
  storageRatePerCbmMonthUsd: number;
  tolerancePolicy: string;
  validityDays: number;
}

export interface InvoiceMetadata {
  invoiceNumber: string;
  referenceCode: string;
  supplier: SupplierInfo;
  client: ClientInfo;
  shipping: ShippingConfig;
  production: ProductionConfig;
}

export type ThemeMode = 'light' | 'dark' | 'custom';

export type DateFormat = 
  | 'YYYY-MM-DD' 
  | 'DD/MM/YYYY' 
  | 'MM/DD/YYYY' 
  | 'DD MMM YYYY' 
  | 'DD MMMM YYYY';

export type TimeFormat = '12h' | '24h';

export interface DateTimeSettings {
  timezone: string; // 'auto' | 'Asia/Riyadh' | 'Asia/Shanghai' | 'Asia/Dubai' | 'UTC' | etc.
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  showLiveClockInHeader: boolean;
  showDualTimezone: boolean; // Show both KSA and China factory time
  showHijriDate: boolean;
  customIssueDate?: string; // Overrides auto-today with YYYY-MM-DD
  validityDays: number;
  workDaysPerWeek: 5 | 6 | 7;
  overdueDaysThreshold?: number; // Invoices turn red after this many days (default 30)
}

export interface CustomThemeColors {
  bg: string;
  surface: string;
  surfaceMuted: string;
  headerBg: string;
  headerText: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryHover: string;
  primaryText: string;
  accent: string;
}

export interface ThemeSettings {
  mode: ThemeMode;
  font: string;
  density: 'compact' | 'standard' | 'spacious';
  customColors: CustomThemeColors;
  logoUrl?: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate: number; // 1 USD = rate in this currency
  flag: string;
  decimals: number;
}

export interface OrderItem {
  cupId: string;
  quantity: number;
}

export interface OrderSummary {
  items: {
    spec: CupSpec;
    quantity: number;
    cartons: number;
    cbm: number;
    weightKg: number;
    subtotalUsd: number;
    shippingUsd: number;
    landedTotalUsd: number;
    unitPriceUsd: number;
    landedUnitCostUsd: number;
    
    // Converted to active currency
    subtotalLocal: number;
    shippingLocal: number;
    landedTotalLocal: number;
    unitPriceLocal: number;
    landedUnitCostLocal: number;
  }[];
  totalQuantity: number;
  totalCartons: number;
  totalCbm: number;
  totalWeightKg: number;
  totalSubtotalUsd: number;
  totalShippingUsd: number;
  totalLandedUsd: number;
  overallUnitCostUsd: number;
  
  // Converted to active currency
  totalSubtotalLocal: number;
  totalShippingLocal: number;
  totalLandedLocal: number;
  overallUnitCostLocal: number;
  
  // Payment Milestones
  deposit50PercentUsd: number;
  deposit50PercentLocal: number;
  balance50PercentUsd: number;
  balance50PercentLocal: number;
  
  // Container Utilization (based on standard 20ft = 28 CBM, 40HQ = 68 CBM)
  container20ftPercent: number;
  container40hqPercent: number;
}

export type MainTabType = 'calculator' | 'cartons' | 'sales' | 'quotes' | 'stats' | 'settings';

export type DocumentType = 'proforma' | 'commercial' | 'quotation' | 'packing' | 'draft';
export type DocumentStatus = 'draft' | 'sent' | 'approved' | 'paid' | 'in_production' | 'completed' | 'archived';

export interface SavedDocument {
  id: string;
  docNumber: string;
  referenceCode: string;
  title: string;
  docType: DocumentType;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
  client: ClientInfo;
  supplier: SupplierInfo;
  shipping: ShippingConfig;
  production: ProductionConfig;
  currency: Currency;
  items: OrderItem[];
  itemSpecs: CupSpec[];
  notes?: string;
  summarySnapshot: OrderSummary;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestedActions?: string[];
  isError?: boolean;
}


