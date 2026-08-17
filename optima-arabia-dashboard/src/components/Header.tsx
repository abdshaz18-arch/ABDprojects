import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Coins, 
  FileText, 
  Printer, 
  RotateCcw, 
  CheckCircle2, 
  Sliders, 
  Info,
  Layers,
  ChevronDown,
  Settings,
  Calculator,
  Sun,
  Moon,
  Palette,
  Check,
  MessageSquare,
  Boxes,
  Package,
  Clock,
  Globe,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { Currency, InvoiceMetadata, ThemeSettings, MainTabType, DateTimeSettings } from '../types';
import { CURRENCIES } from '../data/currencies';
import { DEFAULT_DATE_TIME_SETTINGS, formatCustomDate, formatCustomTime, getHijriDateString } from '../utils/dateTime';
import { AppLogo } from './AppLogo';

interface Props {
  activeMainTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  metadata: InvoiceMetadata;
  themeSettings: ThemeSettings;
  dateTimeSettings?: DateTimeSettings;
  selectedCurrency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  onCustomRateChange: (newRate: number) => void;
  onLoadPresetFullOrder: () => void;
  onResetOrder: () => void;
  onOpenSpecsModal: () => void;
  onOpenExportModal: () => void;
  onOpenChat?: () => void;
  isMultiMode: boolean;
  onToggleMode: (multi: boolean) => void;
}

export const Header: React.FC<Props> = ({
  activeMainTab,
  onTabChange,
  metadata,
  themeSettings,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS,
  selectedCurrency,
  onCurrencyChange,
  onCustomRateChange,
  onLoadPresetFullOrder,
  onResetOrder,
  onOpenSpecsModal,
  onOpenExportModal,
  onOpenChat,
  isMultiMode,
  onToggleMode,
}) => {
  const [showFxPopover, setShowFxPopover] = useState(false);
  const [customRateInput, setCustomRateInput] = useState(selectedCurrency.rate.toString());
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    if (!dateTimeSettings.showLiveClockInHeader) return;
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, [dateTimeSettings.showLiveClockInHeader]);

  const handleSelectCurrency = (code: string) => {
    const found = CURRENCIES.find((c) => c.code === code);
    if (found) {
      onCurrencyChange(found);
      setCustomRateInput(found.rate.toString());
    }
  };

  const handleApplyCustomRate = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customRateInput);
    if (!isNaN(val) && val > 0) {
      onCustomRateChange(val);
      setShowFxPopover(false);
    }
  };

  return (
    <header 
      className="text-white shadow-lg sticky top-0 z-40 transition-colors"
      style={{
        backgroundColor:
          themeSettings.mode === 'custom'
            ? themeSettings.customColors.headerBg
            : themeSettings.mode === 'dark'
            ? '#090d16'
            : '#1e3a8a',
        borderBottom: `1px solid ${
          themeSettings.mode === 'custom'
            ? themeSettings.customColors.border
            : themeSettings.mode === 'dark'
            ? '#1e293b'
            : '#1e40af'
        }`
      }}
    >
      {/* Top micro-bar with document intelligence & Freight rate */}
      <div 
        className="px-4 sm:px-8 py-1.5 text-xs flex flex-wrap justify-between items-center opacity-95 border-b gap-2"
        style={{
          backgroundColor:
            themeSettings.mode === 'custom'
              ? 'rgba(0,0,0,0.2)'
              : themeSettings.mode === 'dark'
              ? '#05080f'
              : '#172554',
          borderColor:
            themeSettings.mode === 'custom'
              ? themeSettings.customColors.border
              : themeSettings.mode === 'dark'
              ? '#1e293b'
              : '#1e3a8a',
        }}
      >
        <div className="flex items-center space-x-2 sm:space-x-3 overflow-hidden text-[11px]">
          <span className="flex items-center font-bold uppercase tracking-wider shrink-0">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
            <span>{metadata.invoiceNumber}</span>
          </span>
          {dateTimeSettings.showLiveClockInHeader && (
            <>
              <span className="opacity-40 hidden md:inline">•</span>
              <div 
                className="hidden md:flex items-center space-x-1.5 px-2 py-0.5 rounded bg-black/30 border border-white/15 text-[10px] font-mono text-cyan-200"
                title={`Configured timezone: ${dateTimeSettings.timezone}`}
              >
                <Clock className="w-3 h-3 text-cyan-300 animate-spin-slow" />
                <span>{formatCustomTime(currentTime, dateTimeSettings)}</span>
                <span className="text-white/60 font-sans text-[9px] uppercase font-bold tracking-wider">
                  {dateTimeSettings.timezone.split('/')[1] || dateTimeSettings.timezone}
                </span>
                {dateTimeSettings.showHijriDate && (
                  <span className="text-amber-300/90 text-[9px] border-l border-white/20 pl-1.5 ml-0.5">
                    {getHijriDateString(currentTime)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right side: Freight Rate Badge */}
        <div className="flex items-center space-x-2 text-[11px] font-bold">
          <span className="px-2 py-0.5 rounded border font-mono bg-black/20 border-white/20 text-[10px]">
            ${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM Sea Freight
          </span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        
        {/* Left: Brand & Title */}
        <div className="flex items-center space-x-3">
          <div className="bg-white/95 p-1 rounded-lg shadow-sm shrink-0 border border-white/30 flex items-center justify-center">
            <AppLogo logoUrl={themeSettings.logoUrl} className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div>
            <h1 className="text-sm sm:text-lg font-black tracking-wider uppercase leading-none text-white">
              Optima Arabia
            </h1>
            <p className="text-[9px] sm:text-[10px] text-blue-200/90 font-bold uppercase tracking-widest mt-0.5">
              {metadata.client.company}
            </p>
          </div>
        </div>

        {/* Center: Main Dashboard Navigation Tabs */}
        <div className="flex items-center bg-black/30 p-1 rounded-lg border border-white/10 shadow-inner overflow-x-auto">
          <button
            type="button"
            id="tab-calculator-nav"
            onClick={() => onTabChange('calculator')}
            className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
              activeMainTab === 'calculator'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-blue-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Calculator</span>
          </button>

          <button
            type="button"
            id="tab-cartons-nav"
            onClick={() => onTabChange('cartons')}
            className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
              activeMainTab === 'cartons'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-blue-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Cartons</span>
          </button>

          <button
            type="button"
            id="tab-sales-nav"
            onClick={() => onTabChange('sales')}
            className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
              activeMainTab === 'sales'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-blue-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Sales & Pricing</span>
          </button>

          <button
            type="button"
            id="tab-quotes-nav"
            onClick={() => onTabChange('quotes')}
            className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
              activeMainTab === 'quotes'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-blue-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Saved Invoices</span>
          </button>

          <button
            type="button"
            id="tab-stats-nav"
            onClick={() => onTabChange('stats')}
            className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
              activeMainTab === 'stats'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-blue-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Stats & Compare</span>
          </button>

          <button
            type="button"
            id="tab-settings-nav"
            onClick={() => onTabChange('settings')}
            className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
              activeMainTab === 'settings'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-blue-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
        </div>

        {/* Center-Right: Calculator Mode Switch (Single vs Multi) */}
        {activeMainTab === 'calculator' && (
          <div className="hidden lg:flex items-center bg-black/30 p-1 rounded-lg border border-white/10 shadow-inner">
            <button
              type="button"
              id="mode-single-btn"
              onClick={() => onToggleMode(false)}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                !isMultiMode
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-blue-200/80 hover:text-white'
              }`}
            >
              <span>Single Cup</span>
            </button>
            <button
              type="button"
              id="mode-multi-btn"
              onClick={() => onToggleMode(true)}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                isMultiMode
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-blue-200/80 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Multi Cart</span>
            </button>
          </div>
        )}

        {/* Right Controls: Currency Selector & Actions */}
        <div className="flex items-center space-x-2">
          {/* Currency Dropdown / Switcher */}
          <div className="relative">
            <div className="flex items-center bg-black/40 border border-white/30 text-white text-xs font-bold rounded-lg px-2.5 py-1.5 hover:bg-black/50 transition-colors shadow-xs">
              <span className="mr-1 text-sm">{selectedCurrency.flag}</span>
              <select
                id="currencySelect"
                value={selectedCurrency.code}
                onChange={(e) => handleSelectCurrency(e.target.value)}
                className="bg-transparent text-white font-bold text-xs pr-4 focus:outline-none cursor-pointer appearance-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-blue-200 -ml-3 pointer-events-none" />

              <button
                type="button"
                id="fx-rate-adjust-btn"
                onClick={() => setShowFxPopover(!showFxPopover)}
                title="Adjust FX Rate"
                className="ml-1.5 px-1.5 py-0.5 bg-white/15 hover:bg-white/25 text-blue-100 text-[10px] font-mono rounded transition-colors flex items-center space-x-0.5 border border-white/20 cursor-pointer"
              >
                <span>{selectedCurrency.rate}</span>
                <Sliders className="w-2.5 h-2.5 text-blue-200" />
              </button>
            </div>

            {/* Custom FX Rate Popover */}
            {showFxPopover && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-blue-500 rounded-xl shadow-2xl p-4 z-50 text-xs text-slate-100 animate-in fade-in zoom-in-95">
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-700">
                  <span className="font-bold text-white flex items-center">
                    <Coins className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
                    Exchange Rate Config
                  </span>
                  <span className="text-[10px] text-blue-400 font-mono">1 USD =</span>
                </div>
                <form onSubmit={handleApplyCustomRate} className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Rate for {selectedCurrency.name} ({selectedCurrency.code}):
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        step="0.0001"
                        min="0.0001"
                        value={customRateInput}
                        onChange={(e) => setCustomRateInput(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-white font-bold focus:border-blue-500 focus:outline-none text-xs"
                      />
                      <span className="text-slate-400 font-bold font-mono">{selectedCurrency.code}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const standard = CURRENCIES.find((c) => c.code === selectedCurrency.code)?.rate ?? 3.75;
                        setCustomRateInput(standard.toString());
                        onCustomRateChange(standard);
                        setShowFxPopover(false);
                      }}
                      className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer"
                    >
                      Reset Default
                    </button>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1 rounded text-xs cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Technical Specs Modal Button */}
          <button
            type="button"
            id="open-specs-matrix-btn"
            onClick={onOpenSpecsModal}
            title="View Specifications"
            className="flex items-center space-x-1 px-2.5 py-1.5 bg-black/30 hover:bg-black/40 text-white border border-white/20 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-blue-300" />
            <span className="hidden sm:inline">Specs</span>
          </button>

          {/* Print / Export Quotation Button */}
          <button
            type="button"
            id="print-export-quote-btn"
            onClick={onOpenExportModal}
            title="Export Quotation Document"
            aria-label="Export Quotation Document"
            className="flex items-center justify-center w-8 h-8 bg-white hover:bg-blue-50 text-blue-900 rounded-lg shadow-md transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-blue-700" />
          </button>
        </div>
      </div>
    </header>
  );
};
