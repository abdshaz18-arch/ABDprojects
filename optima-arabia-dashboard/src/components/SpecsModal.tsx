import React from 'react';
import { X, Check, FileSpreadsheet, ShieldCheck, Box, Info } from 'lucide-react';
import { CupSpec, Currency, InvoiceMetadata } from '../types';
import { CUP_PRODUCTS, INVOICE_METADATA } from '../data/products';
import { formatCurrency, formatUsd } from '../utils/calculator';
import { CupIllustration } from './CupIllustration';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currency: Currency;
  selectedCup?: CupSpec;
  onSelectCup: (id: string) => void;
  cups?: CupSpec[];
  metadata?: InvoiceMetadata;
}

export const SpecsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  currency,
  selectedCup,
  onSelectCup,
  cups = CUP_PRODUCTS,
  metadata = INVOICE_METADATA,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-blue-900 text-white px-6 py-4 border-b border-blue-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-blue-800 text-white border border-blue-700 flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                Audited Technical Specifications Matrix
              </h3>
              <p className="text-[11px] text-blue-200">
                Single-Wall Paper Cup Series • Verified Against Invoice {metadata.invoiceNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded bg-blue-800 hover:bg-blue-700 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Quick Audited Audit Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3.5 flex items-start space-x-3 text-xs text-blue-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-blue-950 block mb-0.5">Audited Factory Data Verification:</strong>
              All paper cup dimensions, weights, packaging rates, and CBM ratios have been audited and verified for {metadata.supplier.name} under Pro-Forma Ref {metadata.invoiceNumber}. Base exchange rate is calibrated to {currency.name} ({currency.rate} {currency.code}/USD).
            </div>
          </div>

          {/* Full Comparison Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-mono uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-2">Capacity</th>
                  <th className="py-2.5 px-3">Dimensions (Top × Btm × H)</th>
                  <th className="py-2.5 px-2">Paper GSM</th>
                  <th className="py-2.5 px-2">Packing</th>
                  <th className="py-2.5 px-2">CBM / 50k</th>
                  <th className="py-2.5 px-2">Weight / 50k</th>
                  <th className="py-2.5 px-2">Factory (USD)</th>
                  <th className="py-2.5 px-2">Price ({currency.code})</th>
                  <th className="py-2.5 px-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {cups.map((cup) => {
                  const isSelected = selectedCup?.id === cup.id;

                  return (
                    <tr
                      key={cup.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isSelected ? 'bg-blue-50/60 font-semibold' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <span className="font-mono font-black text-slate-900 text-xs">
                          {cup.id}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 font-mono text-slate-700">
                        {cup.capacityMl} ml
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 text-[11px]">
                        Ø{cup.dimensions.topDiaMm} × Ø{cup.dimensions.bottomDiaMm} × {cup.dimensions.heightMm} mm
                      </td>
                      <td className="py-2.5 px-2 text-slate-700 text-[11px]">
                        {cup.paperGsm}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-slate-700">
                        {cup.pcsPerCarton.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-blue-700 font-bold">
                        {cup.cbmPer50k.toFixed(3)} m³
                      </td>
                      <td className="py-2.5 px-2 font-mono text-slate-600">
                        {cup.weightKgPer50k.toFixed(1)} kg
                      </td>
                      <td className="py-2.5 px-2 font-mono font-bold text-slate-800">
                        {formatUsd(cup.unitPriceUsd, { isUnit: true })}
                      </td>
                      <td className="py-2.5 px-2 font-mono font-bold text-emerald-700">
                        {formatCurrency(cup.unitPriceUsd * currency.rate, currency, { isUnit: true })}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCup(cup.id);
                            onClose();
                          }}
                          className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {isSelected ? 'Active' : 'Select'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Visual Cup Sizing Range */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center">
              <Box className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              Scale & Height Visual Comparison
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {CUP_PRODUCTS.map((cup) => (
                <div
                  key={cup.id}
                  className="flex flex-col items-center justify-between p-2.5 rounded bg-white border border-slate-200 hover:border-blue-500 shadow-sm transition-colors"
                >
                  <CupIllustration spec={cup} />
                  <div className="mt-1 text-center">
                    <div className="font-mono font-bold text-xs text-slate-900">{cup.id}</div>
                    <div className="text-[10px] text-slate-500">{cup.capacityMl}ml</div>
                    <div className="text-[10px] text-blue-700 font-mono">
                      H: {cup.dimensions.heightMm}mm
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex justify-between items-center text-xs">
          <span className="text-slate-600">
            Document Reference: <strong className="text-slate-900">{INVOICE_METADATA.invoiceNumber}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
