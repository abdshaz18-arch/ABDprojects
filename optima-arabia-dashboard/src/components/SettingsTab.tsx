import React, { useState } from 'react';
import { 
  DollarSign, 
  Building2, 
  Palette, 
  Type, 
  RotateCcw, 
  Save, 
  Check, 
  Sliders, 
  Sparkles, 
  Truck, 
  Ship, 
  FileText, 
  ShieldCheck, 
  Coffee, 
  Maximize2,
  RefreshCw,
  Sun,
  Moon,
  Brush,
  ChevronRight,
  TrendingUp,
  Percent,
  CheckCircle2,
  Lock,
  Layers,
  HelpCircle,
  Eye,
  Upload,
  Image as ImageIcon,
  Link2,
  Trash2,
  Camera,
  Anchor,
  Compass,
  MapPin,
  Clock,
  Box,
  Boxes,
  Package,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  Globe,
  CalendarDays,
  Timer
} from 'lucide-react';
import { CupSpec, Currency, InvoiceMetadata, ThemeMode, ThemeSettings, CustomThemeColors, DateTimeSettings, DateFormat, TimeFormat } from '../types';
import { CUP_PRODUCTS, INVOICE_METADATA } from '../data/products';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS, TIMEZONE_OPTIONS, DATE_FORMAT_OPTIONS, formatCustomDate, formatCustomTime, getHijriDateString, calculateFulfillmentTimeline } from '../utils/dateTime';
import { CupIllustration } from './CupIllustration';
import { AppLogo } from './AppLogo';

interface Props {
  cups: CupSpec[];
  onUpdateCupPrice: (cupId: string, newPriceUsd: number) => void;
  onResetAllCupPrices: () => void;
  onApplyPriceMultiplier: (multiplier: number) => void;
  
  onUpdateCupPcsPerCarton?: (cupId: string, newPcs: number) => void;
  onUpdateCupCartonDimensions?: (cupId: string, dimensions: { length: number; width: number; height: number }, grossWeightKg: number) => void;
  onSetAllCupPcsPerCarton?: (pcs: number) => void;
  onResetAllCupPackaging?: () => void;

  metadata: InvoiceMetadata;
  onUpdateMetadata: (updated: InvoiceMetadata) => void;
  onResetMetadata: () => void;

  themeSettings: ThemeSettings;
  onUpdateThemeSettings: (settings: Partial<ThemeSettings>) => void;
  onResetThemeSettings: () => void;

  dateTimeSettings: DateTimeSettings;
  onUpdateDateTimeSettings: (settings: Partial<DateTimeSettings>) => void;
  onResetDateTimeSettings: () => void;

  currency: Currency;
  onBackToCalculator: () => void;
}

export const SettingsTab: React.FC<Props> = ({
  cups,
  onUpdateCupPrice,
  onResetAllCupPrices,
  onApplyPriceMultiplier,
  onUpdateCupPcsPerCarton,
  onUpdateCupCartonDimensions,
  onSetAllCupPcsPerCarton,
  onResetAllCupPackaging,
  metadata,
  onUpdateMetadata,
  onResetMetadata,
  themeSettings,
  onUpdateThemeSettings,
  onResetThemeSettings,
  dateTimeSettings,
  onUpdateDateTimeSettings,
  onResetDateTimeSettings,
  currency,
  onBackToCalculator,
}) => {
  // Sub-tab selection: 'pricing' | 'cartons' | 'shipping' | 'seller' | 'appearance' | 'datetime'
  const [activeSubTab, setActiveSubTab] = useState<'pricing' | 'cartons' | 'shipping' | 'seller' | 'appearance' | 'datetime'>('pricing');

  // Multiplier custom input
  const [customMultiplierPercent, setCustomMultiplierPercent] = useState<string>('10');
  const [customShippingPercent, setCustomShippingPercent] = useState<string>('10');
  const [customCartonPcsInput, setCustomCartonPcsInput] = useState<string>('1000');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Helper to trigger save banner
  const triggerSaveNotification = (msg: string) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(null), 3000);
  };

  // Logo customization state
  const [logoInputUrl, setLogoInputUrl] = useState('');
  const [logoTab, setLogoTab] = useState<'upload' | 'url'>('upload');

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, SVG, JPEG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        onUpdateThemeSettings({ logoUrl: result });
        triggerSaveNotification('Custom logo uploaded & applied to application header, documents, and footer!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyLogoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoInputUrl.trim()) return;
    onUpdateThemeSettings({ logoUrl: logoInputUrl.trim() });
    triggerSaveNotification('Custom logo URL applied successfully!');
    setLogoInputUrl('');
  };

  const handleResetLogo = () => {
    onUpdateThemeSettings({ logoUrl: undefined });
    triggerSaveNotification('Reset to Default Cyber "A" Emblem!');
  };

  // Font options
  const FONT_OPTIONS = [
    { id: 'Plus Jakarta Sans', name: 'Plus Jakarta Sans', fontClass: 'font-sans', desc: 'Modern & Clean Geometric (Default)' },
    { id: 'Inter', name: 'Inter', fontClass: 'font-["Inter",sans-serif]', desc: 'Enterprise Standard & Balanced' },
    { id: 'Outfit', name: 'Outfit', fontClass: 'font-["Outfit",sans-serif]', desc: 'Friendly Modern Rounded' },
    { id: 'Space Grotesk', name: 'Space Grotesk', fontClass: 'font-["Space_Grotesk",sans-serif]', desc: 'Tech & Industrial Precision' },
    { id: 'JetBrains Mono', name: 'JetBrains Mono', fontClass: 'font-mono', desc: 'Monospace Logistics & Data' },
    { id: 'Playfair Display', name: 'Playfair Display', fontClass: 'font-serif', desc: 'Executive Serif Typography' },
  ];

  // Curated Custom Color Palettes for 1-Click Setup
  const CUSTOM_PALETTES: { name: string; desc: string; colors: CustomThemeColors }[] = [
    {
      name: 'Emerald Freight',
      desc: 'Deep forest green & mint neon',
      colors: {
        bg: '#042f2e',
        surface: '#0f3d3e',
        surfaceMuted: '#134e4a',
        headerBg: '#022020',
        headerText: '#ffffff',
        text: '#f0fdfa',
        textMuted: '#99f6e4',
        border: '#115e59',
        primary: '#10b981',
        primaryHover: '#059669',
        primaryText: '#ffffff',
        accent: '#34d399',
      }
    },
    {
      name: 'Midnight Obsidian',
      desc: 'Ultra dark stealth with electric indigo',
      colors: {
        bg: '#090d16',
        surface: '#111827',
        surfaceMuted: '#1f2937',
        headerBg: '#05080f',
        headerText: '#ffffff',
        text: '#f9fafb',
        textMuted: '#9ca3af',
        border: '#1f2937',
        primary: '#6366f1',
        primaryHover: '#4f46e5',
        primaryText: '#ffffff',
        accent: '#818cf8',
      }
    },
    {
      name: 'Arabian Desert Gold',
      desc: 'Warm desert sandstone & rich amber',
      colors: {
        bg: '#1c1917',
        surface: '#292524',
        surfaceMuted: '#44403c',
        headerBg: '#0c0a09',
        headerText: '#fef3c7',
        text: '#fafaf9',
        textMuted: '#d6d3d1',
        border: '#44403c',
        primary: '#f59e0b',
        primaryHover: '#d97706',
        primaryText: '#000000',
        accent: '#fbbf24',
      }
    },
    {
      name: 'Nordic Steel Blue',
      desc: 'Clean arctic slate & cyan',
      colors: {
        bg: '#0f172a',
        surface: '#1e293b',
        surfaceMuted: '#334155',
        headerBg: '#0b1120',
        headerText: '#ffffff',
        text: '#f8fafc',
        textMuted: '#94a3b8',
        border: '#334155',
        primary: '#0ea5e9',
        primaryHover: '#0284c7',
        primaryText: '#ffffff',
        accent: '#38bdf8',
      }
    },
    {
      name: 'Royal Purple Luxury',
      desc: 'Deep royal velvet & violet glow',
      colors: {
        bg: '#1e1035',
        surface: '#2c194d',
        surfaceMuted: '#3d246c',
        headerBg: '#130824',
        headerText: '#ffffff',
        text: '#faf5ff',
        textMuted: '#d8b4fe',
        border: '#4c2885',
        primary: '#a855f7',
        primaryHover: '#9333ea',
        primaryText: '#ffffff',
        accent: '#c084fc',
      }
    },
    {
      name: 'Warm Ivory Minimal',
      desc: 'Soft ivory canvas with deep espresso contrast',
      colors: {
        bg: '#faf7f2',
        surface: '#ffffff',
        surfaceMuted: '#f3ece2',
        headerBg: '#2d221e',
        headerText: '#ffffff',
        text: '#292524',
        textMuted: '#78716c',
        border: '#e7ded3',
        primary: '#c2410c',
        primaryHover: '#9a3412',
        primaryText: '#ffffff',
        accent: '#ea580c',
      }
    }
  ];

  // Helper to handle metadata text changes
  const handleSupplierChange = (field: keyof InvoiceMetadata['supplier'], value: string) => {
    onUpdateMetadata({
      ...metadata,
      supplier: {
        ...metadata.supplier,
        [field]: value,
      },
    });
  };

  const handleClientChange = (field: keyof InvoiceMetadata['client'], value: string) => {
    onUpdateMetadata({
      ...metadata,
      client: {
        ...metadata.client,
        [field]: value,
      },
    });
  };

  const handleShippingChange = (field: keyof InvoiceMetadata['shipping'], value: any) => {
    onUpdateMetadata({
      ...metadata,
      shipping: {
        ...metadata.shipping,
        [field]: value,
      },
    });
  };

  const handleProductionChange = (field: keyof InvoiceMetadata['production'], value: any) => {
    onUpdateMetadata({
      ...metadata,
      production: {
        ...metadata.production,
        [field]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Toast Save Notification */}
      {saveBanner && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white font-bold text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Settings Navigation Sub-Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-slate-100 dark:bg-slate-800/80 rounded-xl p-1.5 shadow-sm border border-slate-200 dark:border-slate-700 gap-1.5 sm:gap-2">
        <button
          type="button"
          id="settings-tab-pricing-btn"
          onClick={() => setActiveSubTab('pricing')}
          className={`py-2.5 px-2.5 sm:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'pricing'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <DollarSign className="w-4 h-4 shrink-0" />
          <span className="truncate">1. Cup Pricing</span>
        </button>

        <button
          type="button"
          id="settings-tab-cartons-btn"
          onClick={() => setActiveSubTab('cartons')}
          className={`py-2.5 px-2.5 sm:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'cartons'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Boxes className="w-4 h-4 shrink-0 text-amber-500" />
          <span className="truncate">2. Carton Packaging</span>
        </button>

        <button
          type="button"
          id="settings-tab-shipping-btn"
          onClick={() => setActiveSubTab('shipping')}
          className={`py-2.5 px-2.5 sm:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'shipping'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Ship className="w-4 h-4 shrink-0" />
          <span className="truncate">3. Shipping Costs</span>
        </button>

        <button
          type="button"
          id="settings-tab-seller-btn"
          onClick={() => setActiveSubTab('seller')}
          className={`py-2.5 px-2.5 sm:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'seller'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4 shrink-0" />
          <span className="truncate">4. Seller & Buyer</span>
        </button>

        <button
          type="button"
          id="settings-tab-appearance-btn"
          onClick={() => setActiveSubTab('appearance')}
          className={`py-2.5 px-2.5 sm:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'appearance'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Palette className="w-4 h-4 shrink-0" />
          <span className="truncate">5. Appearance</span>
        </button>

        <button
          type="button"
          id="settings-tab-datetime-btn"
          onClick={() => setActiveSubTab('datetime')}
          className={`py-2.5 px-2.5 sm:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'datetime'
              ? 'bg-blue-900 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span className="truncate">6. Date & Time</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: CUP PRICING */}
      {/* ========================================================================= */}
      {activeSubTab === 'pricing' && (
        <div className="space-y-6">
          {/* Quick Adjustment / Bulk Margin Controls */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Bulk Price Adjustments & Margin Multipliers</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Simulate raw material fluctuations or adjust factory quote margins across all 7 cup sizes simultaneously.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onResetAllCupPrices();
                  triggerSaveNotification('Reset all cup prices to audited factory invoice PG6072897 defaults.');
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition-colors flex items-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All to Audited Defaults</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-600 mr-1">Quick Multipliers:</span>
              <button
                type="button"
                onClick={() => {
                  onApplyPriceMultiplier(0.95);
                  triggerSaveNotification('Applied -5% Discount across all cup sizes');
                }}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded text-xs font-bold font-mono transition-colors"
              >
                -5% Discount
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPriceMultiplier(0.90);
                  triggerSaveNotification('Applied -10% Volume Discount');
                }}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded text-xs font-bold font-mono transition-colors"
              >
                -10% Volume
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPriceMultiplier(1.05);
                  triggerSaveNotification('Applied +5% Margin Increase');
                }}
                className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors"
              >
                +5% Margin
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPriceMultiplier(1.10);
                  triggerSaveNotification('Applied +10% Margin Increase');
                }}
                className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors"
              >
                +10% Margin
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPriceMultiplier(1.15);
                  triggerSaveNotification('Applied +15% Margin Increase');
                }}
                className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors"
              >
                +15% Margin
              </button>

              <div className="flex items-center space-x-1.5 ml-auto">
                <input
                  type="number"
                  step="1"
                  value={customMultiplierPercent}
                  onChange={(e) => setCustomMultiplierPercent(e.target.value)}
                  className="w-16 bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs font-bold font-mono text-center"
                />
                <span className="text-xs font-bold text-slate-500">%</span>
                <button
                  type="button"
                  onClick={() => {
                    const pct = parseFloat(customMultiplierPercent);
                    if (!isNaN(pct)) {
                      onApplyPriceMultiplier(1 + pct / 100);
                      triggerSaveNotification(`Applied ${pct > 0 ? '+' : ''}${pct}% price adjustment`);
                    }
                  }}
                  className="px-3 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded text-xs font-bold shadow-sm transition-colors"
                >
                  Apply Custom %
                </button>
              </div>
            </div>
          </div>

          {/* Individual Cup Pricing Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Coffee className="w-4 h-4 text-blue-700" />
                <span>Ex-Works Unit Price Per Cup Size (USD & {currency.code})</span>
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">
                Currency Exchange: 1 USD = {currency.rate} {currency.code}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-mono uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-3">Specification</th>
                    <th className="py-3 px-3">Carton Packing</th>
                    <th className="py-3 px-3">Audited Default</th>
                    <th className="py-3 px-4 min-w-[170px]">Custom Unit Price (USD)</th>
                    <th className="py-3 px-3 text-right">Local ({currency.code})</th>
                    <th className="py-3 px-3 text-right">Per 1,000 Pcs</th>
                    <th className="py-3 px-3 text-center">Reset</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {cups.map((cup) => {
                    const defaultSpec = CUP_PRODUCTS.find((p) => p.id === cup.id) || cup;
                    const isModified = Math.abs(cup.unitPriceUsd - defaultSpec.unitPriceUsd) > 0.0001;
                    const unitPriceLocal = cup.unitPriceUsd * currency.rate;
                    const per1000Local = unitPriceLocal * 1000;

                    return (
                      <tr key={cup.id} className={`hover:bg-slate-50 transition-colors ${isModified ? 'bg-amber-50/40' : ''}`}>
                        <td className="py-3 px-4">
                          <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-950 font-black text-xs flex items-center justify-center border border-blue-200 font-mono">
                            {cup.id}
                          </span>
                        </td>

                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900">{cup.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {cup.capacityMl}ml • {cup.paperGsm}
                          </div>
                        </td>

                        <td className="py-3 px-3 font-mono text-slate-600">
                          {cup.pcsPerCarton.toLocaleString()} pcs/ctn
                        </td>

                        <td className="py-3 px-3 font-mono text-slate-500">
                          {formatUsd(defaultSpec.unitPriceUsd, { isUnit: true })}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-mono font-bold text-slate-400 text-xs">$</span>
                            <input
                              type="number"
                              step="0.001"
                              min="0.001"
                              value={cup.unitPriceUsd}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                if (!isNaN(val) && val > 0) {
                                  onUpdateCupPrice(cup.id, val);
                                }
                              }}
                              className="w-28 bg-slate-50 border border-slate-300 rounded px-2.5 py-1 font-mono font-bold text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none"
                            />
                            {isModified && (
                              <span className="text-[9px] bg-amber-200 text-amber-900 font-bold px-1.5 py-0.5 rounded font-mono">
                                Edited
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                          {formatCurrency(unitPriceLocal, currency, { isUnit: true })}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-blue-800">
                          {formatCurrency(per1000Local, currency)}
                        </td>

                        <td className="py-3 px-3 text-center">
                          {isModified ? (
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateCupPrice(cup.id, defaultSpec.unitPriceUsd);
                                triggerSaveNotification(`Reset ${cup.id} price to $${defaultSpec.unitPriceUsd}`);
                              }}
                              className="text-[10px] text-blue-600 hover:text-blue-800 underline font-bold cursor-pointer"
                            >
                              Reset
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-300 font-mono">Default</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: CARTON PACKAGING & CUPS PER CARTON ENGINE */}
      {/* ========================================================================= */}
      {activeSubTab === 'cartons' && (
        <div className="space-y-6">
          {/* Header & Bulk Standard Configuration Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-amber-600" />
                    <span>Carton Packaging & Standard Cups Per Carton</span>
                  </h3>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded font-mono uppercase">
                    1,000 Pcs / Carton Standard
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Configure the packaging quantity (cups per carton) for each cup size or apply global standards. Dynamic carton math automatically updates the whole system: carton count, volume (CBM), gross weight, shipping charges, and container loading simulations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onSetAllCupPcsPerCarton) {
                      onSetAllCupPcsPerCarton(1000);
                      triggerSaveNotification('Set all cup sizes to standard 1,000 pcs per carton.');
                    }
                  }}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Set All to 1,000 Pcs (Standard)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onResetAllCupPackaging) {
                      onResetAllCupPackaging();
                    } else if (onSetAllCupPcsPerCarton) {
                      onSetAllCupPcsPerCarton(1000);
                    }
                    triggerSaveNotification('Reset all carton packaging configurations to audited defaults.');
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All</span>
                </button>
              </div>
            </div>

            {/* Quick Bulk Packaging Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-600 mr-1">Global Presets:</span>
              <button
                type="button"
                onClick={() => {
                  if (onSetAllCupPcsPerCarton) {
                    onSetAllCupPcsPerCarton(1000);
                    triggerSaveNotification('Applied Standard 1,000 pcs/carton across all sizes');
                  }
                }}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 rounded text-xs font-bold font-mono transition-colors flex items-center gap-1 cursor-pointer"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>1,000 pcs (Standard)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onSetAllCupPcsPerCarton) {
                    onSetAllCupPcsPerCarton(2000);
                    triggerSaveNotification('Applied 2,000 pcs/carton (Double Pack) across all sizes');
                  }
                }}
                className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 rounded text-xs font-bold font-mono transition-colors cursor-pointer"
              >
                2,000 pcs (Double Pack)
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onSetAllCupPcsPerCarton) {
                    onSetAllCupPcsPerCarton(2500);
                    triggerSaveNotification('Applied 2,500 pcs/carton (High Density) across all sizes');
                  }
                }}
                className="px-2.5 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100 rounded text-xs font-bold font-mono transition-colors cursor-pointer"
              >
                2,500 pcs (High Density)
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onSetAllCupPcsPerCarton) {
                    onSetAllCupPcsPerCarton(500);
                    triggerSaveNotification('Applied 500 pcs/carton (Retail Small Pack) across all sizes');
                  }
                }}
                className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors cursor-pointer"
              >
                500 pcs (Retail Small Pack)
              </button>

              <div className="flex items-center space-x-1.5 ml-auto">
                <span className="text-[11px] font-bold text-slate-500">Custom Uniform:</span>
                <input
                  type="number"
                  step="50"
                  min="10"
                  value={customCartonPcsInput}
                  onChange={(e) => setCustomCartonPcsInput(e.target.value)}
                  className="w-20 bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs font-bold font-mono text-center"
                />
                <span className="text-xs font-bold text-slate-500">pcs</span>
                <button
                  type="button"
                  onClick={() => {
                    const pcs = parseInt(customCartonPcsInput, 10);
                    if (!isNaN(pcs) && pcs > 0 && onSetAllCupPcsPerCarton) {
                      onSetAllCupPcsPerCarton(pcs);
                      triggerSaveNotification(`Set all cup sizes to ${pcs.toLocaleString()} pcs per carton.`);
                    }
                  }}
                  className="px-3 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                >
                  Apply to All
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Table of Carton Packing per Cup Size */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-600" />
                <span>Per-Size Carton Packaging Specifications & Volumetrics</span>
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">
                Standard: 1,000 Cups / Carton
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-mono uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-3">Cup Dimensions</th>
                    <th className="py-3 px-4 min-w-[200px]">Cups / Carton</th>
                    <th className="py-3 px-3">Carton Dimensions (L×W×H)</th>
                    <th className="py-3 px-3 text-right">Volume (CBM/ctn)</th>
                    <th className="py-3 px-3 text-right">Gross Weight</th>
                    <th className="py-3 px-3 text-right">Per 50k Cups Order</th>
                    <th className="py-3 px-3 text-right">Carton Cost ({currency.code})</th>
                    <th className="py-3 px-3 text-center">Reset</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {cups.map((cup) => {
                    const defaultSpec = CUP_PRODUCTS.find((p) => p.id === cup.id) || cup;
                    const isCartonModified = cup.pcsPerCarton !== defaultSpec.pcsPerCarton;
                    const cbmPerCarton = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
                    
                    // 50,000 pcs simulation
                    const cartonsFor50k = Math.ceil(50000 / cup.pcsPerCarton);
                    const totalCbm50k = (cartonsFor50k * cbmPerCarton).toFixed(2);
                    const cartonCostLocal = cup.pcsPerCarton * cup.unitPriceUsd * currency.rate;

                    return (
                      <tr key={cup.id} className={`hover:bg-slate-50 transition-colors ${isCartonModified ? 'bg-amber-50/40' : ''}`}>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-950 font-black text-xs flex items-center justify-center border border-blue-200 font-mono shrink-0">
                              {cup.id}
                            </span>
                            <div>
                              <div className="font-bold text-slate-900">{cup.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">{cup.capacityMl}ml</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                          <div>Ø {cup.dimensions.topDiaMm}×{cup.dimensions.bottomDiaMm}mm</div>
                          <div className="text-slate-400">H: {cup.dimensions.heightMm}mm • {cup.paperGsm}</div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center space-x-1.5">
                              <input
                                type="number"
                                step="50"
                                min="10"
                                max="10000"
                                value={cup.pcsPerCarton}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  if (!isNaN(val) && val > 0 && onUpdateCupPcsPerCarton) {
                                    onUpdateCupPcsPerCarton(cup.id, val);
                                  }
                                }}
                                className="w-24 bg-slate-50 border-2 border-amber-400 focus:border-blue-600 rounded px-2 py-1 font-mono font-black text-slate-900 text-xs focus:bg-white focus:outline-none"
                              />
                              <span className="text-[11px] font-mono text-slate-600 font-bold">pcs/ctn</span>
                              {isCartonModified && (
                                <span className="text-[9px] bg-amber-200 text-amber-900 font-bold px-1.5 py-0.5 rounded font-mono">
                                  Custom
                                </span>
                              )}
                            </div>

                            {/* Quick Presets for this size */}
                            <div className="flex items-center space-x-1">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onUpdateCupPcsPerCarton) {
                                    onUpdateCupPcsPerCarton(cup.id, 1000);
                                    triggerSaveNotification(`Set ${cup.id} to 1,000 pcs standard`);
                                  }
                                }}
                                className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 rounded text-[9px] font-bold font-mono cursor-pointer"
                              >
                                1,000 std
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (onUpdateCupPcsPerCarton) {
                                    onUpdateCupPcsPerCarton(cup.id, 2000);
                                    triggerSaveNotification(`Set ${cup.id} to 2,000 pcs`);
                                  }
                                }}
                                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] font-mono cursor-pointer"
                              >
                                2,000
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (onUpdateCupPcsPerCarton) {
                                    onUpdateCupPcsPerCarton(cup.id, 500);
                                    triggerSaveNotification(`Set ${cup.id} to 500 pcs`);
                                  }
                                }}
                                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] font-mono cursor-pointer"
                              >
                                500
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-700">
                          {cup.cartonDimensionsCm.length} × {cup.cartonDimensionsCm.width} × {cup.cartonDimensionsCm.height} cm
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">
                          {cbmPerCarton.toFixed(4)} CBM
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-slate-700">
                          {cup.grossWeightKgPerCarton.toFixed(1)} kg
                        </td>

                        <td className="py-3 px-3 text-right font-mono">
                          <div className="font-bold text-blue-900">{cartonsFor50k} ctns</div>
                          <div className="text-[10px] text-slate-500">{totalCbm50k} CBM</div>
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                          {formatCurrency(cartonCostLocal, currency)}
                        </td>

                        <td className="py-3 px-3 text-center">
                          {isCartonModified ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (onUpdateCupPcsPerCarton) {
                                  onUpdateCupPcsPerCarton(cup.id, defaultSpec.pcsPerCarton);
                                  triggerSaveNotification(`Reset ${cup.id} to default ${defaultSpec.pcsPerCarton} pcs`);
                                }
                              }}
                              className="text-[10px] text-blue-600 hover:text-blue-800 underline font-bold cursor-pointer"
                            >
                              Reset
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-600 font-mono font-bold">1k Std</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Container Packaging Density & Load Matrix Card */}
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-xl p-5 shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b border-blue-800/80 pb-3 gap-2">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2">
                  <Box className="w-4 h-4 text-amber-400" />
                  <span>Container Capacity & Stacking Optimization Matrix</span>
                </h4>
                <p className="text-[11px] text-blue-200/80 mt-0.5">
                  Theoretical full container load capacity based on current carton packing densities and dimensions.
                </p>
              </div>

              <div className="flex items-center space-x-3 text-xs font-mono">
                <span className="bg-blue-800/60 px-2.5 py-1 rounded border border-blue-700 text-blue-200">
                  20ft FCL = 28.0 CBM
                </span>
                <span className="bg-indigo-800/60 px-2.5 py-1 rounded border border-indigo-700 text-indigo-200">
                  40ft HQ = 68.0 CBM
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {cups.slice(0, 4).map((cup) => {
                const cbm = (cup.cartonDimensionsCm.length * cup.cartonDimensionsCm.width * cup.cartonDimensionsCm.height) / 1000000;
                const ctnsIn20ft = Math.floor(28 / (cbm || 0.05));
                const cupsIn20ft = ctnsIn20ft * cup.pcsPerCarton;
                const ctnsIn40hq = Math.floor(68 / (cbm || 0.05));
                const cupsIn40hq = ctnsIn40hq * cup.pcsPerCarton;

                return (
                  <div key={cup.id} className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-amber-300 font-mono">{cup.id} ({cup.name})</span>
                      <span className="text-[10px] text-blue-200 font-mono">{cup.pcsPerCarton.toLocaleString()} pcs/ctn</span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>20ft Container:</span>
                        <span className="font-mono font-bold text-white">~{cupsIn20ft.toLocaleString()} cups</span>
                      </div>
                      <div className="flex justify-between text-slate-400 text-[11px]">
                        <span>Cartons count:</span>
                        <span className="font-mono">{ctnsIn20ft} ctns</span>
                      </div>

                      <div className="pt-1 border-t border-white/10 flex justify-between text-slate-300">
                        <span>40ft HQ Container:</span>
                        <span className="font-mono font-bold text-emerald-400">~{cupsIn40hq.toLocaleString()} cups</span>
                      </div>
                      <div className="flex justify-between text-slate-400 text-[11px]">
                        <span>Cartons count:</span>
                        <span className="font-mono">{ctnsIn40hq} ctns</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: DEDICATED SHIPPING & FREIGHT COSTS ENGINE */}
      {/* ========================================================================= */}
      {activeSubTab === 'shipping' && (
        <div className="space-y-6">
          {/* Top Control Bar & Quick Reset */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-black text-blue-950 uppercase tracking-widest flex items-center gap-1.5">
                  <Ship className="w-4 h-4 text-blue-600" />
                  <span>Sea Freight Tariffs & Logistics Cost Engine</span>
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                  Live Recalculation
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Modify ocean container rates per CBM, customize port routes, simulate full container loads (FCL/LCL), and set port demurrage terms.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                handleShippingChange('seaFreightRatePerCbmUsd', INVOICE_METADATA.shipping.seaFreightRatePerCbmUsd);
                handleShippingChange('originPort', INVOICE_METADATA.shipping.originPort);
                handleShippingChange('destinationPort', INVOICE_METADATA.shipping.destinationPort);
                handleShippingChange('transitTimeDaysMin', INVOICE_METADATA.shipping.transitTimeDaysMin);
                handleShippingChange('transitTimeDaysMax', INVOICE_METADATA.shipping.transitTimeDaysMax);
                handleShippingChange('transitType', INVOICE_METADATA.shipping.transitType);
                triggerSaveNotification('Reset all shipping configurations to audited factory PG6072897 defaults.');
              }}
              className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition-colors flex items-center space-x-1.5 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Shipping to Audited Defaults</span>
            </button>
          </div>

          {/* Primary Sea Freight Rate Editor & Quick Presets */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Main Rate Input Card (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Anchor className="w-4 h-4 text-blue-600" />
                    <span>Ocean Container Rate (USD / CBM)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Primary unit tariff used across the whole application to calculate landed shipping costs.
                  </p>
                </div>
                <div className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                  1 CBM = {(metadata.shipping.seaFreightRatePerCbmUsd * currency.rate).toFixed(2)} {currency.code}
                </div>
              </div>

              {/* Huge Numeric Input Box */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Active Sea Freight Tariff
                  </span>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-400 text-base">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={metadata.shipping.seaFreightRatePerCbmUsd}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val >= 0) {
                            handleShippingChange('seaFreightRatePerCbmUsd', val);
                          }
                        }}
                        className="w-44 bg-white border-2 border-blue-500 rounded-lg pl-8 pr-3 py-2 text-xl font-black font-mono text-blue-950 focus:outline-none shadow-xs"
                      />
                    </div>
                    <span className="text-sm font-mono font-bold text-slate-600">/ CBM</span>
                  </div>
                </div>

                {/* Quick Step Buttons */}
                <div className="flex items-center space-x-1.5 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Math.max(0, Number((metadata.shipping.seaFreightRatePerCbmUsd - 10).toFixed(2)));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Updated freight rate to $${updated}/CBM`);
                    }}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded font-mono font-bold text-xs text-slate-700 shadow-2xs"
                    title="Decrease by $10"
                  >
                    -$10
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd + 10).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Updated freight rate to $${updated}/CBM`);
                    }}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded font-mono font-bold text-xs text-slate-700 shadow-2xs"
                    title="Increase by $10"
                  >
                    +$10
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd + 50).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Updated freight rate to $${updated}/CBM`);
                    }}
                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded font-mono font-bold text-xs text-blue-800 shadow-2xs"
                    title="Increase by $50"
                  >
                    +$50
                  </button>
                </div>
              </div>

              {/* Rate Presets Chips */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Industry & Season Rate Presets:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleShippingChange('seaFreightRatePerCbmUsd', 385.563);
                      triggerSaveNotification('Applied Audited PG6072897 Benchmark ($385.56/CBM)');
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      Math.abs(metadata.shipping.seaFreightRatePerCbmUsd - 385.563) < 0.1
                        ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase opacity-80">Audited Benchmark</div>
                    <div className="text-xs font-black font-mono mt-0.5">$385.56 / CBM</div>
                    <div className="text-[9px] opacity-70 mt-0.5">Factory PG6072897</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleShippingChange('seaFreightRatePerCbmUsd', 320.0);
                      triggerSaveNotification('Applied Low Season Economy Rate ($320.00/CBM)');
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      Math.abs(metadata.shipping.seaFreightRatePerCbmUsd - 320.0) < 0.1
                        ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase opacity-80">Low Season / Off-Peak</div>
                    <div className="text-xs font-black font-mono mt-0.5">$320.00 / CBM</div>
                    <div className="text-[9px] opacity-70 mt-0.5">-17% Discount</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleShippingChange('seaFreightRatePerCbmUsd', 465.0);
                      triggerSaveNotification('Applied Peak Season / Red Sea Surcharge ($465.00/CBM)');
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      Math.abs(metadata.shipping.seaFreightRatePerCbmUsd - 465.0) < 0.1
                        ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase opacity-80">Peak / Red Sea Route</div>
                    <div className="text-xs font-black font-mono mt-0.5">$465.00 / CBM</div>
                    <div className="text-[9px] opacity-70 mt-0.5">+20% Surcharge</div>
                  </button>
                </div>
              </div>

              {/* Percentage Multipliers */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Quick Percentage Tariff Adjustments:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd * 0.90).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Applied -10% Freight Discount ($${updated}/CBM)`);
                    }}
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded text-xs font-bold font-mono transition-colors"
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd * 0.95).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Applied -5% Freight Discount ($${updated}/CBM)`);
                    }}
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded text-xs font-bold font-mono transition-colors"
                  >
                    -5%
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd * 1.05).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Applied +5% Freight Surcharge ($${updated}/CBM)`);
                    }}
                    className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors"
                  >
                    +5%
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd * 1.10).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Applied +10% Freight Surcharge ($${updated}/CBM)`);
                    }}
                    className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors"
                  >
                    +10%
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd * 1.20).toFixed(2));
                      handleShippingChange('seaFreightRatePerCbmUsd', updated);
                      triggerSaveNotification(`Applied +20% Freight Surcharge ($${updated}/CBM)`);
                    }}
                    className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 rounded text-xs font-bold font-mono transition-colors"
                  >
                    +20%
                  </button>

                  <div className="flex items-center space-x-1.5 ml-auto">
                    <input
                      type="number"
                      step="1"
                      value={customShippingPercent}
                      onChange={(e) => setCustomShippingPercent(e.target.value)}
                      className="w-14 bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs font-bold font-mono text-center"
                    />
                    <span className="text-xs font-bold text-slate-500">%</span>
                    <button
                      type="button"
                      onClick={() => {
                        const pct = parseFloat(customShippingPercent);
                        if (!isNaN(pct)) {
                          const updated = Number((metadata.shipping.seaFreightRatePerCbmUsd * (1 + pct / 100)).toFixed(2));
                          handleShippingChange('seaFreightRatePerCbmUsd', updated);
                          triggerSaveNotification(`Applied ${pct > 0 ? '+' : ''}${pct}% freight adjustment ($${updated}/CBM)`);
                        }
                      }}
                      className="px-3 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded text-xs font-bold shadow-2xs transition-colors"
                    >
                      Apply %
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Container Simulation Card (5 cols) */}
            <div className="lg:col-span-5 bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-xl p-5 shadow-md flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between border-b border-blue-800/80 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                    <Box className="w-4 h-4 text-blue-300" />
                    <span>Live Container Cost Simulation</span>
                  </span>
                  <span className="bg-blue-800/80 text-blue-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                    ${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM
                  </span>
                </div>

                <div className="space-y-3 mt-4 text-xs">
                  {/* Simulation 1: 350k doc benchmark (14.851 CBM) */}
                  <div className="bg-white/10 rounded-lg p-3 border border-white/10 space-y-1">
                    <div className="flex justify-between items-center text-blue-200 text-[11px] font-bold">
                      <span>Standard 350k Order (14.851 CBM)</span>
                      <span className="text-emerald-400 font-mono">53.0% of 20ft</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-lg font-black font-mono">
                        ${(14.851 * metadata.shipping.seaFreightRatePerCbmUsd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="font-mono text-blue-200 text-xs">
                        {formatCurrency(14.851 * metadata.shipping.seaFreightRatePerCbmUsd * currency.rate, currency)}
                      </span>
                    </div>
                  </div>

                  {/* Simulation 2: 20ft Full Container (28 CBM) */}
                  <div className="bg-white/5 rounded-lg p-3 border border-white/10 space-y-1">
                    <div className="flex justify-between items-center text-blue-200 text-[11px] font-bold">
                      <span>Full 20ft FCL Container (28.0 CBM)</span>
                      <span className="font-mono text-slate-300">~660,000 Pcs</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-base font-black font-mono">
                        ${(28.0 * metadata.shipping.seaFreightRatePerCbmUsd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="font-mono text-blue-200 text-xs">
                        {formatCurrency(28.0 * metadata.shipping.seaFreightRatePerCbmUsd * currency.rate, currency)}
                      </span>
                    </div>
                  </div>

                  {/* Simulation 3: 40ft High Cube Container (68 CBM) */}
                  <div className="bg-white/5 rounded-lg p-3 border border-white/10 space-y-1">
                    <div className="flex justify-between items-center text-blue-200 text-[11px] font-bold">
                      <span>Full 40ft HQ Container (68.0 CBM)</span>
                      <span className="font-mono text-slate-300">~1,600,000 Pcs</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-base font-black font-mono">
                        ${(68.0 * metadata.shipping.seaFreightRatePerCbmUsd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="font-mono text-blue-200 text-xs">
                        {formatCurrency(68.0 * metadata.shipping.seaFreightRatePerCbmUsd * currency.rate, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-blue-300/80 font-mono bg-black/20 p-2.5 rounded border border-blue-500/20">
                Formula: <strong className="text-white">Shipping Cost = Total CBM × Rate/CBM</strong>. Landed cost per cup updates immediately on calculator.
              </div>
            </div>
          </div>

          {/* Port Logistics, Route & Free Storage Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* PORT ROUTING & TRANSIT SPECIFICATIONS */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-blue-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-blue-600" />
                <span>Port Routing & Shipping Carrier Logistics</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Origin Port & Terminal (China)
                  </label>
                  <input
                    type="text"
                    value={metadata.shipping.originPort}
                    onChange={(e) => handleShippingChange('originPort', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <span className="text-[10px] text-slate-400 mr-1 self-center">Presets:</span>
                    {['Nanning Port / Qinzhou Port, Guangxi', 'Shanghai Port', 'Shenzhen / Yantian Port', 'Ningbo-Zhoushan Port'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          handleShippingChange('originPort', p);
                          triggerSaveNotification(`Origin port updated to ${p}`);
                        }}
                        className="text-[10px] bg-slate-100 hover:bg-blue-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                      >
                        {p.split(',')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Destination Port / Hub (GCC / KSA)
                  </label>
                  <input
                    type="text"
                    value={metadata.shipping.destinationPort}
                    onChange={(e) => handleShippingChange('destinationPort', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <span className="text-[10px] text-slate-400 mr-1 self-center">Presets:</span>
                    {['Riyadh Dry Port, KSA', 'Jeddah Islamic Port, KSA', 'King Abdulaziz Port Dammam, KSA', 'Jebel Ali Port, Dubai UAE'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          handleShippingChange('destinationPort', p);
                          triggerSaveNotification(`Destination updated to ${p}`);
                        }}
                        className="text-[10px] bg-slate-100 hover:bg-blue-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Min Transit Days
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={metadata.shipping.transitTimeDaysMin}
                      onChange={(e) => handleShippingChange('transitTimeDaysMin', parseInt(e.target.value) || 20)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Max Transit Days
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={metadata.shipping.transitTimeDaysMax}
                      onChange={(e) => handleShippingChange('transitTimeDaysMax', parseInt(e.target.value) || 35)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Shipping Freight Mode
                  </label>
                  <input
                    type="text"
                    value={metadata.shipping.transitType}
                    onChange={(e) => handleShippingChange('transitType', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* PORT STORAGE, DEMURRAGE & PRODUCTION TIMELINES */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-blue-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Port Storage Demurrage & Production Policy</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Free Port Storage
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        min="0"
                        value={metadata.production.storageFreeDays}
                        onChange={(e) => handleProductionChange('storageFreeDays', parseInt(e.target.value) || 30)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <span className="text-slate-500 font-bold shrink-0">Days</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Monthly Storage Rate
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-slate-400 font-mono font-bold">$</span>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={metadata.production.storageRatePerCbmMonthUsd}
                        onChange={(e) => handleProductionChange('storageRatePerCbmMonthUsd', parseFloat(e.target.value) || 7.0)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <span className="text-slate-500 font-bold text-[10px] shrink-0">/CBM/mo</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Production Lead Time
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        min="5"
                        value={metadata.production.leadTimeWorkingDays}
                        onChange={(e) => handleProductionChange('leadTimeWorkingDays', parseInt(e.target.value) || 25)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <span className="text-slate-500 font-bold shrink-0">Days</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Quote Validity
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        min="1"
                        value={metadata.production.validityDays}
                        onChange={(e) => handleProductionChange('validityDays', parseInt(e.target.value) || 30)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <span className="text-slate-500 font-bold shrink-0">Days</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Tolerance & Packaging Policy
                  </label>
                  <input
                    type="text"
                    value={metadata.production.tolerancePolicy}
                    onChange={(e) => handleProductionChange('tolerancePolicy', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 5: DATE & TIME SETTINGS */}
      {/* ========================================================================= */}
      {activeSubTab === 'datetime' && (
        <div className="space-y-6">
          {/* Header Description & Action Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Date, Timezone & Logistics Schedule Configuration</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Customize operational timezones, calendar date formats, Hijri display, and factory production lead-time models.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="reset-datetime-settings-btn"
                  onClick={() => {
                    onResetDateTimeSettings();
                    triggerSaveNotification('Date & Time settings reset to defaults.');
                  }}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1 cursor-pointer border border-slate-200 dark:border-slate-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>

                <button
                  type="button"
                  id="save-datetime-settings-btn"
                  onClick={() => triggerSaveNotification('Date & Time settings saved successfully.')}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Settings</span>
                </button>
              </div>
            </div>

            {/* Quick Live Preview Bar */}
            <div className="bg-gradient-to-r from-blue-900 to-slate-900 text-white p-4 rounded-xl shadow-inner border border-blue-800/60 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                    Active Regional Time
                  </span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded font-mono text-cyan-200">
                    {dateTimeSettings.timezone}
                  </span>
                </div>
                <div className="text-lg sm:text-xl font-mono font-black tracking-tight text-white flex flex-wrap items-baseline gap-2">
                  <span>{formatCustomDate(new Date(), dateTimeSettings)}</span>
                  <span className="text-cyan-300">{formatCustomTime(new Date(), dateTimeSettings)}</span>
                </div>
              </div>

              {dateTimeSettings.showHijriDate && (
                <div className="bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-2 rounded-lg text-right">
                  <span className="text-[10px] uppercase font-bold text-amber-300 block">
                    Islamic Hijri Date
                  </span>
                  <span className="text-xs font-bold font-mono text-amber-100">
                    {getHijriDateString(new Date())}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Section 1: Timezone Settings */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Globe className="w-4 h-4 text-blue-600" />
              <span>1. Operational Timezone</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { id: 'Asia/Riyadh', label: 'Riyadh / Saudi Arabia (GMT+3)', hub: 'GCC Headquarters / Client Hub' },
                { id: 'Asia/Dubai', label: 'Dubai / UAE (GMT+4)', hub: 'Regional Trade Logistics' },
                { id: 'Asia/Shanghai', label: 'Shanghai / Qinzhou (GMT+8)', hub: 'Factory & Manufacturing Port' },
                { id: 'Europe/London', label: 'London / United Kingdom (GMT+0/+1)', hub: 'European Trading Hub' },
                { id: 'America/New_York', label: 'New York / US Eastern (GMT-5/-4)', hub: 'North American Operations' },
                { id: 'UTC', label: 'Coordinated Universal Time (UTC)', hub: 'Global Standard' },
              ].map((tz) => {
                const isSelected = dateTimeSettings.timezone === tz.id;
                return (
                  <button
                    key={tz.id}
                    type="button"
                    onClick={() => {
                      onUpdateDateTimeSettings({ timezone: tz.id });
                      triggerSaveNotification(`Timezone set to ${tz.label}`);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200 shadow-xs ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-xs">{tz.label}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{tz.hub}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Timezone Input */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Or enter custom IANA Timezone ID:
              </label>
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={dateTimeSettings.timezone}
                  onChange={(e) => onUpdateDateTimeSettings({ timezone: e.target.value })}
                  placeholder="e.g. Asia/Riyadh, Europe/Paris, America/Chicago"
                  className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Date Format Selector */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <CalendarDays className="w-4 h-4 text-blue-600" />
              <span>2. Date Display Format</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { format: 'YYYY-MM-DD' as DateFormat, label: 'YYYY-MM-DD', desc: 'ISO 8601 Standard (e.g. 2026-02-15)' },
                { format: 'DD/MM/YYYY' as DateFormat, label: 'DD/MM/YYYY', desc: 'GCC & European Standard (e.g. 15/02/2026)' },
                { format: 'MM/DD/YYYY' as DateFormat, label: 'MM/DD/YYYY', desc: 'US Standard (e.g. 02/15/2026)' },
                { format: 'DD MMM YYYY' as DateFormat, label: 'DD MMM YYYY', desc: 'Expanded Text (e.g. 15 Feb 2026)' },
                { format: 'YYYY/MM/DD' as DateFormat, label: 'YYYY/MM/DD', desc: 'East Asian Commercial (e.g. 2026/02/15)' },
              ].map((item) => {
                const isSelected = dateTimeSettings.dateFormat === item.format;
                const sampleDate = formatCustomDate(new Date(), { ...dateTimeSettings, dateFormat: item.format });
                return (
                  <button
                    key={item.format}
                    type="button"
                    onClick={() => {
                      onUpdateDateTimeSettings({ dateFormat: item.format });
                      triggerSaveNotification(`Date format updated to ${item.label}`);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200 shadow-xs ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-xs">{item.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">{item.desc}</p>
                    <div className="bg-white dark:bg-slate-950 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 font-mono text-xs font-bold text-blue-700 dark:text-blue-300 text-center">
                      {sampleDate}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Time Format & Header Clock */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Time Format */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Timer className="w-4 h-4 text-blue-600" />
                <span>3. Time Format & Clock Style</span>
              </h4>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateDateTimeSettings({ timeFormat: '12h' })}
                    className={`py-3 px-3 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                      dateTimeSettings.timeFormat === '12h'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>12-Hour Format</span>
                    <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {formatCustomTime(new Date(), { ...dateTimeSettings, timeFormat: '12h' })}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateDateTimeSettings({ timeFormat: '24h' })}
                    className={`py-3 px-3 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                      dateTimeSettings.timeFormat === '24h'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>24-Hour Format</span>
                    <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {formatCustomTime(new Date(), { ...dateTimeSettings, timeFormat: '24h' })}
                    </span>
                  </button>
                </div>

                {/* Show Seconds Toggle */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      Include Seconds in Timestamp
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Display seconds precision (HH:MM:SS)
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dateTimeSettings.showSeconds}
                      onChange={(e) => onUpdateDateTimeSettings({ showSeconds: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Live Header Clock Toggle */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      Show Live Clock in Header Bar
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Displays active regional time in the top portal bar
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dateTimeSettings.showLiveClockInHeader}
                      onChange={(e) => onUpdateDateTimeSettings({ showLiveClockInHeader: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Hijri Islamic Calendar */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Moon className="w-4 h-4 text-amber-500" />
                <span>4. Islamic Lunar (Hijri) Calendar</span>
              </h4>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      Enable Hijri Dual Date Display
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Show Umm al-Qura lunar dates on official quotations, invoices, and exports
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dateTimeSettings.showHijriDate}
                      onChange={(e) => onUpdateDateTimeSettings({ showHijriDate: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Live Hijri Render Preview
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                      Gregorian: {formatCustomDate(new Date(), dateTimeSettings)}
                    </span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-300/40">
                      {getHijriDateString(new Date())}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Logistics Work-Week & Lead-Time Timeline Settings */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Truck className="w-4 h-4 text-blue-600" />
              <span>5. Factory Production & Logistics Timeline Parameters</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Work Days Per Week */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Factory Work Schedule:
                </label>
                <select
                  value={dateTimeSettings.workDaysPerWeek}
                  onChange={(e) => onUpdateDateTimeSettings({ workDaysPerWeek: Number(e.target.value) as 5 | 6 | 7 })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white"
                >
                  <option value={6}>6 Days / Week (Mon-Sat, China Factory Standard)</option>
                  <option value={5}>5 Days / Week (Mon-Fri, Commercial Schedule)</option>
                  <option value={7}>7 Days / Week (Continuous Operations)</option>
                </select>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Used for calculating production lead-time business days.
                </p>
              </div>

              {/* Default Production Lead Time (stored in metadata.production.productionLeadDays) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Manufacturing Lead Duration:
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={metadata.production.leadTimeWorkingDays}
                    onChange={(e) =>
                      onUpdateMetadata({
                        ...metadata,
                        production: {
                          ...metadata.production,
                          leadTimeWorkingDays: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white"
                  />
                  <span className="text-xs font-bold text-slate-500">Days</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Standard factory printing & forming time.
                </p>
              </div>

              {/* Default Ocean Transit Time (stored in metadata.shipping.transitTimeDaysMin & transitTimeDaysMax) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Ocean Freight Voyage Window:
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={metadata.shipping.transitTimeDaysMin}
                    onChange={(e) =>
                      onUpdateMetadata({
                        ...metadata,
                        shipping: {
                          ...metadata.shipping,
                          transitTimeDaysMin: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-1/2 px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-center"
                    placeholder="Min"
                  />
                  <span className="text-xs text-slate-400">-</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={metadata.shipping.transitTimeDaysMax}
                    onChange={(e) =>
                      onUpdateMetadata({
                        ...metadata,
                        shipping: {
                          ...metadata.shipping,
                          transitTimeDaysMax: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-1/2 px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-center"
                    placeholder="Max"
                  />
                  <span className="text-xs font-bold text-slate-500">Days</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Qinzhou Port to Riyadh Dry Port via Dammam.
                </p>
              </div>
            </div>

            {/* Default Quote Validity Days */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Default Quotation Validity Period:
                </label>
                <div className="flex items-center space-x-2">
                  {[14, 30, 45, 60].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => onUpdateDateTimeSettings({ validityDays: days })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        dateTimeSettings.validityDays === days
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={dateTimeSettings.validityDays}
                    onChange={(e) => onUpdateDateTimeSettings({ validityDays: Math.max(1, Number(e.target.value)) })}
                    className="w-20 px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              {/* Dual Timezone in Top Bar & Timeline */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    Dual Destination & Factory Timezones
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Display both Destination (Riyadh) and Factory (Shanghai) times
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dateTimeSettings.showDualTimezone}
                    onChange={(e) => onUpdateDateTimeSettings({ showDualTimezone: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            {/* Invoice Overdue & Aging Timer Threshold Settings */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                    <label className="text-xs font-black uppercase text-rose-900 dark:text-rose-200 tracking-wider">
                      Invoice Overdue Timer Threshold (Red Alert)
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
                    Unpaid / active saved invoices will turn visibly <strong className="text-rose-600 dark:text-rose-400">RED</strong> with an aging countdown alert once they reach or exceed this number of days (Standard default is 30 days).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {[7, 14, 21, 30, 45, 60, 90].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => {
                        onUpdateDateTimeSettings({ overdueDaysThreshold: days });
                        triggerSaveNotification(`Overdue red alert timer set to ${days} days.`);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        (dateTimeSettings.overdueDaysThreshold ?? 30) === days
                          ? 'bg-rose-600 text-white shadow-xs ring-2 ring-rose-400/40'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                      }`}
                    >
                      {days}d{days === 30 ? ' (Std)' : ''}
                    </button>
                  ))}

                  <div className="flex items-center space-x-1 pl-1">
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={dateTimeSettings.overdueDaysThreshold ?? 30}
                      onChange={(e) =>
                        onUpdateDateTimeSettings({ overdueDaysThreshold: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-16 px-2 py-1 bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 rounded-lg text-xs font-mono font-black text-center text-rose-600 dark:text-rose-400 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    />
                    <span className="text-[11px] font-bold text-slate-500">Days</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Timeline Simulation Card */}
            {(() => {
              const sim = calculateFulfillmentTimeline(
                metadata.production.leadTimeWorkingDays,
                metadata.shipping.transitTimeDaysMin,
                metadata.shipping.transitTimeDaysMax,
                dateTimeSettings,
                dateTimeSettings.customIssueDate
              );
              return (
                <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-blue-600" />
                    <span>Live Timeline Simulation with Current Parameters</span>
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">1. Issue Date</span>
                      <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200">
                        {formatCustomDate(sim.issueDate, dateTimeSettings)}
                      </span>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] uppercase font-bold text-blue-500 block">2. Factory Ready</span>
                      <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400">
                        {formatCustomDate(sim.productionReadyDate, dateTimeSettings)}
                      </span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">+{sim.calendarLeadDays}d mfg</span>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] uppercase font-bold text-emerald-500 block">3. Dry Port Arrival</span>
                      <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        {formatCustomDate(sim.estimatedArrivalDate, dateTimeSettings)}
                      </span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">+{sim.avgTransitDays}d transit</span>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] uppercase font-bold text-rose-500 block">4. Quote Expiry</span>
                      <span className="text-xs font-bold font-mono text-rose-600 dark:text-rose-400">
                        {formatCustomDate(sim.quoteExpiryDate, dateTimeSettings)}
                      </span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">{dateTimeSettings.validityDays}d validity</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: SELLER & INVOICE ENTITY METADATA */}
      {/* ========================================================================= */}
      {activeSubTab === 'seller' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Supplier, Buyer & Formal Document Configuration</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                These details will be populated directly onto the printable Pro-Forma Invoice, contract notes, and logistics timeline.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onResetMetadata();
                triggerSaveNotification('Reset supplier & invoice data to Guangxi Progreen defaults.');
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition-colors flex items-center space-x-1.5 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Invoice Defaults</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* SELLER / SUPPLIER INFORMATION */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-blue-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Supplier / Factory Profile (Seller)</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={metadata.supplier.name}
                    onChange={(e) => handleSupplierChange('name', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Factory & Legal Address
                  </label>
                  <input
                    type="text"
                    value={metadata.supplier.address}
                    onChange={(e) => handleSupplierChange('address', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Contact Dept / Person
                    </label>
                    <input
                      type="text"
                      value={metadata.supplier.contact}
                      onChange={(e) => handleSupplierChange('contact', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Supplier Email
                    </label>
                    <input
                      type="email"
                      value={metadata.supplier.email ?? 'sales@progreen-packaging.cn'}
                      onChange={(e) => handleSupplierChange('email', e.target.value)}
                      placeholder="sales@company.com"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Bank Beneficiary Name
                    </label>
                    <input
                      type="text"
                      value={metadata.supplier.beneficiaryName ?? 'GUANGXI PROGREEN PACKAGING CO., LTD.'}
                      onChange={(e) => handleSupplierChange('beneficiaryName', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Bank SWIFT / Account
                    </label>
                    <input
                      type="text"
                      value={metadata.supplier.swiftCode ?? 'BKCHCNBJ920'}
                      onChange={(e) => handleSupplierChange('swiftCode', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono focus:border-blue-600 focus:bg-white focus:outline-none text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* CLIENT / BUYER & DOCUMENT CODES */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-blue-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>Buyer Profile & Invoice Identifiers</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Pro-Forma Invoice Ref
                    </label>
                    <input
                      type="text"
                      value={metadata.invoiceNumber}
                      onChange={(e) => onUpdateMetadata({ ...metadata, invoiceNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Purchase Order Code
                    </label>
                    <input
                      type="text"
                      value={metadata.referenceCode}
                      onChange={(e) => onUpdateMetadata({ ...metadata, referenceCode: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Buyer / Client Company Name
                  </label>
                  <input
                    type="text"
                    value={metadata.client.company}
                    onChange={(e) => handleClientChange('company', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Delivery Destination Port / Hub
                  </label>
                  <input
                    type="text"
                    value={metadata.client.destination}
                    onChange={(e) => handleClientChange('destination', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Production Lead Time
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        value={metadata.production.leadTimeWorkingDays}
                        onChange={(e) => handleProductionChange('leadTimeWorkingDays', parseInt(e.target.value) || 25)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <span className="text-slate-500 font-bold shrink-0">Days</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Free Port Storage
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        value={metadata.production.storageFreeDays}
                        onChange={(e) => handleProductionChange('storageFreeDays', parseInt(e.target.value) || 30)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <span className="text-slate-500 font-bold shrink-0">Days</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: APPEARANCE, THEMES (LIGHT, DARK, CUSTOM) & FONTS */}
      {/* ========================================================================= */}
      {activeSubTab === 'appearance' && (
        <div className="space-y-6">
          
          {/* BRAND IDENTITY & CUSTOM LOGO SETTINGS */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <span>Brand Identity & Logo Customizer</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Upload a custom corporate logo, enter an image URL, or use the default Cyber Circuit 'A' emblem. Syncs live across header, quotes, and reports.
                </p>
              </div>

              {themeSettings.logoUrl && (
                <button
                  type="button"
                  onClick={handleResetLogo}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 hover:border-rose-300 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Default Logo</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1 items-start">
              {/* Left Column: Live Logo Preview Card */}
              <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3.5">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                  Live Logo Preview
                </span>

                <div className="flex items-center justify-center p-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-inner">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="w-20 h-20 bg-white p-2 rounded-2xl shadow-md border border-slate-200 flex items-center justify-center">
                      <AppLogo logoUrl={themeSettings.logoUrl} className="w-16 h-16" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                        Optima Arabia
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {themeSettings.logoUrl ? 'Custom Logo Active' : 'Default Cyber "A" Emblem'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Header Context Preview */}
                <div className="bg-[#1e3a8a] p-2.5 rounded-lg border border-blue-900 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-white/95 p-1 rounded-md shadow-xs flex items-center justify-center">
                      <AppLogo logoUrl={themeSettings.logoUrl} className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-[11px] font-black text-white leading-none">OPTIMA ARABIA</div>
                      <div className="text-[8px] text-blue-200 font-bold uppercase tracking-wider mt-0.5">Procurement Portal</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider px-2 py-0.5 bg-black/30 rounded">
                    Header Live
                  </span>
                </div>
              </div>

              {/* Right Column: Upload / URL / Presets Controls */}
              <div className="lg:col-span-7 space-y-4">
                {/* Method Tabs */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 gap-1">
                  <button
                    type="button"
                    onClick={() => setLogoTab('upload')}
                    className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      logoTab === 'upload'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image File</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLogoTab('url')}
                    className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      logoTab === 'url'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Image URL Link</span>
                  </button>
                </div>

                {/* Tab 1: File Upload Box */}
                {logoTab === 'upload' && (
                  <div className="space-y-3">
                    <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-5 flex flex-col items-center justify-center gap-2 cursor-pointer bg-slate-50/60 dark:bg-slate-900/40 hover:bg-blue-50/30 transition-all group">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml,image/webp"
                        onChange={handleLogoFileUpload}
                        className="hidden"
                      />
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-center">
                        <span className="text-xs font-black text-slate-800 dark:text-slate-200 block">
                          Click to Browse or Drag & Drop Brand Logo
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                          Supports PNG (with transparency), SVG, JPEG, and WebP
                        </span>
                      </div>
                    </label>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Instant offline client-side storage</span>
                      {themeSettings.logoUrl && (
                        <button
                          type="button"
                          onClick={handleResetLogo}
                          className="text-rose-600 hover:underline font-bold cursor-pointer"
                        >
                          Remove custom logo
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab 2: Direct Image URL */}
                {logoTab === 'url' && (
                  <form onSubmit={handleApplyLogoUrl} className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                        Direct Image URL (HTTPS)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://example.com/brand-logo.png"
                          value={logoInputUrl}
                          onChange={(e) => setLogoInputUrl(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
                        >
                          Apply URL
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Provide a direct web link to an online corporate logo or SVG file.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
          
          {/* THEME MODE SELECTOR CARDS */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Brush className="w-4 h-4 text-blue-600" />
                  <span>Interface Theme Mode (Light, Dark, & Custom Color Builder)</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select between default High-Density Light, sleek Dark mode, or customize your own brand color palette.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onResetThemeSettings();
                  triggerSaveNotification('Reset theme to Default Light & Plus Jakarta Sans');
                }}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Theme</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {/* LIGHT THEME */}
              <button
                type="button"
                onClick={() => {
                  onUpdateThemeSettings({ mode: 'light' });
                  triggerSaveNotification('Switched to Light Theme');
                }}
                className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden flex flex-col justify-between cursor-pointer ${
                  themeSettings.mode === 'light'
                    ? 'border-blue-600 bg-white shadow-md ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {themeSettings.mode === 'light' && (
                  <div className="absolute top-3.5 right-3.5 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <div className="flex items-center space-x-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-900 block leading-tight">Light Mode</span>
                    <span className="text-[10px] text-slate-500 leading-tight">Enterprise High-Density</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-1.5 shadow-xs">
                  <div className="h-2 w-20 bg-blue-900 rounded"></div>
                  <div className="h-1.5 w-full bg-slate-200 rounded"></div>
                  <div className="h-1.5 w-3/4 bg-slate-200 rounded"></div>
                </div>
              </button>

              {/* DARK THEME */}
              <button
                type="button"
                onClick={() => {
                  onUpdateThemeSettings({ mode: 'dark' });
                  triggerSaveNotification('Switched to Dark Theme');
                }}
                className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden flex flex-col justify-between cursor-pointer ${
                  themeSettings.mode === 'dark'
                    ? 'border-blue-500 bg-slate-900 text-white shadow-md ring-2 ring-blue-500/20'
                    : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-700'
                }`}
              >
                {themeSettings.mode === 'dark' && (
                  <div className="absolute top-3.5 right-3.5 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <div className="flex items-center space-x-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-blue-400 flex items-center justify-center shrink-0">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block leading-tight">Dark Mode</span>
                    <span className="text-[10px] text-slate-400 leading-tight">Obsidian Logistics</span>
                  </div>
                </div>
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-2.5 space-y-1.5 shadow-xs">
                  <div className="h-2 w-20 bg-blue-500 rounded"></div>
                  <div className="h-1.5 w-full bg-slate-700 rounded"></div>
                  <div className="h-1.5 w-3/4 bg-slate-700 rounded"></div>
                </div>
              </button>

              {/* CUSTOM THEME */}
              <button
                type="button"
                onClick={() => {
                  onUpdateThemeSettings({ mode: 'custom' });
                  triggerSaveNotification('Custom Theme Mode Activated');
                }}
                className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden flex flex-col justify-between cursor-pointer ${
                  themeSettings.mode === 'custom'
                    ? 'border-purple-500 bg-white shadow-md ring-2 ring-purple-400/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {themeSettings.mode === 'custom' && (
                  <div className="absolute top-3.5 right-3.5 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <div className="flex items-center space-x-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-900 block leading-tight">Custom Colors</span>
                    <span className="text-[10px] text-slate-500 leading-tight">Pick Custom Palette</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 pt-2">
                  <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 shadow-xs"></div>
                  <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shadow-xs"></div>
                  <div className="w-3.5 h-3.5 rounded-full bg-purple-600 shadow-xs"></div>
                  <div className="w-3.5 h-3.5 rounded-full bg-rose-500 shadow-xs"></div>
                  <div className="w-3.5 h-3.5 rounded-full bg-cyan-500 shadow-xs"></div>
                </div>
              </button>
            </div>
          </div>

          {/* 1-CLICK CUSTOM CURATED PALETTES */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Curated 1-Click Color Presets</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CUSTOM_PALETTES.map((palette) => (
                <button
                  key={palette.name}
                  type="button"
                  onClick={() => {
                    onUpdateThemeSettings({
                      mode: 'custom',
                      customColors: { ...palette.colors },
                    });
                    triggerSaveNotification(`Applied "${palette.name}" color preset`);
                  }}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 transition-all text-left bg-white hover:bg-slate-50 shadow-xs group flex flex-col justify-between cursor-pointer min-h-[105px]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-blue-700">
                        {palette.name}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">{palette.desc}</p>
                  </div>

                  <div className="flex items-center space-x-1.5 mt-3 pt-2 border-t border-slate-100">
                    <div className="w-5 h-5 rounded border border-black/15 shadow-2xs" style={{ backgroundColor: palette.colors.bg }} title="Background" />
                    <div className="w-5 h-5 rounded border border-black/15 shadow-2xs" style={{ backgroundColor: palette.colors.surface }} title="Surface" />
                    <div className="w-5 h-5 rounded border border-black/15 shadow-2xs" style={{ backgroundColor: palette.colors.primary }} title="Primary Accent" />
                    <div className="w-5 h-5 rounded border border-black/15 shadow-2xs" style={{ backgroundColor: palette.colors.accent }} title="Secondary Accent" />
                    <div className="w-5 h-5 rounded border border-black/15 shadow-2xs" style={{ backgroundColor: palette.colors.headerBg }} title="Header" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* CUSTOM COLOR PICKER STUDIO */}
          {themeSettings.mode === 'custom' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-purple-600" />
                <span>Custom Color Palette Fine-Tuner</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Background Color */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">
                    Background Canvas Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={themeSettings.customColors.bg}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, bg: e.target.value },
                        })
                      }
                      className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={themeSettings.customColors.bg}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, bg: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>

                {/* Surface / Card Color */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">
                    Card & Container Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={themeSettings.customColors.surface}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, surface: e.target.value },
                        })
                      }
                      className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={themeSettings.customColors.surface}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, surface: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>

                {/* Primary Accent Color */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">
                    Primary Accent Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={themeSettings.customColors.primary}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: {
                            ...themeSettings.customColors,
                            primary: e.target.value,
                            primaryHover: e.target.value,
                          },
                        })
                      }
                      className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={themeSettings.customColors.primary}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: {
                            ...themeSettings.customColors,
                            primary: e.target.value,
                            primaryHover: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>

                {/* Text / Body Color */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">
                    Text / Content Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={themeSettings.customColors.text}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, text: e.target.value },
                        })
                      }
                      className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={themeSettings.customColors.text}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, text: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>

                {/* Border Color */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">
                    Border Line Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={themeSettings.customColors.border}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, border: e.target.value },
                        })
                      }
                      className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={themeSettings.customColors.border}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, border: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>

                {/* Header Navigation Background */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">
                    Top Navigation Header Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={themeSettings.customColors.headerBg}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, headerBg: e.target.value },
                        })
                      }
                      className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={themeSettings.customColors.headerBg}
                      onChange={(e) =>
                        onUpdateThemeSettings({
                          customColors: { ...themeSettings.customColors, headerBg: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FONT FAMILY CHOOSER */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-blue-600" />
                  <span>Typography & Font Family Selection</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Change the entire application font family for optimal readability or branded executive presentations.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FONT_OPTIONS.map((f) => {
                const isSelected = themeSettings.font === f.id;

                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onUpdateThemeSettings({ font: f.id });
                      triggerSaveNotification(`Active Font: ${f.name}`);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20 shadow-sm'
                        : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900" style={{ fontFamily: f.id }}>
                        {f.name}
                      </span>
                      {isSelected && (
                        <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                          ✓
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">{f.desc}</p>
                    <div className="mt-2 text-xs font-semibold text-slate-700 truncate" style={{ fontFamily: f.id }}>
                      100,000 Pcs • 3oz Single-Wall Cup • $385.56
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LIVE THEMED PREVIEW CARD */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-emerald-600" />
              <span>Live Theme & Font Verification</span>
            </h3>

            <div
              className="p-6 rounded-xl border transition-colors space-y-4"
              style={{
                fontFamily: themeSettings.font,
                backgroundColor:
                  themeSettings.mode === 'custom'
                    ? themeSettings.customColors.bg
                    : themeSettings.mode === 'dark'
                    ? '#090d16'
                    : '#f8fafc',
                color:
                  themeSettings.mode === 'custom'
                    ? themeSettings.customColors.text
                    : themeSettings.mode === 'dark'
                    ? '#f8fafc'
                    : '#0f172a',
                borderColor:
                  themeSettings.mode === 'custom'
                    ? themeSettings.customColors.border
                    : themeSettings.mode === 'dark'
                    ? '#1e293b'
                    : '#e2e8f0',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: themeSettings.mode === 'custom' ? themeSettings.customColors.border : themeSettings.mode === 'dark' ? '#1e293b' : '#e2e8f0' }}>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider">
                    Optima Arabia Procurement Sample
                  </h4>
                  <p className="text-xs opacity-75">
                    Live styled container matching active font ({themeSettings.font}) & active theme ({themeSettings.mode.toUpperCase()})
                  </p>
                </div>
                <span
                  className="px-3 py-1 rounded text-xs font-bold font-mono"
                  style={{
                    backgroundColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.primary
                        : themeSettings.mode === 'dark'
                        ? '#3b82f6'
                        : '#1e3a8a',
                    color: '#ffffff',
                  }}
                >
                  350,000 Units • Active PO
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className="p-3 rounded-lg border"
                  style={{
                    backgroundColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.surface
                        : themeSettings.mode === 'dark'
                        ? '#111827'
                        : '#ffffff',
                    borderColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.border
                        : themeSettings.mode === 'dark'
                        ? '#1f2937'
                        : '#e2e8f0',
                  }}
                >
                  <span className="text-[10px] uppercase font-bold opacity-60">Landed Unit Price</span>
                  <div className="text-lg font-black font-mono mt-0.5">
                    {formatCurrency(0.048 * currency.rate, currency, { isUnit: true })}
                  </div>
                </div>

                <div
                  className="p-3 rounded-lg border"
                  style={{
                    backgroundColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.surface
                        : themeSettings.mode === 'dark'
                        ? '#111827'
                        : '#ffffff',
                    borderColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.border
                        : themeSettings.mode === 'dark'
                        ? '#1f2937'
                        : '#e2e8f0',
                  }}
                >
                  <span className="text-[10px] uppercase font-bold opacity-60">Factory Subtotal</span>
                  <div className="text-lg font-black font-mono mt-0.5">
                    {formatCurrency(5600 * currency.rate, currency)}
                  </div>
                </div>

                <div
                  className="p-3 rounded-lg border"
                  style={{
                    backgroundColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.surface
                        : themeSettings.mode === 'dark'
                        ? '#111827'
                        : '#ffffff',
                    borderColor:
                      themeSettings.mode === 'custom'
                        ? themeSettings.customColors.border
                        : themeSettings.mode === 'dark'
                        ? '#1f2937'
                        : '#e2e8f0',
                  }}
                >
                  <span className="text-[10px] uppercase font-bold opacity-60">Sea Freight Rate</span>
                  <div className="text-lg font-black font-mono mt-0.5">
                    ${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)} / CBM
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
