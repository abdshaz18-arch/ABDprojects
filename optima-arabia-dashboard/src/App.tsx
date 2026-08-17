import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { CupSelector } from './components/CupSelector';
import { CostBreakdownCard } from './components/CostBreakdownCard';
import { LogisticsTimeline } from './components/LogisticsTimeline';
import { SettingsTab } from './components/SettingsTab';
import { CartonsTab } from './components/CartonsTab';
import { SalesTab } from './components/SalesTab';
import { SavedQuotesTab } from './components/SavedQuotesTab';
import { StatsTab } from './components/StatsTab';
import { SpecsModal } from './components/SpecsModal';
import { QuoteExportModal } from './components/QuoteExportModal';
import { SaveDocumentModal } from './components/SaveDocumentModal';
import { CustomerChatModal } from './components/CustomerChatModal';
import { AppLogo } from './components/AppLogo';
import { CURRENCIES } from './data/currencies';
import { CUP_PRODUCTS, INVOICE_METADATA } from './data/products';
import { Currency, OrderItem, CupSpec, InvoiceMetadata, ThemeSettings, SavedDocument, MainTabType, DocumentType, DateTimeSettings } from './types';
import { calculateOrderSummary } from './utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS } from './utils/dateTime';

const STORAGE_KEYS = {
  CUPS: 'optima_cups_specs_v1',
  METADATA: 'optima_invoice_metadata_v1',
  THEME: 'optima_theme_settings_v1',
  DATE_TIME: 'optima_date_time_settings_v1',
  CURRENCY: 'optima_selected_currency_v1',
  IS_MULTI: 'optima_is_multi_mode_v1',
  SAVED_DOCS: 'optima_saved_quotes_v1',
};

const DEFAULT_THEME: ThemeSettings = {
  mode: 'light',
  font: 'Plus Jakarta Sans',
  density: 'standard',
  customColors: {
    bg: '#0f172a',
    surface: '#1e293b',
    surfaceMuted: '#334155',
    headerBg: '#0b1120',
    headerText: '#f8fafc',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    border: '#334155',
    primary: '#2563eb',
    primaryHover: '#1d4ed8',
    primaryText: '#ffffff',
    accent: '#38bdf8',
  },
};

// Initial Seed Saved Documents
const INITIAL_SAVED_DOCS: SavedDocument[] = [
  {
    id: 'doc_benchmark_350k',
    docNumber: 'PI-PG6072897',
    referenceCode: '350K-ALL7-OPT-2026',
    title: 'Audited Factory Pro-Forma Invoice (350k Pcs / 7 Sizes)',
    docType: 'proforma',
    status: 'approved',
    createdAt: '2026-02-15T09:30:00.000Z',
    updatedAt: '2026-02-15T09:30:00.000Z',
    client: { ...INVOICE_METADATA.client },
    supplier: { ...INVOICE_METADATA.supplier },
    shipping: { ...INVOICE_METADATA.shipping },
    production: { ...INVOICE_METADATA.production },
    currency: CURRENCIES[0], // SAR
    items: CUP_PRODUCTS.map((cup) => ({ cupId: cup.id, quantity: 50000 })),
    itemSpecs: CUP_PRODUCTS,
    notes: 'Official verified factory benchmark pro-forma invoice for Optima Arabia (Riyadh Dry Port via Qinzhou Port).',
    summarySnapshot: calculateOrderSummary(
      CUP_PRODUCTS.map((cup) => ({ cupId: cup.id, quantity: 50000 })),
      CURRENCIES[0],
      INVOICE_METADATA.shipping.seaFreightRatePerCbmUsd,
      CUP_PRODUCTS
    ),
  },
  {
    id: 'doc_benchmark_20fcl',
    docNumber: 'QT-2026-FCL20',
    referenceCode: '20FCL-HOTCOLD-660K',
    title: 'Full 20ft Container Order Quotation (660k Cups Assorted)',
    docType: 'quotation',
    status: 'sent',
    createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(), // 35 days old (overdue > 30d)
    updatedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
    client: { ...INVOICE_METADATA.client, company: 'Optima Arabia FCL Distribution' },
    supplier: { ...INVOICE_METADATA.supplier },
    shipping: { ...INVOICE_METADATA.shipping, seaFreightRatePerCbmUsd: 385.56 },
    production: { ...INVOICE_METADATA.production },
    currency: CURRENCIES[0], // SAR
    items: [
      { cupId: '4oz', quantity: 120000 },
      { cupId: '7oz', quantity: 150000 },
      { cupId: '8oz', quantity: 150000 },
      { cupId: '9oz', quantity: 120000 },
      { cupId: '12oz', quantity: 120000 },
    ],
    itemSpecs: CUP_PRODUCTS,
    notes: 'Full 20ft FCL container optimization package with 98.4% volumetric filling efficiency.',
    summarySnapshot: calculateOrderSummary(
      [
        { cupId: '4oz', quantity: 120000 },
        { cupId: '7oz', quantity: 150000 },
        { cupId: '8oz', quantity: 150000 },
        { cupId: '9oz', quantity: 120000 },
        { cupId: '12oz', quantity: 120000 },
      ],
      CURRENCIES[0],
      385.56,
      CUP_PRODUCTS
    ),
  },
  {
    id: 'doc_paid_200k',
    docNumber: 'CI-2026-PAID99',
    referenceCode: 'PAID-200K-RIYADH',
    title: 'Settled Commercial Invoice (200k Single-Wall Cups)',
    docType: 'commercial',
    status: 'paid',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    client: { ...INVOICE_METADATA.client, company: 'Al-Madinah Beverage Group' },
    supplier: { ...INVOICE_METADATA.supplier },
    shipping: { ...INVOICE_METADATA.shipping },
    production: { ...INVOICE_METADATA.production },
    currency: CURRENCIES[0],
    items: [
      { cupId: '7oz', quantity: 100000 },
      { cupId: '8oz', quantity: 100000 },
    ],
    itemSpecs: CUP_PRODUCTS,
    notes: '100% full wire transfer confirmed via Bank of China. Ready to mark as completed upon final container offloading.',
    summarySnapshot: calculateOrderSummary(
      [
        { cupId: '7oz', quantity: 100000 },
        { cupId: '8oz', quantity: 100000 },
      ],
      CURRENCIES[0],
      INVOICE_METADATA.shipping.seaFreightRatePerCbmUsd,
      CUP_PRODUCTS
    ),
  },
  {
    id: 'doc_completed_100k',
    docNumber: 'CI-2026-CMP01',
    referenceCode: 'CMP-100K-DAMMAM',
    title: 'Completed & Delivered Order (100k Cups Dammam Port)',
    docType: 'commercial',
    status: 'completed',
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    client: { ...INVOICE_METADATA.client, company: 'Eastern Province Packaging Est.' },
    supplier: { ...INVOICE_METADATA.supplier },
    shipping: { ...INVOICE_METADATA.shipping },
    production: { ...INVOICE_METADATA.production },
    currency: CURRENCIES[0],
    items: [
      { cupId: '9oz', quantity: 50000 },
      { cupId: '12oz', quantity: 50000 },
    ],
    itemSpecs: CUP_PRODUCTS,
    notes: 'Delivered, customs cleared at King Abdulaziz Port Dammam, and accepted by client QC department.',
    summarySnapshot: calculateOrderSummary(
      [
        { cupId: '9oz', quantity: 50000 },
        { cupId: '12oz', quantity: 50000 },
      ],
      CURRENCIES[0],
      INVOICE_METADATA.shipping.seaFreightRatePerCbmUsd,
      CUP_PRODUCTS
    ),
  },
];

export default function App() {
  // Main Tab State: 'calculator' | 'cartons' | 'quotes' | 'settings'
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>('calculator');

  // Dynamic Cups State (allows editing prices in Settings)
  const [cups, setCups] = useState<CupSpec[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUPS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return CUP_PRODUCTS;
  });

  // Saved Documents & Quotations State
  const [savedDocs, setSavedDocs] = useState<SavedDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SAVED_DOCS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_SAVED_DOCS;
  });

  // Dynamic Metadata State (allows editing seller, client, shipping, production in Settings)
  const [metadata, setMetadata] = useState<InvoiceMetadata>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.METADATA);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return INVOICE_METADATA;
  });

  // Dynamic Theme & Appearance State
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return DEFAULT_THEME;
  });

  // Dynamic Date & Time Settings State
  const [dateTimeSettings, setDateTimeSettings] = useState<DateTimeSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DATE_TIME);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return DEFAULT_DATE_TIME_SETTINGS;
  });

  // Currency State
  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENCY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return CURRENCIES[0]; // Default: SAR (Saudi Riyal)
  });

  // State: Mode (Single Size Quick Calc vs Multi-Size Order Builder)
  const [isMultiMode, setIsMultiMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.IS_MULTI);
      if (saved !== null) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return false;
  });

  // Single Size State
  const [selectedCupId, setSelectedCupId] = useState<string>('3oz');
  const [singleQuantity, setSingleQuantity] = useState<number>(50000);

  // Multi-Size State (Initialized with 50,000 for each cup size matching the 350k doc)
  const [multiItems, setMultiItems] = useState<OrderItem[]>(() =>
    cups.map((cup) => ({ cupId: cup.id, quantity: 50000 }))
  );

  // Modals state
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState<boolean>(false);
  const [saveModalType, setSaveModalType] = useState<DocumentType>('proforma');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [activeModalCup, setActiveModalCup] = useState<CupSpec | undefined>(undefined);

  const handleOpenSaveModal = (type: DocumentType = 'proforma') => {
    setSaveModalType(type);
    setIsSaveModalOpen(true);
  };

  // Persist state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUPS, JSON.stringify(cups));
    } catch {
      // ignore
    }
  }, [cups]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.METADATA, JSON.stringify(metadata));
    } catch {
      // ignore
    }
  }, [metadata]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(themeSettings));
    } catch {
      // ignore
    }
  }, [themeSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DATE_TIME, JSON.stringify(dateTimeSettings));
    } catch {
      // ignore
    }
  }, [dateTimeSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, JSON.stringify(currency));
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.IS_MULTI, JSON.stringify(isMultiMode));
    } catch {
      // ignore
    }
  }, [isMultiMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_DOCS, JSON.stringify(savedDocs));
    } catch {
      // ignore
    }
  }, [savedDocs]);

  // Saved Document Handlers
  const handleSaveDoc = (doc: SavedDocument) => {
    setSavedDocs((prev) => [doc, ...prev]);
    setToastMessage(`Document "${doc.title}" saved successfully!`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleUpdateDoc = (id: string, updated: Partial<SavedDocument>) => {
    setSavedDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updated, updatedAt: new Date().toISOString() } : d))
    );
  };

  const handleDeleteDoc = (id: string) => {
    setSavedDocs((prev) => prev.filter((d) => d.id !== id));
  };

  const handleLoadDocToCalculator = (doc: SavedDocument) => {
    if (doc.items && doc.items.length > 0) {
      if (doc.items.length === 1) {
        setIsMultiMode(false);
        setSelectedCupId(doc.items[0].cupId);
        setSingleQuantity(doc.items[0].quantity);
      } else {
        setIsMultiMode(true);
        setMultiItems(doc.items);
      }
    }
    if (doc.client) {
      setMetadata((prev) => ({
        ...prev,
        client: doc.client,
        shipping: doc.shipping || prev.shipping,
        production: doc.production || prev.production,
        invoiceNumber: doc.docNumber || prev.invoiceNumber,
        referenceCode: doc.referenceCode || prev.referenceCode,
      }));
    }
    if (doc.currency) {
      setCurrency(doc.currency);
    }
    setActiveMainTab('calculator');
  };

  // Pricing Handlers
  const handleUpdateCupPrice = (cupId: string, newPriceUsd: number) => {
    setCups((prev) =>
      prev.map((cup) => (cup.id === cupId ? { ...cup, unitPriceUsd: newPriceUsd } : cup))
    );
  };

  const handleResetAllCupPrices = () => {
    setCups(CUP_PRODUCTS);
  };

  const handleApplyPriceMultiplier = (multiplier: number) => {
    setCups((prev) =>
      prev.map((cup) => ({
        ...cup,
        unitPriceUsd: Number((cup.unitPriceUsd * multiplier).toFixed(4)),
      }))
    );
  };

  // Packaging & Carton Capacity Handlers
  const handleUpdateCupPcsPerCarton = (cupId: string, newPcs: number) => {
    setCups((prev) =>
      prev.map((cup) => (cup.id === cupId ? { ...cup, pcsPerCarton: newPcs } : cup))
    );
  };

  const handleSetAllCupPcsPerCarton = (pcs: number) => {
    setCups((prev) =>
      prev.map((cup) => ({ ...cup, pcsPerCarton: pcs }))
    );
  };

  const handleResetAllCupPackaging = () => {
    setCups((prev) =>
      prev.map((cup) => {
        const defaultProduct = CUP_PRODUCTS.find((p) => p.id === cup.id);
        return defaultProduct ? { ...cup, pcsPerCarton: defaultProduct.pcsPerCarton, cartonDimensionsCm: defaultProduct.cartonDimensionsCm, grossWeightKgPerCarton: defaultProduct.grossWeightKgPerCarton } : cup;
      })
    );
  };

  // Metadata Handlers
  const handleUpdateMetadata = (updated: InvoiceMetadata) => {
    setMetadata(updated);
  };

  const handleResetMetadata = () => {
    setMetadata(INVOICE_METADATA);
  };

  // Theme Handlers
  const handleUpdateThemeSettings = (partial: Partial<ThemeSettings>) => {
    setThemeSettings((prev) => ({
      ...prev,
      ...partial,
      customColors: {
        ...prev.customColors,
        ...(partial.customColors || {}),
      },
    }));
  };

  const handleResetThemeSettings = () => {
    setThemeSettings(DEFAULT_THEME);
  };

  // Date & Time Handlers
  const handleUpdateDateTimeSettings = (partial: Partial<DateTimeSettings>) => {
    setDateTimeSettings((prev) => ({
      ...prev,
      ...partial,
    }));
  };

  const handleResetDateTimeSettings = () => {
    setDateTimeSettings(DEFAULT_DATE_TIME_SETTINGS);
  };

  // Compute active order items
  const activeItems: OrderItem[] = useMemo(() => {
    if (isMultiMode) {
      return multiItems;
    }
    return [{ cupId: selectedCupId, quantity: singleQuantity }];
  }, [isMultiMode, multiItems, selectedCupId, singleQuantity]);

  // Compute summary in real-time with custom pricing and custom shipping rates
  const summary = useMemo(() => {
    return calculateOrderSummary(
      activeItems,
      currency,
      metadata.shipping.seaFreightRatePerCbmUsd,
      cups
    );
  }, [activeItems, currency, metadata.shipping.seaFreightRatePerCbmUsd, cups]);

  // Handlers for calculator actions
  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency);
  };

  const handleCustomRateChange = (newRate: number) => {
    setCurrency((prev) => ({
      ...prev,
      rate: newRate,
    }));
  };

  const handleLoadDocFullOrder = () => {
    setIsMultiMode(true);
    setMultiItems(cups.map((cup) => ({ cupId: cup.id, quantity: 50000 })));
  };

  const handleResetOrder = () => {
    setSingleQuantity(50000);
    setSelectedCupId(cups[0]?.id || '3oz');
    setMultiItems(cups.map((cup) => ({ cupId: cup.id, quantity: 0 })));
  };

  const handleUpdateMultiQuantity = (cupId: string, qty: number) => {
    setMultiItems((prev) =>
      prev.map((item) => (item.cupId === cupId ? { ...item, quantity: qty } : item))
    );
  };

  const handleSetAllMultiQuantities = (qty: number) => {
    setMultiItems(cups.map((cup) => ({ cupId: cup.id, quantity: qty })));
  };

  const handleClearMulti = () => {
    setMultiItems(cups.map((cup) => ({ cupId: cup.id, quantity: 0 })));
  };

  const handleOpenSpecsForCup = (cup: CupSpec) => {
    setActiveModalCup(cup);
    setIsSpecsModalOpen(true);
  };

  const currentSpec = cups.find((p) => p.id === selectedCupId) || cups[0] || CUP_PRODUCTS[0];

  // Derive font family CSS value
  const fontFamilyStyle = useMemo(() => {
    switch (themeSettings.font) {
      case 'Inter':
        return "'Inter', system-ui, -apple-system, sans-serif";
      case 'Outfit':
        return "'Outfit', system-ui, -apple-system, sans-serif";
      case 'Space Grotesk':
        return "'Space Grotesk', system-ui, -apple-system, sans-serif";
      case 'JetBrains Mono':
        return "'JetBrains Mono', monospace";
      case 'Playfair Display':
        return "'Playfair Display', serif";
      case 'Plus Jakarta Sans':
      default:
        return "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    }
  }, [themeSettings.font]);

  // Derive root container CSS classes and inline styles based on theme
  const rootStyle = useMemo(() => {
    if (themeSettings.mode === 'custom') {
      return {
        fontFamily: fontFamilyStyle,
        backgroundColor: themeSettings.customColors.bg,
        color: themeSettings.customColors.text,
      };
    }
    return {
      fontFamily: fontFamilyStyle,
    };
  }, [themeSettings, fontFamilyStyle]);

  const rootClassNames = useMemo(() => {
    if (themeSettings.mode === 'dark') {
      return 'min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white dark';
    }
    if (themeSettings.mode === 'custom') {
      return 'min-h-screen flex flex-col selection:bg-blue-600 selection:text-white';
    }
    return 'min-h-screen bg-slate-100 text-slate-900 flex flex-col selection:bg-blue-600 selection:text-white';
  }, [themeSettings.mode]);

  return (
    <div className={rootClassNames} style={rootStyle}>
      <div className="flex flex-col flex-1 min-h-screen">
        {/* Top Header with Navigation Tabs */}
        <Header
          activeMainTab={activeMainTab}
          onTabChange={setActiveMainTab}
          metadata={metadata}
          themeSettings={themeSettings}
          dateTimeSettings={dateTimeSettings}
          selectedCurrency={currency}
          onCurrencyChange={handleCurrencyChange}
          onCustomRateChange={handleCustomRateChange}
          onLoadPresetFullOrder={handleLoadDocFullOrder}
          onResetOrder={handleResetOrder}
          onOpenSpecsModal={() => {
            setActiveModalCup(currentSpec);
            setIsSpecsModalOpen(true);
          }}
          onOpenExportModal={() => setIsExportModalOpen(true)}
          onOpenChat={() => setIsChatOpen(true)}
          isMultiMode={isMultiMode}
          onToggleMode={setIsMultiMode}
        />

        {/* Main Content Area */}
        <main className="flex-1 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {activeMainTab === 'settings' ? (
            /* SETTINGS TAB VIEW */
            <SettingsTab
              cups={cups}
              onUpdateCupPrice={handleUpdateCupPrice}
              onResetAllCupPrices={handleResetAllCupPrices}
              onApplyPriceMultiplier={handleApplyPriceMultiplier}
              onUpdateCupPcsPerCarton={handleUpdateCupPcsPerCarton}
              onSetAllCupPcsPerCarton={handleSetAllCupPcsPerCarton}
              onResetAllCupPackaging={handleResetAllCupPackaging}
              metadata={metadata}
              onUpdateMetadata={handleUpdateMetadata}
              onResetMetadata={handleResetMetadata}
              themeSettings={themeSettings}
              onUpdateThemeSettings={handleUpdateThemeSettings}
              onResetThemeSettings={handleResetThemeSettings}
              dateTimeSettings={dateTimeSettings}
              onUpdateDateTimeSettings={handleUpdateDateTimeSettings}
              onResetDateTimeSettings={handleResetDateTimeSettings}
              currency={currency}
              onBackToCalculator={() => setActiveMainTab('calculator')}
            />
          ) : activeMainTab === 'quotes' ? (
            /* SAVED QUOTES & INVOICES TAB VIEW */
            <SavedQuotesTab
              savedDocs={savedDocs}
              onSaveDoc={handleSaveDoc}
              onUpdateDoc={handleUpdateDoc}
              onDeleteDoc={handleDeleteDoc}
              onLoadDocToCalculator={handleLoadDocToCalculator}
              currentSummary={summary}
              currentItems={activeItems}
              currentSpecs={cups}
              currentMetadata={metadata}
              currency={currency}
              themeSettings={themeSettings}
              dateTimeSettings={dateTimeSettings}
              onUpdateDateTimeSettings={handleUpdateDateTimeSettings}
              onBackToCalculator={() => setActiveMainTab('calculator')}
            />
          ) : activeMainTab === 'stats' ? (
            /* STATS & COMPARISON TAB VIEW */
            <StatsTab
              savedDocs={savedDocs}
              currentSummary={summary}
              currentItems={activeItems}
              currentSpecs={cups}
              currentMetadata={metadata}
              currency={currency}
              themeSettings={themeSettings}
              dateTimeSettings={dateTimeSettings}
              onLoadDocToCalculator={handleLoadDocToCalculator}
              onBackToCalculator={() => setActiveMainTab('calculator')}
            />
          ) : activeMainTab === 'cartons' ? (
            /* CARTONS PACKAGING TAB VIEW */
            <CartonsTab
              cups={cups}
              currency={currency}
              metadata={metadata}
              themeSettings={themeSettings}
              onApplyToMainOrder={(items) => {
                setMultiItems(items);
                setIsMultiMode(true);
                setActiveMainTab('calculator');
              }}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              onOpenSaveModal={handleOpenSaveModal}
              onOpenChat={() => setIsChatOpen(true)}
            />
          ) : activeMainTab === 'sales' ? (
            /* SALES & ESTIMATED SALE PRICE TAB VIEW */
            <SalesTab
              cups={cups}
              currency={currency}
              metadata={metadata}
              themeSettings={themeSettings}
              dateTimeSettings={dateTimeSettings}
              onApplyToMainOrder={(items) => {
                setMultiItems(items);
                setIsMultiMode(true);
                setActiveMainTab('calculator');
              }}
              onBackToCalculator={() => setActiveMainTab('calculator')}
              onOpenExportModal={() => setIsExportModalOpen(true)}
            />
          ) : (
            /* CALCULATOR TAB VIEW */
            <>
              {/* Primary Section: Cup Configuration + Financial Quotation */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left / Main: Cup Selector & Order Stepper (7 cols) */}
                <div className="lg:col-span-7">
                  <CupSelector
                    cups={cups}
                    isMultiMode={isMultiMode}
                    selectedCupId={selectedCupId}
                    onSelectCupId={setSelectedCupId}
                    singleQuantity={singleQuantity}
                    onSingleQuantityChange={setSingleQuantity}
                    multiItems={multiItems}
                    onUpdateMultiQuantity={handleUpdateMultiQuantity}
                    onSetAllQuantities={handleSetAllMultiQuantities}
                    onClearMulti={handleClearMulti}
                    currency={currency}
                    onOpenSpecsForCup={handleOpenSpecsForCup}
                  />
                </div>

                {/* Right: Cost Breakdown & Quotation Hero (5 cols) */}
                <div className="lg:col-span-5 sticky top-24">
                  <CostBreakdownCard
                    summary={summary}
                    currency={currency}
                    onOpenSpecsModal={() => setIsSpecsModalOpen(true)}
                    onOpenExportModal={() => setIsExportModalOpen(true)}
                    onOpenSaveModal={handleOpenSaveModal}
                    metadata={metadata}
                  />
                </div>
              </div>

              {/* Full-width Logistics, Timeline, Container Utilization & Contract Remarks */}
              <LogisticsTimeline summary={summary} metadata={metadata} dateTimeSettings={dateTimeSettings} />
            </>
          )}
        </main>

        {/* Footer */}
        <footer
          className={`px-4 sm:px-8 py-4 border-t text-[11px] font-bold uppercase flex flex-col sm:flex-row justify-between items-center gap-2 mt-8 transition-colors ${
            themeSettings.mode === 'dark'
              ? 'bg-slate-900 border-slate-800 text-slate-400'
              : themeSettings.mode === 'custom'
              ? 'border-opacity-30'
              : 'bg-slate-200 border-slate-300 text-slate-500'
          }`}
          style={
            themeSettings.mode === 'custom'
              ? {
                  backgroundColor: themeSettings.customColors.headerBg,
                  borderColor: themeSettings.customColors.border,
                  color: themeSettings.customColors.textMuted,
                }
              : {}
          }
        >
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 rounded bg-white/90 p-0.5 flex items-center justify-center border border-slate-300 shadow-2xs">
              <AppLogo logoUrl={themeSettings.logoUrl} className="w-4 h-4" />
            </div>
            <span>{metadata.client.company} Direct Portal</span>
          </div>
          <div className="flex items-center space-x-3 text-center sm:text-right flex-wrap justify-center font-mono">
            <span>Ref: {metadata.invoiceNumber}</span>
            <span>•</span>
            <span>T/T {metadata.production.depositRequirementPercent}%/{metadata.production.balanceRequirementPercent}%</span>
            <span>•</span>
            <span>{metadata.client.destination}</span>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <SpecsModal
        isOpen={isSpecsModalOpen}
        onClose={() => setIsSpecsModalOpen(false)}
        currency={currency}
        selectedCup={activeModalCup}
        onSelectCup={(id) => {
          setSelectedCupId(id);
          setIsMultiMode(false);
        }}
        cups={cups}
        metadata={metadata}
      />

      <QuoteExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        summary={summary}
        currency={currency}
        metadata={metadata}
        dateTimeSettings={dateTimeSettings}
        onOpenSaveModal={handleOpenSaveModal}
      />

      {/* Save Document / Invoice Modal */}
      <SaveDocumentModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveDoc}
        summary={summary}
        items={activeItems}
        itemSpecs={cups}
        metadata={metadata}
        currency={currency}
        dateTimeSettings={dateTimeSettings}
        initialType={saveModalType}
        onNavigateToQuotesTab={() => {
          setIsSaveModalOpen(false);
          setActiveMainTab('quotes');
        }}
      />

      {/* Customer Assistant Chatbot Modal */}
      <CustomerChatModal
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
        summary={summary}
        currency={currency}
        metadata={metadata}
        onOpenSpecsModal={() => {
          setIsChatOpen(false);
          setIsSpecsModalOpen(true);
        }}
        onOpenExportModal={() => {
          setIsChatOpen(false);
          setIsExportModalOpen(true);
        }}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div
          id="global-toast-notification"
          className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-blue-500/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200 max-w-md"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-white leading-snug">{toastMessage}</p>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setActiveMainTab('quotes');
              }}
              className="text-[11px] font-bold text-sky-400 hover:text-sky-300 underline mt-0.5 cursor-pointer"
            >
              View in Saved Invoices Tab →
            </button>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-1 rounded-md text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
