import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  Percent,
  Calculator,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Download,
  Printer,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Layers,
  Boxes,
  Package,
  Ship,
  Building2,
  Info,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  BadgePercent,
  PieChart,
  Target,
  Scale,
  RefreshCw,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Tag,
  Store,
  Truck,
  Coffee,
  ShoppingBag,
  Award
} from 'lucide-react';
import { CupSpec, Currency, InvoiceMetadata, ThemeSettings, OrderItem, DateTimeSettings } from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS, formatCustomDate } from '../utils/dateTime';
import { KsaProfitMarginAnalysis } from './KsaProfitMarginAnalysis';

interface Props {
  cups: CupSpec[];
  currency: Currency;
  metadata: InvoiceMetadata;
  themeSettings: ThemeSettings;
  dateTimeSettings?: DateTimeSettings;
  onApplyToMainOrder?: (items: OrderItem[]) => void;
  onBackToCalculator?: () => void;
  onOpenExportModal?: () => void;
}

type SalesSubTab = 'estimated_price' | 'profit_margin' | 'wholesale_tiers' | 'revenue_simulator' | 'price_list_export';

interface PricingOverrides {
  [cupId: string]: {
    customMarginPercent?: number;
    customSalePriceLocal?: number;
    useManualPrice?: boolean;
  };
}

export const SalesTab: React.FC<Props> = ({
  cups,
  currency,
  metadata,
  themeSettings,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS,
  onApplyToMainOrder,
  onBackToCalculator,
  onOpenExportModal,
}) => {
  // Main Sub-Tab State (Defaults to 'estimated_price' as requested)
  const [activeSubTab, setActiveSubTab] = useState<SalesSubTab>('estimated_price');

  // Global Margin / Markup Configuration
  const [globalMarginPercent, setGlobalMarginPercent] = useState<number>(30); // Default 30% gross profit margin
  const [vatRatePercent, setVatRatePercent] = useState<number>(15); // Default 15% VAT (KSA Standard)
  const [includeVatInDisplay, setIncludeVatInDisplay] = useState<boolean>(false); // Excl. VAT vs Incl. VAT toggle
  
  // Landed Cost Additional Overheads (Customs, Clearance, Trucking)
  const [customsDutyPercent, setCustomsDutyPercent] = useState<number>(5.0); // 5% GCC Paper Product Tariff
  const [clearanceAndTruckingUsdPerCbm, setClearanceAndTruckingUsdPerCbm] = useState<number>(25.0); // $25/CBM local clearance
  const [inlandHandlingUsdPerCarton, setInlandHandlingUsdPerCarton] = useState<number>(0.35); // $0.35/carton warehouse handling

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterChannel, setFilterChannel] = useState<'all' | 'wholesale' | 'horeca' | 'retail' | 'custom'>('all');

  // Per-Cup Overrides (Custom margin or manual price entry)
  const [cupOverrides, setCupOverrides] = useState<PricingOverrides>({});

  // Single Cup Detail Modal / Inspector
  const [inspectCupId, setInspectCupId] = useState<string | null>(null);

  // Copy & Export feedback states
  const [copiedState, setCopiedState] = useState<boolean>(false);
  const [quickToast, setQuickToast] = useState<string | null>(null);

  // Volume Tier Settings
  const [tier1PremiumPercent, setTier1PremiumPercent] = useState<number>(12); // Small orders (1-10 ctns)
  const [tier2DiscountPercent, setTier2DiscountPercent] = useState<number>(0); // Standard wholesale (11-50 ctns)
  const [tier3DiscountPercent, setTier3DiscountPercent] = useState<number>(6); // Medium chain (51-200 ctns)
  const [tier4DiscountPercent, setTier4DiscountPercent] = useState<number>(12); // Master distributor (200+ ctns)

  // Simulation order quantities (Defaults to 50k for each cup size)
  const [simQuantities, setSimQuantities] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    cups.forEach((cup) => {
      init[cup.id] = 50000;
    });
    return init;
  });

  const showToast = (msg: string) => {
    setQuickToast(msg);
    setTimeout(() => {
      setQuickToast(null);
    }, 3000);
  };

  // Preset Channel Margin Applier
  const handleApplyPresetChannel = (margin: number, label: string) => {
    setGlobalMarginPercent(margin);
    // Reset individual custom margins so global applies cleanly
    setCupOverrides({});
    showToast(`Applied ${label} preset: ${margin}% target margin to all cup sizes.`);
  };

  // Base Calculation Engine for every Cup Size
  const calculatedPrices = useMemo(() => {
    const rate = currency.rate;
    const oceanFreightRatePerCbm = metadata.shipping.seaFreightRatePerCbmUsd;

    return cups.map((cup) => {
      // 1. Base Factory Cost (FOB China)
      const fobUnitCostUsd = cup.unitPriceUsd;
      const fobUnitCostLocal = fobUnitCostUsd * rate;
      const fobCartonCostUsd = fobUnitCostUsd * cup.pcsPerCarton;
      const fobCartonCostLocal = fobCartonCostUsd * rate;

      // 2. Freight Allocation (Per 50k -> Per Unit -> Per Carton)
      // CBM per unit = (cbmPer50k / 50000)
      const cbmPerUnit = cup.cbmPer50k / 50000;
      const cbmPerCarton = cbmPerUnit * cup.pcsPerCarton;
      
      const oceanFreightUnitUsd = cbmPerUnit * oceanFreightRatePerCbm;
      const oceanFreightUnitLocal = oceanFreightUnitUsd * rate;
      const oceanFreightCartonUsd = oceanFreightUnitUsd * cup.pcsPerCarton;
      const oceanFreightCartonLocal = oceanFreightCartonUsd * rate;

      // 3. Customs Duty (5% on CIF: FOB + Freight)
      const cifUnitUsd = fobUnitCostUsd + oceanFreightUnitUsd;
      const customsDutyUnitUsd = cifUnitUsd * (customsDutyPercent / 100);
      const customsDutyUnitLocal = customsDutyUnitUsd * rate;

      // 4. Local Clearance & Inland Trucking Allocation ($25/CBM)
      const localClearanceUnitUsd = cbmPerUnit * clearanceAndTruckingUsdPerCbm;
      const localClearanceUnitLocal = localClearanceUnitUsd * rate;

      // 5. Inland Handling per Carton ($0.35/carton)
      const inlandHandlingUnitUsd = inlandHandlingUsdPerCarton / cup.pcsPerCarton;
      const inlandHandlingUnitLocal = inlandHandlingUnitUsd * rate;

      // 6. TRUE TOTAL LANDED UNIT COST (COGS)
      const trueLandedUnitCostUsd = 
        fobUnitCostUsd + 
        oceanFreightUnitUsd + 
        customsDutyUnitUsd + 
        localClearanceUnitUsd + 
        inlandHandlingUnitUsd;
      
      const trueLandedUnitCostLocal = trueLandedUnitCostUsd * rate;
      const trueLandedCartonCostUsd = trueLandedUnitCostUsd * cup.pcsPerCarton;
      const trueLandedCartonCostLocal = trueLandedUnitCostLocal * cup.pcsPerCarton;

      // 7. Active Margin & Estimated Sale Price Determination
      const override = cupOverrides[cup.id];
      let activeMargin = globalMarginPercent;
      let estimatedNetSalePriceLocal = 0;
      let estimatedNetSalePriceUsd = 0;

      if (override?.useManualPrice && override.customSalePriceLocal && override.customSalePriceLocal > 0) {
        // Manual price entered by user -> Derive resulting margin
        estimatedNetSalePriceLocal = override.customSalePriceLocal;
        estimatedNetSalePriceUsd = estimatedNetSalePriceLocal / rate;
        if (estimatedNetSalePriceLocal > 0) {
          activeMargin = ((estimatedNetSalePriceLocal - trueLandedUnitCostLocal) / estimatedNetSalePriceLocal) * 100;
        }
      } else {
        if (override?.customMarginPercent !== undefined) {
          activeMargin = override.customMarginPercent;
        }
        // Formula: Sale Price = Landed Cost / (1 - (Margin% / 100))
        const marginFactor = Math.max(0.01, 1 - (activeMargin / 100));
        estimatedNetSalePriceLocal = trueLandedUnitCostLocal / marginFactor;
        estimatedNetSalePriceUsd = trueLandedUnitCostUsd / marginFactor;
      }

      // 8. Carton & Sleeve / Pack Pricing
      const estimatedNetCartonPriceLocal = estimatedNetSalePriceLocal * cup.pcsPerCarton;
      const estimatedNetCartonPriceUsd = estimatedNetSalePriceUsd * cup.pcsPerCarton;

      // Sleeve / Pack (Standard 50 cups/pack)
      const pcsPerPack = 50;
      const estimatedNetPackPriceLocal = estimatedNetSalePriceLocal * pcsPerPack;
      const estimatedNetPackPriceUsd = estimatedNetSalePriceUsd * pcsPerPack;

      // 9. VAT (e.g. 15%)
      const vatAmountUnitLocal = estimatedNetSalePriceLocal * (vatRatePercent / 100);
      const estimatedGrossSalePriceLocal = estimatedNetSalePriceLocal + vatAmountUnitLocal;
      const estimatedGrossCartonPriceLocal = estimatedNetCartonPriceLocal * (1 + vatRatePercent / 100);
      const estimatedGrossPackPriceLocal = estimatedNetPackPriceLocal * (1 + vatRatePercent / 100);

      // 10. Profits & Markup
      const unitGrossProfitLocal = estimatedNetSalePriceLocal - trueLandedUnitCostLocal;
      const unitGrossProfitUsd = estimatedNetSalePriceUsd - trueLandedUnitCostUsd;
      const cartonGrossProfitLocal = unitGrossProfitLocal * cup.pcsPerCarton;
      const cartonGrossProfitUsd = unitGrossProfitUsd * cup.pcsPerCarton;
      const volume50kGrossProfitLocal = unitGrossProfitLocal * 50000;
      const volume50kGrossProfitUsd = unitGrossProfitUsd * 50000;

      // Markup % = (Profit / Cost) * 100
      const markupPercent = trueLandedUnitCostLocal > 0 ? (unitGrossProfitLocal / trueLandedUnitCostLocal) * 100 : 0;

      // Volume Tiers (Prices per carton)
      const tier1CartonPriceLocal = estimatedNetCartonPriceLocal * (1 + tier1PremiumPercent / 100);
      const tier2CartonPriceLocal = estimatedNetCartonPriceLocal * (1 - tier2DiscountPercent / 100);
      const tier3CartonPriceLocal = estimatedNetCartonPriceLocal * (1 - tier3DiscountPercent / 100);
      const tier4CartonPriceLocal = estimatedNetCartonPriceLocal * (1 - tier4DiscountPercent / 100);

      const tier1UnitLocal = tier1CartonPriceLocal / cup.pcsPerCarton;
      const tier2UnitLocal = tier2CartonPriceLocal / cup.pcsPerCarton;
      const tier3UnitLocal = tier3CartonPriceLocal / cup.pcsPerCarton;
      const tier4UnitLocal = tier4CartonPriceLocal / cup.pcsPerCarton;

      return {
        cup,
        // Base costs
        fobUnitCostUsd,
        fobUnitCostLocal,
        fobCartonCostUsd,
        fobCartonCostLocal,
        // Freight & clearance
        oceanFreightUnitUsd,
        oceanFreightUnitLocal,
        customsDutyUnitUsd,
        customsDutyUnitLocal,
        localClearanceUnitUsd,
        localClearanceUnitLocal,
        inlandHandlingUnitUsd,
        inlandHandlingUnitLocal,
        // Total landed
        trueLandedUnitCostUsd,
        trueLandedUnitCostLocal,
        trueLandedCartonCostUsd,
        trueLandedCartonCostLocal,
        // Selling prices
        activeMargin,
        markupPercent,
        estimatedNetSalePriceUsd,
        estimatedNetSalePriceLocal,
        estimatedNetCartonPriceUsd,
        estimatedNetCartonPriceLocal,
        estimatedNetPackPriceUsd,
        estimatedNetPackPriceLocal,
        estimatedGrossSalePriceLocal,
        estimatedGrossCartonPriceLocal,
        estimatedGrossPackPriceLocal,
        // Profits
        unitGrossProfitUsd,
        unitGrossProfitLocal,
        cartonGrossProfitUsd,
        cartonGrossProfitLocal,
        volume50kGrossProfitUsd,
        volume50kGrossProfitLocal,
        // Volume Tiers
        tier1CartonPriceLocal,
        tier2CartonPriceLocal,
        tier3CartonPriceLocal,
        tier4CartonPriceLocal,
        tier1UnitLocal,
        tier2UnitLocal,
        tier3UnitLocal,
        tier4UnitLocal,
        isCustomPrice: !!override?.useManualPrice,
      };
    });
  }, [
    cups,
    currency.rate,
    metadata.shipping.seaFreightRatePerCbmUsd,
    customsDutyPercent,
    clearanceAndTruckingUsdPerCbm,
    inlandHandlingUsdPerCarton,
    globalMarginPercent,
    vatRatePercent,
    cupOverrides,
    tier1PremiumPercent,
    tier2DiscountPercent,
    tier3DiscountPercent,
    tier4DiscountPercent,
  ]);

  // Filtered Cups for Search
  const filteredCalculatedPrices = useMemo(() => {
    return calculatedPrices.filter((item) => {
      const matchSearch =
        item.cup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.cup.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.cup.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.cup.paperGsm.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });
  }, [calculatedPrices, searchQuery]);

  // Overall Catalog Statistics
  const catalogStats = useMemo(() => {
    if (calculatedPrices.length === 0) return { avgMargin: 0, avgMarkup: 0, total50kProfitLocal: 0 };
    const avgMargin =
      calculatedPrices.reduce((sum, p) => sum + p.activeMargin, 0) / calculatedPrices.length;
    const avgMarkup =
      calculatedPrices.reduce((sum, p) => sum + p.markupPercent, 0) / calculatedPrices.length;
    const total50kProfitLocal = calculatedPrices.reduce((sum, p) => sum + p.volume50kGrossProfitLocal, 0);
    const total50kProfitUsd = calculatedPrices.reduce((sum, p) => sum + p.volume50kGrossProfitUsd, 0);

    return {
      avgMargin,
      avgMarkup,
      total50kProfitLocal,
      total50kProfitUsd,
    };
  }, [calculatedPrices]);

  // Revenue & Order ROI Simulation (based on active simQuantities)
  const simulationMetrics = useMemo(() => {
    let totalRevenueLocal = 0;
    let totalCogsLocal = 0;
    let totalQuantity = 0;
    let totalCartons = 0;
    let totalCbm = 0;

    calculatedPrices.forEach((calc) => {
      const qty = simQuantities[calc.cup.id] || 0;
      if (qty > 0) {
        const ctns = Math.ceil(qty / calc.cup.pcsPerCarton);
        const cbm = (qty / 50000) * calc.cup.cbmPer50k;
        const revenue = qty * calc.estimatedNetSalePriceLocal;
        const cogs = qty * calc.trueLandedUnitCostLocal;

        totalRevenueLocal += revenue;
        totalCogsLocal += cogs;
        totalQuantity += qty;
        totalCartons += ctns;
        totalCbm += cbm;
      }
    });

    const totalGrossProfitLocal = totalRevenueLocal - totalCogsLocal;
    const overallMarginPercent = totalRevenueLocal > 0 ? (totalGrossProfitLocal / totalRevenueLocal) * 100 : 0;
    const overallRoiPercent = totalCogsLocal > 0 ? (totalGrossProfitLocal / totalCogsLocal) * 100 : 0;
    const vatAmountLocal = totalRevenueLocal * (vatRatePercent / 100);
    const totalRevenueWithVatLocal = totalRevenueLocal + vatAmountLocal;

    return {
      totalQuantity,
      totalCartons,
      totalCbm,
      totalRevenueLocal,
      totalCogsLocal,
      totalGrossProfitLocal,
      overallMarginPercent,
      overallRoiPercent,
      vatAmountLocal,
      totalRevenueWithVatLocal,
      container20ftUtil: (totalCbm / 28) * 100,
      container40hqUtil: (totalCbm / 68) * 100,
    };
  }, [calculatedPrices, simQuantities, vatRatePercent]);

  // Margin Health Color Helper
  const getMarginBadge = (margin: number) => {
    if (margin >= 35) {
      return {
        bg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
        label: 'High Margin',
        icon: Sparkles,
      };
    }
    if (margin >= 25) {
      return {
        bg: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800',
        label: 'Healthy Margin',
        icon: CheckCircle2,
      };
    }
    if (margin >= 15) {
      return {
        bg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800',
        label: 'Moderate / Bulk',
        icon: Info,
      };
    }
    return {
      bg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800',
      label: 'Low / Risk',
      icon: AlertTriangle,
    };
  };

  // Handlers for individual cup margin/price changes
  const handleUpdateCupMargin = (cupId: string, margin: number) => {
    setCupOverrides((prev) => ({
      ...prev,
      [cupId]: {
        ...prev[cupId],
        customMarginPercent: margin,
        useManualPrice: false,
      },
    }));
  };

  const handleUpdateCupManualPrice = (cupId: string, priceLocal: number) => {
    setCupOverrides((prev) => ({
      ...prev,
      [cupId]: {
        ...prev[cupId],
        customSalePriceLocal: priceLocal,
        useManualPrice: true,
      },
    }));
  };

  const handleResetCupOverride = (cupId: string) => {
    setCupOverrides((prev) => {
      const copy = { ...prev };
      delete copy[cupId];
      return copy;
    });
    showToast(`Reset price to standard ${globalMarginPercent}% margin.`);
  };

  const handleResetAllOverrides = () => {
    setCupOverrides({});
    showToast(`Reset all cup prices to global ${globalMarginPercent}% margin.`);
  };

  // Batch Rounding Tools (.00, .05, .50, .95, .99)
  const handleBatchRoundPrices = (rule: 'neat' | 'cents95' | 'cents99') => {
    const newOverrides: PricingOverrides = {};
    calculatedPrices.forEach((p) => {
      let roundedCarton = p.estimatedNetCartonPriceLocal;
      if (rule === 'neat') {
        roundedCarton = Math.ceil(roundedCarton);
      } else if (rule === 'cents95') {
        roundedCarton = Math.floor(roundedCarton) + 0.95;
      } else if (rule === 'cents99') {
        roundedCarton = Math.floor(roundedCarton) + 0.99;
      }
      const roundedUnit = roundedCarton / p.cup.pcsPerCarton;
      newOverrides[p.cup.id] = {
        customSalePriceLocal: roundedUnit,
        useManualPrice: true,
      };
    });
    setCupOverrides(newOverrides);
    showToast(`Batch rounded all carton prices according to ${rule} formula.`);
  };

  // CSV Export for Sales Price List
  const handleExportSalesPriceListCsv = () => {
    const headers = [
      'Cup Size ID',
      'Cup Specification',
      'Paper GSM',
      'Capacity (ML)',
      'Pcs / Carton',
      'Factory FOB Cost (USD)',
      'Landed Unit Cost (USD)',
      `Landed Unit Cost (${currency.code})`,
      `Landed Carton Cost (${currency.code})`,
      'Gross Margin (%)',
      'Markup (%)',
      `Estimated Sale Price Excl. VAT (${currency.code}/Unit)`,
      `Estimated Sale Price Incl. VAT (${currency.code}/Unit)`,
      `Estimated Carton Price Excl. VAT (${currency.code}/Carton)`,
      `Estimated Carton Price Incl. VAT (${currency.code}/Carton)`,
      `Estimated Pack Price 50pcs (${currency.code})`,
      `Gross Profit / Carton (${currency.code})`,
      `Gross Profit / 50k Volume (${currency.code})`,
      `Tier 1 Price 1-10 Ctns (${currency.code}/Ctn)`,
      `Tier 2 Price 11-50 Ctns (${currency.code}/Ctn)`,
      `Tier 3 Price 51-200 Ctns (${currency.code}/Ctn)`,
      `Tier 4 Price 200+ Ctns (${currency.code}/Ctn)`,
    ];

    const rows = calculatedPrices.map((p) => [
      p.cup.id,
      `"${p.cup.name}"`,
      `"${p.cup.paperGsm}"`,
      p.cup.capacityMl,
      p.cup.pcsPerCarton,
      p.fobUnitCostUsd.toFixed(4),
      p.trueLandedUnitCostUsd.toFixed(4),
      p.trueLandedUnitCostLocal.toFixed(4),
      p.trueLandedCartonCostLocal.toFixed(2),
      p.activeMargin.toFixed(1),
      p.markupPercent.toFixed(1),
      p.estimatedNetSalePriceLocal.toFixed(4),
      p.estimatedGrossSalePriceLocal.toFixed(4),
      p.estimatedNetCartonPriceLocal.toFixed(2),
      p.estimatedGrossCartonPriceLocal.toFixed(2),
      p.estimatedNetPackPriceLocal.toFixed(2),
      p.cartonGrossProfitLocal.toFixed(2),
      p.volume50kGrossProfitLocal.toFixed(2),
      p.tier1CartonPriceLocal.toFixed(2),
      p.tier2CartonPriceLocal.toFixed(2),
      p.tier3CartonPriceLocal.toFixed(2),
      p.tier4CartonPriceLocal.toFixed(2),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `optima_sales_price_list_${currency.code}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported Wholesale Sales Price List to CSV successfully.');
  };

  // Copy Price List to Clipboard (Clean Markdown / Plain Table)
  const handleCopyPriceListTable = () => {
    const lines = [
      `OPTIMA ARABIA - ESTIMATED WHOLESALE PRICE LIST (${currency.code})`,
      `Date: ${formatCustomDate(new Date().toISOString(), dateTimeSettings)} | VAT: ${vatRatePercent}%`,
      `-----------------------------------------------------------------------------------------`,
      `Size\tGSM\tPcs/Ctn\tLanded/Ctn\tNet Sale/Unit\tNet Sale/Ctn\tIncl. VAT/Ctn\tMargin`,
    ];

    calculatedPrices.forEach((p) => {
      lines.push(
        `${p.cup.id.toUpperCase()}\t${p.cup.paperGsm}\t${p.cup.pcsPerCarton}\t${p.trueLandedCartonCostLocal.toFixed(2)}\t${p.estimatedNetSalePriceLocal.toFixed(4)}\t${p.estimatedNetCartonPriceLocal.toFixed(2)}\t${p.estimatedGrossCartonPriceLocal.toFixed(2)}\t${p.activeMargin.toFixed(1)}%`
      );
    });

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 3000);
    showToast('Copied formatted Price List to clipboard.');
  };

  const inspectedPriceItem = useMemo(() => {
    if (!inspectCupId) return null;
    return calculatedPrices.find((p) => p.cup.id === inspectCupId) || null;
  }, [calculatedPrices, inspectCupId]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {quickToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl border border-blue-500/30 flex items-center space-x-2 text-xs font-bold animate-in slide-in-from-bottom-3">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>{quickToast}</span>
        </div>
      )}

      {/* Top Hero Banner & Navigation Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Sales & Commercial Pricing Intelligence
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  Live Engine
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Calculate estimated selling prices, profit margins, volume discount tiers, and wholesale quotes in{' '}
                <strong className="text-blue-600 dark:text-blue-400">{currency.code} ({currency.symbol})</strong>.
              </p>
            </div>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex items-center space-x-2 sm:space-x-3 overflow-x-auto pb-1 sm:pb-0">
            <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Catalog Avg Margin</div>
              <div className="text-sm font-black text-blue-600 dark:text-blue-400 font-mono">
                {catalogStats.avgMargin.toFixed(1)}%
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Avg Markup on Cost</div>
              <div className="text-sm font-black text-indigo-600 dark:text-indigo-400 font-mono">
                {catalogStats.avgMarkup.toFixed(1)}%
              </div>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2 rounded-xl text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                50k/Size Full Profit
              </div>
              <div className="text-sm font-black text-emerald-800 dark:text-emerald-300 font-mono">
                {formatCurrency(catalogStats.total50kProfitLocal, currency)}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex items-center space-x-2 pt-4 overflow-x-auto">
          <button
            type="button"
            id="subtab-estimated-price-btn"
            onClick={() => setActiveSubTab('estimated_price')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer whitespace-nowrap ${
              activeSubTab === 'estimated_price'
                ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Estimated Sale Price</span>
          </button>

          <button
            type="button"
            id="subtab-profit-margin-btn"
            onClick={() => setActiveSubTab('profit_margin')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer whitespace-nowrap ${
              activeSubTab === 'profit_margin'
                ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Profit Margin (5-Yr KSA Report)</span>
          </button>

          <button
            type="button"
            id="subtab-wholesale-tiers-btn"
            onClick={() => setActiveSubTab('wholesale_tiers')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer whitespace-nowrap ${
              activeSubTab === 'wholesale_tiers'
                ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Wholesale Volume Tiers</span>
          </button>

          <button
            type="button"
            id="subtab-revenue-simulator-btn"
            onClick={() => setActiveSubTab('revenue_simulator')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer whitespace-nowrap ${
              activeSubTab === 'revenue_simulator'
                ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Profit & Order ROI Simulator</span>
          </button>

          <button
            type="button"
            id="subtab-price-list-export-btn"
            onClick={() => setActiveSubTab('price_list_export')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer whitespace-nowrap ${
              activeSubTab === 'price_list_export'
                ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Price List & Export</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: ESTIMATED SALE PRICE (CORE REQUEST) */}
      {/* ========================================================================= */}
      {activeSubTab === 'estimated_price' && (
        <div className="space-y-6">
          {/* Controls Bar: Target Margin Presets + Landed Cost Parameters */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-blue-600" />
                  <span>Target Margin & Commercial Channel Presets</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select a sales distribution channel or adjust the target gross profit margin slider to recalculate all estimated selling prices.
                </p>
              </div>

              {/* Reset overrides button */}
              {Object.keys(cupOverrides).length > 0 && (
                <button
                  type="button"
                  onClick={handleResetAllOverrides}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer self-start md:self-auto transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Custom Overrides ({Object.keys(cupOverrides).length})</span>
                </button>
              )}
            </div>

            {/* Sales Channel Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => handleApplyPresetChannel(18, 'Direct B2B Wholesale')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  globalMarginPercent === 18 && Object.keys(cupOverrides).length === 0
                    ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-1.5 font-black text-xs text-blue-700 dark:text-blue-300">
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>B2B Wholesale</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                  18% Target Margin
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                  High volume, container traders
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleApplyPresetChannel(32, 'HoReCa / Cafe Supply')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  globalMarginPercent === 32 && Object.keys(cupOverrides).length === 0
                    ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-1.5 font-black text-xs text-indigo-700 dark:text-indigo-300">
                  <Coffee className="w-3.5 h-3.5 shrink-0" />
                  <span>HoReCa / Cafes</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                  32% Target Margin
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Specialty roasteries & coffee shops
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleApplyPresetChannel(48, 'Retail Distribution')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  globalMarginPercent === 48 && Object.keys(cupOverrides).length === 0
                    ? 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-1.5 font-black text-xs text-emerald-700 dark:text-emerald-300">
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span>Retail Distribution</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                  48% Target Margin
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Supermarkets & Cash & Carry
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleApplyPresetChannel(58, 'Custom Private Label')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  globalMarginPercent === 58 && Object.keys(cupOverrides).length === 0
                    ? 'border-amber-600 bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-2 ring-amber-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-1.5 font-black text-xs text-amber-700 dark:text-amber-300">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>Custom Logo Print</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                  58% Target Margin
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Custom branding & urgent dispatch
                </div>
              </button>
            </div>

            {/* Slider & Secondary Parameters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Margin Slider */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Global Gross Margin:
                  </span>
                  <span className="font-black text-sm text-blue-600 dark:text-blue-400 font-mono">
                    {globalMarginPercent}% (Markup: {((globalMarginPercent / (100 - globalMarginPercent)) * 100).toFixed(1)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="75"
                  step="1"
                  value={globalMarginPercent}
                  onChange={(e) => {
                    setGlobalMarginPercent(Number(e.target.value));
                    setCupOverrides({});
                  }}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                  <span>5% (Cost Plus)</span>
                  <span>30% (Standard)</span>
                  <span>75% (High End)</span>
                </div>
              </div>

              {/* VAT & Tax Toggle */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    VAT / Tax Rate (%):
                  </span>
                  <div className="flex items-center space-x-1.5">
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="1"
                      value={vatRatePercent}
                      onChange={(e) => setVatRatePercent(Number(e.target.value))}
                      className="w-14 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-right focus:outline-none focus:border-blue-600"
                    />
                    <span className="text-xs font-bold text-slate-500">%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    Display Prices:
                  </span>
                  <div className="flex items-center bg-slate-200 dark:bg-slate-700 p-0.5 rounded-lg text-[10px] font-black uppercase">
                    <button
                      type="button"
                      onClick={() => setIncludeVatInDisplay(false)}
                      className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                        !includeVatInDisplay ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Excl. VAT
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeVatInDisplay(true)}
                      className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                        includeVatInDisplay ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Incl. {vatRatePercent}% VAT
                    </button>
                  </div>
                </div>
              </div>

              {/* Batch Price Rounder */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                  Quick Commercial Rounding:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleBatchRoundPrices('neat')}
                    className="px-2 py-1 bg-white dark:bg-slate-900 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 cursor-pointer shadow-2xs text-center"
                    title="Round up to nearest whole integer carton price"
                  >
                    .00 Neat
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBatchRoundPrices('cents95')}
                    className="px-2 py-1 bg-white dark:bg-slate-900 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 cursor-pointer shadow-2xs text-center"
                    title="Format prices ending in .95"
                  >
                    .95 Retail
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBatchRoundPrices('cents99')}
                    className="px-2 py-1 bg-white dark:bg-slate-900 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 cursor-pointer shadow-2xs text-center"
                    title="Format prices ending in .99"
                  >
                    .99 Retail
                  </button>
                </div>
              </div>
            </div>

            {/* Collapsible Overheads Accordeon (Customs Duty & Clearance details) */}
            <div className="text-[11px] bg-blue-50/60 dark:bg-blue-950/20 p-2.5 rounded-xl border border-blue-100 dark:border-blue-900/40 flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
              <div className="flex items-center space-x-2">
                <Ship className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>
                  Landed cost basis: Ocean Freight <strong>${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM</strong> + Customs Tariff <strong>{customsDutyPercent}%</strong> + Port Handling <strong>${clearanceAndTruckingUsdPerCbm}/CBM</strong>.
                </span>
              </div>
              <span className="font-bold text-blue-900 dark:text-blue-300 font-mono">
                FX Rate: 1 USD = {currency.rate} {currency.code}
              </span>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search cup size, GSM, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-600 shadow-2xs"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleCopyPriceListTable}
                className="px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-2xs transition-colors"
                title="Copy formatted price list table"
              >
                {copiedState ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedState ? 'Copied' : 'Copy Table'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportSalesPriceListCsv}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer shadow-md transition-all active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Sales CSV</span>
              </button>
            </div>
          </div>

          {/* MAIN PRICING CARDS / GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCalculatedPrices.map((item) => {
              const badge = getMarginBadge(item.activeMargin);
              const BadgeIcon = badge.icon;
              const isOverridden = !!cupOverrides[item.cup.id];

              return (
                <div
                  key={item.cup.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-200 p-5 shadow-sm hover:shadow-md flex flex-col justify-between space-y-4 ${
                    isOverridden
                      ? 'border-blue-500/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {/* Card Header: Size, GSM, Margin Badge */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-0.5 rounded-lg text-xs font-black uppercase bg-blue-900 text-white dark:bg-blue-600">
                            {item.cup.id.toUpperCase()}
                          </span>
                          <h4 className="font-black text-sm text-slate-900 dark:text-white">
                            {item.cup.name}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                          {item.cup.paperGsm} • {item.cup.capacityMl}ml • {item.cup.pcsPerCarton.toLocaleString()} pcs/ctn
                        </p>
                      </div>

                      <div
                        className={`px-2 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center space-x-1 shrink-0 ${badge.bg}`}
                      >
                        <BadgeIcon className="w-3 h-3" />
                        <span>{item.activeMargin.toFixed(1)}%</span>
                      </div>
                    </div>

                    {/* Cost Foundation Bar */}
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] mb-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          FOB Factory Cost
                        </span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {formatUsd(item.fobUnitCostUsd, { isUnit: true })} / cup
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          True Landed Cost (COGS)
                        </span>
                        <span className="font-mono font-black text-slate-900 dark:text-white">
                          {formatCurrency(item.trueLandedUnitCostLocal, currency, { isUnit: true })}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          ({formatCurrency(item.trueLandedCartonCostLocal, currency)} / ctn)
                        </span>
                      </div>
                    </div>

                    {/* HERO ESTIMATED SELLING PRICE SECTION */}
                    <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-xl p-3.5 shadow-md space-y-2">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-200">
                          {includeVatInDisplay ? `Estimated Sale Price (Incl. ${vatRatePercent}% VAT)` : 'Estimated Sale Price (Excl. VAT)'}
                        </span>
                        {isOverridden && (
                          <span className="text-[9px] font-bold bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded font-mono">
                            Custom Price
                          </span>
                        )}
                      </div>

                      {/* Primary Price: Per Carton and Per Cup */}
                      <div className="flex items-baseline justify-between">
                        <div>
                          <div className="text-2xl font-black font-mono tracking-tight text-white">
                            {formatCurrency(
                              includeVatInDisplay ? item.estimatedGrossCartonPriceLocal : item.estimatedNetCartonPriceLocal,
                              currency
                            )}
                          </div>
                          <span className="text-[10px] text-blue-200 font-bold uppercase">
                            Per Carton ({item.cup.pcsPerCarton.toLocaleString()} cups)
                          </span>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-black font-mono text-cyan-300">
                            {formatCurrency(
                              includeVatInDisplay ? item.estimatedGrossSalePriceLocal : item.estimatedNetSalePriceLocal,
                              currency,
                              { isUnit: true }
                            )}
                          </div>
                          <span className="text-[10px] text-blue-200 font-bold uppercase">
                            Per Single Cup
                          </span>
                        </div>
                      </div>

                      {/* Retail pack price */}
                      <div className="pt-1.5 border-t border-white/10 flex justify-between text-[11px] font-mono text-blue-200">
                        <span>Sleeve (50 cups):</span>
                        <strong className="text-white">
                          {formatCurrency(
                            includeVatInDisplay ? item.estimatedGrossPackPriceLocal : item.estimatedNetPackPriceLocal,
                            currency
                          )}
                        </strong>
                      </div>
                    </div>

                    {/* Profitability Breakdown */}
                    <div className="grid grid-cols-2 gap-2 pt-3 text-xs">
                      <div className="p-2 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50 rounded-xl">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block">
                          Profit / Carton
                        </span>
                        <span className="font-mono font-black text-emerald-800 dark:text-emerald-300 text-sm">
                          +{formatCurrency(item.cartonGrossProfitLocal, currency)}
                        </span>
                      </div>

                      <div className="p-2 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/50 rounded-xl">
                        <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-400 block">
                          Profit on 50k Pcs
                        </span>
                        <span className="font-mono font-black text-indigo-800 dark:text-indigo-300 text-sm">
                          +{formatCurrency(item.volume50kGrossProfitLocal, currency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Quick Price / Margin Adjuster */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        Adjust Price ({currency.code}/ctn):
                      </label>
                      {isOverridden ? (
                        <button
                          type="button"
                          onClick={() => handleResetCupOverride(item.cup.id)}
                          className="text-[10px] text-blue-600 hover:underline font-bold cursor-pointer"
                        >
                          Reset to {globalMarginPercent}%
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-mono">
                          Linked to {globalMarginPercent}%
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        step="0.5"
                        value={Number(item.estimatedNetCartonPriceLocal.toFixed(2))}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val > 0) {
                            handleUpdateCupManualPrice(item.cup.id, val / item.cup.pcsPerCarton);
                          }
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-black text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => setInspectCupId(item.cup.id)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-colors"
                        title="Inspect full cost waterfall diagram"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB: PROFIT MARGIN & 5-YEAR KSA ANALYSIS DOCUMENT */}
      {/* ========================================================================= */}
      {activeSubTab === 'profit_margin' && (
        <KsaProfitMarginAnalysis
          cups={cups}
          currency={currency}
          metadata={metadata}
          onApplyToMainOrder={onApplyToMainOrder}
          onNavigateToEstimatedPrice={() => setActiveSubTab('estimated_price')}
        />
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: WHOLESALE VOLUME TIERS MATRIX */}
      {/* ========================================================================= */}
      {activeSubTab === 'wholesale_tiers' && (
        <div className="space-y-6">
          {/* Tier Configuration Banner */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Wholesale & Volume Tier Discount Policy</span>
              </h3>
              <p className="text-xs text-slate-500">
                Structure your B2B sales pricing across order quantities to protect gross margins while offering attractive bulk discounts.
              </p>
            </div>

            {/* 4 Tier Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Tier 1 */}
              <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20">
                <span className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-400 block">
                  Tier 1: Sample & Small Trial
                </span>
                <div className="text-sm font-black text-slate-900 dark:text-white font-mono mt-0.5">
                  1 – 10 Cartons
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-amber-200/60 text-xs">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Price Adjustment:</span>
                  <div className="flex items-center space-x-1">
                    <input
                      type="number"
                      value={tier1PremiumPercent}
                      onChange={(e) => setTier1PremiumPercent(Number(e.target.value))}
                      className="w-12 text-right bg-white dark:bg-slate-900 border rounded px-1 py-0.5 text-xs font-mono font-bold"
                    />
                    <span className="font-bold text-amber-700">% Premium</span>
                  </div>
                </div>
              </div>

              {/* Tier 2 */}
              <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20">
                <span className="text-[10px] font-black uppercase text-blue-700 dark:text-blue-400 block">
                  Tier 2: Standard Wholesale
                </span>
                <div className="text-sm font-black text-slate-900 dark:text-white font-mono mt-0.5">
                  11 – 50 Cartons
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-blue-200/60 text-xs">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Standard Base:</span>
                  <span className="font-black text-blue-700 dark:text-blue-300 font-mono">0% (Base Price)</span>
                </div>
              </div>

              {/* Tier 3 */}
              <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20">
                <span className="text-[10px] font-black uppercase text-indigo-700 dark:text-indigo-400 block">
                  Tier 3: Chain & Roasteries
                </span>
                <div className="text-sm font-black text-slate-900 dark:text-white font-mono mt-0.5">
                  51 – 200 Cartons
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-indigo-200/60 text-xs">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Bulk Discount:</span>
                  <div className="flex items-center space-x-1">
                    <input
                      type="number"
                      value={tier3DiscountPercent}
                      onChange={(e) => setTier3DiscountPercent(Number(e.target.value))}
                      className="w-12 text-right bg-white dark:bg-slate-900 border rounded px-1 py-0.5 text-xs font-mono font-bold"
                    />
                    <span className="font-bold text-indigo-700">% Off</span>
                  </div>
                </div>
              </div>

              {/* Tier 4 */}
              <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20">
                <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 block">
                  Tier 4: Master Stockist / FCL
                </span>
                <div className="text-sm font-black text-slate-900 dark:text-white font-mono mt-0.5">
                  201+ Cartons (FCL)
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-emerald-200/60 text-xs">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Master Discount:</span>
                  <div className="flex items-center space-x-1">
                    <input
                      type="number"
                      value={tier4DiscountPercent}
                      onChange={(e) => setTier4DiscountPercent(Number(e.target.value))}
                      className="w-12 text-right bg-white dark:bg-slate-900 border rounded px-1 py-0.5 text-xs font-mono font-bold"
                    />
                    <span className="font-bold text-emerald-700">% Off</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Volume Tier Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h4 className="font-black text-xs uppercase tracking-wider text-slate-800 dark:text-white">
                Tiered Wholesale Matrix ({currency.code} / Carton Excl. VAT)
              </h4>
              <button
                type="button"
                onClick={handleExportSalesPriceListCsv}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Matrix CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Cup Size & Spec</th>
                    <th className="px-4 py-3">Pcs / Ctn</th>
                    <th className="px-4 py-3 text-right">Landed Cost</th>
                    <th className="px-4 py-3 text-right bg-amber-50/50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-300">
                      Tier 1 (1-10 Ctns)
                    </th>
                    <th className="px-4 py-3 text-right bg-blue-50/50 dark:bg-blue-950/20 text-blue-900 dark:text-blue-300 font-black">
                      Tier 2 (11-50 Ctns)
                    </th>
                    <th className="px-4 py-3 text-right bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-900 dark:text-indigo-300">
                      Tier 3 (51-200 Ctns)
                    </th>
                    <th className="px-4 py-3 text-right bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-300">
                      Tier 4 (201+ Ctns)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {calculatedPrices.map((p) => (
                    <tr key={p.cup.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-black text-slate-900 dark:text-white">
                          {p.cup.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {p.cup.paperGsm} • {p.cup.capacityMl}ml
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-600 dark:text-slate-400">
                        {p.cup.pcsPerCarton.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-500">
                        {formatCurrency(p.trueLandedCartonCostLocal, currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-50/30 dark:bg-amber-950/10">
                        {formatCurrency(p.tier1CartonPriceLocal, currency)}
                        <span className="text-[9px] text-slate-400 block font-normal">
                          ({formatCurrency(p.tier1UnitLocal, currency, { isUnit: true })}/cup)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-black text-blue-700 dark:text-blue-300 bg-blue-50/30 dark:bg-blue-950/10">
                        {formatCurrency(p.tier2CartonPriceLocal, currency)}
                        <span className="text-[9px] text-slate-400 block font-normal">
                          ({formatCurrency(p.tier2UnitLocal, currency, { isUnit: true })}/cup)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50/30 dark:bg-indigo-950/10">
                        {formatCurrency(p.tier3CartonPriceLocal, currency)}
                        <span className="text-[9px] text-slate-400 block font-normal">
                          ({formatCurrency(p.tier3UnitLocal, currency, { isUnit: true })}/cup)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10">
                        {formatCurrency(p.tier4CartonPriceLocal, currency)}
                        <span className="text-[9px] text-slate-400 block font-normal">
                          ({formatCurrency(p.tier4UnitLocal, currency, { isUnit: true })}/cup)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: REVENUE & ORDER ROI SIMULATOR */}
      {/* ========================================================================= */}
      {activeSubTab === 'revenue_simulator' && (
        <div className="space-y-6">
          {/* Top KPI Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                Total Projected Revenue
              </span>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
                {formatCurrency(simulationMetrics.totalRevenueLocal, currency)}
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Incl. VAT: {formatCurrency(simulationMetrics.totalRevenueWithVatLocal, currency)}
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                Total Landed COGS (Cost)
              </span>
              <div className="text-xl sm:text-2xl font-black text-slate-700 dark:text-slate-300 font-mono mt-1">
                {formatCurrency(simulationMetrics.totalCogsLocal, currency)}
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Factory FOB + Ocean Freight & Duties
              </span>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-950/30 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block">
                Total Net Profit
              </span>
              <div className="text-xl sm:text-2xl font-black text-emerald-900 dark:text-emerald-200 font-mono mt-1">
                +{formatCurrency(simulationMetrics.totalGrossProfitLocal, currency)}
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5 block font-bold">
                Margin: {simulationMetrics.overallMarginPercent.toFixed(1)}%
              </span>
            </div>

            <div className="bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-2xl border border-indigo-200 dark:border-indigo-800/60 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 dark:text-indigo-300 block">
                Return on Capital (ROI)
              </span>
              <div className="text-xl sm:text-2xl font-black text-indigo-900 dark:text-indigo-200 font-mono mt-1">
                {simulationMetrics.overallRoiPercent.toFixed(1)}% ROI
              </div>
              <span className="text-[10px] text-indigo-700 dark:text-indigo-400 mt-0.5 block">
                Volume: {simulationMetrics.totalQuantity.toLocaleString()} cups ({simulationMetrics.totalCbm.toFixed(2)} CBM)
              </span>
            </div>
          </div>

          {/* Interactive Simulation Quantity Editor */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="font-black text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-blue-600" />
                  <span>Simulate Order Quantities for Revenue Projection</span>
                </h4>
                <p className="text-xs text-slate-500">
                  Adjust order quantities for each cup size to test financial outcomes and profit generation.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    const preset: Record<string, number> = {};
                    cups.forEach((c) => (preset[c.id] = 50000));
                    setSimQuantities(preset);
                  }}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Set 50k Each (350k Benchmark)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const preset: Record<string, number> = {};
                    cups.forEach((c) => (preset[c.id] = 100000));
                    setSimQuantities(preset);
                  }}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Set 100k Each
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-2">
              {calculatedPrices.map((p) => {
                const qty = simQuantities[p.cup.id] || 0;
                const lineRevenue = qty * p.estimatedNetSalePriceLocal;
                const lineProfit = qty * p.unitGrossProfitLocal;

                return (
                  <div
                    key={p.cup.id}
                    className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-black text-slate-900 dark:text-white uppercase">
                        {p.cup.id} ({p.cup.name})
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {Math.ceil(qty / p.cup.pcsPerCarton)} ctns
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        step="1000"
                        value={qty}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setSimQuantities((prev) => ({ ...prev, [p.cup.id]: val }));
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 text-xs font-mono font-bold text-right focus:outline-none focus:border-blue-600"
                      />
                      <span className="text-xs font-bold text-slate-400">pcs</span>
                    </div>

                    <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700 flex justify-between text-[10px] font-mono">
                      <span className="text-slate-500">Sales: {formatCurrency(lineRevenue, currency)}</span>
                      <span className="font-bold text-emerald-600">+{formatCurrency(lineProfit, currency)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: PRICE LIST & QUOTATION SHEET EXPORT */}
      {/* ========================================================================= */}
      {activeSubTab === 'price_list_export' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
            {/* Header with Print / Export Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-black text-base uppercase tracking-wider text-slate-900 dark:text-white">
                  Official Wholesale Customer Price List Sheet
                </h3>
                <p className="text-xs text-slate-500">
                  Ready for customer distribution, trade tenders, and distributor onboarding.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleCopyPriceListTable}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Sheet</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportSalesPriceListCsv}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer shadow-md transition-all active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>

            {/* Printable Sheet Layout */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
              <div className="flex justify-between items-center text-xs border-b border-slate-200 dark:border-slate-700 pb-3">
                <div>
                  <span className="font-black uppercase tracking-widest text-slate-800 dark:text-white text-sm">
                    {metadata.supplier.name}
                  </span>
                  <p className="text-[11px] text-slate-500">Commercial Sales & Packaging Division</p>
                </div>
                <div className="text-right font-mono text-[11px] text-slate-500">
                  <div>Ref: PL-{metadata.invoiceNumber}</div>
                  <div>Issued: {formatCustomDate(new Date().toISOString(), dateTimeSettings)}</div>
                  <div>Currency: {currency.name} ({currency.code})</div>
                </div>
              </div>

              {/* Master Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] font-black uppercase text-slate-500 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="py-2.5 px-3">Item #</th>
                      <th className="py-2.5 px-3">Product Description</th>
                      <th className="py-2.5 px-3">Paper GSM</th>
                      <th className="py-2.5 px-3 text-center">Packaging</th>
                      <th className="py-2.5 px-3 text-right">Unit Price (Excl. VAT)</th>
                      <th className="py-2.5 px-3 text-right">Carton Price (Excl. VAT)</th>
                      <th className="py-2.5 px-3 text-right font-black text-blue-900 dark:text-blue-300">
                        Carton Price (Incl. {vatRatePercent}% VAT)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60 font-mono">
                    {calculatedPrices.map((p, idx) => (
                      <tr key={p.cup.id} className="hover:bg-white dark:hover:bg-slate-800/60">
                        <td className="py-2.5 px-3 font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-sans font-black text-slate-900 dark:text-white">
                          {p.cup.name}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 font-sans">{p.cup.paperGsm}</td>
                        <td className="py-2.5 px-3 text-center text-slate-600 dark:text-slate-400">
                          {p.cup.pcsPerCarton.toLocaleString()} pcs/ctn
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-700 dark:text-slate-300">
                          {formatCurrency(p.estimatedNetSalePriceLocal, currency, { isUnit: true })}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">
                          {formatCurrency(p.estimatedNetCartonPriceLocal, currency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-blue-900 dark:text-blue-300">
                          {formatCurrency(p.estimatedGrossCartonPriceLocal, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Commercial Terms & Policy Remarks */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-500 space-y-1">
                <p>• <strong>Payment Terms:</strong> 50% advance wire deposit upon Pro-Forma confirmation; 50% balance against Bill of Lading copy.</p>
                <p>• <strong>Delivery Lead Time:</strong> Approx 18-25 working days production + 20-30 days ocean transit to GCC ports.</p>
                <p>• <strong>Price Validity:</strong> 15 days from issue date subject to raw paperboard and ocean freight fluctuations.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SINGLE CUP FINANCIAL WATERFALL INSPECTOR */}
      {/* ========================================================================= */}
      {inspectedPriceItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-blue-100 dark:bg-blue-950 text-blue-600 rounded-xl">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider">
                    {inspectedPriceItem.cup.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Financial Cost-to-Price Waterfall ({currency.code})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectCupId(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Waterfall Breakdown */}
            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="text-slate-600 dark:text-slate-400">1. FOB Factory Unit Cost:</span>
                <span className="font-bold">{formatCurrency(inspectedPriceItem.fobUnitCostLocal, currency, { isUnit: true })}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="text-slate-600 dark:text-slate-400">2. Allocated Ocean Freight:</span>
                <span className="font-bold text-blue-600">+{formatCurrency(inspectedPriceItem.oceanFreightUnitLocal, currency, { isUnit: true })}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="text-slate-600 dark:text-slate-400">3. Customs Tariff ({customsDutyPercent}%):</span>
                <span className="font-bold text-blue-600">+{formatCurrency(inspectedPriceItem.customsDutyUnitLocal, currency, { isUnit: true })}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="text-slate-600 dark:text-slate-400">4. Local Clearance & Inland Trucking:</span>
                <span className="font-bold text-blue-600">+{formatCurrency(inspectedPriceItem.localClearanceUnitLocal, currency, { isUnit: true })}</span>
              </div>

              {/* Total Landed Cost */}
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-200 dark:bg-slate-700/80 font-black text-slate-900 dark:text-white text-xs">
                <span>TOTAL LANDED COGS:</span>
                <span>{formatCurrency(inspectedPriceItem.trueLandedUnitCostLocal, currency, { isUnit: true })}</span>
              </div>

              <div className="flex justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold">
                <span>5. Gross Profit Margin ({inspectedPriceItem.activeMargin.toFixed(1)}%):</span>
                <span>+{formatCurrency(inspectedPriceItem.unitGrossProfitLocal, currency, { isUnit: true })}</span>
              </div>

              {/* Net Estimated Sale Price */}
              <div className="flex justify-between p-2.5 rounded-xl bg-blue-900 text-white font-black text-sm">
                <span>ESTIMATED SALE PRICE (EXCL. VAT):</span>
                <span>{formatCurrency(inspectedPriceItem.estimatedNetSalePriceLocal, currency, { isUnit: true })}</span>
              </div>

              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <span className="text-slate-600 dark:text-slate-400">6. VAT ({vatRatePercent}%):</span>
                <span className="font-bold">+{formatCurrency(inspectedPriceItem.estimatedGrossSalePriceLocal - inspectedPriceItem.estimatedNetSalePriceLocal, currency, { isUnit: true })}</span>
              </div>

              {/* Final Gross Invoiced Price */}
              <div className="flex justify-between p-2.5 rounded-xl bg-indigo-950 text-indigo-200 font-black text-sm">
                <span>FINAL INVOICE PRICE (INCL. VAT):</span>
                <span className="text-cyan-300">{formatCurrency(inspectedPriceItem.estimatedGrossSalePriceLocal, currency, { isUnit: true })}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setInspectCupId(null)}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
