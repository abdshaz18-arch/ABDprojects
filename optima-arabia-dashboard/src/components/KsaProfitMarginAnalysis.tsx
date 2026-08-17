import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  Percent,
  Sparkles,
  Award,
  AlertTriangle,
  CheckCircle2,
  Coffee,
  Ship,
  Sliders,
  Download,
  Copy,
  Check,
  ArrowRight,
  BookOpen,
  Calendar,
  Layers,
  Zap,
  BarChart3,
  ShieldCheck,
  Tag,
  PackageCheck,
  RefreshCw,
  Building2,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { CupSpec, Currency, InvoiceMetadata, OrderItem } from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';

export interface KsaReportCupItem {
  id: string;
  name: string;
  sizeOz: number;
  wallType: string;
  beverageTarget: string;
  landedCostUsd: number;
  wholesalePriceUsd: number;
  grossProfitUsd: number;
  marginPercent: number;
  landedCostSar: number;
  wholesalePriceSar: number;
  grossProfitSar: number;
  notes?: string;
  highlightType?: 'champion' | 'volume_risk' | 'standard';
}

export const KSA_5YR_REPORT_DATA: KsaReportCupItem[] = [
  {
    id: '3oz',
    name: '3oz Single-Wall',
    sizeOz: 3,
    wallType: 'Single-Wall',
    beverageTarget: 'Espresso / Saudi Arabic Qahwa',
    landedCostUsd: 0.019,
    wholesalePriceUsd: 0.026,
    grossProfitUsd: 0.007,
    marginPercent: 28.8,
    landedCostSar: 0.069,
    wholesalePriceSar: 0.098,
    grossProfitSar: 0.029,
    highlightType: 'standard',
  },
  {
    id: '4oz',
    name: '4oz Single-Wall',
    sizeOz: 4,
    wallType: 'Single-Wall',
    beverageTarget: 'Double Espresso / Piccolo Latte',
    landedCostUsd: 0.025,
    wholesalePriceUsd: 0.035,
    grossProfitUsd: 0.010,
    marginPercent: 28.5,
    landedCostSar: 0.094,
    wholesalePriceSar: 0.131,
    grossProfitSar: 0.037,
    highlightType: 'standard',
  },
  {
    id: '5oz',
    name: '5oz Single-Wall',
    sizeOz: 5,
    wallType: 'Single-Wall',
    beverageTarget: 'Traditional Karak Chai / Tea',
    landedCostUsd: 0.023,
    wholesalePriceUsd: 0.032,
    grossProfitUsd: 0.009,
    marginPercent: 29.0,
    landedCostSar: 0.085,
    wholesalePriceSar: 0.120,
    grossProfitSar: 0.035,
    highlightType: 'standard',
  },
  {
    id: '6oz',
    name: '6oz Single-Wall',
    sizeOz: 6,
    wallType: 'Single-Wall',
    beverageTarget: 'Cortado / Specialty Flat White',
    landedCostUsd: 0.029,
    wholesalePriceUsd: 0.042,
    grossProfitUsd: 0.013,
    marginPercent: 30.4,
    landedCostSar: 0.110,
    wholesalePriceSar: 0.158,
    grossProfitSar: 0.048,
    notes: 'Strategic Mid-Size: Attractive wholesale margin >30%',
    highlightType: 'champion',
  },
  {
    id: '7oz',
    name: '7oz Single-Wall',
    sizeOz: 7,
    wallType: 'Single-Wall',
    beverageTarget: 'Flat White / Long Black',
    landedCostUsd: 0.036,
    wholesalePriceUsd: 0.052,
    grossProfitUsd: 0.016,
    marginPercent: 30.5,
    landedCostSar: 0.135,
    wholesalePriceSar: 0.195,
    grossProfitSar: 0.060,
    notes: 'Highest Margin in Report: 30.5% wholesale profit',
    highlightType: 'champion',
  },
  {
    id: '8oz',
    name: '8oz Single-Wall',
    sizeOz: 8,
    wallType: 'Single-Wall',
    beverageTarget: 'Small Latte / Americano / Cappuccino',
    landedCostUsd: 0.057,
    wholesalePriceUsd: 0.075,
    grossProfitUsd: 0.018,
    marginPercent: 24.1,
    landedCostSar: 0.213,
    wholesalePriceSar: 0.281,
    grossProfitSar: 0.068,
    notes: 'Volume Pressure: Lower margin (24.1%) due to CBM shipping density',
    highlightType: 'volume_risk',
  },
  {
    id: '9oz',
    name: '9oz Single-Wall',
    sizeOz: 9,
    wallType: 'Single-Wall',
    beverageTarget: 'Standard Regular Coffee / Latte',
    landedCostUsd: 0.039,
    wholesalePriceUsd: 0.055,
    grossProfitUsd: 0.016,
    marginPercent: 28.7,
    landedCostSar: 0.147,
    wholesalePriceSar: 0.206,
    grossProfitSar: 0.059,
    highlightType: 'standard',
  },
];

interface Props {
  cups: CupSpec[];
  currency: Currency;
  metadata: InvoiceMetadata;
  onApplyToMainOrder?: (items: OrderItem[]) => void;
  onNavigateToEstimatedPrice?: () => void;
}

export const KsaProfitMarginAnalysis: React.FC<Props> = ({
  cups,
  currency,
  metadata,
  onApplyToMainOrder,
  onNavigateToEstimatedPrice,
}) => {
  // Currency view toggle for the report: 'SAR' | 'USD' | 'ACTIVE'
  const [displayCurrencyMode, setDisplayCurrencyMode] = useState<'SAR' | 'USD' | 'ACTIVE'>('SAR');

  // Interactive Recommendation 3: Customization & Logo Branding Markup (15-20% upsell)
  const [customBrandingMarkupPercent, setCustomBrandingMarkupPercent] = useState<number>(18);
  const [enableCustomBrandingUpsell, setEnableCustomBrandingUpsell] = useState<boolean>(false);

  // Interactive Recommendation 2: 8oz Freight Rate Negotiation Tool
  const [simulatedFreightRatePerCbm, setSimulatedFreightRatePerCbm] = useState<number>(35); // Base standard $45-55, negotiated down to $35

  // Active section filter for recommendations
  const [selectedRecommendation, setSelectedRecommendation] = useState<'all' | 'midsizes' | 'volume' | 'branding'>('all');

  // Comparison toggle: Show document benchmark vs live app calculated rates
  const [showLiveComparison, setShowLiveComparison] = useState<boolean>(false);

  // Copy feedback
  const [copiedState, setCopiedState] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper for formatting according to display mode
  const formatReportValue = (usdVal: number, sarVal: number, decimals: number = 3) => {
    if (displayCurrencyMode === 'USD') {
      return `$${usdVal.toFixed(decimals)}`;
    }
    if (displayCurrencyMode === 'SAR') {
      return `SAR ${sarVal.toFixed(decimals)}`;
    }
    // Active Currency
    const converted = usdVal * currency.rate;
    return `${currency.symbol} ${converted.toFixed(decimals)}`;
  };

  // Strategic Summary Calculations
  const reportStats = useMemo(() => {
    const totalItems = KSA_5YR_REPORT_DATA.length;
    const avgMargin =
      KSA_5YR_REPORT_DATA.reduce((acc, item) => acc + item.marginPercent, 0) / totalItems;
    const highestMarginItem = [...KSA_5YR_REPORT_DATA].sort((a, b) => b.marginPercent - a.marginPercent)[0];
    const lowestMarginItem = [...KSA_5YR_REPORT_DATA].sort((a, b) => a.marginPercent - b.marginPercent)[0];

    // Mid-sizes average margin (6oz & 7oz)
    const midSizes = KSA_5YR_REPORT_DATA.filter((i) => i.sizeOz === 6 || i.sizeOz === 7);
    const midSizeAvgMargin = midSizes.reduce((acc, i) => acc + i.marginPercent, 0) / midSizes.length;

    return {
      avgMargin,
      highestMarginItem,
      lowestMarginItem,
      midSizeAvgMargin,
    };
  }, []);

  // 8oz Freight Recovery calculation
  const eightOzSimulated = useMemo(() => {
    const baseItem = KSA_5YR_REPORT_DATA.find((i) => i.id === '8oz')!;
    // 8oz estimated CBM per cup is approx 0.0007 CBM (35 CBM per 50k)
    const cbmPerCup = 0.0007;
    const standardFreightUnitUsd = cbmPerCup * 55; // ~$0.0385
    const simulatedFreightUnitUsd = cbmPerCup * simulatedFreightRatePerCbm;
    const freightSavingsUsd = standardFreightUnitUsd - simulatedFreightUnitUsd;
    
    const newLandedCostUsd = Math.max(0.01, baseItem.landedCostUsd - freightSavingsUsd);
    const newLandedCostSar = newLandedCostUsd * 3.75;
    const newGrossProfitUsd = baseItem.wholesalePriceUsd - newLandedCostUsd;
    const newGrossProfitSar = baseItem.wholesalePriceSar - newLandedCostSar;
    const newMarginPercent = (newGrossProfitUsd / baseItem.wholesalePriceUsd) * 100;

    return {
      newLandedCostUsd,
      newLandedCostSar,
      newGrossProfitUsd,
      newGrossProfitSar,
      newMarginPercent,
      marginGain: newMarginPercent - baseItem.marginPercent,
    };
  }, [simulatedFreightRatePerCbm]);

  // Export CSV of the 5-Year KSA Profit Margin Report
  const handleExportReportCsv = () => {
    const rows = [
      ['Paper Cup Market & Profitability: 5-Year Analysis: Kingdom of Saudi Arabia (2021-2025)'],
      ['Prepared for Internal Review – Optima Arabia'],
      ['Primary Vendor Benchmark: ProGreen Packaging (EXW + Calculated Sea Freight)'],
      ['Fixed Exchange Rate: 1 USD = 3.75 SAR'],
      [''],
      [
        'Cup Size',
        'Beverage / Drink Target',
        'Landed Cost (USD)',
        'Est. Wholesale Price (USD)',
        'Gross Profit (USD)',
        'Landed Cost (SAR)',
        'Est. Wholesale Price (SAR)',
        'Gross Profit (SAR)',
        'Profit Margin (%)',
        'Custom Logo Price (+18%) USD',
        'Custom Logo Margin (%)',
        'Strategic Focus Notes',
      ],
    ];

    KSA_5YR_REPORT_DATA.forEach((item) => {
      const brandedPriceUsd = item.wholesalePriceUsd * (1 + customBrandingMarkupPercent / 100);
      const brandedGrossProfitUsd = brandedPriceUsd - item.landedCostUsd;
      const brandedMarginPercent = (brandedGrossProfitUsd / brandedPriceUsd) * 100;

      rows.push([
        item.name,
        item.beverageTarget,
        `$${item.landedCostUsd.toFixed(3)}`,
        `$${item.wholesalePriceUsd.toFixed(3)}`,
        `+$${item.grossProfitUsd.toFixed(3)}`,
        `SAR ${item.landedCostSar.toFixed(3)}`,
        `SAR ${item.wholesalePriceSar.toFixed(3)}`,
        `+SAR ${item.grossProfitSar.toFixed(3)}`,
        `${item.marginPercent.toFixed(1)}%`,
        `$${brandedPriceUsd.toFixed(3)}`,
        `${brandedMarginPercent.toFixed(1)}%`,
        item.notes || 'Standard B2B Catalog',
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Optima_Arabia_KSA_5Year_Paper_Cup_Profitability_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported KSA 5-Year Market & Profitability CSV Report.');
  };

  // Copy table to clipboard
  const handleCopyReportTable = () => {
    const lines = [
      'OPTIMA ARABIA - KSA 5-YEAR PAPER CUP PROFIT MARGIN BENCHMARK (2021-2025)',
      'Cup Size\tBeverage Target\tLanded Cost (USD)\tEst Wholesale (USD)\tMargin (%)\tLanded Cost (SAR)\tEst Wholesale (SAR)\tGross Profit (SAR)',
    ];

    KSA_5YR_REPORT_DATA.forEach((i) => {
      lines.push(
        `${i.name}\t${i.beverageTarget}\t$${i.landedCostUsd.toFixed(3)}\t$${i.wholesalePriceUsd.toFixed(3)}\t${i.marginPercent.toFixed(1)}%\tSAR ${i.landedCostSar.toFixed(3)}\tSAR ${i.wholesalePriceSar.toFixed(3)}\t+SAR ${i.grossProfitSar.toFixed(3)}`
      );
    });

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2500);
    showToast('Copied KSA Profit Margin Report to clipboard.');
  };

  // 1-Click apply recommended 6oz & 7oz Cortado / Flat White high margin mix
  const handleApplyMidSizeHighMarginMix = () => {
    if (!onApplyToMainOrder) return;
    const midSizeItems: OrderItem[] = [
      {
        cupId: '6oz',
        quantity: 100000, // 100k pcs Cortado Focus
      },
      {
        cupId: '7oz',
        quantity: 100000, // 100k pcs Flat White Focus
      },
    ];
    onApplyToMainOrder(midSizeItems);
    showToast('Applied Strategic Mid-Size (6oz & 7oz) 200,000 pcs high-margin batch to order!');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl border border-blue-500/30 flex items-center space-x-2 text-xs font-bold animate-in slide-in-from-bottom-3">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* DOCUMENT EXECUTIVE HEADER */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div className="p-3 bg-gradient-to-br from-blue-900 to-indigo-800 text-white rounded-xl shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                  Paper Cup Market & Profitability: 5-Year Analysis
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Kingdom of Saudi Arabia (2021–2025)
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Internal Review
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                <span>Prepared for Internal Review – <strong>Optima Arabia</strong></span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  Primary Vendor: <strong>ProGreen Packaging</strong>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Benchmark Market: <strong>Riyadh, Jeddah, Dammam (KSA)</strong>
                </span>
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              id="copy-ksa-report-btn"
              onClick={handleCopyReportTable}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-all active:scale-95"
            >
              {copiedState ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedState ? 'Copied' : 'Copy Table'}</span>
            </button>

            <button
              type="button"
              id="export-ksa-report-csv-btn"
              onClick={handleExportReportCsv}
              className="px-3.5 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-md transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              <span>Export Full CSV</span>
            </button>
          </div>
        </div>

        {/* Executive Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4">
          <div className="p-3.5 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
              Average Market Margin
            </span>
            <div className="text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
              {reportStats.avgMargin.toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Across all 7 standard single-wall sizes (3oz – 9oz)</p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
              Highest Margin Size
            </span>
            <div className="text-xl font-black text-emerald-700 dark:text-emerald-300 font-mono mt-0.5 flex items-center gap-1.5">
              <span>{reportStats.highestMarginItem.name}</span>
              <span className="text-sm font-bold bg-emerald-200 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100 px-1.5 py-0.2 rounded">
                {reportStats.highestMarginItem.marginPercent.toFixed(1)}%
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Flat White & Long Black standard for specialty cafes</p>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
              Mid-Size Margin (6oz & 7oz)
            </span>
            <div className="text-xl font-black text-indigo-700 dark:text-indigo-300 font-mono mt-0.5">
              {reportStats.midSizeAvgMargin.toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Key strategic recommendation: Over 30% gross profit</p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
              Fixed Currency Peg
            </span>
            <div className="text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
              1 USD = 3.75 SAR
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Standard official Saudi Central Bank fixed exchange</p>
          </div>
        </div>
      </div>

      {/* SECTION 2: 5-YEAR SAUDI ARABIA MARKET TRENDS (2021 - 2025) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Saudi Arabia Paper Cup Market Evolution (2021 – 2025)
              </h3>
              <p className="text-xs text-slate-500">Document analysis of demand drivers and competitive dynamics</p>
            </div>
          </div>
        </div>

        {/* 4 Trend Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Trend 1: 2021-2022 */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-900 text-white dark:bg-blue-600">
                2021 – 2022
              </span>
              <span className="text-xs font-bold text-slate-400">Phase 1</span>
            </div>
            <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-1">
              Post-Pandemic Rebound
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              A surge in takeaway and delivery services. Increased hygiene awareness led to a permanent shift away from reusable cups in many casual dining settings.
            </p>
          </div>

          {/* Trend 2: 2023 */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-600 text-white">
                2023
              </span>
              <span className="text-xs font-bold text-slate-400">Phase 2</span>
            </div>
            <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-1 flex items-center gap-1">
              <Coffee className="w-3.5 h-3.5 text-amber-600" />
              <span>The Coffee Boom</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Rapid proliferation of local specialty coffee roasters and international franchises across Riyadh, Jeddah, and Dammam. Specialty sizes (6oz, 7oz) demand spiked.
            </p>
          </div>

          {/* Trend 3: 2024 */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-700 text-white">
                2024
              </span>
              <span className="text-xs font-bold text-slate-400">Phase 3</span>
            </div>
            <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-1">
              Sustainability Shift
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              While single-use plastic saw restrictions, paper cups (especially single and double-wall varieties) became the standardized national benchmark.
            </p>
          </div>

          {/* Trend 4: 2025 */}
          <div className="p-4 rounded-xl border border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-700 text-white">
                2025 (Current)
              </span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Active</span>
            </div>
            <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              <span>Supply Chain Advantage</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              The market is highly competitive. Margins are won through supply chain efficiency, CBM optimization, and bulk importing directly from manufacturers in Asia.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 3: ESTIMATED PROFIT MARGIN PROJECTIONS TABLE (USD & SAR) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Percent className="w-4 h-4 text-blue-600" />
                <span>Estimated Profit Margin Projections (Document Benchmark)</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Landed Cost (EXW Price + Calculated Sea Freight) vs Estimated Wholesale Selling Prices in KSA
            </p>
          </div>

          {/* Currency Toggle Buttons: SAR vs USD vs Active */}
          <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              id="currency-toggle-sar-btn"
              onClick={() => setDisplayCurrencyMode('SAR')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                displayCurrencyMode === 'SAR'
                  ? 'bg-blue-900 text-white shadow-sm dark:bg-blue-600'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              🇸🇦 SAR (Saudi Riyal)
            </button>

            <button
              type="button"
              id="currency-toggle-usd-btn"
              onClick={() => setDisplayCurrencyMode('USD')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                displayCurrencyMode === 'USD'
                  ? 'bg-blue-900 text-white shadow-sm dark:bg-blue-600'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              🇺🇸 USD ($)
            </button>

            {currency.code !== 'SAR' && currency.code !== 'USD' && (
              <button
                type="button"
                id="currency-toggle-active-btn"
                onClick={() => setDisplayCurrencyMode('ACTIVE')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  displayCurrencyMode === 'ACTIVE'
                    ? 'bg-blue-900 text-white shadow-sm dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {currency.code} ({currency.symbol})
              </button>
            )}
          </div>
        </div>

        {/* Document Explanatory Note */}
        <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 flex items-start space-x-2.5 text-xs text-slate-700 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-blue-900 dark:text-blue-300">Document Note on Wholesale Selling Prices:</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              *Est. Wholesale Price represents selling to local cafes in bulk. Retail prices to end-consumers yield significantly higher margins (45–65%). Currency values in report are visually rounded; margin percentages are calculated using exact underlying figures.
            </p>
          </div>
        </div>

        {/* THE CORE BENCHMARK TABLE */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-black uppercase text-[11px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Cup Size</th>
                <th className="py-3 px-3">Beverage Target</th>
                <th className="py-3 px-3 text-right">
                  Landed Cost ({displayCurrencyMode})
                </th>
                <th className="py-3 px-3 text-right">
                  Est. Wholesale Price ({displayCurrencyMode})
                </th>
                <th className="py-3 px-3 text-right">
                  Gross Profit / Unit ({displayCurrencyMode})
                </th>
                <th className="py-3 px-3 text-right">
                  Gross Profit / 1,000 Carton
                </th>
                <th className="py-3 px-4 text-center">Profit Margin (%)</th>
                <th className="py-3 px-3 text-center">Strategic Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {KSA_5YR_REPORT_DATA.map((item) => {
                const isChampion = item.highlightType === 'champion';
                const isVolumeRisk = item.highlightType === 'volume_risk';

                // Display values
                const landedCostFormatted = formatReportValue(item.landedCostUsd, item.landedCostSar, 3);
                const wholesalePriceFormatted = formatReportValue(item.wholesalePriceUsd, item.wholesalePriceSar, 3);
                const grossProfitFormatted = formatReportValue(item.grossProfitUsd, item.grossProfitSar, 3);
                const cartonProfitFormatted = formatReportValue(item.grossProfitUsd * 1000, item.grossProfitSar * 1000, 2);

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      isChampion
                        ? 'bg-emerald-50/30 dark:bg-emerald-950/10'
                        : isVolumeRisk
                        ? 'bg-amber-50/30 dark:bg-amber-950/10'
                        : ''
                    }`}
                  >
                    {/* Cup Size */}
                    <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                      <span className="w-7 h-7 rounded-lg bg-blue-900 dark:bg-blue-600 text-white font-black text-[10px] flex items-center justify-center font-mono">
                        {item.sizeOz}oz
                      </span>
                      <span>{item.name}</span>
                    </td>

                    {/* Beverage Target */}
                    <td className="py-3.5 px-3 font-sans text-slate-600 dark:text-slate-300 text-[11px]">
                      {item.beverageTarget}
                    </td>

                    {/* Landed Cost */}
                    <td className="py-3.5 px-3 text-right font-bold text-slate-600 dark:text-slate-400">
                      {landedCostFormatted}
                    </td>

                    {/* Est. Wholesale Price */}
                    <td className="py-3.5 px-3 text-right font-black text-slate-900 dark:text-white">
                      {wholesalePriceFormatted}
                    </td>

                    {/* Gross Profit Unit */}
                    <td className="py-3.5 px-3 text-right font-black text-emerald-700 dark:text-emerald-300">
                      +{grossProfitFormatted}
                    </td>

                    {/* Gross Profit per 1k ctn */}
                    <td className="py-3.5 px-3 text-right font-bold text-emerald-800 dark:text-emerald-400">
                      +{cartonProfitFormatted}
                    </td>

                    {/* Margin Progress & Percent */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center space-x-2">
                        <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.marginPercent >= 30
                                ? 'bg-emerald-600'
                                : item.marginPercent >= 28
                                ? 'bg-blue-600'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(100, item.marginPercent * 2.5)}%` }}
                          />
                        </div>
                        <span
                          className={`font-black text-xs ${
                            item.marginPercent >= 30
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : item.marginPercent >= 28
                              ? 'text-blue-700 dark:text-blue-300'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {item.marginPercent.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-3 text-center font-sans">
                      {isChampion ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          Top Margin ({item.marginPercent}%)
                        </span>
                      ) : isVolumeRisk ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Volume Pressure
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          <CheckCircle2 className="w-3 h-3 text-blue-500" />
                          Standard (28-29%)
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 4: STRATEGIC RECOMMENDATIONS & INTERACTIVE ENGINES */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-blue-600" />
              <span>Section 4: Strategic Recommendations & Action Engines</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Concrete operational strategies based on 5-year trend analysis to maximize commercial returns
            </p>
          </div>
        </div>

        {/* 3 Interactive Strategy Workstations */}
        <div className="space-y-6">
          {/* STRATEGY 1: FOCUS ON MID-SIZES (6oz & 7oz) */}
          <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/15 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex items-start space-x-3">
                <div className="p-2.5 rounded-xl bg-emerald-600 text-white font-black text-sm shadow-sm">
                  1
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Strategic Focus on Mid-Sizes: 6oz & 7oz Cups</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200">
                      Highest Margin (&gt;30%)
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
                    <strong>Document Finding:</strong> The 6oz and 7oz cups offer the most attractive wholesale margins (over 30.4% and 30.5%). These are the dominant standard sizes for popular espresso-based specialty drinks across KSA like <strong>Flat Whites and Cortados</strong>.
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleApplyMidSizeHighMarginMix}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer flex items-center space-x-1.5 shrink-0 transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
                <span>Simulate 6oz & 7oz Mix (200k pcs)</span>
              </button>
            </div>

            {/* 6oz & 7oz Comparison Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 block">6oz Cortado Cup</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">Landed: SAR 0.110 ($0.029)</span>
                  <span className="text-xs text-slate-500 block">Wholesale: SAR 0.158 ($0.042)</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-700 dark:text-emerald-400 font-mono">30.4%</span>
                  <span className="text-[10px] font-bold text-slate-400 block">+SAR 0.048 / unit</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 block">7oz Flat White Cup</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">Landed: SAR 0.135 ($0.036)</span>
                  <span className="text-xs text-slate-500 block">Wholesale: SAR 0.195 ($0.052)</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-700 dark:text-emerald-400 font-mono">30.5%</span>
                  <span className="text-[10px] font-bold text-slate-400 block">+SAR 0.060 / unit</span>
                </div>
              </div>
            </div>
          </div>

          {/* STRATEGY 2: VOLUME & FREIGHT OPTIMIZATION (8oz CBM PENALTY RECOVERY) */}
          <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/15 space-y-4">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 rounded-xl bg-amber-600 text-white font-black text-sm shadow-sm">
                2
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    Volume is Key: Overcoming the 8oz Shipping Margin Penalty
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                    CBM Freight Sensitivity
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  <strong>Document Finding:</strong> The profitability of the 8oz cup drops to <strong>24.1%</strong> due to higher shipping volume density (CBM per carton). We must negotiate better container freight rates or optimize carton nesting when ordering high quantities of larger sizes.
                </p>

                {/* Live Freight Sensitivity Slider */}
                <div className="mt-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/50 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Ship className="w-3.5 h-3.5 text-blue-600" />
                        <span>Interactive 8oz Freight Rate Negotiation Simulator</span>
                      </span>
                      <span className="text-[11px] text-slate-500">
                        See how lowering Sea Freight from $55/CBM recovers 8oz profitability:
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 font-mono">
                      <span className="text-xs text-slate-500">Negotiated Rate:</span>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-900 text-white text-xs font-black">
                        ${simulatedFreightRatePerCbm}/CBM
                      </span>
                    </div>
                  </div>

                  {/* Slider Control */}
                  <div className="flex items-center space-x-3">
                    <span className="text-[10px] font-bold text-slate-400 font-mono">$15/CBM (FCL)</span>
                    <input
                      type="range"
                      min={15}
                      max={60}
                      step={1}
                      value={simulatedFreightRatePerCbm}
                      onChange={(e) => setSimulatedFreightRatePerCbm(Number(e.target.value))}
                      className="flex-1 accent-blue-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                    />
                    <span className="text-[10px] font-bold text-slate-400 font-mono">$60/CBM (Spot LCL)</span>
                  </div>

                  {/* Dynamic Simulation Result */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Baseline Margin</span>
                      <span className="font-bold text-amber-600">24.1%</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Simulated Landed (SAR)</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        SAR {eightOzSimulated.newLandedCostSar.toFixed(3)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Recovered Margin</span>
                      <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                        {eightOzSimulated.newMarginPercent.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Net Margin Gain</span>
                      <span className="font-black text-emerald-700 dark:text-emerald-400">
                        +{eightOzSimulated.marginGain >= 0 ? eightOzSimulated.marginGain.toFixed(1) : '0.0'}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STRATEGY 3: CUSTOMIZATION & LOGO BRANDING UPSELL (15-20% MARKUP) */}
          <div className="p-5 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/30 dark:bg-indigo-950/15 space-y-4">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 rounded-xl bg-indigo-700 text-white font-black text-sm shadow-sm">
                3
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    Customization Upsell: Premium Logo Branding (15% – 20% Markup)
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-indigo-200 dark:bg-indigo-900 text-indigo-900 dark:text-indigo-200">
                    High Margin Multiplier
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  <strong>Document Finding:</strong> Baseline costs are for unprinted cups. Adding custom branding (logos & bespoke print) is highly desired by cafes in Riyadh, Jeddah, and Dammam, allowing for a <strong>premium markup of 15–20%</strong>, significantly boosting net profit margins.
                </p>

                {/* Interactive Logo Markup Upsell Engine */}
                <div className="mt-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-900/50 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Interactive Logo Branding Markup Premium</span>
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Adjust custom logo markup premium (15–20% recommended in document):
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 font-mono">
                      <span className="text-xs text-slate-500">Brand Premium:</span>
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-700 text-white text-xs font-black">
                        +{customBrandingMarkupPercent}% Markup
                      </span>
                    </div>
                  </div>

                  {/* Markup Slider */}
                  <div className="flex items-center space-x-3">
                    <span className="text-[10px] font-bold text-slate-400 font-mono">0% (Plain)</span>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      step={1}
                      value={customBrandingMarkupPercent}
                      onChange={(e) => setCustomBrandingMarkupPercent(Number(e.target.value))}
                      className="flex-1 accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                    />
                    <span className="text-[10px] font-bold text-indigo-600 font-mono">+25% (Premium Brand)</span>
                  </div>

                  {/* Custom Branded Pricing Impact Matrix */}
                  <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 pt-1">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-500">
                        <tr>
                          <th className="p-2">Cup Size</th>
                          <th className="p-2 text-right">Plain Wholesale (SAR)</th>
                          <th className="p-2 text-right">Branded Wholesale (+{customBrandingMarkupPercent}%)</th>
                          <th className="p-2 text-right">New Gross Profit / Cup</th>
                          <th className="p-2 text-right">Boosted Margin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {KSA_5YR_REPORT_DATA.map((item) => {
                          const brandedPriceSar = item.wholesalePriceSar * (1 + customBrandingMarkupPercent / 100);
                          const brandedProfitSar = brandedPriceSar - item.landedCostSar;
                          const brandedMargin = (brandedProfitSar / brandedPriceSar) * 100;

                          return (
                            <tr key={item.id} className="hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20">
                              <td className="p-2 font-sans font-bold text-slate-900 dark:text-white">
                                {item.name}
                              </td>
                              <td className="p-2 text-right text-slate-500">
                                SAR {item.wholesalePriceSar.toFixed(3)}
                              </td>
                              <td className="p-2 text-right font-black text-indigo-700 dark:text-indigo-300">
                                SAR {brandedPriceSar.toFixed(3)}
                              </td>
                              <td className="p-2 text-right font-bold text-emerald-700 dark:text-emerald-400">
                                +SAR {brandedProfitSar.toFixed(3)}
                              </td>
                              <td className="p-2 text-right font-black text-emerald-800 dark:text-emerald-300">
                                {brandedMargin.toFixed(1)}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
