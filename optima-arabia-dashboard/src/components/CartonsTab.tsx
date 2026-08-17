import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Boxes, 
  Calculator, 
  Layers, 
  ArrowRight, 
  RotateCcw, 
  Truck, 
  Ship, 
  DollarSign, 
  Scale, 
  Maximize2, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight, 
  Plus, 
  Minus, 
  HelpCircle, 
  FileText, 
  Info,
  ShieldCheck,
  Check,
  Save,
  Bookmark
} from 'lucide-react';
import { CupSpec, Currency, InvoiceMetadata, ThemeSettings, OrderItem, DocumentType } from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { CupIllustration } from './CupIllustration';

interface Props {
  cups: CupSpec[];
  currency: Currency;
  metadata: InvoiceMetadata;
  themeSettings: ThemeSettings;
  onApplyToMainOrder: (items: OrderItem[]) => void;
  onOpenExportModal: () => void;
  onOpenSaveModal?: (type?: DocumentType) => void;
  onOpenChat?: () => void;
}

export const CartonsTab: React.FC<Props> = ({
  cups,
  currency,
  metadata,
  themeSettings,
  onApplyToMainOrder,
  onOpenExportModal,
  onOpenSaveModal,
  onOpenChat,
}) => {
  // Carton quantity state per cup ID (Default: 25 cartons each or proportional to 50k cups)
  const [cartonQuantities, setCartonQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    cups.forEach((cup) => {
      // 50,000 cups / pcsPerCarton = standard order cartons
      initial[cup.id] = Math.ceil(50000 / cup.pcsPerCarton);
    });
    return initial;
  });

  // Single size focus calculator state
  const [focusCupId, setFocusCupId] = useState<string>(cups[0]?.id || '3oz');
  const [singleFocusCartons, setSingleFocusCartons] = useState<number>(20);
  const [targetCupsInput, setTargetCupsInput] = useState<string>('50000');
  const [subTab, setSubTab] = useState<'matrix' | 'single' | 'guide'>('single');
  const [appliedNotification, setAppliedNotification] = useState<boolean>(false);

  // Active focus cup spec
  const focusCup = useMemo(() => {
    return cups.find((c) => c.id === focusCupId) || cups[0];
  }, [cups, focusCupId]);

  // Handle single carton count update
  const handleCartonQtyChange = (cupId: string, count: number) => {
    const safeCount = Math.max(0, Math.min(10000, Math.floor(count || 0)));
    setCartonQuantities((prev) => ({
      ...prev,
      [cupId]: safeCount,
    }));
  };

  // Adjust carton count with delta
  const handleAdjustCartons = (cupId: string, delta: number) => {
    setCartonQuantities((prev) => {
      const current = prev[cupId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [cupId]: next };
    });
  };

  // Calculate detailed totals across all carton quantities
  const orderSummary = useMemo(() => {
    let totalCartons = 0;
    let totalCups = 0;
    let totalCbm = 0;
    let totalWeightKg = 0;
    let totalSubtotalUsd = 0;

    const breakdown = cups.map((cup) => {
      const cartons = cartonQuantities[cup.id] || 0;
      const cupsCount = cartons * cup.pcsPerCarton;
      
      // CBM per carton calculated from carton dimensions in cm (L*W*H / 1,000,000)
      const cartonCbm = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
      const totalItemCbm = cartons * cartonCbm;
      
      const cartonWeight = cup.grossWeightKgPerCarton;
      const totalItemWeight = cartons * cartonWeight;
      
      const itemSubtotalUsd = cupsCount * cup.unitPriceUsd;
      const itemShippingUsd = totalItemCbm * metadata.shipping.seaFreightRatePerCbmUsd;
      const itemLandedUsd = itemSubtotalUsd + itemShippingUsd;

      totalCartons += cartons;
      totalCups += cupsCount;
      totalCbm += totalItemCbm;
      totalWeightKg += totalItemWeight;
      totalSubtotalUsd += itemSubtotalUsd;

      return {
        cup,
        cartons,
        cupsCount,
        cartonCbm,
        totalItemCbm,
        cartonWeight,
        totalItemWeight,
        pricePerCartonUsd: cup.pcsPerCarton * cup.unitPriceUsd,
        itemSubtotalUsd,
        itemShippingUsd,
        itemLandedUsd,
      };
    });

    const totalShippingUsd = totalCbm * metadata.shipping.seaFreightRatePerCbmUsd;
    const totalLandedUsd = totalSubtotalUsd + totalShippingUsd;

    const totalSubtotalLocal = totalSubtotalUsd * currency.rate;
    const totalShippingLocal = totalShippingUsd * currency.rate;
    const totalLandedLocal = totalLandedUsd * currency.rate;

    const unitLandedLocal = totalCups > 0 ? totalLandedLocal / totalCups : 0;
    const unitLandedUsd = totalCups > 0 ? totalLandedUsd / totalCups : 0;
    const cartonLandedLocal = totalCartons > 0 ? totalLandedLocal / totalCartons : 0;
    const cartonLandedUsd = totalCartons > 0 ? totalLandedUsd / totalCartons : 0;

    // Container utilization (20GP = 28 CBM, 40HQ = 68 CBM)
    const container20ftPercent = Math.min(100, (totalCbm / 28) * 100);
    const container40hqPercent = Math.min(100, (totalCbm / 68) * 100);

    return {
      breakdown,
      totalCartons,
      totalCups,
      totalCbm,
      totalWeightKg,
      totalSubtotalUsd,
      totalShippingUsd,
      totalLandedUsd,
      totalSubtotalLocal,
      totalShippingLocal,
      totalLandedLocal,
      unitLandedLocal,
      unitLandedUsd,
      cartonLandedLocal,
      cartonLandedUsd,
      container20ftPercent,
      container40hqPercent,
    };
  }, [cups, cartonQuantities, metadata.shipping.seaFreightRatePerCbmUsd, currency.rate]);

  // Single focus cup calculations
  const singleFocusSummary = useMemo(() => {
    if (!focusCup) return null;
    const cartons = singleFocusCartons;
    const totalCups = cartons * focusCup.pcsPerCarton;
    const singleCartonCbm = (focusCup.cartonDimensionsCm.length * focusCup.cartonDimensionsCm.width * focusCup.cartonDimensionsCm.height) / 1000000;
    const totalCbm = cartons * singleCartonCbm;
    const totalWeightKg = cartons * focusCup.grossWeightKgPerCarton;

    const subtotalUsd = totalCups * focusCup.unitPriceUsd;
    const shippingUsd = totalCbm * metadata.shipping.seaFreightRatePerCbmUsd;
    const landedUsd = subtotalUsd + shippingUsd;

    const subtotalLocal = subtotalUsd * currency.rate;
    const shippingLocal = shippingUsd * currency.rate;
    const landedLocal = landedUsd * currency.rate;

    const unitCostLocal = totalCups > 0 ? landedLocal / totalCups : 0;
    const unitCostUsd = totalCups > 0 ? landedUsd / totalCups : 0;
    const costPerCartonLocal = cartons > 0 ? landedLocal / cartons : 0;
    const costPerCartonUsd = cartons > 0 ? landedUsd / cartons : 0;

    // How many cartons to fill a 40HQ container of this single size?
    const maxCartonsIn40Hq = singleCartonCbm > 0 ? Math.floor(68 / singleCartonCbm) : 0;
    const maxCartonsIn20Gp = singleCartonCbm > 0 ? Math.floor(28 / singleCartonCbm) : 0;

    return {
      cartons,
      totalCups,
      singleCartonCbm,
      totalCbm,
      totalWeightKg,
      subtotalUsd,
      shippingUsd,
      landedUsd,
      subtotalLocal,
      shippingLocal,
      landedLocal,
      unitCostLocal,
      unitCostUsd,
      costPerCartonLocal,
      costPerCartonUsd,
      maxCartonsIn40Hq,
      maxCartonsIn20Gp,
      container40hqPercent: Math.min(100, (totalCbm / 68) * 100),
    };
  }, [focusCup, singleFocusCartons, metadata.shipping.seaFreightRatePerCbmUsd, currency.rate]);

  // Convert target cups input into cartons
  const handleTargetCupsCalculate = () => {
    const cupsNum = parseInt(targetCupsInput.replace(/,/g, ''), 10);
    if (!isNaN(cupsNum) && cupsNum > 0 && focusCup) {
      const calculatedCartons = Math.ceil(cupsNum / focusCup.pcsPerCarton);
      setSingleFocusCartons(calculatedCartons);
    }
  };

  // Push carton quantities into the main calculator order items
  const handleSyncWithMainOrder = () => {
    const orderItems: OrderItem[] = cups.map((cup) => {
      const cartons = cartonQuantities[cup.id] || 0;
      return {
        cupId: cup.id,
        quantity: cartons * cup.pcsPerCarton,
      };
    });

    onApplyToMainOrder(orderItems);
    setAppliedNotification(true);
    setTimeout(() => setAppliedNotification(false), 3000);
  };

  // Preset Configurations
  const handleApplyPreset = (type: '350k_mixed' | '20ft_fcl' | '40hq_fcl' | 'reset_zero') => {
    const next: Record<string, number> = {};

    if (type === '350k_mixed') {
      cups.forEach((cup) => {
        next[cup.id] = Math.ceil(50000 / cup.pcsPerCarton);
      });
    } else if (type === 'reset_zero') {
      cups.forEach((cup) => {
        next[cup.id] = 0;
      });
    } else if (type === '20ft_fcl') {
      // Divide ~28 CBM equally among available cups
      const targetCbmPerCup = 28 / cups.length;
      cups.forEach((cup) => {
        const cbm = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
        next[cup.id] = Math.max(1, Math.floor(targetCbmPerCup / cbm));
      });
    } else if (type === '40hq_fcl') {
      // Divide ~66 CBM equally among available cups
      const targetCbmPerCup = 66 / cups.length;
      cups.forEach((cup) => {
        const cbm = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
        next[cup.id] = Math.max(1, Math.floor(targetCbmPerCup / cbm));
      });
    }

    setCartonQuantities(next);
  };

  return (
    <div id="cartons-tab-container" className="space-y-6">
      {/* Top Title & Overview Bar */}
      <div 
        className="bg-slate-900 dark:bg-slate-900 rounded-xl p-5 shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
        style={{
          backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
          borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
        }}
      >
        <div className="flex items-start gap-3.5">
          <div 
            className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow shrink-0"
            style={{
              backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
            }}
          >
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                <Package className="w-4 h-4 text-blue-400" />
                <span>Cartons & Packaging Logistics Center</span>
              </span>
              <span className="bg-blue-950/90 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded font-mono border border-blue-800/80">
                Live Unit Economics
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Calculate total cup production, ocean freight volume in CBM, container loading capacity, and landed costs directly from master carton packing specifications.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenSaveModal && (
            <button
              type="button"
              id="cartons-save-invoice-draft-btn"
              onClick={() => onOpenSaveModal('packing')}
              className="h-9 px-3.5 bg-blue-900/90 hover:bg-blue-800 text-white font-bold text-xs rounded-lg border border-blue-700 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              <Bookmark className="w-3.5 h-3.5 text-blue-300" />
              <span>Save as Draft / Invoice</span>
            </button>
          )}

          <button
            type="button"
            id="sync-to-main-order-btn"
            onClick={handleSyncWithMainOrder}
            className="h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all shadow inline-flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
              color: themeSettings.mode === 'custom' ? themeSettings.customColors.primaryText : undefined,
            }}
          >
            {appliedNotification ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Synced to Cart!</span>
              </>
            ) : (
              <>
                <Layers className="w-3.5 h-3.5" />
                <span>Apply to Order</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="h-9 px-3.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg border border-slate-700 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Export Slip</span>
          </button>
        </div>
      </div>

      {/* Settings/Cartons Navigation Sub-Tabs Bar (Matching screenshot style) */}
      <div 
        className="flex bg-slate-900 dark:bg-slate-900 rounded-xl p-1.5 shadow-sm border border-slate-800 gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none"
        style={{
          backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
          borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
        }}
      >
        <button
          type="button"
          id="subtab-single-btn"
          onClick={() => setSubTab('single')}
          className={`flex-1 min-h-[44px] px-2 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all inline-flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 sm:shrink ${
            subTab === 'single'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          style={{
            backgroundColor: subTab === 'single' && themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
            color: subTab === 'single' && themeSettings.mode === 'custom' ? themeSettings.customColors.primaryText : undefined,
          }}
        >
          <Calculator className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">1. Single Cup Sizer</span>
        </button>

        <button
          type="button"
          id="subtab-matrix-btn"
          onClick={() => setSubTab('matrix')}
          className={`flex-1 min-h-[44px] px-2 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all inline-flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 sm:shrink ${
            subTab === 'matrix'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          style={{
            backgroundColor: subTab === 'matrix' && themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
            color: subTab === 'matrix' && themeSettings.mode === 'custom' ? themeSettings.customColors.primaryText : undefined,
          }}
        >
          <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">2. Multi-Size Cartons</span>
        </button>

        <button
          type="button"
          id="subtab-guide-btn"
          onClick={() => setSubTab('guide')}
          className={`flex-1 min-h-[44px] px-2 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all inline-flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 sm:shrink ${
            subTab === 'guide'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
          style={{
            backgroundColor: subTab === 'guide' && themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
            color: subTab === 'guide' && themeSettings.mode === 'custom' ? themeSettings.customColors.primaryText : undefined,
          }}
        >
          <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">3. Packaging Matrix</span>
        </button>
      </div>

      {/* Global Cartons Metrics Strip (6 Dark Cards exactly matching screenshot) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div 
          className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-[84px]"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">
            Total Cartons
          </span>
          <div className="text-xl sm:text-2xl font-black text-white font-mono flex items-baseline gap-1 leading-none">
            <span>{orderSummary.totalCartons.toLocaleString()}</span>
            <span className="text-xs font-bold text-slate-400">ctns</span>
          </div>
        </div>

        <div 
          className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-[84px]"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">
            Total Cups Delivered
          </span>
          <div className="text-xl sm:text-2xl font-black text-sky-400 font-mono flex items-baseline gap-1 leading-none">
            <span>{orderSummary.totalCups.toLocaleString()}</span>
            <span className="text-xs font-bold text-slate-400">pcs</span>
          </div>
        </div>

        <div 
          className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-[84px]"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">
            Total CBM Volume
          </span>
          <div className="text-xl sm:text-2xl font-black text-white font-mono flex items-baseline gap-1 leading-none">
            <span>{orderSummary.totalCbm.toFixed(3)}</span>
            <span className="text-xs font-bold text-slate-400">m³</span>
          </div>
        </div>

        <div 
          className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-[84px]"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">
            Gross Weight
          </span>
          <div className="text-xl sm:text-2xl font-black text-white font-mono flex items-baseline gap-1 leading-none">
            <span>{orderSummary.totalWeightKg.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
            <span className="text-xs font-bold text-slate-400">kg</span>
          </div>
        </div>

        <div 
          className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-[84px]"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">
            Sea Freight ({currency.code})
          </span>
          <div className="text-xl sm:text-2xl font-black text-sky-400 font-mono leading-none">
            {formatCurrency(orderSummary.totalShippingLocal, currency)}
          </div>
        </div>

        <div 
          className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-[84px]"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">
            Total Landed ({currency.code})
          </span>
          <div className="text-xl sm:text-2xl font-black text-sky-400 font-mono leading-none">
            {formatCurrency(orderSummary.totalLandedLocal, currency)}
          </div>
        </div>
      </div>

      {/* SUB-TAB 1: MULTI-SIZE CARTON MATRIX */}
      {subTab === 'matrix' && (
        <div className="space-y-6">
          {/* Container Loading Utilization & Quick Presets Box */}
          <div 
            className="bg-slate-900 dark:bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-sm space-y-4"
            style={{
              backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
              borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700"
                style={{
                  backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                  borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                }}
              >
                <div className="flex justify-between text-xs font-bold text-slate-200 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-blue-400" />
                    <span>20ft General Container (28.0 CBM)</span>
                  </span>
                  <span className="font-mono font-black text-white">{orderSummary.container20ftPercent.toFixed(1)}% Full</span>
                </div>
                <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      orderSummary.container20ftPercent > 100 
                        ? 'bg-rose-500' 
                        : orderSummary.container20ftPercent > 80 
                        ? 'bg-emerald-500' 
                        : 'bg-blue-600'
                    }`}
                    style={{ 
                      width: `${Math.min(100, orderSummary.container20ftPercent)}%`,
                      backgroundColor: themeSettings.mode === 'custom' && orderSummary.container20ftPercent <= 100 ? themeSettings.customColors.primary : undefined,
                    }}
                  />
                </div>
              </div>

              <div 
                className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700"
                style={{
                  backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                  borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                }}
              >
                <div className="flex justify-between text-xs font-bold text-slate-200 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Ship className="w-3.5 h-3.5 text-blue-400" />
                    <span>40ft High Cube Container (68.0 CBM)</span>
                  </span>
                  <span className="font-mono font-black text-white">{orderSummary.container40hqPercent.toFixed(1)}% Full</span>
                </div>
                <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      orderSummary.container40hqPercent > 100 
                        ? 'bg-rose-500' 
                        : orderSummary.container40hqPercent > 75 
                        ? 'bg-emerald-500' 
                        : 'bg-blue-600'
                    }`}
                    style={{ 
                      width: `${Math.min(100, orderSummary.container40hqPercent)}%`,
                      backgroundColor: themeSettings.mode === 'custom' && orderSummary.container40hqPercent <= 100 ? themeSettings.customColors.accent : undefined,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Presets Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider mr-1">
                  Carton Presets:
                </span>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('350k_mixed')}
                  className="text-[11px] font-bold px-2.5 py-1 bg-blue-950/80 hover:bg-blue-900 text-blue-300 border border-blue-800 rounded transition-colors cursor-pointer"
                >
                  50k Pcs / Size (350k Total)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('20ft_fcl')}
                  className="text-[11px] font-bold px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded transition-colors cursor-pointer"
                >
                  20ft FCL Fill (~28 CBM)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('40hq_fcl')}
                  className="text-[11px] font-bold px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded transition-colors cursor-pointer"
                >
                  40HQ FCL Fill (~66 CBM)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('reset_zero')}
                  className="text-[11px] font-bold px-2.5 py-1 bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-700 rounded transition-colors cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>

              <div className="text-[11px] font-mono text-slate-400 font-medium">
                Sea Freight: <strong className="text-white">${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM</strong> to {metadata.client.destination}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-400" />
              <span>Carton Packaging & Quantity Configuration by Size</span>
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Change carton numbers below to update production totals
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {cups.map((cup) => {
              const cartons = cartonQuantities[cup.id] || 0;
              const totalCups = cartons * cup.pcsPerCarton;
              const singleCartonCbm = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
              const totalCbm = cartons * singleCartonCbm;
              const totalWeightKg = cartons * cup.grossWeightKgPerCarton;
              
              const subtotalUsd = totalCups * cup.unitPriceUsd;
              const shippingUsd = totalCbm * metadata.shipping.seaFreightRatePerCbmUsd;
              const landedUsd = subtotalUsd + shippingUsd;
              const landedLocal = landedUsd * currency.rate;
              const unitCostLocal = totalCups > 0 ? landedLocal / totalCups : 0;
              const pricePerCartonLocal = cup.pcsPerCarton * cup.unitPriceUsd * currency.rate;

              return (
                <div
                  key={cup.id}
                  id={`carton-card-${cup.id}`}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm transition-all relative overflow-hidden flex flex-col justify-between"
                  style={{
                    backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
                    borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                  }}
                >
                  {/* Top: Cup Info & Fit in 1 Carton */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <CupIllustration spec={cup} className="w-8 h-10 shrink-0" />
                        <div>
                          <h4 className="text-sm font-black text-slate-900 dark:text-white">
                            {cup.capacityOz}oz Cup ({cup.capacityMl}ml)
                          </h4>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {cup.popularFor}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                          {formatUsd(cup.unitPriceUsd)}/pc
                        </span>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                          {(cup.unitPriceUsd * currency.rate).toFixed(4)} {currency.code}
                        </div>
                      </div>
                    </div>

                    {/* How Much Fits In ONE Carton Banner */}
                    <div 
                      className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
                      style={{
                        backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                        borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                      }}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          1 Carton Contains:
                        </span>
                        <span className="font-black text-blue-900 dark:text-blue-300 font-mono text-sm">
                          {cup.pcsPerCarton.toLocaleString()} pcs
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-1.5 mt-2.5 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700 pt-2 font-medium">
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Dim (cm)</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {cup.cartonDimensionsCm.length}×{cup.cartonDimensionsCm.width}×{cup.cartonDimensionsCm.height}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Carton CBM</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {singleCartonCbm.toFixed(4)} m³
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Gross Wt</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {cup.grossWeightKgPerCarton} kg
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Carton Stepper & Input */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        <span>Cartons Needed:</span>
                        <span className="text-blue-900 dark:text-blue-400 font-mono font-bold">
                          {cartons} Cartons = {totalCups.toLocaleString()} Cups
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdjustCartons(cup.id, -10)}
                          className="h-9 px-2.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors inline-flex items-center justify-center shrink-0"
                          title="-10 Cartons"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustCartons(cup.id, -1)}
                          className="h-9 w-9 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors inline-flex items-center justify-center shrink-0"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        
                        <input
                          type="number"
                          min="0"
                          max="5000"
                          value={cartons || ''}
                          onChange={(e) => handleCartonQtyChange(cup.id, parseInt(e.target.value, 10) || 0)}
                          className="h-9 w-full text-center bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-lg text-base font-mono font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-600"
                          placeholder="0"
                        />

                        <button
                          type="button"
                          onClick={() => handleAdjustCartons(cup.id, 1)}
                          className="h-9 w-9 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors inline-flex items-center justify-center shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustCartons(cup.id, 10)}
                          className="h-9 px-2.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors inline-flex items-center justify-center shrink-0"
                          title="+10 Cartons"
                        >
                          +10
                        </button>
                      </div>

                      {/* Quick preset buttons for this cup */}
                      <div className="flex items-center gap-1.5 mt-2">
                        {[5, 10, 20, 25, 50, 100].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleCartonQtyChange(cup.id, preset)}
                            className={`flex-1 h-7 inline-flex items-center justify-center text-xs font-mono font-bold rounded-md border transition-colors cursor-pointer ${
                              cartons === preset
                                ? 'bg-blue-900 text-white border-blue-900 shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300'
                            }`}
                            style={{
                              backgroundColor: cartons === preset && themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
                              color: cartons === preset && themeSettings.mode === 'custom' ? themeSettings.customColors.primaryText : undefined,
                            }}
                          >
                            {preset}c
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Subtotals for this cup size */}
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-medium">
                      <span>Volume & Weight:</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {totalCbm.toFixed(3)} CBM • {totalWeightKg.toFixed(1)} kg
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-medium">
                      <span>Ex-Works Subtotal:</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {formatCurrency(subtotalUsd * currency.rate, currency)} (${subtotalUsd.toFixed(2)})
                      </span>
                    </div>

                    <div className="flex justify-between items-center font-black pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span className="text-blue-900 dark:text-blue-300 text-xs">Total Landed ({currency.code}):</span>
                      <span className="font-mono text-base text-blue-900 dark:text-blue-300">
                        {formatCurrency(landedLocal, currency)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">
                      <span>Unit: <strong className="text-slate-800 dark:text-slate-200 font-mono">{unitCostLocal.toFixed(4)} {currency.code}</strong></span>
                      <span>Carton: <strong className="text-slate-800 dark:text-slate-200 font-mono">{pricePerCartonLocal.toFixed(2)} {currency.code}</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Matrix Actions Bottom Banner */}
          <div className="bg-slate-900 dark:bg-slate-900 rounded-xl border border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-800 text-blue-400 flex items-center justify-center shrink-0">
                <Boxes className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase tracking-wide">
                  Multi-Size Carton Configuration ({orderSummary.totalCartons.toLocaleString()} Cartons / {orderSummary.totalCups.toLocaleString()} Cups)
                </p>
                <p className="text-[11px] text-slate-400">
                  Total Volume: {orderSummary.totalCbm.toFixed(3)} CBM • Total Landed: {formatCurrency(orderSummary.totalLandedLocal, currency)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleSyncWithMainOrder}
                className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all shadow flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Apply to Order</span>
              </button>

              {onOpenSaveModal && (
                <button
                  type="button"
                  onClick={() => onOpenSaveModal('packing')}
                  className="flex-1 sm:flex-none px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs rounded-lg border border-blue-700 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Bookmark className="w-3.5 h-3.5 text-blue-300" />
                  <span>Save as Draft / Invoice</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: SINGLE CUP SIZER & REVERSE CALCULATOR (DEFAULT) */}
      {subTab === 'single' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Cup Selector & Input */}
          <div className="lg:col-span-5 space-y-4">
            <div 
              className="bg-slate-900 dark:bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-sm space-y-4"
              style={{
                backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
                borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
              }}
            >
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                1. Select Paper Cup Size
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {cups.map((c) => {
                  const isSelected = focusCupId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFocusCupId(c.id)}
                      className={`h-[60px] p-2 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#0f2444] border-2 border-blue-500 shadow-md ring-1 ring-blue-500/30'
                          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="w-11 h-11 shrink-0 flex flex-col items-center justify-center bg-slate-800/80 rounded-lg border border-slate-700/60 text-center">
                        <span className="text-[8px] font-bold text-slate-400 leading-none">Base</span>
                        <span className="text-[10px] font-black text-slate-300 font-mono leading-tight">Ø</span>
                        <span className="text-[9px] font-bold text-slate-300 font-mono leading-none">{c.dimensions.bottomDiaMm}mm</span>
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col justify-center">
                        <div className={`text-xs font-black leading-snug truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                          {c.capacityOz}oz ({c.capacityMl}ml)
                        </div>
                        <div className="text-[11px] text-sky-400 font-mono font-bold leading-snug mt-0.5">
                          {c.pcsPerCarton.toLocaleString()} pcs/ctn
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Number of Cartons Needed */}
              <div className="pt-4 border-t border-slate-800">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                  2. Number of Cartons Needed:
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSingleFocusCartons((prev) => Math.max(1, prev - 5))}
                    className="h-10 w-12 shrink-0 inline-flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
                  >
                    -5
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={singleFocusCartons}
                    onChange={(e) => setSingleFocusCartons(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="h-10 w-full text-center bg-slate-900 border-2 border-slate-700 rounded-lg text-lg font-mono font-black text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setSingleFocusCartons((prev) => prev + 5)}
                    className="h-10 w-12 shrink-0 inline-flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold border border-slate-700 cursor-pointer transition-colors"
                  >
                    +5
                  </button>
                </div>

                <div className="flex items-center gap-1.5 mt-2.5">
                  {[10, 25, 50, 100, 200, 500].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSingleFocusCartons(preset)}
                      className={`flex-1 h-8 inline-flex items-center justify-center text-xs font-mono font-bold rounded-lg border transition-colors cursor-pointer ${
                        singleFocusCartons === preset
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                      style={{
                        backgroundColor: singleFocusCartons === preset && themeSettings.mode === 'custom' ? themeSettings.customColors.primary : undefined,
                        color: singleFocusCartons === preset && themeSettings.mode === 'custom' ? themeSettings.customColors.primaryText : undefined,
                      }}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Cups to Cartons Converter */}
              <div className="pt-4 border-t border-slate-800">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center justify-between">
                  <span>Target Total Cups:</span>
                  <span className="text-[10px] text-slate-400 font-normal lowercase">auto-rounds to full cartons</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={targetCupsInput}
                    onChange={(e) => setTargetCupsInput(e.target.value)}
                    placeholder="e.g. 75000"
                    className="h-10 w-full bg-slate-900 border-2 border-slate-700 rounded-lg px-3 text-sm font-mono font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleTargetCupsCalculate}
                    className="h-10 px-5 inline-flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-sm"
                  >
                    Convert
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: In-Depth Sizing Calculations */}
          <div className="lg:col-span-7 space-y-4">
            {singleFocusSummary && (
              <div 
                className="bg-slate-900 dark:bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm space-y-5"
                style={{
                  backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
                  borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-800 gap-2">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      {focusCup.name} ({singleFocusCartons} Cartons)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Packing standard: <strong className="text-sky-400 font-mono font-bold">{focusCup.pcsPerCarton.toLocaleString()} cups / carton</strong> • {focusCup.paperGsm}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-2xl sm:text-3xl font-black text-sky-400 font-mono block">
                      {formatCurrency(singleFocusSummary.landedLocal, currency)}
                    </span>
                    <div className="text-xs font-mono text-slate-400 font-semibold mt-1">
                      ${singleFocusSummary.landedUsd.toFixed(2)} USD Landed
                    </div>
                  </div>
                </div>

                {/* Carton Specifications Highlight Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div 
                    className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 shadow-sm flex flex-col justify-between min-h-[92px]"
                    style={{
                      backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                      borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                    }}
                  >
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">Total Cups</span>
                    <div className="text-lg sm:text-xl font-black text-white font-mono leading-tight">
                      {singleFocusSummary.totalCups.toLocaleString()}
                    </div>
                    <span className="text-xs font-bold text-sky-400 font-mono leading-tight mt-1 truncate">{singleFocusCartons} × {focusCup.pcsPerCarton.toLocaleString()}</span>
                  </div>

                  <div 
                    className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 shadow-sm flex flex-col justify-between min-h-[92px]"
                    style={{
                      backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                      borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                    }}
                  >
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">Total Volume</span>
                    <div className="text-lg sm:text-xl font-black text-white font-mono leading-tight">
                      {singleFocusSummary.totalCbm.toFixed(3)} m³
                    </div>
                    <span className="text-xs font-bold text-slate-400 font-mono leading-tight mt-1 truncate">({singleFocusSummary.singleCartonCbm.toFixed(4)}/ctn)</span>
                  </div>

                  <div 
                    className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 shadow-sm flex flex-col justify-between min-h-[92px]"
                    style={{
                      backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                      borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                    }}
                  >
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">Gross Weight</span>
                    <div className="text-lg sm:text-xl font-black text-white font-mono leading-tight">
                      {singleFocusSummary.totalWeightKg.toFixed(1)} kg
                    </div>
                    <span className="text-xs font-bold text-slate-400 font-mono leading-tight mt-1 truncate">({focusCup.grossWeightKgPerCarton}kg/ctn)</span>
                  </div>

                  <div 
                    className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 shadow-sm flex flex-col justify-between min-h-[92px]"
                    style={{
                      backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                      borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                    }}
                  >
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-tight mb-1">Landed / Cup</span>
                    <div className="text-lg sm:text-xl font-black text-sky-400 font-mono leading-tight">
                      {singleFocusSummary.unitCostLocal.toFixed(4)}
                    </div>
                    <span className="text-xs font-bold text-slate-400 font-mono leading-tight mt-1 truncate">{currency.code} per cup</span>
                  </div>
                </div>

                {/* Carton Dimensions & Outer Packaging Spec */}
                <div 
                  className="p-4 bg-slate-800/60 rounded-xl border border-slate-700 space-y-2.5"
                  style={{
                    backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
                    borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                  }}
                >
                  <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                    <Package className="w-4 h-4 text-blue-400" />
                    Physical Carton Specs for {focusCup.capacityOz}oz Cup
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">Carton Size (L × W × H):</span>
                      <span className="font-mono font-bold text-white">
                        {focusCup.cartonDimensionsCm.length} × {focusCup.cartonDimensionsCm.width} × {focusCup.cartonDimensionsCm.height} cm
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">Cup Dimensions:</span>
                      <span className="font-mono font-bold text-white">
                        Top {focusCup.dimensions.topDiaMm}mm • Bottom {focusCup.dimensions.bottomDiaMm}mm • H {focusCup.dimensions.heightMm}mm
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">Inner Packaging:</span>
                      <span className="font-bold text-white">
                        Hygienic Sealed Sleeves (50 pcs/sleeve)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Container Loading Estimates */}
                <div 
                  className="p-4 bg-slate-800/60 rounded-xl border border-slate-700 space-y-3"
                  style={{
                    borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                  }}
                >
                  <h4 className="text-xs font-black text-sky-400 uppercase tracking-widest flex items-center gap-2">
                    <Ship className="w-4 h-4 text-blue-400" />
                    Full Container Load (FCL) Capacity for {focusCup.capacityOz}oz
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div 
                      className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 shadow-sm"
                      style={{
                        backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
                        borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                      }}
                    >
                      <span className="text-slate-400 text-[10px] font-black uppercase tracking-wider block">20ft Container (~28 CBM):</span>
                      <div className="text-base sm:text-lg font-black text-white font-mono mt-0.5">
                        ~{singleFocusSummary.maxCartonsIn20Gp} Cartons
                      </div>
                      <span className="text-xs font-bold text-sky-400 font-mono">
                        ≈ {(singleFocusSummary.maxCartonsIn20Gp * focusCup.pcsPerCarton).toLocaleString()} cups
                      </span>
                    </div>
                    <div 
                      className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 shadow-sm"
                      style={{
                        backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
                        borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
                      }}
                    >
                      <span className="text-slate-400 text-[10px] font-black uppercase tracking-wider block">40ft High Cube (~68 CBM):</span>
                      <div className="text-base sm:text-lg font-black text-white font-mono mt-0.5">
                        ~{singleFocusSummary.maxCartonsIn40Hq} Cartons
                      </div>
                      <span className="text-xs font-bold text-sky-400 font-mono">
                        ≈ {(singleFocusSummary.maxCartonsIn40Hq * focusCup.pcsPerCarton).toLocaleString()} cups
                      </span>
                    </div>
                  </div>
                </div>

                {/* Single Focus Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      onApplyToMainOrder([{ cupId: focusCup.id, quantity: singleFocusSummary.totalCups }]);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow cursor-pointer active:scale-95"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Load {focusCup.name} into Calculator</span>
                  </button>

                  {onOpenSaveModal && (
                    <button
                      type="button"
                      onClick={() => onOpenSaveModal('quotation')}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-600 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-blue-400" />
                      <span>Save as Quotation / Draft</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: MASTER PACKAGING SPECIFICATION TABLE */}
      {subTab === 'guide' && (
        <div 
          className="bg-slate-900 dark:bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-sm space-y-4"
          style={{
            backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surface : undefined,
            borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                Factory Master Carton & Packing Specification Matrix
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Official specifications for export single-wall paper cups manufactured for {metadata.client.company}
              </p>
            </div>
            <div className="text-xs sm:text-sm font-mono font-bold text-sky-300 bg-blue-950/80 px-3 py-1.5 rounded-lg border border-blue-800">
              Freight Tariff: ${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)} / CBM
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-700 bg-slate-800 text-white font-bold">
                  <th className="py-3 px-3.5">Cup Spec</th>
                  <th className="py-3 px-3 text-center">Cups / 1 Carton</th>
                  <th className="py-3 px-3">Carton Size (L×W×H cm)</th>
                  <th className="py-3 px-3 text-right">Carton CBM</th>
                  <th className="py-3 px-3 text-right">Gross Wt (kg)</th>
                  <th className="py-3 px-3 text-right">Paper GSM</th>
                  <th className="py-3 px-3 text-right">Carton Price (USD)</th>
                  <th className="py-3 px-3 text-right">Carton Price ({currency.code})</th>
                  <th className="py-3 px-3 text-center">40HQ Max Ctns</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {cups.map((cup) => {
                  const cbm = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
                  const priceCartonUsd = cup.pcsPerCarton * cup.unitPriceUsd;
                  const priceCartonLocal = priceCartonUsd * currency.rate;
                  const max40Hq = cbm > 0 ? Math.floor(68 / cbm) : 0;

                  return (
                    <tr key={cup.id} className="hover:bg-slate-800/60 transition-colors">
                      <td className="py-3.5 px-3.5 font-bold text-white flex items-center gap-2.5">
                        <CupIllustration spec={cup} className="w-6 h-7 shrink-0" />
                        <div>
                          <span className="font-black text-sm">{cup.capacityOz}oz ({cup.capacityMl}ml)</span>
                          <span className="block text-xs text-slate-400 font-medium">{cup.popularFor}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-bold text-sky-400">
                        {cup.pcsPerCarton.toLocaleString()} pcs
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-300">
                        {cup.cartonDimensionsCm.length} × {cup.cartonDimensionsCm.width} × {cup.cartonDimensionsCm.height}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-300">{cbm.toFixed(4)}</td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-300">{cup.grossWeightKgPerCarton.toFixed(1)}</td>
                      <td className="py-3.5 px-3 text-right text-slate-300 font-mono">{cup.paperGsm}</td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-300">${priceCartonUsd.toFixed(2)}</td>
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-sky-400">
                        {formatCurrency(priceCartonLocal, currency)}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-bold text-emerald-400">
                        ~{max40Hq}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Quality & Packing Standard Footnotes */}
          <div 
            className="p-4 bg-slate-800/60 rounded-xl border border-slate-700 text-xs sm:text-sm text-slate-300 space-y-2"
            style={{
              backgroundColor: themeSettings.mode === 'custom' ? themeSettings.customColors.surfaceMuted : undefined,
              borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : undefined,
            }}
          >
            <div className="font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Standard Factory Export Packaging Quality Guarantees:
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-300">
              <li><strong className="text-white">Outer Master Box</strong>: 5-layer K=A double-wall heavy corrugated export cartons designed for high humidity ocean freight and palletized stacking.</li>
              <li><strong className="text-white">Internal Bagging</strong>: Sealed dust-proof, moisture-proof food-grade PE polybags (50 or 100 cups per sleeve).</li>
              <li><strong className="text-white">Shipping Marks</strong>: Standard international shipping marks printed on carton sides including Item Ref, Net/Gross Weight, CBM, and Destination Port ({metadata.client.destination}).</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
