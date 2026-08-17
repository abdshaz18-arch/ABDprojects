import { SavedDocument } from '../types';

/**
 * Safely escape string values for RFC 4180 CSV compliance
 */
function escapeCsv(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

/**
 * Trigger browser file download from CSV text content
 */
function triggerCsvDownload(csvContent: string, filename: string): void {
  // \uFEFF ensures UTF-8 BOM so Excel opens Arabic, Chinese, and Latin characters properly
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Format invoice aging and status details
 */
function getInvoiceAgingDetails(doc: SavedDocument, threshold: number = 30) {
  const docDate = new Date(doc.createdAt).getTime();
  const now = Date.now();
  const diffDays = Math.max(0, Math.floor((now - docDate) / (1000 * 60 * 60 * 24)));
  const isSettled = doc.status === 'paid' || doc.status === 'completed' || doc.status === 'archived';
  const isOverdue = !isSettled && diffDays >= threshold;
  return { diffDays, isOverdue };
}

/**
 * Export ALL invoice details into a comprehensive CSV Master file
 */
export function exportInvoicesToCsv(
  documents: SavedDocument[],
  filename: string = 'optima-arabia-invoices-master',
  overdueThreshold: number = 30
): boolean {
  if (!documents || documents.length === 0) {
    alert('No saved invoices available to export.');
    return false;
  }

  const headers = [
    // Document Identifiers
    'Invoice_Number',
    'Document_Type',
    'Status',
    'Invoice_Title',
    'Reference_Code',
    'Invoice_ID',
    
    // Dates & Aging
    'Date_Created_ISO',
    'Date_Created_Formatted',
    'Last_Updated_ISO',
    'Aging_Days',
    'Is_Overdue',
    'Overdue_Threshold_Days',

    // Client Information
    'Client_Company',
    'Client_Contact_Person',
    'Client_Contact_Email',
    'Client_Destination_Port_City',
    'Client_Country',

    // Supplier Information
    'Supplier_Name',
    'Supplier_Address',
    'Supplier_Contact',
    'Supplier_Email',
    'Supplier_Phone',
    'Supplier_Bank_Name',
    'Supplier_Swift_Code',
    'Supplier_Account_Number',

    // Shipping & Logistics Specifications
    'Shipping_Origin_Port',
    'Shipping_Destination_Port',
    'Transit_Type',
    'Transit_Time_Days_Range',
    'Sea_Freight_Rate_USD_Per_CBM',
    'Lead_Time_Working_Days',
    'Container_20ft_Utilization_Percent',
    'Container_40ft_HQ_Utilization_Percent',

    // Currency Settings
    'Currency_Code',
    'Currency_Symbol',
    'Currency_Exchange_Rate_From_USD',

    // Quantity, Packaging & Volumes
    'Total_Quantity_Pieces',
    'Total_Cartons',
    'Total_Volume_CBM',
    'Total_Gross_Weight_KG',
    'Total_Line_Items_Count',

    // Itemized Details Summary String
    'Itemized_Line_Items_Breakdown',

    // Financial Ex-Works & Landed Cost Breakdown
    'ExWorks_Subtotal_USD',
    'ExWorks_Subtotal_Local_Currency',
    'Sea_Freight_Cost_USD',
    'Sea_Freight_Cost_Local_Currency',
    'Total_Landed_Cost_USD',
    'Total_Landed_Cost_Local_Currency',
    'Overall_Landed_Unit_Cost_USD_Per_Cup',
    'Overall_Landed_Unit_Cost_Local_Per_Cup',
    'Deposit_50_Percent_USD',
    'Deposit_50_Percent_Local_Currency',
    'Balance_50_Percent_USD',
    'Balance_50_Percent_Local_Currency',

    // Commercial Notes & Terms
    'Commercial_Notes_And_Terms'
  ];

  const rows: string[] = [];
  rows.push(headers.map(escapeCsv).join(','));

  for (const doc of documents) {
    const sum = doc.summarySnapshot;
    const aging = getInvoiceAgingDetails(doc, overdueThreshold);

    // Build human-readable line items breakdown
    const itemBreakdownText = (sum?.items || []).map((it, idx) => {
      const spec = it.spec;
      const cupName = spec?.name || `Cup #${idx + 1}`;
      const qty = it.quantity.toLocaleString();
      const ctns = it.cartons.toLocaleString();
      const subUsd = it.subtotalUsd?.toFixed(2) ?? '0.00';
      const landedUsd = it.landedTotalUsd?.toFixed(2) ?? '0.00';
      const unitLanded = it.landedUnitCostUsd?.toFixed(4) ?? '0.0000';
      const cbm = it.cbm?.toFixed(3) ?? '0.000';
      const gsm = spec?.paperGsm ? `${spec.paperGsm}` : '';
      return `[Item ${idx + 1}: ${cupName} (${gsm}) | Qty: ${qty} pcs (${ctns} ctns) | Volume: ${cbm} CBM | ExW: $${subUsd} | Landed: $${landedUsd} | Landed Unit: $${unitLanded}/cup]`;
    }).join(' ; ');

    const dateFormatted = new Date(doc.createdAt).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

    const rowData = [
      // Document Identifiers
      doc.docNumber || '',
      doc.docType.toUpperCase(),
      doc.status.toUpperCase(),
      doc.title || '',
      doc.referenceCode || '',
      doc.id || '',

      // Dates & Aging
      doc.createdAt || '',
      dateFormatted,
      doc.updatedAt || '',
      aging.diffDays,
      aging.isOverdue ? 'YES' : 'NO',
      overdueThreshold,

      // Client Info
      doc.client?.company || '',
      doc.client?.contactPerson || '',
      doc.client?.contactEmail || '',
      doc.client?.destination || '',
      doc.client?.country || 'Saudi Arabia',

      // Supplier Info
      doc.supplier?.name || '',
      doc.supplier?.address || '',
      doc.supplier?.contact || '',
      doc.supplier?.email || '',
      doc.supplier?.phone || '',
      doc.supplier?.bankName || '',
      doc.supplier?.swiftCode || '',
      doc.supplier?.accountNumber || '',

      // Shipping Logistics
      doc.shipping?.originPort || '',
      doc.shipping?.destinationPort || doc.client?.destination || '',
      doc.shipping?.transitType || 'Sea Freight (FCL/LCL)',
      `${doc.shipping?.transitTimeDaysMin ?? 18}-${doc.shipping?.transitTimeDaysMax ?? 25} Days`,
      doc.shipping?.seaFreightRatePerCbmUsd?.toFixed(2) || '0.00',
      doc.production?.leadTimeWorkingDays ?? 18,
      sum?.container20ftPercent?.toFixed(1) ?? '0.0',
      sum?.container40hqPercent?.toFixed(1) ?? '0.0',

      // Currency
      doc.currency?.code || 'SAR',
      doc.currency?.symbol || 'SR',
      doc.currency?.rate?.toFixed(4) || '3.7500',

      // Quantities & Volume
      sum?.totalQuantity ?? 0,
      sum?.totalCartons ?? 0,
      sum?.totalCbm?.toFixed(3) ?? '0.000',
      sum?.totalWeightKg?.toFixed(2) ?? '0.00',
      sum?.items?.length ?? doc.items?.length ?? 0,

      // Item breakdown
      itemBreakdownText,

      // Financials
      sum?.totalSubtotalUsd?.toFixed(2) ?? '0.00',
      sum?.totalSubtotalLocal?.toFixed(2) ?? '0.00',
      sum?.totalShippingUsd?.toFixed(2) ?? '0.00',
      sum?.totalShippingLocal?.toFixed(2) ?? '0.00',
      sum?.totalLandedUsd?.toFixed(2) ?? '0.00',
      sum?.totalLandedLocal?.toFixed(2) ?? '0.00',
      sum?.overallUnitCostUsd?.toFixed(4) ?? '0.0000',
      sum?.overallUnitCostLocal?.toFixed(4) ?? '0.0000',
      sum?.deposit50PercentUsd?.toFixed(2) ?? '0.00',
      sum?.deposit50PercentLocal?.toFixed(2) ?? '0.00',
      sum?.balance50PercentUsd?.toFixed(2) ?? '0.00',
      sum?.balance50PercentLocal?.toFixed(2) ?? '0.00',

      // Notes
      doc.notes || ''
    ];

    rows.push(rowData.map(escapeCsv).join(','));
  }

  const csvString = rows.join('\r\n');
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerCsvDownload(csvString, `${filename}-${dateStamp}.csv`);
  return true;
}

/**
 * Export detailed line-item level CSV for in-depth inventory, manufacturing & procurement analysis
 */
export function exportInvoicesItemizedToCsv(
  documents: SavedDocument[],
  filename: string = 'optima-arabia-invoices-line-items'
): boolean {
  if (!documents || documents.length === 0) {
    alert('No saved invoices available to export.');
    return false;
  }

  const headers = [
    // Parent Invoice Details
    'Invoice_Number',
    'Document_Type',
    'Status',
    'Invoice_Title',
    'Reference_Code',
    'Date_Created',
    'Client_Company',
    'Client_Destination',
    'Currency_Code',
    'Currency_Exchange_Rate',
    'Sea_Freight_Rate_USD_CBM',

    // Line Item Specifics
    'Item_Index',
    'Cup_ID',
    'Cup_Name',
    'Cup_Capacity_Oz',
    'Cup_Capacity_Ml',
    'Paper_GSM',
    'Top_Diameter_MM',
    'Bottom_Diameter_MM',
    'Height_MM',
    'Pieces_Per_Carton',
    'Carton_Length_CM',
    'Carton_Width_CM',
    'Carton_Height_CM',
    'Carton_Gross_Weight_KG',

    // Quantities & Calculations
    'Order_Quantity_Pieces',
    'Total_Cartons',
    'Total_Volume_CBM',
    'Total_Gross_Weight_KG',
    'Unit_Price_USD_Per_Cup',
    'ExWorks_Subtotal_USD',
    'ExWorks_Subtotal_Local',
    'Sea_Freight_Cost_USD',
    'Sea_Freight_Cost_Local',
    'Total_Landed_Cost_USD',
    'Total_Landed_Cost_Local',
    'Landed_Unit_Cost_USD_Per_Piece',
    'Landed_Unit_Cost_Local_Per_Piece'
  ];

  const rows: string[] = [];
  rows.push(headers.map(escapeCsv).join(','));

  for (const doc of documents) {
    const sum = doc.summarySnapshot;
    const items = sum?.items || [];

    items.forEach((it, idx) => {
      const spec = it.spec;
      const row = [
        // Parent invoice info
        doc.docNumber || '',
        doc.docType.toUpperCase(),
        doc.status.toUpperCase(),
        doc.title || '',
        doc.referenceCode || '',
        doc.createdAt?.slice(0, 10) || '',
        doc.client?.company || '',
        doc.client?.destination || '',
        doc.currency?.code || 'SAR',
        doc.currency?.rate?.toFixed(4) || '3.7500',
        doc.shipping?.seaFreightRatePerCbmUsd?.toFixed(2) || '0.00',

        // Item specs
        idx + 1,
        spec?.id || '',
        spec?.name || '',
        spec?.capacityOz ?? '',
        spec?.capacityMl ?? '',
        spec?.paperGsm ?? '',
        spec?.dimensions?.topDiaMm ?? '',
        spec?.dimensions?.bottomDiaMm ?? '',
        spec?.dimensions?.heightMm ?? '',
        spec?.pcsPerCarton ?? 1000,
        spec?.cartonDimensionsCm?.length ?? '',
        spec?.cartonDimensionsCm?.width ?? '',
        spec?.cartonDimensionsCm?.height ?? '',
        spec?.grossWeightKgPerCarton?.toFixed(2) ?? '',

        // Quantities and costs
        it.quantity,
        it.cartons,
        it.cbm?.toFixed(3) ?? '0.000',
        it.weightKg?.toFixed(2) ?? '0.00',
        (spec?.unitPriceUsd ?? 0).toFixed(4),
        it.subtotalUsd?.toFixed(2) ?? '0.00',
        it.subtotalLocal?.toFixed(2) ?? '0.00',
        it.shippingUsd?.toFixed(2) ?? '0.00',
        it.shippingLocal?.toFixed(2) ?? '0.00',
        it.landedTotalUsd?.toFixed(2) ?? '0.00',
        it.landedTotalLocal?.toFixed(2) ?? '0.00',
        it.landedUnitCostUsd?.toFixed(4) ?? '0.0000',
        it.landedUnitCostLocal?.toFixed(4) ?? '0.0000',
      ];

      rows.push(row.map(escapeCsv).join(','));
    });
  }

  const csvString = rows.join('\r\n');
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerCsvDownload(csvString, `${filename}-${dateStamp}.csv`);
  return true;
}

/**
 * Export a single invoice to CSV
 */
export function exportSingleInvoiceToCsv(doc: SavedDocument, overdueThreshold: number = 30): boolean {
  return exportInvoicesToCsv([doc], `invoice-${doc.docNumber || 'record'}`, overdueThreshold);
}

/**
 * Export only COMPLETED invoices to a separate dedicated CSV file
 */
export function exportCompletedInvoicesToCsv(
  documents: SavedDocument[],
  filename: string = 'optima-arabia-completed-invoices',
  overdueThreshold: number = 30
): boolean {
  const completed = documents.filter((d) => d.status === 'completed');
  if (completed.length === 0) {
    alert('No completed invoices found to export. Mark invoices as "Completed" before exporting.');
    return false;
  }
  return exportInvoicesToCsv(completed, filename, overdueThreshold);
}
