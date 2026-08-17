import React, { useState, useEffect } from 'react';
import { 
  X, 
  Bookmark, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Boxes, 
  Building2, 
  DollarSign, 
  Ship, 
  ArrowRight,
  Save,
  RotateCcw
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
  DateTimeSettings
} from '../types';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { DEFAULT_DATE_TIME_SETTINGS, formatCustomDate, getHijriDateString } from '../utils/dateTime';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (doc: SavedDocument) => void;
  summary: OrderSummary;
  items: OrderItem[];
  itemSpecs: CupSpec[];
  metadata: InvoiceMetadata;
  currency: Currency;
  dateTimeSettings?: DateTimeSettings;
  onNavigateToQuotesTab?: () => void;
  initialType?: DocumentType;
}

export const SaveDocumentModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSave,
  summary,
  items,
  itemSpecs,
  metadata,
  currency,
  dateTimeSettings = DEFAULT_DATE_TIME_SETTINGS,
  onNavigateToQuotesTab,
  initialType = 'proforma',
}) => {
  const [docType, setDocType] = useState<DocumentType>(initialType);
  const [status, setStatus] = useState<DocumentStatus>('draft');
  const [docNumber, setDocNumber] = useState('');
  const [referenceCode, setReferenceCode] = useState(metadata.referenceCode || '');
  const [title, setTitle] = useState('');
  const [clientCompany, setClientCompany] = useState(metadata.client.company || '');
  const [destination, setDestination] = useState(metadata.client.destination || '');
  const [notes, setNotes] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const generateNumber = (type: DocumentType) => {
    const prefix = 
      type === 'proforma' ? 'PI' : 
      type === 'commercial' ? 'CI' : 
      type === 'quotation' ? 'QT' : 
      type === 'packing' ? 'PL' : 'DR';
    const random = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    return `${prefix}-${year}-${random}`;
  };

  useEffect(() => {
    if (isOpen) {
      setDocType(initialType);
      setStatus('draft');
      const num = generateNumber(initialType);
      setDocNumber(num);
      setReferenceCode(metadata.referenceCode || `REF-${Date.now().toString().slice(-6)}`);
      setTitle(`${metadata.client.company || 'Client'} - ${summary.totalQuantity.toLocaleString()} Pcs Order`);
      setClientCompany(metadata.client.company || 'Optima Arabia Food Packaging Co.');
      setDestination(metadata.client.destination || 'King Abdulaziz Port, Dammam, Saudi Arabia');
      setNotes(`Quoted with Sea Freight rate $${metadata.shipping.seaFreightRatePerCbmUsd.toFixed(2)}/CBM. Lead time: ${metadata.production.leadTimeWorkingDays} working days.`);
      setSavedSuccess(false);
    }
  }, [isOpen, initialType, metadata, summary]);

  if (!isOpen) return null;

  const handleTypeChange = (newType: DocumentType) => {
    setDocType(newType);
    setDocNumber(generateNumber(newType));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newDoc: SavedDocument = {
      id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9),
      docNumber: docNumber.trim() || generateNumber(docType),
      referenceCode: referenceCode.trim() || 'REF-' + Date.now().toString().slice(-6),
      title: title.trim(),
      docType,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      client: {
        ...metadata.client,
        company: clientCompany.trim(),
        destination: destination.trim(),
      },
      supplier: { ...metadata.supplier },
      shipping: { ...metadata.shipping },
      production: { ...metadata.production },
      currency: { ...currency },
      items: JSON.parse(JSON.stringify(items)),
      itemSpecs: JSON.parse(JSON.stringify(itemSpecs)),
      notes: notes.trim(),
      summarySnapshot: JSON.parse(JSON.stringify(summary)),
    };

    onSave(newDoc);
    setSavedSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black uppercase tracking-wide text-slate-900 dark:text-white">
                Save Invoice / Quote / Draft
              </h3>
              <p className="text-[11px] text-slate-500">
                Archive active calculations directly into the Saved Invoices repository
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {savedSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto animate-in zoom-in-75">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-white uppercase">
              Document Saved Successfully!
            </h4>
            <p className="text-xs text-slate-500 font-mono">
              Saved under reference <span className="font-bold text-blue-600 dark:text-blue-400">{docNumber}</span>
            </p>
          </div>
        ) : (
          <>
            {/* Live Calculation Snapshot Strip */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50/80 dark:from-blue-950/40 dark:to-indigo-950/30 p-3.5 rounded-xl border border-blue-200 dark:border-blue-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                    Active Calculation Breakdown
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-800/80 px-1.5 py-0.5 rounded border border-blue-200 dark:border-slate-700">
                    📅 {formatCustomDate(new Date(), dateTimeSettings)}
                    {dateTimeSettings.showHijriDate && ` • ${getHijriDateString(new Date())}`}
                  </span>
                </div>
                <span className="font-black text-slate-900 dark:text-white font-mono text-sm">
                  {summary.totalQuantity.toLocaleString()} Pcs ({summary.totalCartons.toLocaleString()} Cartons)
                </span>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                  Volume: {summary.totalCbm.toFixed(3)} CBM • Weight: {summary.totalWeightKg.toFixed(1)} kg
                </div>
              </div>

              <div className="sm:text-right font-mono shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Total Landed Cost
                </span>
                <span className="text-base font-black text-blue-900 dark:text-blue-200">
                  {formatCurrency(summary.totalLandedLocal, currency)}
                </span>
                <div className="text-[10px] text-slate-500">
                  {formatUsd(summary.totalLandedUsd)}
                </div>
              </div>
            </div>

            {/* Save Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {/* Document Type Selector Chips */}
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                  1. Select Document Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {(
                    [
                      { id: 'proforma', label: 'Pro-Forma (PI)' },
                      { id: 'quotation', label: 'Quotation (QT)' },
                      { id: 'draft', label: 'Draft / Est (DR)' },
                      { id: 'commercial', label: 'Commercial (CI)' },
                      { id: 'packing', label: 'Packing (PL)' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleTypeChange(t.id)}
                      className={`px-2 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer text-center ${
                        docType === t.id
                          ? 'bg-blue-900 dark:bg-blue-600 text-white border-blue-900 dark:border-blue-500 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Document Number */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Document Title / Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Optima Arabia - 350k Custom PO"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Doc Number
                  </label>
                  <input
                    type="text"
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono font-black text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Client & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Client Company
                  </label>
                  <input
                    type="text"
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Lifecycle Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DocumentStatus)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="draft">Draft (Working Estimate)</option>
                    <option value="sent">Sent to Client</option>
                    <option value="approved">Approved / Confirmed</option>
                    <option value="paid">Paid (Payment Received)</option>
                    <option value="in_production">In Factory Production</option>
                    <option value="completed">Completed / Shipped</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Notes / Internal Terms */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Internal Notes & Terms
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special pricing clauses, delivery notes, payment milestones..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-black uppercase tracking-wider shadow-md flex items-center space-x-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save to Invoices Tab</span>
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
