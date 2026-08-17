import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Copy, 
  Check, 
  Building2, 
  ShieldCheck, 
  FileText, 
  Send,
  Calendar,
  CreditCard,
  Ship,
  Sparkles,
  Bookmark,
  Save,
  Moon
} from 'lucide-react';
import { Currency, InvoiceMetadata, OrderSummary, DocumentType, DateTimeSettings } from '../types';
import { INVOICE_METADATA } from '../data/products';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS, calculateFulfillmentTimeline, formatCustomDate, getHijriDateString } from '../utils/dateTime';
import { AppLogo } from './AppLogo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  summary: OrderSummary;
  currency: Currency;
  metadata?: InvoiceMetadata;
  dateTimeSettings?: DateTimeSettings;
  onOpenSaveModal?: (type?: DocumentType) => void;
}

export const QuoteExportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  summary,
  currency,
  metadata = INVOICE_METADATA,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS,
  onOpenSaveModal,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Calculate timeline and formatted dates
  const timeline = calculateFulfillmentTimeline(
    metadata.production.leadTimeWorkingDays,
    metadata.shipping.transitTimeDaysMin,
    metadata.shipping.transitTimeDaysMax,
    dateTimeSettings,
    dateTimeSettings.customIssueDate
  );

  const formattedIssueDate = formatCustomDate(timeline.issueDate, dateTimeSettings);
  const formattedExpiryDate = formatCustomDate(timeline.quoteExpiryDate, dateTimeSettings);
  const formattedReadyDate = formatCustomDate(timeline.productionReadyDate, dateTimeSettings);
  const formattedArrivalDate = formatCustomDate(timeline.estimatedArrivalDate, dateTimeSettings);
  const hijriIssue = dateTimeSettings.showHijriDate ? getHijriDateString(timeline.issueDate) : '';

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const lines = [
      `=========================================`,
      `PRO-FORMA QUOTATION: ${metadata.client.company.toUpperCase()}`,
      `Ref No: ${metadata.invoiceNumber} / ${metadata.referenceCode}`,
      `Issue Date: ${formattedIssueDate}${hijriIssue ? ` (${hijriIssue})` : ''}`,
      `Valid Until: ${formattedExpiryDate} (${dateTimeSettings.validityDays || 30} Days Validity)`,
      `Supplier: ${metadata.supplier.name}`,
      `Destination: ${metadata.client.destination}`,
      `=========================================`,
      `ITEMS BREAKDOWN:`,
      ...summary.items.map(
        (i) =>
          `• ${i.spec.name} (${i.quantity.toLocaleString()} pcs, ${i.cartons} ctns, ${i.cbm.toFixed(3)} CBM): ` +
          `Unit Price: ${formatCurrency(i.unitPriceLocal, currency, { isUnit: true })} (${formatUsd(i.unitPriceUsd, { isUnit: true })}) | ` +
          `Subtotal: ${formatCurrency(i.subtotalLocal, currency)} (${formatUsd(i.subtotalUsd)})`
      ),
      `-----------------------------------------`,
      `TOTAL QUANTITY: ${summary.totalQuantity.toLocaleString()} Units (${summary.totalCartons.toLocaleString()} Cartons)`,
      `TOTAL VOLUME: ${summary.totalCbm.toFixed(3)} CBM (m³)`,
      `EST. GROSS WEIGHT: ${summary.totalWeightKg.toFixed(1)} KGS`,
      `-----------------------------------------`,
      `1. EX-WORKS FACTORY SUBTOTAL: ${formatCurrency(summary.totalSubtotalLocal, currency)} (${formatUsd(summary.totalSubtotalUsd)})`,
      `2. SEA FREIGHT: ${formatCurrency(summary.totalShippingLocal, currency)} (${formatUsd(summary.totalShippingUsd)})`,
      `3. TOTAL LANDED COST: ${formatCurrency(summary.totalLandedLocal, currency)} (${formatUsd(summary.totalLandedUsd)})`,
      `4. LANDED UNIT COST: ${formatCurrency(summary.overallUnitCostLocal, currency, { isUnit: true })} / cup (${formatUsd(summary.overallUnitCostUsd, { isUnit: true })})`,
      `-----------------------------------------`,
      `PAYMENT TERMS:`,
      `• 50% T/T Deposit: ${formatCurrency(summary.deposit50PercentLocal, currency)} (${formatUsd(summary.deposit50PercentUsd)})`,
      `• 50% T/T Balance: ${formatCurrency(summary.balance50PercentLocal, currency)} (${formatUsd(summary.balance50PercentUsd)})`,
      `LEAD TIME: ${metadata.production.leadTimeWorkingDays} Working Days Production + ${metadata.shipping.transitTimeDaysMin}-${metadata.shipping.transitTimeDaysMax} Days Sea Transit.`,
      `=========================================`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-2xl max-w-4xl w-full max-h-[95vh] flex flex-col shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:rounded-none">
        {/* Actions bar (hidden in print) */}
        <div className="no-print bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-sm tracking-wide">
              Official Pro-Forma Quotation Review
            </span>
          </div>

          <div className="flex flex-wrap items-center space-x-2">
            {onOpenSaveModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSaveModal('proforma');
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-900 hover:bg-blue-800 text-blue-100 rounded-lg text-xs font-bold border border-blue-700 transition-colors shadow-xs"
              >
                <Bookmark className="w-3.5 h-3.5 text-blue-300" />
                <span>Save Invoice / Draft</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopySummary}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text Summary</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-md shadow-blue-600/30 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 overflow-y-auto space-y-6 print:p-0">
          {/* Document Header */}
          <div className="border-b-2 border-blue-900 pb-5 flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="flex items-center space-x-2.5">
                <div className="w-10 h-10 rounded-lg bg-blue-950 p-1 flex items-center justify-center border border-blue-900 shadow-sm">
                  <AppLogo className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-blue-900 tracking-wider uppercase">
                    OPTIMA ARABIA
                  </h1>
                  <p className="text-xs font-semibold text-slate-600">Trading & Packaging Procurement Portal</p>
                </div>
              </div>
              <div className="text-xs text-slate-600 mt-3 space-y-0.5">
                <p><strong>Customer:</strong> {metadata.client.company}</p>
                <p><strong>Destination:</strong> {metadata.client.destination}</p>
              </div>
            </div>

            <div className="text-right text-xs">
              <span className="inline-block bg-blue-100 text-blue-900 font-extrabold px-3 py-1 rounded border border-blue-200 text-sm mb-2">
                PRO-FORMA INVOICE
              </span>
              <p><strong>Invoice Ref:</strong> {metadata.invoiceNumber}</p>
              <p><strong>Order Code:</strong> {metadata.referenceCode}</p>
              <p><strong>Issue Date:</strong> {formattedIssueDate}</p>
              {hijriIssue && <p className="text-[10px] text-slate-500 font-medium">({hijriIssue})</p>}
              <p><strong>Valid Until:</strong> {formattedExpiryDate}</p>
              <p><strong>Supplier:</strong> {metadata.supplier.name}</p>
            </div>
          </div>

          {/* Quotation Line Items Table */}
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-blue-900 text-white font-mono uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Item / Cup Spec</th>
                  <th className="py-2.5 px-2 text-right">Quantity (PCS)</th>
                  <th className="py-2.5 px-2 text-right">Cartons</th>
                  <th className="py-2.5 px-2 text-right">Volume</th>
                  <th className="py-2.5 px-2 text-right">Unit Price (USD)</th>
                  <th className="py-2.5 px-2 text-right">Unit Price ({currency.code})</th>
                  <th className="py-2.5 px-3 text-right">Subtotal ({currency.code})</th>
                  <th className="py-2.5 px-3 text-right">Subtotal (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {summary.items.map((item, idx) => (
                  <tr key={item.spec.id} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="py-2.5 px-3">
                      <strong>{item.spec.name}</strong>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {item.spec.capacityMl}ml • {item.spec.paperGsm} • {item.spec.pcsPerCarton} pcs/ctn
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold">
                      {item.quantity.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono">
                      {item.cartons.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono">
                      {item.cbm.toFixed(3)} m³
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono">
                      {formatUsd(item.unitPriceUsd, { isUnit: true })}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-semibold">
                      {formatCurrency(item.unitPriceLocal, currency, { isUnit: true })}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-900">
                      {formatCurrency(item.subtotalLocal, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                      {formatUsd(item.subtotalUsd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Freight Calculation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Logistics & Packing Summary */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
              <h4 className="font-bold text-blue-900 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-1">
                Logistics & Cargo Profile
              </h4>
              <div className="flex justify-between py-0.5">
                <span className="text-slate-600">Total Quantity:</span>
                <span className="font-mono font-bold">{summary.totalQuantity.toLocaleString()} PCS</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-slate-600">Total Master Cartons:</span>
                <span className="font-mono font-bold">{summary.totalCartons.toLocaleString()} Cartons</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-slate-600">Total Volume:</span>
                <span className="font-mono font-bold">{summary.totalCbm.toFixed(3)} CBM (m³)</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-slate-600">Total Estimated Weight:</span>
                <span className="font-mono font-bold">{summary.totalWeightKg.toFixed(1)} KGS</span>
              </div>
              <div className="flex justify-between py-0.5 border-t border-slate-200 pt-1">
                <span className="text-slate-600">Sea Freight Rate:</span>
                <span className="font-mono">${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)} / CBM</span>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-blue-50/80 p-4 rounded-xl border border-blue-200 text-xs space-y-2.5">
              <h4 className="font-bold text-blue-900 uppercase tracking-wider text-[11px] border-b border-blue-200 pb-1">
                Financial Quotation Summary
              </h4>

              <div className="flex justify-between items-center">
                <span className="text-slate-700">1. Ex-Works Products Subtotal:</span>
                <div className="text-right font-mono">
                  <span className="font-bold text-slate-900">{formatCurrency(summary.totalSubtotalLocal, currency)}</span>
                  <span className="text-[10px] text-slate-500 block">({formatUsd(summary.totalSubtotalUsd)})</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-700">2. Sea Freight to Riyadh Dry Port:</span>
                <div className="text-right font-mono">
                  <span className="font-bold text-slate-900">{formatCurrency(summary.totalShippingLocal, currency)}</span>
                  <span className="text-[10px] text-slate-500 block">({formatUsd(summary.totalShippingUsd)})</span>
                </div>
              </div>

              <div className="flex justify-between items-center border-t-2 border-blue-300 pt-2 bg-blue-100/70 p-2 rounded-lg">
                <span className="font-black text-blue-950 text-sm uppercase">TOTAL LANDED COST:</span>
                <div className="text-right font-mono">
                  <span className="font-black text-xl text-blue-900">{formatCurrency(summary.totalLandedLocal, currency)}</span>
                  <span className="text-xs text-blue-700 font-bold block">{formatUsd(summary.totalLandedUsd)} USD</span>
                </div>
              </div>

              <div className="flex justify-between text-[11px] pt-1">
                <span className="text-slate-600">Effective Landed Price Per Cup:</span>
                <span className="font-mono font-bold text-blue-900">
                  {formatCurrency(summary.overallUnitCostLocal, currency, { isUnit: true })} ({formatUsd(summary.overallUnitCostUsd, { isUnit: true })})
                </span>
              </div>
            </div>
          </div>

          {/* Payment & Contractual Terms */}
          <div className="border border-slate-200 rounded-xl p-4 text-xs space-y-2 bg-slate-50">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Payment & Commercial Terms
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-700">
              <ul className="space-y-1 list-disc pl-4">
                <li><strong>Payment Schedule:</strong> 50% T/T wire deposit on order confirmation, 50% balance before vessel dispatch.</li>
                <li><strong>50% Deposit Amount:</strong> {formatCurrency(summary.deposit50PercentLocal, currency)} ({formatUsd(summary.deposit50PercentUsd)})</li>
                <li><strong>Production Lead Time:</strong> Strictly 25 Working Days upon deposit receipt & approved artwork.</li>
              </ul>
              <ul className="space-y-1 list-disc pl-4">
                <li><strong>Ocean Shipping:</strong> ~30-35 days from Nanning / Qinzhou to Riyadh.</li>
                <li><strong>Tolerance:</strong> ±1 carton for printed packaging products.</li>
                <li><strong>Free Storage:</strong> 30 days free warehouse storage; $7/CBM/month thereafter.</li>
              </ul>
            </div>
          </div>

          {/* Signatures & Seal */}
          <div className="pt-6 border-t border-slate-300 flex justify-between items-end text-xs text-slate-600">
            <div>
              <p className="font-bold text-slate-800">For GUANGXI PROGREEN PACKAGING CO., LTD.</p>
              <div className="h-14 border-b border-dashed border-slate-400 w-48 mt-2 flex items-center justify-center text-slate-400 italic">
                Authorized Signatory / Seal
              </div>
            </div>

            <div className="text-right">
              <p className="font-bold text-slate-800">For OPTIMA ARABIA CO.</p>
              <div className="h-14 border-b border-dashed border-slate-400 w-48 mt-2 flex items-center justify-center text-slate-400 italic">
                Acceptance Signature / Date
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
