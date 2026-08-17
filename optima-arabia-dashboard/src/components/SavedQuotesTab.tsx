import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Copy, 
  Printer, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Ship, 
  Boxes, 
  Calendar, 
  Tag, 
  Download, 
  Upload, 
  Eye, 
  Layers, 
  FileSpreadsheet, 
  Building2, 
  RotateCcw, 
  Check, 
  AlertCircle,
  AlertTriangle,
  Share2,
  Sliders,
  ChevronDown,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Edit3,
  Timer,
  CheckSquare,
  Square,
  PackageCheck,
  Flame,
  ArrowUpRight,
  ShieldCheck,
  CheckCheck,
  XSquare,
  User,
  Save
} from 'lucide-react';
import { 
  SavedDocument, 
  DocumentType, 
  DocumentStatus, 
  Currency, 
  InvoiceMetadata, 
  OrderSummary, 
  OrderItem, 
  CupSpec, 
  ThemeSettings,
  DateTimeSettings
} from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS, formatCustomDate, formatCustomDateTime, getHijriDateString } from '../utils/dateTime';
import { 
  exportInvoicesToCsv, 
  exportInvoicesItemizedToCsv, 
  exportSingleInvoiceToCsv,
  exportCompletedInvoicesToCsv
} from '../utils/csvExport';
import { AppLogo } from './AppLogo';

interface Props {
  savedDocs: SavedDocument[];
  onSaveDoc: (doc: SavedDocument) => void;
  onUpdateDoc: (id: string, updated: Partial<SavedDocument>) => void;
  onDeleteDoc: (id: string) => void;
  onLoadDocToCalculator: (doc: SavedDocument) => void;
  currentSummary: OrderSummary;
  currentItems: OrderItem[];
  currentSpecs: CupSpec[];
  currentMetadata: InvoiceMetadata;
  currency: Currency;
  themeSettings: ThemeSettings;
  dateTimeSettings?: DateTimeSettings;
  onUpdateDateTimeSettings?: (updated: Partial<DateTimeSettings>) => void;
  onBackToCalculator: () => void;
}

export const SavedQuotesTab: React.FC<Props> = ({
  savedDocs,
  onSaveDoc,
  onUpdateDoc,
  onDeleteDoc,
  onLoadDocToCalculator,
  currentSummary,
  currentItems,
  currentSpecs,
  currentMetadata,
  currency,
  themeSettings,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS,
  onUpdateDateTimeSettings,
  onBackToCalculator,
}) => {
  // State for search and filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<DocumentType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<DocumentStatus | 'all' | 'overdue'>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'qty_desc' | 'aging_desc'>('date_desc');
  const [viewLayout, setViewLayout] = useState<'grid' | 'table'>('grid');

  // State for Saving Current Order Modal / Form
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocNumber, setNewDocNumber] = useState('');
  const [newDocType, setNewDocType] = useState<DocumentType>('proforma');
  const [newDocNotes, setNewDocNotes] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // State for CSV Export Hub Modal
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [csvExportScope, setCsvExportScope] = useState<'all' | 'completed' | 'filtered' | 'selected'>('all');
  const [csvExportFormat, setCsvExportFormat] = useState<'master' | 'itemized'>('master');

  // State for Bulk Selection & Bulk Operations
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);

  // State for Editing an Invoice
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<SavedDocument | null>(null);
  const [editTab, setEditTab] = useState<'general' | 'client' | 'supplier' | 'logistics'>('general');
  const [editDocTitle, setEditDocTitle] = useState('');
  const [editDocNumber, setEditDocNumber] = useState('');
  const [editReferenceCode, setEditReferenceCode] = useState('');
  const [editDocType, setEditDocType] = useState<DocumentType>('proforma');
  const [editStatus, setEditStatus] = useState<DocumentStatus>('draft');
  const [editNotes, setEditNotes] = useState('');
  const [editClientCompany, setEditClientCompany] = useState('');
  const [editClientContactPerson, setEditClientContactPerson] = useState('');
  const [editClientContactEmail, setEditClientContactEmail] = useState('');
  const [editClientDestination, setEditClientDestination] = useState('');
  const [editClientCountry, setEditClientCountry] = useState('');
  const [editSupplierName, setEditSupplierName] = useState('');
  const [editSupplierAddress, setEditSupplierAddress] = useState('');
  const [editSupplierContact, setEditSupplierContact] = useState('');
  const [editSupplierEmail, setEditSupplierEmail] = useState('');
  const [editSupplierPhone, setEditSupplierPhone] = useState('');
  const [editSupplierBankName, setEditSupplierBankName] = useState('');
  const [editSupplierSwiftCode, setEditSupplierSwiftCode] = useState('');
  const [editSupplierAccountNumber, setEditSupplierAccountNumber] = useState('');
  const [editShippingOriginPort, setEditShippingOriginPort] = useState('');
  const [editShippingDestinationPort, setEditShippingDestinationPort] = useState('');
  const [editShippingTransitType, setEditShippingTransitType] = useState('');
  const [editSeaFreightRate, setEditSeaFreightRate] = useState<number>(30);
  const [editLeadTimeDays, setEditLeadTimeDays] = useState<number>(18);

  // State for Previewing a Specific Saved Document
  const [previewDoc, setPreviewDoc] = useState<SavedDocument | null>(null);
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);

  // Active Overdue Threshold in Days (Standard default is 30)
  const overdueDaysThreshold = dateTimeSettings.overdueDaysThreshold ?? 30;

  // Helper to generate dynamic default doc number
  const generateDocNumber = (type: DocumentType) => {
    const prefix = type === 'proforma' ? 'PI' : type === 'commercial' ? 'CI' : type === 'packing' ? 'PL' : 'QT';
    const random = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    return `${prefix}-${year}-${random}`;
  };

  // Helper to calculate invoice aging and overdue status
  const getInvoiceAging = (doc: SavedDocument) => {
    const docDate = new Date(doc.createdAt).getTime();
    const now = Date.now();
    const diffDays = Math.max(0, Math.floor((now - docDate) / (1000 * 60 * 60 * 24)));
    const isSettled = doc.status === 'paid' || doc.status === 'completed' || doc.status === 'archived';
    const isOverdue = !isSettled && diffDays >= overdueDaysThreshold;
    const daysRemaining = Math.max(0, overdueDaysThreshold - diffDays);
    const daysPastLimit = Math.max(0, diffDays - overdueDaysThreshold);

    return {
      diffDays,
      isSettled,
      isOverdue,
      daysRemaining,
      daysPastLimit,
      threshold: overdueDaysThreshold,
    };
  };

  // Open Save Modal with prefilled defaults
  const handleOpenSaveModal = () => {
    const defaultType: DocumentType = 'proforma';
    setNewDocType(defaultType);
    setNewDocNumber(generateDocNumber(defaultType));
    setNewDocTitle(`${currentMetadata.client.company} - ${currentSummary.totalQuantity.toLocaleString()} Pcs Order`);
    setNewDocNotes(`Calculated with Sea Freight rate $${currentMetadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM to ${currentMetadata.client.destination}.`);
    setIsSaveModalOpen(true);
  };

  // Save current order handler
  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;

    const newDoc: SavedDocument = {
      id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9),
      docNumber: newDocNumber || generateDocNumber(newDocType),
      referenceCode: currentMetadata.referenceCode || 'REF-' + Date.now().toString().slice(-6),
      title: newDocTitle.trim(),
      docType: newDocType,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      client: { ...currentMetadata.client },
      supplier: { ...currentMetadata.supplier },
      shipping: { ...currentMetadata.shipping },
      production: { ...currentMetadata.production },
      currency: { ...currency },
      items: JSON.parse(JSON.stringify(currentItems)),
      itemSpecs: JSON.parse(JSON.stringify(currentSpecs)),
      notes: newDocNotes.trim(),
      summarySnapshot: JSON.parse(JSON.stringify(currentSummary)),
    };

    onSaveDoc(newDoc);
    setIsSaveModalOpen(false);
    setSaveSuccessMsg(`Document "${newDoc.docNumber}" saved successfully to records.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // Mark a single invoice as Completed (e.g. from the Paid tab or card)
  const handleMarkAsCompleted = (doc: SavedDocument) => {
    onUpdateDoc(doc.id, { status: 'completed', updatedAt: new Date().toISOString() });
    setSaveSuccessMsg(`Invoice "${doc.docNumber}" marked as COMPLETED & fulfilled.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // Bulk action: Mark all currently Paid documents as Completed
  const handleMarkAllPaidCompleted = () => {
    const paidDocs = savedDocs.filter((d) => d.status === 'paid');
    if (paidDocs.length === 0) {
      alert('No paid documents available to complete.');
      return;
    }
    if (window.confirm(`Are you sure you want to mark all ${paidDocs.length} Paid invoice(s) as Completed?`)) {
      paidDocs.forEach((d) => {
        onUpdateDoc(d.id, { status: 'completed', updatedAt: new Date().toISOString() });
      });
      setSaveSuccessMsg(`All ${paidDocs.length} Paid invoice(s) have been marked as COMPLETED.`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    }
  };

  // Update Overdue Threshold
  const handleThresholdChange = (newDays: number) => {
    const safeDays = Math.max(1, Math.min(365, newDays));
    if (onUpdateDateTimeSettings) {
      onUpdateDateTimeSettings({ overdueDaysThreshold: safeDays });
    }
    setSaveSuccessMsg(`Overdue timer threshold updated to ${safeDays} days.`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  // Filtered & Sorted Documents
  const filteredDocs = useMemo(() => {
    return savedDocs
      .filter((doc) => {
        const aging = getInvoiceAging(doc);

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = doc.title.toLowerCase().includes(q);
          const matchNum = doc.docNumber.toLowerCase().includes(q);
          const matchClient = doc.client.company.toLowerCase().includes(q);
          const matchDest = doc.client.destination.toLowerCase().includes(q);
          const matchNotes = (doc.notes || '').toLowerCase().includes(q);
          if (!matchTitle && !matchNum && !matchClient && !matchDest && !matchNotes) return false;
        }

        // Type filter
        if (filterType !== 'all' && doc.docType !== filterType) {
          return false;
        }

        // Status filter
        if (filterStatus === 'overdue') {
          if (!aging.isOverdue) return false;
        } else if (filterStatus !== 'all' && doc.status !== filterStatus) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_asc') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === 'amount_desc') {
          return (b.summarySnapshot?.totalLandedLocal || 0) - (a.summarySnapshot?.totalLandedLocal || 0);
        }
        if (sortBy === 'qty_desc') {
          return (b.summarySnapshot?.totalQuantity || 0) - (a.summarySnapshot?.totalQuantity || 0);
        }
        if (sortBy === 'aging_desc') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(); // Oldest first
        }
        // default: date_desc (newest first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [savedDocs, searchQuery, filterType, filterStatus, sortBy, overdueDaysThreshold]);

  // Overall Statistics across all saved documents
  const stats = useMemo(() => {
    const totalDocs = savedDocs.length;
    const totalValueUsd = savedDocs.reduce((acc, d) => acc + (d.summarySnapshot?.totalLandedUsd || 0), 0);
    const totalValueLocal = savedDocs.reduce((acc, d) => acc + (d.summarySnapshot?.totalLandedLocal || 0), 0);
    const totalUnits = savedDocs.reduce((acc, d) => acc + (d.summarySnapshot?.totalQuantity || 0), 0);
    const totalCbm = savedDocs.reduce((acc, d) => acc + (d.summarySnapshot?.totalCbm || 0), 0);

    const paidCount = savedDocs.filter((d) => d.status === 'paid').length;
    const completedCount = savedDocs.filter((d) => d.status === 'completed').length;
    const overdueCount = savedDocs.filter((d) => getInvoiceAging(d).isOverdue).length;
    const approvedCount = savedDocs.filter((d) => d.status === 'approved').length;
    const inProductionCount = savedDocs.filter((d) => d.status === 'in_production').length;
    const draftCount = savedDocs.filter((d) => d.status === 'draft').length;

    return { 
      totalDocs, 
      totalValueUsd, 
      totalValueLocal, 
      totalUnits, 
      totalCbm,
      paidCount,
      completedCount,
      overdueCount,
      approvedCount,
      inProductionCount,
      draftCount
    };
  }, [savedDocs, overdueDaysThreshold]);

  // Duplicate Document
  const handleDuplicate = (doc: SavedDocument) => {
    const cloned: SavedDocument = {
      ...JSON.parse(JSON.stringify(doc)),
      id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9),
      docNumber: generateDocNumber(doc.docType),
      title: `${doc.title} (Copy)`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSaveDoc(cloned);
    setSaveSuccessMsg(`Cloned "${doc.docNumber}" as new document "${cloned.docNumber}".`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // Copy Quick Text Summary
  const handleCopySummary = (doc: SavedDocument) => {
    const sum = doc.summarySnapshot;
    const aging = getInvoiceAging(doc);
    const lines = [
      `=========================================`,
      `${doc.docType.toUpperCase()}: ${doc.title}`,
      `Doc Number: ${doc.docNumber} | Ref: ${doc.referenceCode}`,
      `Status: ${doc.status.toUpperCase()} ${aging.isOverdue ? `(OVERDUE: ${aging.diffDays} days)` : ''}`,
      `Date: ${new Date(doc.createdAt).toLocaleDateString()} (Age: ${aging.diffDays} days)`,
      `Client: ${doc.client.company} (${doc.client.destination})`,
      `Supplier: ${doc.supplier.name}`,
      `-----------------------------------------`,
      `Total Units: ${sum.totalQuantity.toLocaleString()} pcs (${sum.totalCartons.toLocaleString()} Cartons)`,
      `Total Volume: ${sum.totalCbm.toFixed(3)} CBM | Weight: ${sum.totalWeightKg.toFixed(1)} KGS`,
      `Sea Freight Tariff: $${doc.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM`,
      `-----------------------------------------`,
      `Ex-Works Subtotal: ${formatCurrency(sum.totalSubtotalLocal, doc.currency)} (${formatUsd(sum.totalSubtotalUsd)})`,
      `Sea Freight: ${formatCurrency(sum.totalShippingLocal, doc.currency)} (${formatUsd(sum.totalShippingUsd)})`,
      `TOTAL LANDED: ${formatCurrency(sum.totalLandedLocal, doc.currency)} (${formatUsd(sum.totalLandedUsd)})`,
      `Landed Unit Cost: ${formatCurrency(sum.overallUnitCostLocal, doc.currency, { isUnit: true })} / cup (${formatUsd(sum.overallUnitCostUsd, { isUnit: true })})`,
      `Payment: 50% Deposit (${formatCurrency(sum.deposit50PercentLocal, doc.currency)}) + 50% Balance (${formatCurrency(sum.balance50PercentLocal, doc.currency)})`,
      `=========================================`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedDocId(doc.id);
    setTimeout(() => setCopiedDocId(null), 2500);
  };

  // Export all saved documents as JSON
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(savedDocs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `optima-arabia-saved-invoices-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setSaveSuccessMsg(`Exported ${savedDocs.length} saved invoice records as JSON.`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  // CSV Export Handlers
  // 1. Export ALL saved invoices in master CSV format
  const handleExportAllCsv = () => {
    if (savedDocs.length === 0) {
      alert('No saved invoices available to export.');
      return;
    }
    const success = exportInvoicesToCsv(savedDocs, 'optima-arabia-all-invoices-master', overdueDaysThreshold);
    if (success) {
      setSaveSuccessMsg(`Exported all ${savedDocs.length} invoices with complete specifications to CSV.`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    }
  };

  // 2. Export ONLY COMPLETED invoices to a separate dedicated CSV file
  const handleExportCompletedCsv = () => {
    const completedDocs = savedDocs.filter((d) => d.status === 'completed');
    if (completedDocs.length === 0) {
      alert('No completed invoices found. Mark invoices as "Completed" before exporting.');
      return;
    }
    const success = exportCompletedInvoicesToCsv(savedDocs, 'optima-arabia-completed-invoices', overdueDaysThreshold);
    if (success) {
      setSaveSuccessMsg(`Exported ${completedDocs.length} COMPLETED invoice(s) to separate CSV.`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    }
  };

  // 3. Export Filtered invoices in master CSV format
  const handleExportFilteredCsv = () => {
    if (filteredDocs.length === 0) {
      alert('No invoices match the current filter criteria.');
      return;
    }
    const suffix = filterStatus !== 'all' ? `-${filterStatus}` : '-view';
    const success = exportInvoicesToCsv(filteredDocs, `optima-arabia-invoices${suffix}`, overdueDaysThreshold);
    if (success) {
      setSaveSuccessMsg(`Exported ${filteredDocs.length} filtered invoices to CSV.`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    }
  };

  // 4. Export all invoices in line-item breakdown format
  const handleExportItemizedCsv = () => {
    if (savedDocs.length === 0) {
      alert('No saved invoices available to export.');
      return;
    }
    const success = exportInvoicesItemizedToCsv(savedDocs, 'optima-arabia-all-invoices-line-items');
    if (success) {
      setSaveSuccessMsg(`Exported line-item manufacturing breakdown for all invoices to CSV.`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    }
  };

  // 5. Export single invoice
  const handleExportSingleCsv = (doc: SavedDocument) => {
    const success = exportSingleInvoiceToCsv(doc, overdueDaysThreshold);
    if (success) {
      setSaveSuccessMsg(`Exported invoice "${doc.docNumber}" with all details to CSV.`);
      setTimeout(() => setSaveSuccessMsg(null), 3500);
    }
  };

  // 6. Execute custom CSV export modal
  const handleExecuteCsvExport = () => {
    let targetDocs: SavedDocument[] = [];
    let filenamePrefix = 'optima-arabia';

    if (csvExportScope === 'completed') {
      targetDocs = savedDocs.filter((d) => d.status === 'completed');
      filenamePrefix = 'optima-arabia-completed-invoices';
    } else if (csvExportScope === 'selected') {
      targetDocs = savedDocs.filter((d) => selectedDocIds.includes(d.id));
      filenamePrefix = `optima-arabia-selected-${targetDocs.length}-invoices`;
    } else if (csvExportScope === 'filtered') {
      targetDocs = filteredDocs;
      filenamePrefix = `optima-arabia-filtered-invoices`;
    } else {
      targetDocs = savedDocs;
      filenamePrefix = 'optima-arabia-all-invoices';
    }

    if (targetDocs.length === 0) {
      alert('No invoices available for the selected scope.');
      return;
    }

    if (csvExportFormat === 'master') {
      exportInvoicesToCsv(targetDocs, `${filenamePrefix}-master`, overdueDaysThreshold);
    } else {
      exportInvoicesItemizedToCsv(targetDocs, `${filenamePrefix}-line-items`);
    }

    setIsCsvModalOpen(false);
    setSaveSuccessMsg(`Exported ${targetDocs.length} invoice(s) (${csvExportFormat.toUpperCase()}) to CSV.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // =========================================================================
  // BULK SELECTION & BULK ACTIONS HANDLERS
  // =========================================================================
  const handleToggleSelectDoc = (id: string) => {
    setSelectedDocIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredDocs.map((d) => d.id);
    const allSelected = filteredIds.every((id) => selectedDocIds.includes(id));
    if (allSelected) {
      setSelectedDocIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedDocIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleClearSelection = () => {
    setSelectedDocIds([]);
  };

  const handleBulkDeleteConfirm = () => {
    if (selectedDocIds.length === 0) return;
    const count = selectedDocIds.length;
    selectedDocIds.forEach((id) => {
      onDeleteDoc(id);
    });
    setSelectedDocIds([]);
    setIsBulkDeleteConfirmOpen(false);
    setSaveSuccessMsg(`Successfully deleted ${count} selected invoice(s).`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  const handleBulkSetStatus = (status: DocumentStatus) => {
    if (selectedDocIds.length === 0) return;
    selectedDocIds.forEach((id) => {
      onUpdateDoc(id, { status, updatedAt: new Date().toISOString() });
    });
    setSaveSuccessMsg(`Updated status of ${selectedDocIds.length} invoice(s) to ${status.toUpperCase()}.`);
    setSelectedDocIds([]);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  const handleBulkExportCsv = () => {
    const targetDocs = savedDocs.filter((d) => selectedDocIds.includes(d.id));
    if (targetDocs.length === 0) return;
    exportInvoicesToCsv(targetDocs, `optima-arabia-selected-${targetDocs.length}-invoices`, overdueDaysThreshold);
    setSaveSuccessMsg(`Exported ${targetDocs.length} selected invoice(s) to CSV.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // =========================================================================
  // EDIT INVOICE MODAL HANDLERS
  // =========================================================================
  const handleOpenEditModal = (doc: SavedDocument) => {
    setEditingDoc(doc);
    setEditTab('general');
    setEditDocTitle(doc.title || '');
    setEditDocNumber(doc.docNumber || '');
    setEditReferenceCode(doc.referenceCode || '');
    setEditDocType(doc.docType || 'proforma');
    setEditStatus(doc.status || 'draft');
    setEditNotes(doc.notes || '');
    setEditClientCompany(doc.client?.company || '');
    setEditClientContactPerson(doc.client?.contactPerson || '');
    setEditClientContactEmail(doc.client?.contactEmail || '');
    setEditClientDestination(doc.client?.destination || '');
    setEditClientCountry(doc.client?.country || 'Saudi Arabia');
    setEditSupplierName(doc.supplier?.name || '');
    setEditSupplierAddress(doc.supplier?.address || '');
    setEditSupplierContact(doc.supplier?.contact || '');
    setEditSupplierEmail(doc.supplier?.email || '');
    setEditSupplierPhone(doc.supplier?.phone || '');
    setEditSupplierBankName(doc.supplier?.bankName || '');
    setEditSupplierSwiftCode(doc.supplier?.swiftCode || '');
    setEditSupplierAccountNumber(doc.supplier?.accountNumber || '');
    setEditShippingOriginPort(doc.shipping?.originPort || 'Ningbo/Shanghai Port');
    setEditShippingDestinationPort(doc.shipping?.destinationPort || doc.client?.destination || 'Dammam Port');
    setEditShippingTransitType(doc.shipping?.transitType || 'Sea Freight (FCL/LCL)');
    setEditSeaFreightRate(doc.shipping?.seaFreightRatePerCbmUsd ?? 30);
    setEditLeadTimeDays(doc.production?.leadTimeWorkingDays ?? 18);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    if (!editDocTitle.trim() || !editDocNumber.trim()) {
      alert('Invoice title and document number are required.');
      return;
    }

    const updatedDocData: Partial<SavedDocument> = {
      title: editDocTitle.trim(),
      docNumber: editDocNumber.trim(),
      referenceCode: editReferenceCode.trim(),
      docType: editDocType,
      status: editStatus,
      notes: editNotes.trim(),
      updatedAt: new Date().toISOString(),
      client: {
        company: editClientCompany.trim(),
        contactPerson: editClientContactPerson.trim(),
        contactEmail: editClientContactEmail.trim(),
        destination: editClientDestination.trim(),
        country: editClientCountry.trim(),
      },
      supplier: {
        name: editSupplierName.trim(),
        address: editSupplierAddress.trim(),
        contact: editSupplierContact.trim(),
        email: editSupplierEmail.trim(),
        phone: editSupplierPhone.trim(),
        bankName: editSupplierBankName.trim(),
        swiftCode: editSupplierSwiftCode.trim(),
        accountNumber: editSupplierAccountNumber.trim(),
      },
      shipping: {
        originPort: editShippingOriginPort.trim(),
        destinationPort: editShippingDestinationPort.trim(),
        transitType: editShippingTransitType.trim(),
        seaFreightRatePerCbmUsd: Number(editSeaFreightRate) || 0,
        transitTimeDaysMin: editingDoc.shipping?.transitTimeDaysMin ?? 18,
        transitTimeDaysMax: editingDoc.shipping?.transitTimeDaysMax ?? 25,
      },
      production: {
        depositRequirementPercent: editingDoc.production?.depositRequirementPercent ?? 50,
        balanceRequirementPercent: editingDoc.production?.balanceRequirementPercent ?? 50,
        storageFreeDays: editingDoc.production?.storageFreeDays ?? 30,
        storageRatePerCbmMonthUsd: editingDoc.production?.storageRatePerCbmMonthUsd ?? 5,
        tolerancePolicy: editingDoc.production?.tolerancePolicy ?? '+/- 5% Industry Standard',
        validityDays: editingDoc.production?.validityDays ?? 15,
        leadTimeWorkingDays: Number(editLeadTimeDays) || 18,
      }
    };

    onUpdateDoc(editingDoc.id, updatedDocData);

    // Update active preview if previewing the edited document
    if (previewDoc && previewDoc.id === editingDoc.id) {
      setPreviewDoc({
        ...previewDoc,
        ...updatedDocData,
        client: { ...previewDoc.client, ...updatedDocData.client },
        supplier: { ...previewDoc.supplier, ...updatedDocData.supplier },
        shipping: { ...previewDoc.shipping, ...updatedDocData.shipping },
        production: { ...previewDoc.production, ...updatedDocData.production }
      } as SavedDocument);
    }

    setIsEditModalOpen(false);
    setEditingDoc(null);
    setSaveSuccessMsg(`Invoice "${editDocNumber}" updated successfully.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  // Import saved documents from JSON file
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            let count = 0;
            parsed.forEach((doc: SavedDocument) => {
              if (doc.id && doc.docNumber) {
                onSaveDoc(doc);
                count++;
              }
            });
            setSaveSuccessMsg(`Successfully imported ${count} invoices.`);
            setTimeout(() => setSaveSuccessMsg(null), 4000);
          }
        } catch {
          alert('Invalid JSON file format.');
        }
      };
    }
  };

  // Helper for Status Badge styling
  const getStatusBadge = (doc: SavedDocument) => {
    const aging = getInvoiceAging(doc);

    // If overdue and unsettled, show bold Red alert
    if (aging.isOverdue) {
      return (
        <span className="bg-rose-600 text-white border border-rose-500 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase shadow-xs flex items-center gap-1 inline-flex animate-pulse">
          <AlertTriangle className="w-3 h-3 text-white shrink-0" />
          Overdue ({aging.diffDays}d)
        </span>
      );
    }

    switch (doc.status) {
      case 'paid':
        return (
          <span className="bg-emerald-600 text-white border border-emerald-500 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase shadow-xs flex items-center gap-1 inline-flex">
            <CheckCircle2 className="w-3 h-3 text-white shrink-0" />
            Paid
          </span>
        );
      case 'completed':
        return (
          <span className="bg-teal-600 text-white border border-teal-500 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase shadow-xs flex items-center gap-1 inline-flex">
            <PackageCheck className="w-3 h-3 text-white shrink-0" />
            Completed
          </span>
        );
      case 'approved':
        return (
          <span className="bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" />
            Approved
          </span>
        );
      case 'in_production':
        return (
          <span className="bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
            <Boxes className="w-3 h-3 text-purple-600" />
            In Production
          </span>
        );
      case 'sent':
        return (
          <span className="bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
            Sent to Client
          </span>
        );
      case 'archived':
        return (
          <span className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
            Archived
          </span>
        );
      case 'draft':
      default:
        return (
          <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
            Draft
          </span>
        );
    }
  };

  // Helper for Doc Type badge styling
  const getTypeBadge = (type: DocumentType) => {
    switch (type) {
      case 'proforma':
        return <span className="bg-blue-900 text-white font-mono text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">Pro-Forma PI</span>;
      case 'commercial':
        return <span className="bg-indigo-900 text-white font-mono text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">Commercial CI</span>;
      case 'packing':
        return <span className="bg-slate-800 text-amber-300 font-mono text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">Packing List</span>;
      case 'quotation':
      default:
        return <span className="bg-cyan-900 text-white font-mono text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">Quotation</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {saveSuccessMsg && (
        <div className="bg-emerald-900/90 text-white border border-emerald-500/50 p-4 rounded-xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{saveSuccessMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveSuccessMsg(null)}
            className="text-xs text-emerald-300 hover:text-white font-bold px-2 py-1 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Action Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-blue-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center space-x-2">
            <span className="bg-blue-500/30 text-blue-200 border border-blue-400/40 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              Official Invoices & Quotation Hub
            </span>
            <span className="text-emerald-400 text-xs font-bold flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              {savedDocs.length} Saved Records
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black tracking-wide text-white uppercase">
            Commercial Invoices, Pro-Forma PIs & Orders
          </h2>
          <p className="text-xs text-blue-200/90 leading-relaxed">
            Archive calculations, monitor real-time aging timers, track paid & completed order lifecycles, and auto-flag overdue invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            id="save-current-quote-btn"
            onClick={handleOpenSaveModal}
            className="px-4 py-2.5 bg-blue-500 hover:bg-blue-400 text-white font-black text-xs rounded-xl transition-all shadow-lg flex items-center space-x-2 cursor-pointer active:scale-95 ring-2 ring-white/20"
          >
            <Plus className="w-4 h-4" />
            <span>Save Current Calculation as Invoice</span>
          </button>

          <button
            type="button"
            id="export-all-invoices-csv-btn"
            onClick={handleExportAllCsv}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl transition-all shadow-lg flex items-center space-x-2 cursor-pointer active:scale-95 ring-2 ring-emerald-400/30"
            title="Export all saved invoices with full details to CSV (Excel compatible)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>Save All Invoices to CSV</span>
          </button>

          <button
            type="button"
            id="export-completed-invoices-csv-btn"
            onClick={handleExportCompletedCsv}
            className="px-3.5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-black text-xs rounded-xl transition-all shadow-lg flex items-center space-x-1.5 cursor-pointer active:scale-95 ring-2 ring-teal-400/30"
            title="Export separate CSV file with all completed/closed orders"
          >
            <PackageCheck className="w-4 h-4 text-teal-200" />
            <span>Save Completed CSV ({stats.completedCount})</span>
          </button>

          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => setIsCsvModalOpen(true)}
              title="CSV Export Options & Line-Item Breakdown"
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/15 text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV Options</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="Backup All Invoices (JSON)"
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/15 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>

            <label
              title="Import Invoices (JSON)"
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/15 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center"
            >
              <Upload className="w-4 h-4" />
              <input
                type="file"
                accept=".json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Aggregate Overview Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Saved Invoices
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
            {stats.totalDocs}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold flex items-center gap-0.5">
              <CheckCircle2 className="w-3 h-3" />
              {stats.paidCount} Paid
            </span>
            <span className="text-[10px] text-slate-400">•</span>
            <span className="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-bold flex items-center gap-0.5">
              <PackageCheck className="w-3 h-3" />
              {stats.completedCount} Done
            </span>
            {stats.overdueCount > 0 && (
              <>
                <span className="text-[10px] text-slate-400">•</span>
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-mono font-black flex items-center gap-0.5 animate-pulse">
                  <AlertTriangle className="w-3 h-3" />
                  {stats.overdueCount} Overdue
                </span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Quoted Value
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 truncate">
            {formatCurrency(stats.totalValueLocal, currency)}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {formatUsd(stats.totalValueUsd)} Total USD
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Paper Cups
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
            {stats.totalUnits.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
            Across {savedDocs.length} Orders
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Shipping Volume
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
            {stats.totalCbm.toFixed(2)} <span className="text-xs font-normal">CBM</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            ~{(stats.totalCbm / 28).toFixed(1)} × 20ft Containers
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PRIMARY WORKFLOW NAVIGATION TABS (All, Paid, Completed, Overdue, etc.) */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-xs">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {/* All Invoices Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-2 shrink-0 ${
              filterStatus === 'all'
                ? 'bg-slate-900 dark:bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>All Invoices</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
              {stats.totalDocs}
            </span>
          </button>

          {/* Paid Invoices Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('paid')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-2 shrink-0 ${
              filterStatus === 'paid'
                ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/40'
                : 'text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800/60'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Paid Invoices</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'paid' ? 'bg-white/25 text-white' : 'bg-emerald-200/80 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200'}`}>
              {stats.paidCount}
            </span>
          </button>

          {/* Completed Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('completed')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-2 shrink-0 ${
              filterStatus === 'completed'
                ? 'bg-teal-600 text-white shadow-md ring-2 ring-teal-400/40'
                : 'text-teal-700 dark:text-teal-300 bg-teal-50/60 dark:bg-teal-950/30 hover:bg-teal-100 dark:hover:bg-teal-900/40 border border-teal-200 dark:border-teal-800/60'
            }`}
          >
            <PackageCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>Completed</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'completed' ? 'bg-white/25 text-white' : 'bg-teal-200/80 dark:bg-teal-900 text-teal-900 dark:text-teal-200'}`}>
              {stats.completedCount}
            </span>
          </button>

          {/* In Production Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('in_production')}
            className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              filterStatus === 'in_production'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Boxes className="w-3.5 h-3.5 text-purple-500" />
            <span>In Production</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'in_production' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {stats.inProductionCount}
            </span>
          </button>

          {/* Approved Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('approved')}
            className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              filterStatus === 'approved'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
            <span>Approved</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'approved' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {stats.approvedCount}
            </span>
          </button>

          {/* Drafts Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('draft')}
            className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              filterStatus === 'draft'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-500" />
            <span>Drafts</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'draft' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {stats.draftCount}
            </span>
          </button>

          {/* Overdue (Red Alert) Filter Tab */}
          <button
            type="button"
            onClick={() => setFilterStatus('overdue')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              filterStatus === 'overdue'
                ? 'bg-rose-600 text-white shadow-md ring-2 ring-rose-400/40'
                : stats.overdueCount > 0
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 hover:bg-rose-100'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${stats.overdueCount > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
            <span>Overdue ({overdueDaysThreshold}d+)</span>
            {stats.overdueCount > 0 && (
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${filterStatus === 'overdue' ? 'bg-white/25 text-white' : 'bg-rose-600 text-white animate-pulse'}`}>
                {stats.overdueCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SPECIAL HUB BANNERS: PAID TAB & COMPLETED TAB */}
      {/* ========================================================================= */}
      {filterStatus === 'paid' && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-emerald-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Settlement & Payment Hub
              </span>
              <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                {stats.paidCount} Fully Paid Invoices
              </span>
            </div>
            <h3 className="text-sm font-black text-emerald-950 dark:text-emerald-100 uppercase tracking-wide">
              Paid Invoices Management
            </h3>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 max-w-2xl">
              All listed orders have confirmed client wire payments / deposits. Once production and final ocean delivery are finalized, advance these orders to <strong>Completed</strong> status.
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handleExportFilteredCsv}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
              title="Export all paid invoices to CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span>Export Paid (CSV)</span>
            </button>

            <button
              type="button"
              onClick={handleMarkAllPaidCompleted}
              disabled={stats.paidCount === 0}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs rounded-xl transition-all shadow-sm flex items-center space-x-2 cursor-pointer"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Mark All Paid as Completed</span>
            </button>
          </div>
        </div>
      )}

      {filterStatus === 'completed' && (
        <div className="bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-teal-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                <PackageCheck className="w-3 h-3" />
                Fulfilled & Closed Archive
              </span>
              <span className="text-xs font-mono font-bold text-teal-800 dark:text-teal-300">
                {stats.completedCount} Completed Orders
              </span>
            </div>
            <h3 className="text-sm font-black text-teal-950 dark:text-teal-100 uppercase tracking-wide">
              Completed Orders Archive
            </h3>
            <p className="text-xs text-teal-800/80 dark:text-teal-300/80 max-w-2xl">
              These orders have completed manufacturing, ocean shipping, customs clearance, and client acceptance. Data is archived and protected.
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCompletedCsv}
              className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
              title="Export all completed invoices to a separate CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-teal-200" />
              <span>Export Completed (CSV)</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="px-3.5 py-2 bg-teal-800 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>JSON Backup</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SEARCH, SORT, VIEW CONTROLS & ADJUSTABLE OVERDUE TIMER */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs space-y-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Field */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by Document #, Client Name, Reference Code, Port, or Notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0">
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="date_desc">Date (Newest First)</option>
              <option value="date_asc">Date (Oldest First)</option>
              <option value="aging_desc">Aging (Oldest Pending First)</option>
              <option value="amount_desc">Amount (High to Low)</option>
              <option value="qty_desc">Quantity (High to Low)</option>
            </select>

            {/* Layout switch */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewLayout('grid')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                  viewLayout === 'grid'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
                title="Card Grid View"
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('table')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                  viewLayout === 'table'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
                title="Data Table View"
              >
                Table
              </button>
            </div>
          </div>
        </div>

        {/* Overdue Timer, Type Filter & Quick Select All Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Document Type Badges + Select All Toggle */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className={`px-2.5 py-1 rounded-md text-[11px] font-black transition-all flex items-center space-x-1 cursor-pointer border ${
                filteredDocs.length > 0 && filteredDocs.every((d) => selectedDocIds.includes(d.id))
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : selectedDocIds.length > 0
                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
              title="Select / Deselect all visible invoices for bulk actions"
            >
              {filteredDocs.length > 0 && filteredDocs.every((d) => selectedDocIds.includes(d.id)) ? (
                <CheckSquare className="w-3.5 h-3.5" />
              ) : selectedDocIds.length > 0 ? (
                <CheckSquare className="w-3.5 h-3.5 opacity-70" />
              ) : (
                <Square className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>
                {filteredDocs.length > 0 && filteredDocs.every((d) => selectedDocIds.includes(d.id))
                  ? 'All Selected'
                  : selectedDocIds.length > 0
                  ? `${selectedDocIds.length} Selected`
                  : 'Select All'}
              </span>
            </button>

            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mx-1">
              Type:
            </span>
            {(['all', 'proforma', 'quotation', 'commercial', 'packing'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold capitalize transition-colors cursor-pointer ${
                  filterType === t
                    ? 'bg-blue-900 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t === 'all' ? 'All Types' : t === 'proforma' ? 'Pro-Forma PI' : t === 'commercial' ? 'Commercial CI' : t === 'packing' ? 'Packing List' : 'Quotation'}
              </button>
            ))}
          </div>

          {/* Interactive Overdue Timer Threshold Setting */}
          <div className="flex items-center space-x-2 bg-rose-50/70 dark:bg-rose-950/30 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 shrink-0">
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              <span className="text-[11px] font-black uppercase text-rose-900 dark:text-rose-200 tracking-wider">
                Red Alert Timer:
              </span>
            </div>

            <div className="flex items-center space-x-1">
              {[7, 14, 30, 45, 60].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => handleThresholdChange(days)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                    overdueDaysThreshold === days
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-rose-100'
                  }`}
                >
                  {days}d{days === 30 ? ' (Std)' : ''}
                </button>
              ))}

              <div className="flex items-center space-x-0.5 pl-1">
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={overdueDaysThreshold}
                  onChange={(e) => handleThresholdChange(Number(e.target.value))}
                  className="w-12 px-1 py-0.5 bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 rounded text-[11px] font-mono font-black text-center text-rose-600 dark:text-rose-400 focus:outline-none"
                />
                <span className="text-[10px] font-bold text-slate-500">Days</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BULK ACTIONS TOOLBAR (Appears dynamically when 1+ invoices are selected) */}
      {/* ========================================================================= */}
      {selectedDocIds.length > 0 && (
        <div className="bg-slate-900 text-white border-2 border-blue-500 rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 text-white px-2.5 py-1 rounded-lg text-xs font-black font-mono flex items-center gap-1.5 shadow-sm">
              <CheckCheck className="w-4 h-4" />
              <span>{selectedDocIds.length} INVOICE{selectedDocIds.length > 1 ? 'S' : ''} SELECTED</span>
            </div>
            <p className="text-xs text-slate-300 hidden sm:block">
              Choose a bulk operation to apply across all selected documents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            {/* Bulk Delete Button */}
            <button
              type="button"
              onClick={() => setIsBulkDeleteConfirmOpen(true)}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer active:scale-95"
              title="Delete all selected invoices permanently"
            >
              <Trash2 className="w-3.5 h-3.5 text-white" />
              <span>Bulk Delete ({selectedDocIds.length})</span>
            </button>

            {/* Bulk Status Quick Actions */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700">
              <button
                type="button"
                onClick={() => handleBulkSetStatus('completed')}
                className="px-2.5 py-1 text-xs font-bold text-teal-300 hover:text-white hover:bg-teal-700/60 rounded-lg transition-colors cursor-pointer"
                title="Mark all selected as Completed"
              >
                Mark Completed
              </button>
              <button
                type="button"
                onClick={() => handleBulkSetStatus('paid')}
                className="px-2.5 py-1 text-xs font-bold text-emerald-300 hover:text-white hover:bg-emerald-700/60 rounded-lg transition-colors cursor-pointer"
                title="Mark all selected as Paid"
              >
                Mark Paid
              </button>
              <button
                type="button"
                onClick={() => handleBulkSetStatus('approved')}
                className="px-2.5 py-1 text-xs font-bold text-blue-300 hover:text-white hover:bg-blue-700/60 rounded-lg transition-colors cursor-pointer"
                title="Mark all selected as Approved"
              >
                Mark Approved
              </button>
            </div>

            {/* Bulk CSV Export */}
            <button
              type="button"
              onClick={handleBulkExportCsv}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer active:scale-95"
              title="Export selected invoices to CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
              <span>Export CSV ({selectedDocIds.length})</span>
            </button>

            {/* Deselect All */}
            <button
              type="button"
              onClick={handleClearSelection}
              className="px-2.5 py-1.5 text-slate-400 hover:text-white text-xs font-bold cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredDocs.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto border border-blue-200 dark:border-blue-800">
            <FileText className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider">
              {filterStatus === 'paid'
                ? 'No Paid Invoices Found'
                : filterStatus === 'completed'
                ? 'No Completed Orders Found'
                : filterStatus === 'overdue'
                ? 'No Overdue Invoices'
                : 'No Invoices Match Filter Criteria'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {filterStatus === 'overdue'
                ? `All pending invoices are within the active ${overdueDaysThreshold}-day threshold window.`
                : 'Try adjusting your search terms or filter selection.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterType('all');
              setFilterStatus('all');
            }}
            className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* GRID VIEW OF SAVED DOCUMENTS WITH AGING & OVERDUE HIGHLIGHTS */}
      {/* ========================================================================= */}
      {viewLayout === 'grid' && filteredDocs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => {
            const sum = doc.summarySnapshot;
            const aging = getInvoiceAging(doc);
            const isAuditedDefault = doc.docNumber === 'PI-PG6072897';
            const isPaid = doc.status === 'paid';
            const isCompleted = doc.status === 'completed';
            const isSelected = selectedDocIds.includes(doc.id);

            return (
              <div
                key={doc.id}
                className={`rounded-2xl transition-all duration-200 flex flex-col justify-between overflow-hidden group ${
                  isSelected
                    ? 'ring-2 ring-blue-600 dark:ring-blue-500 border-2 border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 shadow-md'
                    : aging.isOverdue
                    ? 'border-2 border-rose-500 bg-rose-50/60 dark:bg-rose-950/25 shadow-md ring-2 ring-rose-500/20'
                    : isPaid
                    ? 'border-2 border-emerald-500/80 bg-emerald-50/30 dark:bg-emerald-950/20 shadow-xs'
                    : isCompleted
                    ? 'border border-teal-300 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/20 shadow-xs'
                    : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md'
                }`}
              >
                {/* Overdue Alert Ribbon at top of card */}
                {aging.isOverdue && (
                  <div className="bg-rose-600 text-white px-3.5 py-1.5 text-[10px] font-black uppercase flex items-center justify-between tracking-wider shadow-xs">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-white shrink-0 animate-bounce" />
                      <span>OVERDUE ALERT • {aging.diffDays} DAYS OLD</span>
                    </span>
                    <span className="font-mono bg-black/25 px-2 py-0.5 rounded text-[9px] font-bold">
                      +{aging.daysPastLimit}d past {aging.threshold}d limit
                    </span>
                  </div>
                )}

                <div className="p-4 sm:p-5">
                  {/* Top Bar: Checkbox, Type, Status, & Creation Date */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleSelectDoc(doc.id);
                        }}
                        className={`p-1 rounded-md transition-colors cursor-pointer mr-0.5 ${
                          isSelected
                            ? 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/60'
                            : 'text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={isSelected ? 'Deselect invoice' : 'Select invoice for bulk actions'}
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                      {getTypeBadge(doc.docType)}
                      {getStatusBadge(doc)}
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] font-mono text-slate-500 font-bold block">
                        {formatCustomDate(doc.createdAt, dateTimeSettings)}
                      </span>
                    </div>
                  </div>

                  {/* Title & Client details */}
                  <div className="mt-3">
                    <h3 className={`text-sm font-black uppercase tracking-wide transition-colors ${
                      aging.isOverdue ? 'text-rose-950 dark:text-rose-100' : 'text-slate-900 dark:text-white group-hover:text-blue-600'
                    }`}>
                      {doc.title}
                    </h3>

                    <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-mono mt-0.5">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{doc.docNumber}</span>
                      <span>•</span>
                      <span>Ref: {doc.referenceCode}</span>
                    </div>

                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 flex items-center space-x-1.5">
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate font-semibold">{doc.client.company}</span>
                      <span className="text-slate-400">➔</span>
                      <span className="truncate text-slate-500">{doc.client.destination.split(',')[0]}</span>
                    </div>
                  </div>

                  {/* Aging & Timer Countdown Status Pill */}
                  <div className="mt-2.5">
                    {aging.isOverdue ? (
                      <div className="bg-rose-100 dark:bg-rose-900/40 text-rose-900 dark:text-rose-200 border border-rose-300 dark:border-rose-800 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center justify-between">
                        <span className="flex items-center gap-1 font-black">
                          <Flame className="w-3.5 h-3.5 text-rose-600" />
                          Requires Immediate Action
                        </span>
                        <span className="font-mono">{aging.diffDays} Days Unsettled</span>
                      </div>
                    ) : isPaid ? (
                      <div className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center justify-between">
                        <span className="flex items-center gap-1 font-black">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Payment Confirmed
                        </span>
                        <span className="font-mono">Ready to Complete</span>
                      </div>
                    ) : isCompleted ? (
                      <div className="bg-teal-100 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 border border-teal-300 dark:border-teal-800 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center justify-between">
                        <span className="flex items-center gap-1 font-black">
                          <PackageCheck className="w-3.5 h-3.5 text-teal-600" />
                          Order Fulfilled & Closed
                        </span>
                        <span className="font-mono">Archived</span>
                      </div>
                    ) : (
                      <div className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-lg text-[10px] font-medium flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Timer className="w-3.5 h-3.5 text-blue-600" />
                          {aging.daysRemaining}d until overdue threshold
                        </span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          Day {aging.diffDays}/{aging.threshold}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Financial & Logistics Snapshot Card */}
                  <div className={`mt-3 rounded-xl p-3 border space-y-2 ${
                    aging.isOverdue
                      ? 'bg-white/80 dark:bg-slate-900/80 border-rose-200 dark:border-rose-900/60'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800'
                  }`}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Total Landed Cost:
                      </span>
                      <div className="text-right font-mono">
                        <span className={`text-base font-black ${
                          aging.isOverdue ? 'text-rose-950 dark:text-rose-200' : 'text-blue-950 dark:text-blue-200'
                        }`}>
                          {formatCurrency(sum.totalLandedLocal, doc.currency)}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {formatUsd(sum.totalLandedUsd)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-center font-mono text-[10px]">
                      <div className="bg-white dark:bg-slate-800 p-1.5 rounded border border-slate-100 dark:border-slate-700">
                        <span className="text-[9px] text-slate-400 block">Quantity</span>
                        <span className="font-black text-slate-800 dark:text-slate-200">{sum.totalQuantity.toLocaleString()}</span>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-1.5 rounded border border-slate-100 dark:border-slate-700">
                        <span className="text-[9px] text-slate-400 block">Cartons</span>
                        <span className="font-black text-slate-800 dark:text-slate-200">{sum.totalCartons} ctns</span>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-1.5 rounded border border-slate-100 dark:border-slate-700">
                        <span className="text-[9px] text-slate-400 block">Volume</span>
                        <span className="font-black text-slate-800 dark:text-slate-200">{sum.totalCbm.toFixed(2)} m³</span>
                      </div>
                    </div>

                    {/* Unit Cost & Tariff */}
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 pt-1">
                      <span>Landed: <strong className="text-slate-800 dark:text-slate-200">{formatCurrency(sum.overallUnitCostLocal, doc.currency, { isUnit: true })}/cup</strong></span>
                      <span>Tariff: <strong className="text-blue-700 dark:text-blue-400">${doc.shipping.seaFreightRatePerCbmUsd.toFixed(1)}/CBM</strong></span>
                    </div>
                  </div>

                  {/* Notes preview */}
                  {doc.notes && (
                    <p className="mt-2 text-[11px] text-slate-500 italic line-clamp-1">
                      "{doc.notes}"
                    </p>
                  )}
                </div>

                {/* Bottom Action Buttons & Workflow Options */}
                <div className={`p-4 pt-3 border-t space-y-2 ${
                  aging.isOverdue
                    ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/30'
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900'
                }`}>
                  {/* Primary Option for Paid Invoices: Direct "Mark as Completed" button */}
                  {isPaid && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsCompleted(doc)}
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-sm transition-all cursor-pointer active:scale-98"
                    >
                      <PackageCheck className="w-4 h-4 text-emerald-200" />
                      <span>✓ Mark as Completed (Order Fulfilled)</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {/* Load to Calculator Button */}
                    <button
                      type="button"
                      onClick={() => onLoadDocToCalculator(doc)}
                      className="py-2 px-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-2xs transition-transform active:scale-95 cursor-pointer"
                      title="Load this document's items and pricing into the active calculator"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Load Order</span>
                    </button>

                    {/* View Preview Button */}
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="py-2 px-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Preview</span>
                    </button>
                  </div>

                  {/* Secondary Quick Action Bar */}
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    {/* Status quick switch dropdown */}
                    <select
                      value={doc.status}
                      onChange={(e) => onUpdateDoc(doc.id, { status: e.target.value as DocumentStatus })}
                      className="bg-transparent text-[10px] font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 cursor-pointer"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="approved">Approved</option>
                      <option value="paid">Paid</option>
                      <option value="in_production">In Production</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>

                    <div className="flex items-center space-x-1">
                      {/* Export Single Invoice CSV */}
                      <button
                        type="button"
                        onClick={() => handleExportSingleCsv(doc)}
                        className="p-1 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                        title="Export this invoice to CSV (all details)"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                      </button>

                      {/* Copy summary */}
                      <button
                        type="button"
                        onClick={() => handleCopySummary(doc)}
                        className="p-1 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Copy text summary"
                      >
                        {copiedDocId === doc.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(doc)}
                        className="p-1 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Edit invoice details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Duplicate */}
                      <button
                        type="button"
                        onClick={() => handleDuplicate(doc)}
                        className="p-1 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Duplicate quotation"
                      >
                        <Layers className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete */}
                      {!isAuditedDefault && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete "${doc.docNumber}"?`)) {
                              onDeleteDoc(doc.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TABLE VIEW OF SAVED DOCUMENTS */}
      {/* ========================================================================= */}
      {viewLayout === 'table' && filteredDocs.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] font-black text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-3 w-10 text-center">
                    <button
                      type="button"
                      onClick={handleSelectAllFiltered}
                      className="text-slate-400 hover:text-blue-600 cursor-pointer"
                      title={filteredDocs.length > 0 && filteredDocs.every((d) => selectedDocIds.includes(d.id)) ? 'Deselect all visible' : 'Select all visible'}
                    >
                      {filteredDocs.length > 0 && filteredDocs.every((d) => selectedDocIds.includes(d.id)) ? (
                        <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      ) : selectedDocIds.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-blue-400 opacity-70" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-4">Doc & Reference</th>
                  <th className="py-3 px-4">Type & Status</th>
                  <th className="py-3 px-4">Client & Destination</th>
                  <th className="py-3 px-4 text-right">Total Units</th>
                  <th className="py-3 px-4 text-right">Volume</th>
                  <th className="py-3 px-4 text-right">Landed Total</th>
                  <th className="py-3 px-4 text-center">Aging & Timer</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {filteredDocs.map((doc) => {
                  const sum = doc.summarySnapshot;
                  const aging = getInvoiceAging(doc);
                  const isAuditedDefault = doc.docNumber === 'PI-PG6072897';
                  const isPaid = doc.status === 'paid';
                  const isSelected = selectedDocIds.includes(doc.id);

                  return (
                    <tr
                      key={doc.id}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-blue-50/70 dark:bg-blue-950/40'
                          : aging.isOverdue
                          ? 'bg-rose-50/70 dark:bg-rose-950/30 border-l-4 border-l-rose-500'
                          : isPaid
                          ? 'bg-emerald-50/30 dark:bg-emerald-950/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleSelectDoc(doc.id)}
                          className="text-slate-400 hover:text-blue-600 cursor-pointer"
                          title={isSelected ? 'Deselect invoice' : 'Select invoice'}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          {aging.isOverdue && <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                          <span>{doc.title}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">{doc.docNumber} • Ref: {doc.referenceCode}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col space-y-1">
                          <div>{getTypeBadge(doc.docType)}</div>
                          <div>{getStatusBadge(doc)}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{doc.client.company}</div>
                        <div className="text-[10px] text-slate-500">{doc.client.destination}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                        {sum.totalQuantity.toLocaleString()} pcs
                        <div className="text-[10px] text-slate-400 font-normal">{sum.totalCartons} ctns</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700 dark:text-slate-300">
                        {sum.totalCbm.toFixed(2)} CBM
                        <div className="text-[10px] text-slate-400">${doc.shipping.seaFreightRatePerCbmUsd.toFixed(0)}/CBM</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        <div className={`font-black ${aging.isOverdue ? 'text-rose-950 dark:text-rose-200' : 'text-blue-950 dark:text-blue-300'}`}>
                          {formatCurrency(sum.totalLandedLocal, doc.currency)}
                        </div>
                        <div className="text-[10px] text-slate-400">{formatUsd(sum.totalLandedUsd)}</div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {aging.isOverdue ? (
                          <div className="inline-block bg-rose-600 text-white font-mono font-black text-[10px] px-2 py-0.5 rounded">
                            {aging.diffDays}d Old (+{aging.daysPastLimit}d)
                          </div>
                        ) : (
                          <div className="text-[11px] font-mono text-slate-500">
                            {aging.diffDays}d ({formatCustomDate(doc.createdAt, dateTimeSettings)})
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          {isPaid && (
                            <button
                              type="button"
                              onClick={() => handleMarkAsCompleted(doc)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-black cursor-pointer"
                              title="Mark as Completed"
                            >
                              Complete
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onLoadDocToCalculator(doc)}
                            className="px-2.5 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded text-[11px] font-bold cursor-pointer"
                            title="Load into Calculator"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="p-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded cursor-pointer"
                            title="View Document"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(doc)}
                            className="p-1 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                            title="Edit Invoice"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportSingleCsv(doc)}
                            className="p-1 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                            title="Export to CSV"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(doc)}
                            className="p-1 text-slate-400 hover:text-blue-600 cursor-pointer"
                            title="Duplicate"
                          >
                            <Layers className="w-3.5 h-3.5" />
                          </button>
                          {!isAuditedDefault && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Delete "${doc.docNumber}"?`)) {
                                  onDeleteDoc(doc.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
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
      {/* MODAL: SAVE CURRENT ACTIVE ORDER */}
      {/* ========================================================================= */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  Save Active Calculation to Invoices & Records
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-mono text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                    Document Type
                  </label>
                  <select
                    value={newDocType}
                    onChange={(e) => {
                      const t = e.target.value as DocumentType;
                      setNewDocType(t);
                      setNewDocNumber(generateDocNumber(t));
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200"
                  >
                    <option value="proforma">Pro-Forma Invoice (PI)</option>
                    <option value="commercial">Commercial Invoice (CI)</option>
                    <option value="quotation">Formal Quotation (QT)</option>
                    <option value="packing">Packing List (PL)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                    Document Number #
                  </label>
                  <input
                    type="text"
                    required
                    value={newDocNumber}
                    onChange={(e) => setNewDocNumber(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Document Title / Description
                </label>
                <input
                  type="text"
                  required
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  placeholder="e.g. Optima Arabia - 350k Cup Pro-Forma Invoice"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium"
                />
              </div>

              {/* Order Snapshot Summary box */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                <div className="font-bold text-slate-700 dark:text-slate-300">Order Snapshot to be archived:</div>
                <div className="grid grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                  <div>Units: <strong>{currentSummary.totalQuantity.toLocaleString()} pcs</strong></div>
                  <div>Cartons: <strong>{currentSummary.totalCartons} ctns</strong></div>
                  <div>Volume: <strong>{currentSummary.totalCbm.toFixed(2)} CBM</strong></div>
                </div>
                <div className="pt-1 font-mono text-blue-900 dark:text-blue-300 font-bold">
                  Total Landed: {formatCurrency(currentSummary.totalLandedLocal, currency)} ({formatUsd(currentSummary.totalLandedUsd)})
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Commercial Notes & Terms
                </label>
                <textarea
                  rows={3}
                  value={newDocNotes}
                  onChange={(e) => setNewDocNotes(e.target.value)}
                  placeholder="Payment terms, delivery schedules, special container packaging instructions..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSaveModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer"
                >
                  Confirm & Save to Records
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: DOCUMENT PREVIEW MODAL */}
      {/* ========================================================================= */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in fade-in zoom-in-95 my-8 max-h-[90vh] overflow-y-auto">
            {/* Header & Print controls */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center space-x-3">
                <AppLogo className="w-9 h-9" />
                <div>
                  <h2 className="text-base font-black uppercase tracking-wider text-slate-900">
                    {previewDoc.title}
                  </h2>
                  <div className="text-xs text-slate-500 font-mono">
                    {previewDoc.docNumber} • Ref: {previewDoc.referenceCode} • Status: {previewDoc.status.toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    const docToEdit = previewDoc;
                    setPreviewDoc(null);
                    handleOpenEditModal(docToEdit);
                  }}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-300 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
                  title="Edit invoice information"
                >
                  <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Edit Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportSingleCsv(previewDoc)}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
                  title="Export this single invoice with all details to CSV"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Save as CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 font-mono text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Document Content View */}
            <div className="space-y-6 text-xs">
              {/* Client & Supplier Info */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Buyer / Consignee:
                  </span>
                  <div className="font-black text-sm text-slate-900">{previewDoc.client.company}</div>
                  <div className="text-slate-600 mt-0.5">{previewDoc.client.destination}</div>
                  <div className="text-slate-500 font-mono text-[11px] mt-1">{previewDoc.client.country || 'Saudi Arabia'}</div>
                </div>

                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Supplier & Origin:
                  </span>
                  <div className="font-black text-sm text-slate-900">{previewDoc.supplier.name}</div>
                  <div className="text-slate-600 mt-0.5">{previewDoc.supplier.address} (Port: {previewDoc.shipping.originPort})</div>
                  <div className="text-slate-500 text-[11px] mt-1">Direct Factory Export</div>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-left">Item Description</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Cartons</th>
                    <th className="py-2.5 px-3 text-right">CBM</th>
                    <th className="py-2.5 px-3 text-right">Unit Price ({previewDoc.currency.code})</th>
                    <th className="py-2.5 px-3 text-right">Subtotal ({previewDoc.currency.code})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {previewDoc.summarySnapshot.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {item.spec.name}
                        <span className="text-[10px] text-slate-500 block font-normal font-mono">
                          {item.spec.paperGsm} • {item.spec.pcsPerCarton} pcs/ctn
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">{item.quantity.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{item.cartons}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{item.cbm.toFixed(3)}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(item.unitPriceLocal, previewDoc.currency, { isUnit: true })}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">{formatCurrency(item.subtotalLocal, previewDoc.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Financial Totals */}
              <div className="flex justify-end pt-2">
                <div className="w-80 space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-sans">1. Ex-Works Factory Subtotal:</span>
                    <span className="font-bold">{formatCurrency(previewDoc.summarySnapshot.totalSubtotalLocal, previewDoc.currency)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500 font-sans">2. Ocean Sea Freight:</span>
                    <span className="font-bold">{formatCurrency(previewDoc.summarySnapshot.totalShippingLocal, previewDoc.currency)}</span>
                  </div>
                  <div className="flex justify-between py-2 bg-blue-900 text-white px-3 rounded-lg text-sm">
                    <span className="font-black font-sans uppercase">Total Landed Amount:</span>
                    <span className="font-black">{formatCurrency(previewDoc.summarySnapshot.totalLandedLocal, previewDoc.currency)}</span>
                  </div>
                  <div className="text-right text-[10px] text-slate-500 pt-0.5">
                    USD Equivalent: {formatUsd(previewDoc.summarySnapshot.totalLandedUsd)}
                  </div>
                </div>
              </div>

              {/* Payment & Bank Wire Information */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-[11px]">
                <div className="font-black uppercase text-slate-800 text-[10px] tracking-wider">
                  Payment Milestones & Bank Transfer Details:
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-500">50% T/T Advance Deposit:</span>
                    <div className="font-mono font-bold text-slate-900">{formatCurrency(previewDoc.summarySnapshot.deposit50PercentLocal, previewDoc.currency)}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">50% Balance Before Shipping:</span>
                    <div className="font-mono font-bold text-slate-900">{formatCurrency(previewDoc.summarySnapshot.balance50PercentLocal, previewDoc.currency)}</div>
                  </div>
                </div>
                <div className="text-slate-500 text-[10px] pt-1">
                  Beneficiary: {previewDoc.supplier.name} • Port: {previewDoc.shipping.destinationPort}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADVANCED CSV EXPORT HUB */}
      {/* ========================================================================= */}
      {isCsvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider text-slate-900 dark:text-white">
                    CSV Spreadsheet Export Hub
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Export complete invoice data, financials, shipping & itemized specifications to standard CSV
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCsvModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Scope Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                1. Select Export Scope:
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {/* All Saved */}
                <button
                  type="button"
                  onClick={() => setCsvExportScope('all')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    csvExportScope === 'all'
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-black text-xs">All Saved Invoices</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                    {savedDocs.length} total records
                  </div>
                </button>

                {/* Completed Invoices Only */}
                <button
                  type="button"
                  onClick={() => setCsvExportScope('completed')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    csvExportScope === 'completed'
                      ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30 text-teal-950 dark:text-teal-100 ring-2 ring-teal-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-black text-xs text-teal-700 dark:text-teal-300 flex items-center gap-1">
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>Completed Invoices</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                    {stats.completedCount} fulfilled orders
                  </div>
                </button>

                {/* Current Filtered View */}
                <button
                  type="button"
                  onClick={() => setCsvExportScope('filtered')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    csvExportScope === 'filtered'
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-black text-xs">Filtered View</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                    {filteredDocs.length} matched records
                  </div>
                </button>

                {/* Selected Invoices */}
                <button
                  type="button"
                  disabled={selectedDocIds.length === 0}
                  onClick={() => setCsvExportScope('selected')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedDocIds.length === 0
                      ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400'
                      : csvExportScope === 'selected'
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20 cursor-pointer'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 cursor-pointer'
                  }`}
                >
                  <div className="font-black text-xs">Selected Invoices</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                    {selectedDocIds.length} selected
                  </div>
                </button>
              </div>
            </div>

            {/* Format Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                2. Select CSV Data Format:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCsvExportFormat('master')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    csvExportFormat === 'master'
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-black text-xs">Master Summary CSV</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    1 row per invoice with 35+ fields: Client, Supplier, Ports, Freight, 50% Deposits, Landed unit cost, Aging days & Overdue status.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCsvExportFormat('itemized')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    csvExportFormat === 'itemized'
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-black text-xs">Itemized Line-Item Specs CSV</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    1 row per cup specification: Paper GSM, Cup volume (oz/ml), Carton dimensions, CBM, Pcs/ctn, Unit cost & Line totals.
                  </div>
                </button>
              </div>
            </div>

            {/* Quick 1-Click Action Buttons & Execution */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 font-mono">
                UTF-8 RFC-4180 format • Microsoft Excel / Google Sheets compatible
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setIsCsvModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteCsvExport}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center space-x-2 cursor-pointer transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: BULK DELETE CONFIRMATION */}
      {/* ========================================================================= */}
      {isBulkDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center space-x-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base uppercase tracking-wider">
                  Bulk Delete Confirmation
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Permanently remove selected invoice records
                </p>
              </div>
            </div>

            <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-xl p-3.5 text-xs text-rose-900 dark:text-rose-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>You are about to delete {selectedDocIds.length} invoice(s):</span>
              </div>
              <ul className="list-disc list-inside text-[11px] text-rose-800 dark:text-rose-300 max-h-32 overflow-y-auto space-y-0.5 pt-1">
                {savedDocs
                  .filter((d) => selectedDocIds.includes(d.id))
                  .map((d) => (
                    <li key={d.id} className="truncate">
                      <strong>{d.docNumber}</strong> ({d.title}) - {d.client.company}
                    </li>
                  ))}
              </ul>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                * Note: Default audited benchmark documents (PI-PG6072897) are protected and will not be removed.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsBulkDeleteConfirmOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkDeleteConfirm}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center space-x-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete {selectedDocIds.length} Invoice(s)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT INVOICE & COMMERCIAL DETAILS */}
      {/* ========================================================================= */}
      {isEditModalOpen && editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in fade-in zoom-in-95 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider">
                    Edit Invoice & Commercial Parameters
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Doc #{editingDoc.docNumber} • Created {formatCustomDate(editingDoc.createdAt, dateTimeSettings)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingDoc(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Edit Form */}
            <div className="space-y-4 text-xs">
              {/* Section 1: General Info */}
              <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-black uppercase tracking-wider text-[11px] text-blue-900 dark:text-blue-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>1. General Document Details</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Document Title
                    </label>
                    <input
                      type="text"
                      value={editDocTitle}
                      onChange={(e) => setEditDocTitle(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Reference Code
                    </label>
                    <input
                      type="text"
                      value={editReferenceCode}
                      onChange={(e) => setEditReferenceCode(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Document Type
                    </label>
                    <select
                      value={editDocType}
                      onChange={(e) => setEditDocType(e.target.value as any)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600 cursor-pointer"
                    >
                      <option value="proforma">Pro-Forma Invoice (PI)</option>
                      <option value="quotation">Formal Quotation</option>
                      <option value="commercial">Commercial Invoice (CI)</option>
                      <option value="packing">Packing List</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Workflow Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as any)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600 cursor-pointer"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="approved">Approved</option>
                      <option value="paid">Paid</option>
                      <option value="in_production">In Production</option>
                      <option value="completed">Completed (Fulfilled)</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Buyer / Consignee Details */}
              <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-black uppercase tracking-wider text-[11px] text-blue-900 dark:text-blue-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>2. Buyer / Consignee Information</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Buyer Company Name
                    </label>
                    <input
                      type="text"
                      value={editClientCompany}
                      onChange={(e) => setEditClientCompany(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Contact Person
                    </label>
                    <input
                      type="text"
                      value={editClientContactPerson}
                      onChange={(e) => setEditClientContactPerson(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={editClientContactEmail}
                      onChange={(e) => setEditClientContactEmail(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Destination City / Warehouse
                    </label>
                    <input
                      type="text"
                      value={editClientDestination}
                      onChange={(e) => setEditClientDestination(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Destination Country
                    </label>
                    <input
                      type="text"
                      value={editClientCountry}
                      onChange={(e) => setEditClientCountry(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Supplier & Factory */}
              <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-black uppercase tracking-wider text-[11px] text-blue-900 dark:text-blue-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>3. Supplier & Factory Manufacturer</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Supplier Company
                    </label>
                    <input
                      type="text"
                      value={editSupplierName}
                      onChange={(e) => setEditSupplierName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Factory Address
                    </label>
                    <input
                      type="text"
                      value={editSupplierAddress}
                      onChange={(e) => setEditSupplierAddress(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Beneficiary Bank Name
                    </label>
                    <input
                      type="text"
                      value={editSupplierBankName}
                      onChange={(e) => setEditSupplierBankName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Bank Account / IBAN #
                    </label>
                    <input
                      type="text"
                      value={editSupplierAccountNumber}
                      onChange={(e) => setEditSupplierAccountNumber(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      SWIFT / BIC Code
                    </label>
                    <input
                      type="text"
                      value={editSupplierSwiftCode}
                      onChange={(e) => setEditSupplierSwiftCode(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Logistics & Terms */}
              <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-black uppercase tracking-wider text-[11px] text-blue-900 dark:text-blue-400 flex items-center gap-1.5">
                  <Ship className="w-3.5 h-3.5" />
                  <span>4. Shipping Ports, Freight & Commercial Notes</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Origin Port
                    </label>
                    <input
                      type="text"
                      value={editShippingOriginPort}
                      onChange={(e) => setEditShippingOriginPort(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Destination Port
                    </label>
                    <input
                      type="text"
                      value={editShippingDestinationPort}
                      onChange={(e) => setEditShippingDestinationPort(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Sea Freight Rate ($/CBM)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={editSeaFreightRate}
                      onChange={(e) => setEditSeaFreightRate(Number(e.target.value))}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Commercial Notes & Terms
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-medium resize-none focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingDoc(null);
                }}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-5 py-2.5 bg-blue-900 hover:bg-blue-800 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center space-x-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save Invoice Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
