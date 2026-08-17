import React from 'react';
import { 
  Clock, 
  Ship, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Anchor, 
  Truck, 
  Warehouse,
  Boxes,
  FileCheck2,
  HelpCircle,
  Moon
} from 'lucide-react';
import { InvoiceMetadata, OrderSummary, DateTimeSettings } from '../types';
import { INVOICE_METADATA } from '../data/products';
import { DEFAULT_DATE_TIME_SETTINGS, calculateFulfillmentTimeline, formatCustomDate, getHijriDateString } from '../utils/dateTime';

interface Props {
  summary: OrderSummary;
  metadata?: InvoiceMetadata;
  dateTimeSettings?: DateTimeSettings;
}

export const LogisticsTimeline: React.FC<Props> = ({ 
  summary, 
  metadata = INVOICE_METADATA,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS 
}) => {
  // Compute accurate target dates using configurable working days & timezone
  const timeline = calculateFulfillmentTimeline(
    metadata.production.leadTimeWorkingDays,
    metadata.shipping.transitTimeDaysMin,
    metadata.shipping.transitTimeDaysMax,
    dateTimeSettings,
    dateTimeSettings.customIssueDate
  );

  const formattedIssueDate = formatCustomDate(timeline.issueDate, dateTimeSettings);
  const formattedReadyDate = formatCustomDate(timeline.productionReadyDate, dateTimeSettings);
  const formattedArrivalDate = formatCustomDate(timeline.estimatedArrivalDate, dateTimeSettings);
  const hijriArrival = dateTimeSettings.showHijriDate ? getHijriDateString(timeline.estimatedArrivalDate) : '';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 3-Column Top Logistics Row: Fulfillment Timeline, Container Space, & Verified Terms */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
        
        {/* 1. Fulfillment Timeline (Amber Card from Theme) */}
        <div className="md:col-span-4 bg-amber-50 rounded-xl border border-amber-200/80 shadow-sm p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-black text-amber-700 uppercase tracking-widest border-b border-amber-200 pb-3 mb-4 flex items-center justify-between">
              <span>Fulfillment Timeline</span>
              <span className="text-[10px] font-mono bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded whitespace-nowrap">
                Guangxi → Riyadh
              </span>
            </h2>

            <div className="space-y-4 sm:space-y-5">
              <div className="flex gap-3.5">
                <div className="w-1.5 bg-amber-400 rounded-full shrink-0"></div>
                <div>
                  <p className="text-[10px] uppercase font-black text-amber-800">Production Phase</p>
                  <p className="text-xl sm:text-2xl font-black text-amber-950 font-mono">
                    {metadata.production.leadTimeWorkingDays} <span className="text-xs sm:text-sm font-bold text-amber-800">Working Days ({timeline.calendarLeadDays} Cal Days)</span>
                  </p>
                  <p className="text-[11px] text-amber-900/80 mt-0.5 leading-snug">
                    Starts upon artwork sign-off and 50% deposit. Ready: <strong>{formattedReadyDate}</strong>
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <div className="w-1.5 bg-amber-400 rounded-full shrink-0"></div>
                <div>
                  <p className="text-[10px] uppercase font-black text-amber-800">Sea Freight Transit</p>
                  <p className="text-xl sm:text-2xl font-black text-amber-950 font-mono">
                    {metadata.shipping.transitTimeDaysMin} - {metadata.shipping.transitTimeDaysMax} <span className="text-xs sm:text-sm font-bold text-amber-800">Calendar Days</span>
                  </p>
                  <p className="text-[11px] text-amber-900/80 mt-0.5 leading-snug">
                    Nanning/Qinzhou Port to Riyadh Hub. Est. Arrival: <strong>{formattedArrivalDate}</strong>
                  </p>
                  {hijriArrival && (
                    <p className="text-[10px] text-amber-800/90 font-medium mt-0.5 flex items-center gap-1">
                      <Moon className="w-3 h-3 text-amber-700" />
                      <span>{hijriArrival}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-200/80 text-[10px] text-amber-800 flex justify-between font-mono">
            <span>Route: Nanning → Riyadh</span>
            <span className="font-bold whitespace-nowrap">Total: ~{timeline.totalFulfillmentDays} Days</span>
          </div>
        </div>

        {/* 2. Container Space & Volume Optimization */}
        <div className="md:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Boxes className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">Container Space Utilization</span>
              </span>
              <span className="text-xs font-mono font-bold text-blue-700 whitespace-nowrap shrink-0">
                {summary.totalCbm.toFixed(3)} M³
              </span>
            </h2>

            <div className="space-y-3 sm:space-y-4">
              {/* 20ft Standard Container */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-mono">
                  <span className="text-slate-700 font-bold text-[11px]">20ft Container (28 CBM Max):</span>
                  <span className={`font-black text-xs whitespace-nowrap ${summary.container20ftPercent > 100 ? 'text-amber-600' : 'text-blue-700'}`}>
                    {summary.container20ftPercent.toFixed(1)}% {summary.container20ftPercent > 100 ? '(Exceeds 1x 20ft)' : 'Full'}
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      summary.container20ftPercent > 100
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.min(100, summary.container20ftPercent)}%` }}
                  />
                </div>
              </div>

              {/* 40ft High Cube Container */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-mono">
                  <span className="text-slate-700 font-bold text-[11px]">40ft High Cube (68 CBM Max):</span>
                  <span className="font-black text-xs text-emerald-700 whitespace-nowrap">
                    {summary.container40hqPercent.toFixed(1)}% Full
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, summary.container40hqPercent)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Total Cartons</p>
                  <p className="text-sm font-black font-mono text-slate-900">{summary.totalCartons.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
                  <p className="text-[9px] uppercase font-bold text-slate-400">Total Weight</p>
                  <p className="text-sm font-black font-mono text-slate-900">{summary.totalWeightKg.toFixed(0)} KG</p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 mt-2 italic">
            *LCL Sea Freight rate: ${INVOICE_METADATA.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM.
          </p>
        </div>

        {/* 3. Verified Terms (Dark Card from Theme) */}
        <div className="md:col-span-3 bg-slate-900 text-white rounded-xl p-4 sm:p-5 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-xs font-black text-blue-400 uppercase tracking-widest border-b border-slate-700 pb-3 mb-4">
              Verified Terms
            </h2>
            <ul className="space-y-2 text-[11px] font-bold uppercase tracking-tight text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 shrink-0">•</span>
                <span>50% T/T Advance / 50% Pre-Ship</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 shrink-0">•</span>
                <span>Sea Rate: $385.56 per CBM</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 shrink-0">•</span>
                <span>Quote Ref: PG6072897</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 shrink-0">•</span>
                <span>Origin: Guangxi, China</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 shrink-0">•</span>
                <span>Destination: Riyadh Hub, KSA</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-3 mt-3 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between font-mono">
            <span>Free Storage: 30 Days</span>
            <span className="text-blue-400 whitespace-nowrap">HS: 4823.69.00</span>
          </div>
        </div>
      </div>

      {/* 4-Stage Visual Milestones Tracker */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3 sm:space-y-4">
        <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">
          Milestone Progression Flow
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
          {/* Stage 1 */}
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 font-mono">
                Stage 01
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5 text-slate-900 font-black text-xs mb-1">
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>PO & 50% Deposit</span>
              </div>
              <p className="text-[10px] text-slate-600 leading-snug">
                Deposit received & artwork layout signed off.
              </p>
            </div>
            <div className="mt-2.5 pt-1.5 border-t border-slate-200 text-[10px] font-mono text-emerald-700 font-bold">
              Issue: {formattedIssueDate}
            </div>
          </div>

          {/* Stage 2 */}
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 font-mono">
                Stage 02
              </span>
              <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono font-bold">
                {metadata.production.leadTimeWorkingDays} Days
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-1.5 text-slate-900 font-black text-xs mb-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Manufacturing & QC</span>
              </div>
              <p className="text-[10px] text-slate-600 leading-snug">
                Flexo printing, PE forming, and master packing.
              </p>
            </div>
            <div className="mt-2.5 pt-1.5 border-t border-slate-200 text-[10px] font-mono text-amber-800 font-bold">
              Ready: {formattedReadyDate}
            </div>
          </div>

          {/* Stage 3 */}
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 font-mono">
                Stage 03
              </span>
              <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono font-bold">
                {metadata.shipping.transitTimeDaysMin}-{metadata.shipping.transitTimeDaysMax} Days
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-1.5 text-slate-900 font-black text-xs mb-1">
                <Anchor className="w-3.5 h-3.5 text-blue-600" />
                <span>Ocean Freight Transit</span>
              </div>
              <p className="text-[10px] text-slate-600 leading-snug">
                Nanning / Qinzhou Port departure to Saudi Arabia.
              </p>
            </div>
            <div className="mt-2.5 pt-1.5 border-t border-slate-200 text-[10px] font-mono text-blue-800 font-bold">
              Port: Nanning / Qinzhou
            </div>
          </div>

          {/* Stage 4 */}
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 font-mono">
                Stage 04
              </span>
              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold">
                Delivery
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-1.5 text-slate-900 font-black text-xs mb-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>Riyadh Hub Arrival</span>
              </div>
              <p className="text-[10px] text-slate-600 leading-snug">
                Customs clearance, SASO cert, and final receipt.
              </p>
            </div>
            <div className="mt-2.5 pt-1.5 border-t border-slate-200 text-[10px] font-mono text-emerald-800 font-black">
              Arrival: {formattedArrivalDate}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
