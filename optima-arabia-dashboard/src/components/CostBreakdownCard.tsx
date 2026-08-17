import React from 'react';
import { 
  Calculator, 
  Ship, 
  Coins, 
  ArrowRight, 
  ShieldCheck, 
  CreditCard, 
  DollarSign, 
  Percent,
  CheckCircle,
  HelpCircle,
  FileText,
  Bookmark
} from 'lucide-react';
import { Currency, InvoiceMetadata, OrderSummary, DocumentType } from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { INVOICE_METADATA } from '../data/products';

interface Props {
  summary: OrderSummary;
  currency: Currency;
  onOpenSpecsModal: () => void;
  onOpenExportModal: () => void;
  onOpenSaveModal?: (type?: DocumentType) => void;
  metadata?: InvoiceMetadata;
}

export const CostBreakdownCard: React.FC<Props> = ({
  summary,
  currency,
  onOpenSpecsModal,
  onOpenExportModal,
  onOpenSaveModal,
  metadata = INVOICE_METADATA,
}) => {
  return (
    <div className="bg-blue-50 rounded-xl border border-blue-200 shadow-sm p-4 sm:p-6 flex flex-col justify-between h-full">
      <div>
        {/* Header with Title & Active Currency Badge */}
        <div className="flex items-center justify-between border-b border-blue-200 pb-3 mb-4 sm:mb-5">
          <h2 className="text-xs font-black text-blue-900 uppercase tracking-widest flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <span className="truncate">Dual-Currency Financial Quote</span>
          </h2>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-blue-100 border border-blue-300 text-blue-900 text-xs font-bold font-mono whitespace-nowrap shrink-0">
              <span>{currency.flag}</span>
              <span>{currency.code}</span>
              <span className="text-[10px] text-blue-700">({currency.rate})</span>
            </span>
          </div>
        </div>

        {/* Cost Matrix Line Items */}
        <div className="space-y-3 sm:space-y-4 text-xs">
          {/* Landed Unit Price */}
          <div className="flex items-center justify-between bg-white p-3 sm:p-3.5 rounded-lg border border-blue-200 shadow-sm">
            <div>
              <p className="text-[10px] uppercase font-black text-slate-500">Landed Unit Price (Per Cup)</p>
              <p className="text-xs font-bold text-blue-600 font-mono whitespace-nowrap" id="unitUSD">
                ({formatUsd(summary.overallUnitCostUsd, { isUnit: true })})
              </p>
            </div>
            <div className="text-right">
              <p className="text-xl sm:text-2xl font-mono font-black text-slate-900 leading-tight whitespace-nowrap" id="unitLocal">
                {formatCurrency(summary.overallUnitCostLocal, currency, { isUnit: true })}
              </p>
              <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
                {(summary.overallUnitCostLocal * 1000).toFixed(1)} {currency.code} / 1k pcs
              </span>
            </div>
          </div>

          {/* Subtotal Ex-Works */}
          <div className="flex items-center justify-between py-2 border-b border-blue-100">
            <div>
              <p className="text-[10px] uppercase font-black text-slate-500">1. Subtotal (Ex-Works Factory)</p>
              <p className="text-xs font-bold text-blue-600 font-mono whitespace-nowrap" id="subUSD">
                ({formatUsd(summary.totalSubtotalUsd)})
              </p>
            </div>
            <p className="text-lg sm:text-xl font-mono font-black text-slate-800 whitespace-nowrap" id="subLocal">
              {formatCurrency(summary.totalSubtotalLocal, currency)}
            </p>
          </div>

          {/* Sea Freight */}
          <div className="flex items-center justify-between py-2 border-b border-blue-100">
            <div>
              <div className="flex items-center space-x-1">
                <Ship className="w-3 h-3 text-blue-700 shrink-0" />
                <p className="text-[10px] uppercase font-black text-slate-500">2. Sea Freight to Riyadh</p>
              </div>
              <p className="text-xs font-bold text-blue-600 font-mono whitespace-nowrap" id="shipUSD">
                ({formatUsd(summary.totalShippingUsd)})
              </p>
              <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
                {summary.totalCbm.toFixed(3)} CBM @ ${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}
              </span>
            </div>
            <p className="text-lg sm:text-xl font-mono font-black text-slate-800 whitespace-nowrap" id="shipLocal">
              {formatCurrency(summary.totalShippingLocal, currency)}
            </p>
          </div>

          {/* Payment Terms Schedule */}
          <div className="bg-white/90 p-3 rounded-lg border border-blue-200 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 border-b border-slate-100 pb-1">
              <span className="flex items-center text-blue-900 uppercase font-black text-[10px]">
                <CreditCard className="w-3 h-3 mr-1 text-blue-600 shrink-0" />
                Payment Milestones (T/T 50/50)
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Wire Transfer</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">50% Deposit (To Start):</span>
                <span className="font-mono font-black text-slate-900 text-xs block whitespace-nowrap">
                  {formatCurrency(summary.deposit50PercentLocal, currency)}
                </span>
                <span className="text-[9px] text-blue-600 font-mono font-bold whitespace-nowrap">
                  {formatUsd(summary.deposit50PercentUsd)}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">50% Balance (Pre-Ship):</span>
                <span className="font-mono font-black text-slate-900 text-xs block whitespace-nowrap">
                  {formatCurrency(summary.balance50PercentLocal, currency)}
                </span>
                <span className="text-[9px] text-blue-600 font-mono font-bold whitespace-nowrap">
                  {formatUsd(summary.balance50PercentUsd)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Landed Cost Summary & CTA */}
      <div className="mt-4 pt-4 border-t-2 border-blue-200 space-y-3">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs font-black text-blue-900 uppercase tracking-wide flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600 shrink-0" />
              Total Landed Cost
            </p>
            <span className="text-[10px] text-slate-500 font-medium">Door-to-Door Riyadh Delivery</span>
          </div>
          <div className="text-right">
            <p className="text-2xl sm:text-3xl font-mono font-black text-blue-900 leading-none whitespace-nowrap" id="totalLocal">
              {formatCurrency(summary.totalLandedLocal, currency)}
            </p>
            <p className="text-xs font-bold text-blue-700 uppercase font-mono mt-0.5" id="currLabel">
              {currency.code}
            </p>
          </div>
        </div>

        {/* USD Equivalent Box */}
        <div className="bg-blue-900 rounded-lg p-3 flex justify-between items-center text-white shadow-sm">
          <span className="text-[10px] font-bold text-blue-200 uppercase tracking-wider">USD Equivalent</span>
          <span className="text-base sm:text-lg font-mono font-black text-white whitespace-nowrap" id="totalUSD">
            {formatUsd(summary.totalLandedUsd)}
          </span>
        </div>

        {/* Action buttons */}
        <div className="space-y-2">
          {onOpenSaveModal && (
            <button
              type="button"
              id="btn-save-invoice-draft"
              onClick={() => onOpenSaveModal('proforma')}
              className="min-h-[44px] w-full py-2.5 px-4 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs tracking-wider uppercase shadow-md flex items-center justify-center space-x-1.5 transition-all active:scale-98 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span>Save as Invoice / Draft</span>
            </button>
          )}

          <button
            type="button"
            id="btn-generate-quote-modal"
            onClick={onOpenExportModal}
            className={`min-h-[40px] w-full py-2 px-4 rounded-lg font-bold text-xs tracking-wider uppercase flex items-center justify-center space-x-1.5 transition-all active:scale-98 cursor-pointer ${
              onOpenSaveModal
                ? 'bg-white hover:bg-blue-100/70 text-blue-900 border border-blue-300 shadow-xs'
                : 'bg-blue-800 hover:bg-blue-700 text-white shadow'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0 text-blue-700" />
            <span>View Formal Quotation Slip</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
