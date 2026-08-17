import React, { useState, useMemo } from 'react';
import { toPng, toSvg } from 'html-to-image';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Activity,
  Layers,
  CheckSquare,
  Square,
  Sparkles,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Boxes,
  Ship,
  Calendar,
  Download,
  Copy,
  Check,
  Building2,
  Tag,
  ArrowUpRight,
  Filter,
  Sliders,
  Award,
  RefreshCw,
  Eye,
  FileText,
  Percent,
  Compass,
  Zap,
  Info,
  Maximize2,
  Image as ImageIcon,
  Loader2,
  Camera
} from 'lucide-react';
import {
  SavedDocument,
  Currency,
  InvoiceMetadata,
  OrderSummary,
  OrderItem,
  CupSpec,
  ThemeSettings,
  DateTimeSettings
} from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS, formatCustomDate } from '../utils/dateTime';

interface Props {
  savedDocs: SavedDocument[];
  currentSummary: OrderSummary;
  currentItems: OrderItem[];
  currentSpecs: CupSpec[];
  currentMetadata: InvoiceMetadata;
  currency: Currency;
  themeSettings: ThemeSettings;
  dateTimeSettings?: DateTimeSettings;
  onLoadDocToCalculator: (doc: SavedDocument) => void;
  onBackToCalculator: () => void;
}

type GraphType = 'bar' | 'line' | 'stat' | 'radar' | 'composition' | 'scatter';
type MetricMetric = 'total_cost' | 'quantity_cartons' | 'cbm_weight' | 'unit_cost';

// Palette of visually distinctive, elegant colors for multiple invoices
const INVOICE_COLORS = [
  '#2563eb', // Blue 600
  '#10b981', // Emerald 500
  '#8b5cf6', // Violet 500
  '#f59e0b', // Amber 500
  '#ec4899', // Pink 500
  '#06b6d4', // Cyan 500
  '#6366f1', // Indigo 500
  '#14b8a6', // Teal 500
  '#f97316', // Orange 500
  '#84cc16', // Lime 500
];

const PIE_COLORS = [
  '#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#10b981', '#34d399', '#f59e0b', '#fbbf24', '#8b5cf6', '#a78bfa'
];

export const StatsTab: React.FC<Props> = ({
  savedDocs,
  currentSummary,
  currentItems,
  currentSpecs,
  currentMetadata,
  currency,
  themeSettings,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS,
  onLoadDocToCalculator,
  onBackToCalculator,
}) => {
  // Graph View Tab: 'bar' | 'line' | 'stat' | 'radar' | 'composition' | 'scatter'
  const [activeGraphType, setActiveGraphType] = useState<GraphType>('bar');

  // Bar chart sub-metric
  const [activeMetric, setActiveMetric] = useState<MetricMetric>('total_cost');

  // Bar layout style: 'grouped' | 'stacked'
  const [barLayoutStyle, setBarLayoutStyle] = useState<'grouped' | 'stacked'>('grouped');

  // Line chart metric: 'grand_total' | 'unit_cost' | 'cumulative'
  const [lineChartMetric, setLineChartMetric] = useState<'grand_total' | 'unit_cost' | 'cumulative'>('grand_total');

  // Currency View Toggle: 'LOCAL' | 'USD'
  const [currencyMode, setCurrencyMode] = useState<'LOCAL' | 'USD'>('LOCAL');

  // Include the active workspace calculation as a dynamic document
  const [includeActiveWorkspace, setIncludeActiveWorkspace] = useState<boolean>(true);

  // Selected document IDs for comparison
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(() => {
    return savedDocs.slice(0, 5).map((d) => d.id);
  });

  // Filter by docType
  const [docTypeFilter, setDocTypeFilter] = useState<string>('all');

  // Copy and Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Convert active workspace into a virtual SavedDocument
  const activeWorkspaceDoc: SavedDocument = useMemo(() => {
    return {
      id: 'active_workspace',
      docNumber: 'LIVE-DRAFT',
      referenceCode: 'ACTIVE-CALCULATOR',
      title: 'Current Active Workspace Order',
      docType: 'draft',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      client: currentMetadata.client,
      supplier: currentMetadata.supplier,
      shipping: currentMetadata.shipping,
      production: currentMetadata.production,
      currency: currency,
      items: currentItems,
      itemSpecs: currentSpecs,
      notes: 'Real-time calculation in the main workspace',
      summarySnapshot: currentSummary,
    };
  }, [currentMetadata, currency, currentItems, currentSpecs, currentSummary]);

  // All eligible documents list (including active draft if enabled)
  const allEligibleDocs = useMemo(() => {
    const list = [...savedDocs];
    if (includeActiveWorkspace && currentSummary.totalQuantity > 0) {
      list.unshift(activeWorkspaceDoc);
    }
    if (docTypeFilter !== 'all') {
      return list.filter((d) => d.docType === docTypeFilter);
    }
    return list;
  }, [savedDocs, includeActiveWorkspace, currentSummary, activeWorkspaceDoc, docTypeFilter]);

  // Ensure selection validity
  const activeSelectedDocs = useMemo(() => {
    return allEligibleDocs.filter((d) => selectedDocIds.includes(d.id));
  }, [allEligibleDocs, selectedDocIds]);

  // Toggle single document selection
  const handleToggleDocSelection = (id: string) => {
    setSelectedDocIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) {
          showToast('At least one document must remain selected for comparison.');
          return prev;
        }
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Quick Selection Helpers
  const handleSelectAll = () => {
    setSelectedDocIds(allEligibleDocs.map((d) => d.id));
    showToast(`Selected all ${allEligibleDocs.length} documents for comparison.`);
  };

  const handleSelectTopVolume = () => {
    const sorted = [...allEligibleDocs].sort(
      (a, b) => b.summarySnapshot.totalQuantity - a.summarySnapshot.totalQuantity
    );
    setSelectedDocIds(sorted.slice(0, 4).map((d) => d.id));
    showToast('Selected top 4 largest volume orders.');
  };

  const handleSelectPaidAndApproved = () => {
    const filtered = allEligibleDocs.filter((d) => d.status === 'paid' || d.status === 'approved');
    if (filtered.length === 0) {
      showToast('No paid or approved documents found.');
      return;
    }
    setSelectedDocIds(filtered.map((d) => d.id));
    showToast(`Selected ${filtered.length} paid/approved documents.`);
  };

  // Helper formatting for charts & tables
  const formatVal = (valUsd: number, valLocal: number, decimals: number = 2) => {
    if (currencyMode === 'USD') {
      return decimals > 2 ? formatUsd(valUsd, { isUnit: true }) : formatUsd(valUsd);
    }
    return formatCurrency(valLocal, currency, { forceDecimals: decimals });
  };

  // 1. Data Preparation for BAR Charts
  const barChartData = useMemo(() => {
    return activeSelectedDocs.map((doc, idx) => {
      const summary = doc.summarySnapshot;
      const rate = doc.currency?.rate || currency.rate;
      const isUsd = currencyMode === 'USD';

      const totalLanded = isUsd ? summary.totalLandedUsd : summary.totalLandedUsd * rate;
      const totalFob = isUsd ? summary.totalSubtotalUsd : summary.totalSubtotalUsd * rate;
      const totalFreight = isUsd ? summary.totalShippingUsd : summary.totalShippingUsd * rate;
      const deposit50 = isUsd ? summary.deposit50PercentUsd : summary.deposit50PercentUsd * rate;
      const balance50 = isUsd ? summary.balance50PercentUsd : summary.balance50PercentUsd * rate;
      const unitCost = isUsd ? summary.overallUnitCostUsd : summary.overallUnitCostUsd * rate;

      return {
        id: doc.id,
        name: doc.docNumber || doc.referenceCode || `Doc #${idx + 1}`,
        shortTitle: (doc.client?.company || doc.title || doc.docNumber).slice(0, 18),
        docNumber: doc.docNumber,
        client: doc.client?.company || 'Standard Client',
        status: doc.status,
        color: INVOICE_COLORS[idx % INVOICE_COLORS.length],
        totalLanded: Math.round(totalLanded * 100) / 100,
        totalFob: Math.round(totalFob * 100) / 100,
        totalFreight: Math.round(totalFreight * 100) / 100,
        deposit50: Math.round(deposit50 * 100) / 100,
        balance50: Math.round(balance50 * 100) / 100,
        unitCost: Math.round(unitCost * 1000) / 1000,
        totalQuantity: summary.totalQuantity,
        totalCartons: summary.totalCartons,
        totalCbm: Math.round(summary.totalCbm * 100) / 100,
        totalWeightKg: Math.round(summary.totalWeightKg * 10) / 10,
        utilization40hq: summary.container40hqPercent || 0,
        utilization20ft: summary.container20ftPercent || 0,
      };
    });
  }, [activeSelectedDocs, currencyMode, currency.rate]);

  // 2. Data Preparation for LINE Charts (Chronological order)
  const lineChartData = useMemo(() => {
    const sorted = [...activeSelectedDocs].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    let cumulativeRevenue = 0;
    let cumulativeQty = 0;

    return sorted.map((doc, idx) => {
      const summary = doc.summarySnapshot;
      const rate = doc.currency?.rate || currency.rate;
      const isUsd = currencyMode === 'USD';

      const landed = isUsd ? summary.totalLandedUsd : summary.totalLandedUsd * rate;
      const fob = isUsd ? summary.totalSubtotalUsd : summary.totalSubtotalUsd * rate;
      const freight = isUsd ? summary.totalShippingUsd : summary.totalShippingUsd * rate;
      const unitCost = isUsd ? summary.overallUnitCostUsd : summary.overallUnitCostUsd * rate;

      cumulativeRevenue += landed;
      cumulativeQty += summary.totalQuantity;

      return {
        dateStr: formatCustomDate(doc.createdAt, dateTimeSettings),
        docNumber: doc.docNumber,
        name: doc.docNumber,
        landed: Math.round(landed * 100) / 100,
        fob: Math.round(fob * 100) / 100,
        freight: Math.round(freight * 100) / 100,
        unitCost: Math.round(unitCost * 1000) / 1000,
        quantity: summary.totalQuantity,
        cumulativeRevenue: Math.round(cumulativeRevenue * 100) / 100,
        cumulativeQty,
      };
    });
  }, [activeSelectedDocs, currencyMode, currency.rate, dateTimeSettings]);

  // 3. Statistical Aggregate Insights
  const statisticalInsights = useMemo(() => {
    if (activeSelectedDocs.length === 0) return null;

    const totalDocs = activeSelectedDocs.length;
    let totalLandedUsd = 0;
    let totalQuantity = 0;
    let totalCartons = 0;
    let totalCbm = 0;
    let totalFreightUsd = 0;

    let minUnitCostUsd = Infinity;
    let maxUnitCostUsd = -Infinity;
    let minCostDoc = activeSelectedDocs[0];
    let maxCostDoc = activeSelectedDocs[0];

    let maxVolumeDoc = activeSelectedDocs[0];
    let maxValueDoc = activeSelectedDocs[0];

    activeSelectedDocs.forEach((doc) => {
      const s = doc.summarySnapshot;
      totalLandedUsd += s.totalLandedUsd;
      totalQuantity += s.totalQuantity;
      totalCartons += s.totalCartons;
      totalCbm += s.totalCbm;
      totalFreightUsd += s.totalShippingUsd;

      if (s.overallUnitCostUsd < minUnitCostUsd) {
        minUnitCostUsd = s.overallUnitCostUsd;
        minCostDoc = doc;
      }
      if (s.overallUnitCostUsd > maxUnitCostUsd) {
        maxUnitCostUsd = s.overallUnitCostUsd;
        maxCostDoc = doc;
      }
      if (s.totalQuantity > maxVolumeDoc.summarySnapshot.totalQuantity) {
        maxVolumeDoc = doc;
      }
      if (s.totalLandedUsd > maxValueDoc.summarySnapshot.totalLandedUsd) {
        maxValueDoc = doc;
      }
    });

    const avgLandedUsd = totalLandedUsd / totalDocs;
    const avgQuantity = totalQuantity / totalDocs;
    const avgUnitCostUsd = totalQuantity > 0 ? totalLandedUsd / totalQuantity : 0;
    const freightSharePercent = totalLandedUsd > 0 ? (totalFreightUsd / totalLandedUsd) * 100 : 0;

    // Unit Cost Standard Deviation
    const variance =
      activeSelectedDocs.reduce((acc, doc) => {
        const diff = doc.summarySnapshot.overallUnitCostUsd - avgUnitCostUsd;
        return acc + diff * diff;
      }, 0) / totalDocs;
    const stdDevUsd = Math.sqrt(variance);

    return {
      totalDocs,
      totalLandedUsd,
      totalLandedLocal: totalLandedUsd * currency.rate,
      totalQuantity,
      totalCartons,
      totalCbm,
      totalFreightUsd,
      totalFreightLocal: totalFreightUsd * currency.rate,
      avgLandedUsd,
      avgLandedLocal: avgLandedUsd * currency.rate,
      avgQuantity,
      avgUnitCostUsd,
      avgUnitCostLocal: avgUnitCostUsd * currency.rate,
      minUnitCostUsd,
      minUnitCostLocal: minUnitCostUsd * currency.rate,
      minCostDoc,
      maxUnitCostUsd,
      maxUnitCostLocal: maxUnitCostUsd * currency.rate,
      maxCostDoc,
      maxVolumeDoc,
      maxValueDoc,
      freightSharePercent,
      stdDevUsd,
      stdDevLocal: stdDevUsd * currency.rate,
      unitCostSpreadPercent:
        minUnitCostUsd > 0 ? ((maxUnitCostUsd - minUnitCostUsd) / minUnitCostUsd) * 100 : 0,
    };
  }, [activeSelectedDocs, currency.rate]);

  // 4. Data Preparation for RADAR Chart (Normalized 0-100 scale)
  const radarChartData = useMemo(() => {
    if (activeSelectedDocs.length === 0) return [];

    // Find maximums for normalization
    const maxVal = Math.max(...activeSelectedDocs.map((d) => d.summarySnapshot.totalLandedUsd), 1);
    const maxQty = Math.max(...activeSelectedDocs.map((d) => d.summarySnapshot.totalQuantity), 1);
    const maxCbm = Math.max(...activeSelectedDocs.map((d) => d.summarySnapshot.totalCbm), 1);
    const minUnitCost = Math.min(...activeSelectedDocs.map((d) => d.summarySnapshot.overallUnitCostUsd), 0.001);

    const categories = [
      { key: 'financialValue', label: 'Order Value' },
      { key: 'volumeUnits', label: 'Volume (Pcs)' },
      { key: 'cartonsLoad', label: 'Carton Count' },
      { key: 'cbmDensity', label: 'CBM Capacity' },
      { key: 'unitCostEfficiency', label: 'Cost Efficiency' },
      { key: 'containerFill', label: '40HQ Utilization' },
    ];

    return categories.map((cat) => {
      const row: any = { subject: cat.label };
      activeSelectedDocs.slice(0, 5).forEach((doc, idx) => {
        const s = doc.summarySnapshot;
        let score = 50;

        if (cat.key === 'financialValue') {
          score = Math.min(100, Math.round((s.totalLandedUsd / maxVal) * 100));
        } else if (cat.key === 'volumeUnits') {
          score = Math.min(100, Math.round((s.totalQuantity / maxQty) * 100));
        } else if (cat.key === 'cartonsLoad') {
          score = Math.min(100, Math.round((s.totalCartons / (maxQty / 1000)) * 100));
        } else if (cat.key === 'cbmDensity') {
          score = Math.min(100, Math.round((s.totalCbm / maxCbm) * 100));
        } else if (cat.key === 'unitCostEfficiency') {
          // Lower unit cost = higher efficiency score
          score = Math.min(100, Math.round((minUnitCost / Math.max(s.overallUnitCostUsd, 0.001)) * 100));
        } else if (cat.key === 'containerFill') {
          score = Math.min(100, Math.round(s.container40hqPercent || 0));
        }

        row[doc.docNumber || `Doc_${idx}`] = score;
      });
      return row;
    });
  }, [activeSelectedDocs]);

  // 5. Cup Size Aggregated Composition
  const cupDistributionPie = useMemo(() => {
    const map: { [cupId: string]: number } = {};
    activeSelectedDocs.forEach((doc) => {
      doc.items.forEach((item) => {
        map[item.cupId] = (map[item.cupId] || 0) + item.quantity;
      });
    });

    const result = Object.entries(map).map(([cupId, qty]) => {
      const spec = currentSpecs.find((s) => s.id === cupId);
      return {
        name: spec ? `${spec.name}` : cupId.toUpperCase(),
        value: qty,
        cupId,
      };
    });

    return result.sort((a, b) => b.value - a.value);
  }, [activeSelectedDocs, currentSpecs]);

  // 6. Cost Composition Across All Selected (FOB vs Sea Freight vs Duties/Handling)
  const costStructurePie = useMemo(() => {
    if (!statisticalInsights) return [];
    const isUsd = currencyMode === 'USD';
    const rate = currency.rate;

    const fob = isUsd
      ? statisticalInsights.totalLandedUsd - statisticalInsights.totalFreightUsd
      : (statisticalInsights.totalLandedUsd - statisticalInsights.totalFreightUsd) * rate;

    const freight = isUsd
      ? statisticalInsights.totalFreightUsd
      : statisticalInsights.totalFreightUsd * rate;

    return [
      { name: 'EXW Production Cost', value: Math.round(fob * 100) / 100, color: '#2563eb' },
      { name: 'Ocean Sea Freight', value: Math.round(freight * 100) / 100, color: '#06b6d4' },
    ];
  }, [statisticalInsights, currencyMode, currency.rate]);

  // 7. Scatter Data (Volume Quantity vs Total Cost)
  const scatterPlotData = useMemo(() => {
    const isUsd = currencyMode === 'USD';
    const rate = currency.rate;

    return activeSelectedDocs.map((doc, idx) => {
      const s = doc.summarySnapshot;
      const cost = isUsd ? s.totalLandedUsd : s.totalLandedUsd * rate;
      return {
        name: doc.docNumber,
        x: s.totalQuantity, // Quantity
        y: Math.round(cost), // Cost
        z: Math.round(s.totalCbm * 10) / 10, // CBM as size
        unitCost: isUsd ? s.overallUnitCostUsd : s.overallUnitCostUsd * rate,
        client: doc.client?.company || 'Client',
        color: INVOICE_COLORS[idx % INVOICE_COLORS.length],
      };
    });
  }, [activeSelectedDocs, currencyMode, currency.rate]);

  // Export Comparison CSV
  const handleExportComparisonCsv = () => {
    const rows = [
      ['OPTIMA ARABIA - COMPARATIVE INVOICE & QUOTATION ANALYTICS'],
      [`Generated: ${new Date().toLocaleDateString()}`],
      [`Active Currency: ${currency.name} (${currency.code} - Rate: ${currency.rate})`],
      [''],
      [
        'Doc Number',
        'Reference Code',
        'Title',
        'Client Company',
        'Status',
        'Issue Date',
        'Total Quantity (Pcs)',
        'Total Cartons',
        'Total CBM',
        'Total Weight (Kg)',
        'FOB Subtotal (USD)',
        'Sea Freight (USD)',
        'Grand Landed Total (USD)',
        'Landed Total (Local)',
        'Unit Cost (USD)',
        'Unit Cost (Local)',
        '50% Deposit (USD)',
        '50% Balance (USD)',
        '40HQ Container Fill (%)',
      ],
    ];

    activeSelectedDocs.forEach((d) => {
      const s = d.summarySnapshot;
      rows.push([
        d.docNumber,
        d.referenceCode,
        d.title,
        d.client?.company || '',
        d.status.toUpperCase(),
        formatCustomDate(d.createdAt, dateTimeSettings),
        s.totalQuantity.toString(),
        s.totalCartons.toString(),
        s.totalCbm.toFixed(2),
        s.totalWeightKg.toFixed(1),
        `$${s.totalSubtotalUsd.toFixed(2)}`,
        `$${s.totalShippingUsd.toFixed(2)}`,
        `$${s.totalLandedUsd.toFixed(2)}`,
        `${currency.symbol} ${(s.totalLandedUsd * currency.rate).toFixed(2)}`,
        `$${s.overallUnitCostUsd.toFixed(4)}`,
        `${currency.symbol} ${(s.overallUnitCostUsd * currency.rate).toFixed(4)}`,
        `$${s.deposit50PercentUsd.toFixed(2)}`,
        `$${s.balance50PercentUsd.toFixed(2)}`,
        `${s.container40hqPercent.toFixed(1)}%`,
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Optima_Arabia_Comparative_Invoice_Analytics.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported Comparative Analytics CSV report.');
  };

  // Copy Summary Stats
  const handleCopyStatsSummary = () => {
    if (!statisticalInsights) return;
    const lines = [
      'OPTIMA ARABIA - INVOICE COMPARISON BENCHMARK SUMMARY',
      `Compared Documents: ${statisticalInsights.totalDocs}`,
      `Total Pipeline Volume: ${statisticalInsights.totalQuantity.toLocaleString()} cups (${statisticalInsights.totalCartons.toLocaleString()} cartons)`,
      `Total CBM Freight: ${statisticalInsights.totalCbm.toFixed(2)} CBM`,
      `Total Landed Value (USD): $${statisticalInsights.totalLandedUsd.toFixed(2)}`,
      `Total Landed Value (${currency.code}): ${currency.symbol} ${statisticalInsights.totalLandedLocal.toFixed(2)}`,
      `Average Order Size: ${Math.round(statisticalInsights.avgQuantity).toLocaleString()} pcs ($${statisticalInsights.avgLandedUsd.toFixed(2)})`,
      `Weighted Average Landed Unit Cost: $${statisticalInsights.avgUnitCostUsd.toFixed(4)} / cup (${currency.symbol} ${statisticalInsights.avgUnitCostLocal.toFixed(4)})`,
      `Lowest Cost Quote: ${statisticalInsights.minCostDoc.docNumber} ($${statisticalInsights.minUnitCostUsd.toFixed(4)}/cup)`,
      `Highest Cost Quote: ${statisticalInsights.maxCostDoc.docNumber} ($${statisticalInsights.maxUnitCostUsd.toFixed(4)}/cup)`,
      `Unit Cost Spread: ${statisticalInsights.unitCostSpreadPercent.toFixed(1)}% variance`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2500);
    showToast('Copied comparative summary statistics to clipboard.');
  };

  // State tracking which chart element is currently being rendered/downloaded
  const [downloadingElementId, setDownloadingElementId] = useState<string | null>(null);

  // Helper to download any chart card container as a high-resolution PNG or SVG
  const handleDownloadChart = async (
    elementId: string,
    defaultName: string,
    format: 'png' | 'svg' = 'png'
  ) => {
    const node = document.getElementById(elementId);
    if (!node) {
      showToast('Chart container not found.');
      return;
    }

    setDownloadingElementId(elementId);
    try {
      const isDark =
        document.documentElement.classList.contains('dark') ||
        node.classList.contains('dark') ||
        Boolean(node.closest('.dark'));
      const bgColor = isDark ? '#0f172a' : '#ffffff';
      const timestamp = new Date().toISOString().slice(0, 10);
      const safeFilename = `${defaultName}_${timestamp}`;

      if (format === 'svg') {
        const dataUrl = await toSvg(node, {
          backgroundColor: bgColor,
          cacheBust: true,
          skipFonts: true,
          fontEmbedCSS: '',
        });
        const link = document.createElement('a');
        link.download = `${safeFilename}.svg`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Downloaded ${safeFilename}.svg vector chart!`);
      } else {
        const dataUrl = await toPng(node, {
          backgroundColor: bgColor,
          pixelRatio: 2, // 2x crisp HD resolution
          cacheBust: true,
          skipFonts: true,
          fontEmbedCSS: '',
        });
        const link = document.createElement('a');
        link.download = `${safeFilename}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Downloaded ${safeFilename}.png (HD) chart!`);
      }
    } catch (error) {
      console.error('Error exporting chart image:', error);
      // Fallback: extract native SVG element if available
      const svgEl = node.querySelector('svg');
      if (svgEl) {
        try {
          const svgData = new XMLSerializer().serializeToString(svgEl);
          const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          const svgUrl = URL.createObjectURL(svgBlob);
          const link = document.createElement('a');
          link.download = `${defaultName}.svg`;
          link.href = svgUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(svgUrl);
          showToast('Downloaded chart as SVG vector fallback.');
        } catch (svgErr) {
          showToast('Could not export chart.');
        }
      } else {
        showToast('Failed to export chart image.');
      }
    } finally {
      setDownloadingElementId(null);
    }
  };

  // Active chart metadata for the top header quick download
  const activeChartExportMeta = useMemo(() => {
    switch (activeGraphType) {
      case 'bar':
        return {
          elementId: 'chart-card-bar',
          name: `Optima_Bar_Chart_${activeMetric}_${currencyMode}`,
          label: 'Bar Chart',
        };
      case 'line':
        return {
          elementId: 'chart-card-line',
          name: `Optima_Line_Trend_${lineChartMetric}_${currencyMode}`,
          label: 'Trend Line Chart',
        };
      case 'stat':
        return {
          elementId: 'chart-card-stat',
          name: `Optima_Statistical_Matrix_${currencyMode}`,
          label: 'Statistical Matrix',
        };
      case 'radar':
        return {
          elementId: 'chart-card-radar',
          name: `Optima_Radar_Comparison`,
          label: 'Radar Spider Chart',
        };
      case 'composition':
        return {
          elementId: 'chart-card-pie-sizes',
          name: `Optima_Cup_Distribution_Pie`,
          label: 'Cup Sizes Pie',
        };
      case 'scatter':
        return {
          elementId: 'chart-card-scatter',
          name: `Optima_Scatter_Correlation_${currencyMode}`,
          label: 'Scatter Plot',
        };
      default:
        return {
          elementId: 'chart-card-bar',
          name: `Optima_Chart_Export`,
          label: 'Active Graph',
        };
    }
  }, [activeGraphType, activeMetric, lineChartMetric, currencyMode]);

  // Reusable Chart Download Button Group Component
  const renderChartDownloadControls = (elementId: string, chartName: string, compact = false) => {
    const isDownloading = downloadingElementId === elementId;

    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          title="Download High-Resolution PNG Image (2x HD)"
          disabled={isDownloading}
          onClick={() => handleDownloadChart(elementId, chartName, 'png')}
          className={`inline-flex items-center gap-1.5 rounded-xl font-bold transition-all cursor-pointer border active:scale-95 ${
            compact
              ? 'px-2.5 py-1 text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              : 'px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 shadow-xs'
          }`}
        >
          {isDownloading ? (
            <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
          ) : (
            <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          )}
          <span>Download PNG</span>
        </button>
      </div>
    );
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

      {/* TOP HEADER: TITLE & QUICK ACTION CONTROLS */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div className="p-3 bg-gradient-to-br from-blue-900 to-indigo-800 text-white rounded-xl shadow-md">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                  Invoice & Quotation Comparison Analytics
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {activeSelectedDocs.length} of {allEligibleDocs.length} Invoices Active
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Multi-dimensional financial, volume, CBM logistics, and unit-cost graph intelligence
              </p>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Currency Mode Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                id="stats-currency-local-btn"
                onClick={() => setCurrencyMode('LOCAL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  currencyMode === 'LOCAL'
                    ? 'bg-blue-900 text-white shadow-sm dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {currency.flag} {currency.code}
              </button>
              <button
                type="button"
                id="stats-currency-usd-btn"
                onClick={() => setCurrencyMode('USD')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  currencyMode === 'USD'
                    ? 'bg-blue-900 text-white shadow-sm dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                🇺🇸 USD ($)
              </button>
            </div>

            {/* Quick Active Graph Download Button */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                id="download-active-graph-png-btn"
                title={`Download ${activeChartExportMeta.label} as HD PNG`}
                onClick={() =>
                  handleDownloadChart(
                    activeChartExportMeta.elementId,
                    activeChartExportMeta.name,
                    'png'
                  )
                }
                className="px-3 py-1.5 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-all active:scale-95 shadow-xs"
              >
                {downloadingElementId === activeChartExportMeta.elementId ? (
                  <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                )}
                <span>Download Graph</span>
              </button>
            </div>

            <button
              type="button"
              id="copy-stats-summary-btn"
              onClick={handleCopyStatsSummary}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-all active:scale-95"
            >
              {copiedState ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedState ? 'Copied' : 'Copy Stats'}</span>
            </button>

            <button
              type="button"
              id="export-stats-csv-btn"
              onClick={handleExportComparisonCsv}
              className="px-3.5 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-md transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* TOP KPI STATISTICAL CARDS ROW */}
        {statisticalInsights && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
            {/* Total Compared Value */}
            <div className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
                Total Compared Value
              </span>
              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
                {formatVal(statisticalInsights.totalLandedUsd, statisticalInsights.totalLandedLocal, 0)}
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Across {statisticalInsights.totalDocs} selected invoices</p>
            </div>

            {/* Total Pipeline Quantity */}
            <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                Total Volume (Units)
              </span>
              <div className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-300 font-mono mt-0.5">
                {statisticalInsights.totalQuantity.toLocaleString()}{' '}
                <span className="text-xs font-bold text-slate-500 font-sans">pcs</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {statisticalInsights.totalCartons.toLocaleString()} Master Cartons
              </p>
            </div>

            {/* Average Landed Unit Cost */}
            <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                Weighted Avg Unit Cost
              </span>
              <div className="text-lg sm:text-xl font-black text-indigo-700 dark:text-indigo-300 font-mono mt-0.5">
                {formatVal(statisticalInsights.avgUnitCostUsd, statisticalInsights.avgUnitCostLocal, 4)}
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Landed FOB + Allocated Freight</p>
            </div>

            {/* Total Ocean CBM */}
            <div className="p-3.5 rounded-xl bg-cyan-50/60 dark:bg-cyan-950/20 border border-cyan-100 dark:border-cyan-900/40">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-400 block">
                Total Ocean Payload
              </span>
              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
                {statisticalInsights.totalCbm.toFixed(2)}{' '}
                <span className="text-xs font-bold text-slate-500 font-sans">CBM</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {((statisticalInsights.totalCbm / 68) * 100).toFixed(0)}% of 40HQ (68 CBM)
              </p>
            </div>

            {/* Best Value Quote */}
            <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 col-span-2 lg:col-span-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
                Best Cost Efficiency
              </span>
              <div className="text-sm font-black text-slate-900 dark:text-white font-mono mt-0.5 truncate">
                {statisticalInsights.minCostDoc.docNumber}
              </div>
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono">
                {formatVal(statisticalInsights.minUnitCostUsd, statisticalInsights.minUnitCostLocal, 4)} / cup
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DOCUMENT SELECTION & FILTER BAR */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Select Invoices to Benchmark & Compare:
            </span>
          </div>

          {/* Quick Selection Helpers */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-bold cursor-pointer transition-all"
            >
              Select All ({allEligibleDocs.length})
            </button>

            <button
              type="button"
              onClick={handleSelectTopVolume}
              className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-bold cursor-pointer transition-all"
            >
              Top 4 Volume
            </button>

            <button
              type="button"
              onClick={handleSelectPaidAndApproved}
              className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-bold cursor-pointer transition-all"
            >
              Paid / Approved
            </button>

            <label className="flex items-center space-x-1.5 ml-2 text-[11px] font-bold text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={includeActiveWorkspace}
                onChange={(e) => setIncludeActiveWorkspace(e.target.checked)}
                className="rounded accent-blue-600 cursor-pointer"
              />
              <span>Include Live Calculator Cart</span>
            </label>
          </div>
        </div>

        {/* Multi-Select Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {allEligibleDocs.map((doc, idx) => {
            const isSelected = selectedDocIds.includes(doc.id);
            const isLiveDraft = doc.id === 'active_workspace';
            const color = INVOICE_COLORS[idx % INVOICE_COLORS.length];

            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => handleToggleDocSelection(doc.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-2 cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 border-blue-400 dark:border-blue-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 opacity-60 hover:opacity-100'
                }`}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? color : '#94a3b8' }}
                />
                <span className="font-mono text-[11px]">{doc.docNumber || doc.referenceCode}</span>
                <span className="text-[10px] opacity-75 truncate max-w-[120px]">
                  {isLiveDraft ? '⚡ Active Cart' : doc.client?.company || doc.title}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  ({doc.summarySnapshot.totalQuantity.toLocaleString()} pcs)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* GRAPH TYPE SWITCHER NAVIGATION TABS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          id="graph-type-bar-btn"
          onClick={() => setActiveGraphType('bar')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
            activeGraphType === 'bar'
              ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Bar Graphs</span>
        </button>

        <button
          type="button"
          id="graph-type-line-btn"
          onClick={() => setActiveGraphType('line')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
            activeGraphType === 'line'
              ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <LineChartIcon className="w-4 h-4" />
          <span>Line & Trends</span>
        </button>

        <button
          type="button"
          id="graph-type-stat-btn"
          onClick={() => setActiveGraphType('stat')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
            activeGraphType === 'stat'
              ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Statistical Matrix</span>
        </button>

        <button
          type="button"
          id="graph-type-radar-btn"
          onClick={() => setActiveGraphType('radar')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
            activeGraphType === 'radar'
              ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Radar Spider</span>
        </button>

        <button
          type="button"
          id="graph-type-composition-btn"
          onClick={() => setActiveGraphType('composition')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
            activeGraphType === 'composition'
              ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <PieChartIcon className="w-4 h-4" />
          <span>Composition & Sizes</span>
        </button>

        <button
          type="button"
          id="graph-type-scatter-btn"
          onClick={() => setActiveGraphType('scatter')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
            activeGraphType === 'scatter'
              ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Scatter Correlation</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. BAR GRAPH VIEW */}
      {/* ========================================================================= */}
      {activeGraphType === 'bar' && (
        <div
          id="chart-card-bar"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Comparative Bar Chart Breakdown</span>
              </h3>
              <p className="text-xs text-slate-500">Benchmark metrics side-by-side across all selected quotes</p>
            </div>

            {/* Metric Selectors, Layout Toggle & Download */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveMetric('total_cost')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeMetric === 'total_cost'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Financial Value
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('quantity_cartons')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeMetric === 'quantity_cartons'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Quantity (Pcs)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('cbm_weight')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeMetric === 'cbm_weight'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  CBM Logistics
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('unit_cost')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeMetric === 'unit_cost'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Unit Cost / Cup
                </button>
              </div>

              {activeMetric === 'total_cost' && (
                <button
                  type="button"
                  onClick={() => setBarLayoutStyle((prev) => (prev === 'grouped' ? 'stacked' : 'grouped'))}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{barLayoutStyle === 'grouped' ? 'Switch to Stacked' : 'Switch to Grouped'}</span>
                </button>
              )}

              {renderChartDownloadControls(
                'chart-card-bar',
                `Optima_Bar_Chart_${activeMetric}_${currencyMode}`
              )}
            </div>
          </div>

          {/* Render Recharts Bar Chart */}
          <div className="h-[380px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {activeMetric === 'total_cost' ? (
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `${currencyMode === 'USD' ? '$' : currency.symbol} ${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: any) => [
                      formatVal(currencyMode === 'USD' ? val : val / currency.rate, currencyMode === 'USD' ? val * currency.rate : val),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  {barLayoutStyle === 'grouped' ? (
                    <>
                      <Bar dataKey="totalLanded" name={`Grand Total Landed (${currencyMode})`} fill="#2563eb" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="totalFob" name={`FOB Factory Cost (${currencyMode})`} fill="#10b981" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="totalFreight" name={`Sea Freight Cost (${currencyMode})`} fill="#06b6d4" radius={[6, 6, 0, 0]} />
                    </>
                  ) : (
                    <>
                      <Bar dataKey="totalFob" stackId="a" name={`FOB Production (${currencyMode})`} fill="#2563eb" />
                      <Bar dataKey="totalFreight" stackId="a" name={`Sea Freight (${currencyMode})`} fill="#06b6d4" radius={[6, 6, 0, 0]} />
                    </>
                  )}
                </BarChart>
              ) : activeMetric === 'quantity_cartons' ? (
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: any) => [val.toLocaleString(), name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar yAxisId="left" dataKey="totalQuantity" name="Total Units (Pcs)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar yAxisId="right" dataKey="totalCartons" name="Master Cartons" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : activeMetric === 'cbm_weight' ? (
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v} CBM`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar yAxisId="left" dataKey="totalCbm" name="Total Volume (CBM)" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                  <Bar yAxisId="right" dataKey="utilization40hq" name="40HQ Container Fill %" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['dataMin - 0.005', 'dataMax + 0.005']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${currencyMode === 'USD' ? '$' : currency.symbol} ${Number(val).toFixed(4)} / cup`, 'Landed Unit Cost']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="unitCost" name={`Overall Landed Cost / Cup (${currencyMode})`} fill="#10b981" radius={[6, 6, 0, 0]}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. LINE & TRENDS VIEW */}
      {/* ========================================================================= */}
      {activeGraphType === 'line' && (
        <div
          id="chart-card-line"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <LineChartIcon className="w-4 h-4 text-blue-600" />
                <span>Chronological Trend & Evolution Analysis</span>
              </h3>
              <p className="text-xs text-slate-500">Tracking financial and unit price trajectory over invoice creation dates</p>
            </div>

            {/* Line Metric Switcher & Download */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLineChartMetric('grand_total')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    lineChartMetric === 'grand_total'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Order Values Over Time
                </button>
                <button
                  type="button"
                  onClick={() => setLineChartMetric('unit_cost')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    lineChartMetric === 'unit_cost'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Unit Cost Trajectory
                </button>
                <button
                  type="button"
                  onClick={() => setLineChartMetric('cumulative')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    lineChartMetric === 'cumulative'
                      ? 'bg-blue-900 dark:bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Cumulative Pipeline
                </button>
              </div>

              {renderChartDownloadControls(
                'chart-card-line',
                `Optima_Line_Trend_${lineChartMetric}_${currencyMode}`
              )}
            </div>
          </div>

          {/* Render Line Chart */}
          <div className="h-[380px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {lineChartMetric === 'grand_total' ? (
                <AreaChart data={lineChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorLanded" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorFreight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: any) => [
                      formatVal(currencyMode === 'USD' ? val : val / currency.rate, currencyMode === 'USD' ? val * currency.rate : val),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    dataKey="landed"
                    name={`Grand Total Landed (${currencyMode})`}
                    stroke="#2563eb"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorLanded)"
                  />
                  <Area
                    type="monotone"
                    dataKey="freight"
                    name={`Sea Freight (${currencyMode})`}
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorFreight)"
                  />
                </AreaChart>
              ) : lineChartMetric === 'unit_cost' ? (
                <LineChart data={lineChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['dataMin - 0.005', 'dataMax + 0.005']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${currencyMode === 'USD' ? '$' : currency.symbol} ${Number(val).toFixed(4)}`, 'Unit Cost']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Line
                    type="monotone"
                    dataKey="unitCost"
                    name={`Landed Unit Cost / Cup (${currencyMode})`}
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 6, fill: '#10b981' }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              ) : (
                <AreaChart data={lineChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: any) => [
                      formatVal(currencyMode === 'USD' ? val : val / currency.rate, currencyMode === 'USD' ? val * currency.rate : val),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    dataKey="cumulativeRevenue"
                    name={`Cumulative Pipeline Revenue (${currencyMode})`}
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorCumulative)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. STATISTICAL MATRIX & VARIANCE VIEW */}
      {/* ========================================================================= */}
      {activeGraphType === 'stat' && (
        <div
          id="chart-card-stat"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Statistical Variance & Benchmark Intelligence</span>
              </h3>
              <p className="text-xs text-slate-500">Mathematical delta vs mean baseline across quotes</p>
            </div>

            {renderChartDownloadControls(
              'chart-card-stat',
              `Optima_Statistical_Matrix_${currencyMode}`
            )}
          </div>

          {/* Variance Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-black uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-3">Client / Title</th>
                  <th className="py-3 px-3 text-right">Volume (Units)</th>
                  <th className="py-3 px-3 text-right">Landed Total</th>
                  <th className="py-3 px-3 text-right">Landed Unit Cost</th>
                  <th className="py-3 px-3 text-right">Cost vs Group Avg</th>
                  <th className="py-3 px-3 text-center">40HQ Load</th>
                  <th className="py-3 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {activeSelectedDocs.map((doc, idx) => {
                  const s = doc.summarySnapshot;
                  const isLive = doc.id === 'active_workspace';
                  const avgCost = statisticalInsights?.avgUnitCostUsd || 0.01;
                  const deltaPercent = ((s.overallUnitCostUsd - avgCost) / avgCost) * 100;
                  const isBest = doc.id === statisticalInsights?.minCostDoc.id;

                  return (
                    <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: INVOICE_COLORS[idx % INVOICE_COLORS.length] }}
                        />
                        <span>{doc.docNumber || doc.referenceCode}</span>
                        {isLive && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[9px] font-bold uppercase">
                            Live
                          </span>
                        )}
                        {isBest && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[9px] font-black uppercase">
                            Best Value
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 font-sans text-slate-600 dark:text-slate-300 text-xs">
                        {doc.client?.company || doc.title}
                      </td>

                      <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white">
                        {s.totalQuantity.toLocaleString()} pcs
                      </td>

                      <td className="py-3 px-3 text-right font-black text-blue-900 dark:text-blue-300">
                        {formatVal(s.totalLandedUsd, s.totalLandedUsd * currency.rate)}
                      </td>

                      <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                        {formatVal(s.overallUnitCostUsd, s.overallUnitCostUsd * currency.rate, 4)}
                      </td>

                      <td className="py-3 px-3 text-right">
                        <span
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-bold ${
                            deltaPercent <= -0.1
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : deltaPercent >= 0.1
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {deltaPercent > 0 ? '+' : ''}
                          {deltaPercent.toFixed(1)}%
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {s.container40hqPercent.toFixed(0)}%
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center font-sans">
                        {!isLive && (
                          <button
                            type="button"
                            onClick={() => {
                              onLoadDocToCalculator(doc);
                              showToast(`Loaded ${doc.docNumber} into active calculator!`);
                            }}
                            className="px-2.5 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all active:scale-95"
                          >
                            Load to Cart
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. RADAR SPIDER VIEW */}
      {/* ========================================================================= */}
      {activeGraphType === 'radar' && (
        <div
          id="chart-card-radar"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-blue-600" />
                <span>Multi-Axis Radar Comparison Matrix (Up to 5 Invoices)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Normalized 0–100 scores across 6 key commercial & logistics vectors
              </p>
            </div>

            {renderChartDownloadControls(
              'chart-card-radar',
              'Optima_Radar_Comparison_Matrix'
            )}
          </div>

          <div className="h-[400px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarChartData}>
                <PolarGrid opacity={0.3} />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fontWeight: 700 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                {activeSelectedDocs.slice(0, 5).map((doc, idx) => (
                  <Radar
                    key={doc.id}
                    name={doc.docNumber || `Doc #${idx + 1}`}
                    dataKey={doc.docNumber || `Doc_${idx}`}
                    stroke={INVOICE_COLORS[idx % INVOICE_COLORS.length]}
                    fill={INVOICE_COLORS[idx % INVOICE_COLORS.length]}
                    fillOpacity={0.25}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. COMPOSITION & SIZES PIE VIEW */}
      {/* ========================================================================= */}
      {activeGraphType === 'composition' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie 1: Cup Size Distribution */}
          <div
            id="chart-card-pie-sizes"
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <PieChartIcon className="w-4 h-4 text-blue-600" />
                  <span>Aggregated Cup Size Distribution</span>
                </h3>
                <p className="text-xs text-slate-500">Breakdown of paper cup sizes across all selected quotes</p>
              </div>

              {renderChartDownloadControls(
                'chart-card-pie-sizes',
                'Optima_Cup_Distribution_Pie',
                true
              )}
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cupDistributionPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {cupDistributionPie.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${val.toLocaleString()} pcs`, 'Total Volume']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie 2: Cost Structure Breakdown */}
          <div
            id="chart-card-pie-costs"
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  <span>Overall Cost Structure Split</span>
                </h3>
                <p className="text-xs text-slate-500">EXW Production vs Sea Freight cost proportion</p>
              </div>

              {renderChartDownloadControls(
                'chart-card-pie-costs',
                'Optima_Cost_Structure_Pie',
                true
              )}
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costStructurePie}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                  >
                    {costStructurePie.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [
                      formatVal(currencyMode === 'USD' ? val : val / currency.rate, currencyMode === 'USD' ? val * currency.rate : val),
                      'Cost',
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. SCATTER CORRELATION VIEW */}
      {/* ========================================================================= */}
      {activeGraphType === 'scatter' && (
        <div
          id="chart-card-scatter"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Volume vs Total Landed Cost Correlation</span>
              </h3>
              <p className="text-xs text-slate-500">
                X-Axis: Order Quantity (Pcs) | Y-Axis: Total Landed Cost ({currencyMode}) | Size: CBM
              </p>
            </div>

            {renderChartDownloadControls(
              'chart-card-scatter',
              `Optima_Scatter_Correlation_${currencyMode}`
            )}
          </div>

          <div className="h-[380px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Quantity"
                  unit=" pcs"
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Total Cost"
                  unit={` ${currencyMode}`}
                  tickFormatter={(v) => `${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any, name: any) => [
                    name === 'Total Cost'
                      ? formatVal(currencyMode === 'USD' ? val : val / currency.rate, currencyMode === 'USD' ? val * currency.rate : val)
                      : Number(val).toLocaleString(),
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Scatter name="Invoices & Quotations" data={scatterPlotData} fill="#2563eb">
                  {scatterPlotData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SIDE-BY-SIDE IN-DEPTH INVOICE COMPARISON MATRIX */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Side-by-Side Detailed Parameter Comparison
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {activeSelectedDocs.length} Documents Selected
          </span>
        </div>

        {/* Scrollable Column Comparison Grid */}
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex space-x-4 min-w-full">
            {activeSelectedDocs.map((doc, idx) => {
              const s = doc.summarySnapshot;
              const isLive = doc.id === 'active_workspace';
              const isBest = doc.id === statisticalInsights?.minCostDoc.id;
              const color = INVOICE_COLORS[idx % INVOICE_COLORS.length];

              return (
                <div
                  key={doc.id}
                  className="w-72 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-3.5 shadow-xs"
                  style={{ borderTop: `4px solid ${color}` }}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                          {doc.docNumber}
                        </span>
                        {isLive && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[9px] font-bold uppercase">
                            Live
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate max-w-[200px]">
                        {doc.client?.company || doc.title}
                      </p>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      {doc.status}
                    </span>
                  </div>

                  {/* Highlights Badge */}
                  {isBest && (
                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center space-x-1.5 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                      <Award className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Lowest Unit Cost Benchmark</span>
                    </div>
                  )}

                  {/* Financial Overview */}
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Total Volume:</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {s.totalQuantity.toLocaleString()} pcs
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Master Cartons:</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {s.totalCartons.toLocaleString()} ctns
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Ocean Volume:</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {s.totalCbm.toFixed(2)} CBM ({s.container40hqPercent.toFixed(0)}% 40HQ)
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-1.5">
                      <span className="text-slate-500 font-sans font-bold">Grand Landed Total:</span>
                      <span className="font-black text-blue-900 dark:text-blue-300 text-sm">
                        {formatVal(s.totalLandedUsd, s.totalLandedUsd * currency.rate)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Landed / Cup:</span>
                      <span className="font-black text-emerald-600 dark:text-emerald-400">
                        {formatVal(s.overallUnitCostUsd, s.overallUnitCostUsd * currency.rate, 4)}
                      </span>
                    </div>
                  </div>

                  {/* 50% Milestone Splits */}
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                    <div className="p-2 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
                      <span className="text-[9px] uppercase text-blue-600 dark:text-blue-400 font-bold block">
                        50% Deposit
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatVal(s.deposit50PercentUsd, s.deposit50PercentUsd * currency.rate, 0)}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
                      <span className="text-[9px] uppercase text-indigo-600 dark:text-indigo-400 font-bold block">
                        50% Balance
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatVal(s.balance50PercentUsd, s.balance50PercentUsd * currency.rate, 0)}
                      </span>
                    </div>
                  </div>

                  {/* Itemized Cup Specs List */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">
                      Itemized Breakdown ({doc.items.length} Sizes):
                    </span>
                    <div className="max-h-28 overflow-y-auto space-y-1 pr-1 font-mono text-[10px]">
                      {doc.items.map((item) => {
                        const spec = currentSpecs.find((s) => s.id === item.cupId);
                        return (
                          <div
                            key={item.cupId}
                            className="flex justify-between items-center p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800"
                          >
                            <span className="font-bold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                              {spec?.name || item.cupId}
                            </span>
                            <span className="text-slate-500 font-bold">{item.quantity.toLocaleString()} pcs</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Button */}
                  {!isLive && (
                    <button
                      type="button"
                      onClick={() => {
                        onLoadDocToCalculator(doc);
                        showToast(`Loaded ${doc.docNumber} into Calculator!`);
                      }}
                      className="w-full py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>Load to Calculator</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
