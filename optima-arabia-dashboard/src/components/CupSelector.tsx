import React from 'react';
import { 
  Plus, 
  Minus, 
  Package, 
  Maximize2, 
  Box, 
  Weight, 
  Sparkles, 
  Layers, 
  Trash2,
  Coffee,
  Check,
  CheckCircle2,
  Zap,
  RotateCcw
} from 'lucide-react';
import { CupSpec, Currency, OrderItem } from '../types';
import { CUP_PRODUCTS } from '../data/products';
import { CupIllustration } from './CupIllustration';
import { formatCurrency, formatUsd } from '../utils/calculator';

interface Props {
  cups?: CupSpec[];
  isMultiMode: boolean;
  selectedCupId: string;
  onSelectCupId: (id: string) => void;
  singleQuantity: number;
  onSingleQuantityChange: (qty: number) => void;
  multiItems: OrderItem[];
  onUpdateMultiQuantity: (cupId: string, qty: number) => void;
  onSetAllQuantities: (qty: number) => void;
  onClearMulti: () => void;
  currency: Currency;
  onOpenSpecsForCup: (cup: CupSpec) => void;
}

export const CupSelector: React.FC<Props> = ({
  cups = CUP_PRODUCTS,
  isMultiMode,
  selectedCupId,
  onSelectCupId,
  singleQuantity,
  onSingleQuantityChange,
  multiItems,
  onUpdateMultiQuantity,
  onSetAllQuantities,
  onClearMulti,
  currency,
  onOpenSpecsForCup,
}) => {
  const currentSpec = cups.find((p) => p.id === selectedCupId) || cups[0] || CUP_PRODUCTS[0];

  const quickPresets = [10000, 25000, 50000, 100000, 200000, 350000];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4 sm:space-y-5 transition-all">
      {/* Section Header with Mode Title & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-3">
        <h2 className="text-xs sm:text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-2">
          <Coffee className="w-4 h-4 text-blue-600" />
          <span>{isMultiMode ? 'Multi-Cup Order Configuration' : 'Product & Order Configuration'}</span>
        </h2>

        {/* Action helper */}
        {isMultiMode ? (
          <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
            <button
              type="button"
              id="set-all-50k-btn"
              onClick={() => onSetAllQuantities(50000)}
              className="text-[11px] font-black px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg transition-colors flex items-center space-x-1 shadow-xs cursor-pointer active:scale-95"
            >
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Set 50k to All (350k PO)</span>
            </button>
            <button
              type="button"
              id="reset-multi-btn"
              onClick={onClearMulti}
              className="text-[11px] font-bold px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 border border-slate-200 rounded-lg transition-colors flex items-center space-x-1 cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            id="view-active-cup-specs-btn"
            onClick={() => onOpenSpecsForCup(currentSpec)}
            className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center space-x-1 bg-blue-50/60 hover:bg-blue-100/60 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors cursor-pointer"
          >
            <span>View {currentSpec.id} Specifications</span>
            <Maximize2 className="w-3 h-3 ml-0.5" />
          </button>
        )}
      </div>

      {/* SINGLE SIZE MODE */}
      {!isMultiMode ? (
        <div className="space-y-4 sm:space-y-5">
          {/* Cup Sizing Options Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-black text-slate-800 uppercase tracking-wider">
                Select Cup Size (7 Available Sizes)
              </label>
              <span className="text-[10px] text-blue-600 font-mono font-bold">
                Tap size to configure
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {cups.map((cup) => {
                const isSelected = cup.id === selectedCupId;
                const unitPriceLocal = cup.unitPriceUsd * currency.rate;

                return (
                  <button
                    key={cup.id}
                    type="button"
                    id={`cup-select-${cup.id}`}
                    onClick={() => onSelectCupId(cup.id)}
                    className={`relative p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between cursor-pointer active:scale-98 ${
                      isSelected
                        ? 'bg-blue-50/95 border-2 border-blue-600 ring-2 ring-blue-600/30 text-blue-900 shadow-md'
                        : 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800'
                    }`}
                  >
                    {/* Active Selected Badge */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-sm">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}

                    <div>
                      <div className="flex items-baseline space-x-1.5">
                        <span className={`text-base sm:text-lg font-black tracking-tight ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>
                          {cup.id}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono font-bold">
                          {cup.capacityMl}ml
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-slate-600 truncate mt-0.5">
                        {cup.popularFor.split('&')[0]}
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-200/80">
                      <div className="text-[9px] uppercase font-mono font-black text-slate-400">Ex-Works Factory</div>
                      <div className="font-mono font-black text-xs sm:text-sm text-slate-900">
                        {formatCurrency(unitPriceLocal, currency, { isUnit: true })}
                      </div>
                      <div className="text-[10px] text-blue-600 font-mono font-bold">
                        {formatUsd(cup.unitPriceUsd, { isUnit: true })}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Cup Highlight Box & Quantity Controller */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 bg-slate-50 rounded-xl border border-slate-200 p-3.5 sm:p-4">
            {/* Visual Cup Illustration with Dimension Badges */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-md border border-blue-200">
                {currentSpec.paperGsm}
              </div>
              <CupIllustration spec={currentSpec} className="my-1.5" />
              <div className="text-center mt-1">
                <span className="text-xs sm:text-sm font-black text-slate-800">{currentSpec.name}</span>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Top Ø{currentSpec.dimensions.topDiaMm} × Bottom Ø{currentSpec.dimensions.bottomDiaMm} × H {currentSpec.dimensions.heightMm} mm
                </p>
              </div>
            </div>

            {/* Quantity Stepper & Carton Intelligence */}
            <div className="md:col-span-8 space-y-3.5 flex flex-col justify-between">
              <div>
                <label className="block text-[11px] font-black text-slate-800 uppercase tracking-wider mb-1.5">
                  Order Quantity (Pieces)
                </label>
                
                {/* Large Number Input with Clear Steppers */}
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    id="qty-decrease-btn"
                    onClick={() => onSingleQuantityChange(Math.max(currentSpec.pcsPerCarton, singleQuantity - 5000))}
                    className="w-12 h-12 rounded-xl bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-center transition-colors shadow-sm active:scale-95 shrink-0 cursor-pointer font-black text-lg"
                    title="-5,000 pcs"
                  >
                    <Minus className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  <div className="relative flex-1">
                    <input
                      type="number"
                      id="single-qty-input"
                      min={currentSpec.pcsPerCarton}
                      step={currentSpec.pcsPerCarton}
                      value={singleQuantity}
                      onChange={(e) => onSingleQuantityChange(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full h-12 bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 rounded-xl px-3 text-center font-mono text-xl sm:text-2xl font-black text-slate-900 outline-none transition-colors shadow-inner"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 font-mono pointer-events-none">
                      PCS
                    </span>
                  </div>

                  <button
                    type="button"
                    id="qty-increase-btn"
                    onClick={() => onSingleQuantityChange(singleQuantity + 5000)}
                    className="w-12 h-12 rounded-xl bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-center transition-colors shadow-sm active:scale-95 shrink-0 cursor-pointer font-black text-lg"
                    title="+5,000 pcs"
                  >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Quick Presets Bar (Large, thumb-friendly pills) */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span className="text-[10px] text-slate-500 mr-1 font-black uppercase tracking-wider">
                    Presets:
                  </span>
                  {quickPresets.map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => onSingleQuantityChange(qty)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                        singleQuantity === qty
                          ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-500'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {(qty / 1000).toLocaleString()}k
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const ctn = Math.ceil(singleQuantity / currentSpec.pcsPerCarton);
                      onSingleQuantityChange((ctn + 10) * currentSpec.pcsPerCarton);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-black bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    +10 Ctns
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ctn = Math.ceil(singleQuantity / currentSpec.pcsPerCarton);
                      onSingleQuantityChange((ctn + 25) * currentSpec.pcsPerCarton);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-black bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    +25 Ctns
                  </button>
                </div>
              </div>

              {/* Packaging & Logistics Quick Indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                  <div className="flex items-center space-x-1 text-slate-400 text-[10px] font-black uppercase">
                    <Package className="w-3.5 h-3.5 text-blue-600" />
                    <span>Cartons</span>
                  </div>
                  <div className="text-sm font-black font-mono text-slate-900 mt-0.5">
                    {Math.ceil(singleQuantity / currentSpec.pcsPerCarton).toLocaleString()}{' '}
                    <span className="text-[10px] font-normal text-slate-500">ctns</span>
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono">
                    {currentSpec.pcsPerCarton.toLocaleString()} pcs/ctn
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                  <div className="flex items-center space-x-1 text-slate-400 text-[10px] font-black uppercase">
                    <Box className="w-3.5 h-3.5 text-blue-600" />
                    <span>Volume</span>
                  </div>
                  <div className="text-sm font-black font-mono text-slate-900 mt-0.5">
                    {((singleQuantity / 50000) * currentSpec.cbmPer50k).toFixed(3)}{' '}
                    <span className="text-[10px] font-normal text-slate-500">M³</span>
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono">
                    {currentSpec.cbmPer50k.toFixed(3)} CBM/50k
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                  <div className="flex items-center space-x-1 text-slate-400 text-[10px] font-black uppercase">
                    <Weight className="w-3.5 h-3.5 text-blue-600" />
                    <span>Gross Wt</span>
                  </div>
                  <div className="text-sm font-black font-mono text-slate-900 mt-0.5">
                    {((singleQuantity / 50000) * currentSpec.weightKgPer50k).toFixed(1)}{' '}
                    <span className="text-[10px] font-normal text-slate-500">KG</span>
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono">
                    ~{currentSpec.grossWeightKgPerCarton} kg/ctn
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                  <div className="flex items-center space-x-1 text-slate-400 text-[10px] font-black uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Paper Grade</span>
                  </div>
                  <div className="text-xs font-black text-amber-800 mt-0.5 truncate">
                    {currentSpec.paperGsm}
                  </div>
                  <div className="text-[9px] text-slate-500 truncate">
                    Single-Wall PE
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MULTI-SIZE ORDER BUILDER MODE */
        <div className="space-y-3">
          {/* Desktop Table View (Rendered on md+ screens) */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-mono text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Size & Spec</th>
                  <th className="py-2.5 px-2">Unit Price</th>
                  <th className="py-2.5 px-2">Packing Rate</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Quantity (Pieces)</th>
                  <th className="py-2.5 px-2 text-right">Cartons</th>
                  <th className="py-2.5 px-2 text-right">Volume</th>
                  <th className="py-2.5 px-3 text-right">Subtotal ({currency.code})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {cups.map((cup) => {
                  const item = multiItems.find((m) => m.cupId === cup.id) || { cupId: cup.id, quantity: 0 };
                  const qty = item.quantity;
                  const cartons = qty > 0 ? Math.ceil(qty / cup.pcsPerCarton) : 0;
                  const cbm = (qty / 50000) * cup.cbmPer50k;
                  const subtotalUsd = qty * cup.unitPriceUsd;
                  const subtotalLocal = subtotalUsd * currency.rate;

                  return (
                    <tr
                      key={cup.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        qty > 0 ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center space-x-2">
                          <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-900 font-extrabold flex items-center justify-center border border-blue-200 text-xs">
                            {cup.id}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">{cup.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {cup.capacityMl}ml • {cup.paperGsm}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-2 font-mono">
                        <div className="font-bold text-slate-900">
                          {formatCurrency(cup.unitPriceUsd * currency.rate, currency, { isUnit: true })}
                        </div>
                        <div className="text-[10px] text-blue-600 font-bold">
                          {formatUsd(cup.unitPriceUsd, { isUnit: true })}
                        </div>
                      </td>

                      <td className="py-2.5 px-2 font-mono text-slate-600 text-[11px]">
                        {cup.pcsPerCarton.toLocaleString()} pcs/ctn
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateMultiQuantity(cup.id, Math.max(0, qty - cup.pcsPerCarton))}
                            className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-black border border-slate-300 cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            step={cup.pcsPerCarton}
                            min={0}
                            value={qty}
                            onChange={(e) =>
                              onUpdateMultiQuantity(cup.id, Math.max(0, parseInt(e.target.value) || 0))
                            }
                            className="w-24 bg-slate-50 border border-slate-300 rounded px-2 py-1 text-center font-mono font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateMultiQuantity(cup.id, qty + cup.pcsPerCarton)}
                            className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-black border border-slate-300 cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateMultiQuantity(cup.id, 50000)}
                            className="text-[10px] px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded font-mono font-bold border border-blue-200 cursor-pointer"
                            title="Set 50,000 pcs"
                          >
                            50k
                          </button>
                          {qty > 0 && (
                            <button
                              type="button"
                              onClick={() => onUpdateMultiQuantity(cup.id, 0)}
                              className="text-[10px] px-1.5 py-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                              title="Clear"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">
                        {cartons.toLocaleString()}
                      </td>

                      <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                        {cbm.toFixed(3)} m³
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono">
                        <div className="font-black text-blue-900">
                          {formatCurrency(subtotalLocal, currency)}
                        </div>
                        <div className="text-[10px] text-slate-500 font-bold">
                          {formatUsd(subtotalUsd)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View (Rendered on small screens) */}
          <div className="block md:hidden space-y-3">
            {cups.map((cup) => {
              const item = multiItems.find((m) => m.cupId === cup.id) || { cupId: cup.id, quantity: 0 };
              const qty = item.quantity;
              const cartons = qty > 0 ? Math.ceil(qty / cup.pcsPerCarton) : 0;
              const cbm = (qty / 50000) * cup.cbmPer50k;
              const subtotalUsd = qty * cup.unitPriceUsd;
              const subtotalLocal = subtotalUsd * currency.rate;

              return (
                <div
                  key={cup.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    qty > 0
                      ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-400/20 shadow-xs'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2.5">
                      <span className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-xs shadow-xs">
                        {cup.id}
                      </span>
                      <div>
                        <span className="text-xs sm:text-sm font-black text-slate-900 block">{cup.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono font-bold">
                          {cup.capacityMl}ml • {cup.pcsPerCarton.toLocaleString()} pcs/ctn
                        </span>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <span className="text-xs sm:text-sm font-black text-slate-900 block">
                        {formatCurrency(cup.unitPriceUsd * currency.rate, currency, { isUnit: true })}
                      </span>
                      <span className="text-[10px] text-blue-600 font-bold">
                        {formatUsd(cup.unitPriceUsd, { isUnit: true })}
                      </span>
                    </div>
                  </div>

                  {/* Quantity Stepper for Mobile */}
                  <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-200">
                    <div className="flex items-center space-x-1.5 flex-1">
                      <button
                        type="button"
                        onClick={() => onUpdateMultiQuantity(cup.id, Math.max(0, qty - cup.pcsPerCarton))}
                        className="w-11 h-11 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-black text-lg flex items-center justify-center shrink-0 shadow-xs cursor-pointer active:scale-95"
                      >
                        -
                      </button>

                      <input
                        type="number"
                        step={cup.pcsPerCarton}
                        min={0}
                        value={qty}
                        onChange={(e) =>
                          onUpdateMultiQuantity(cup.id, Math.max(0, parseInt(e.target.value) || 0))
                        }
                        className="w-full h-11 bg-white border border-slate-300 rounded-xl px-2 text-center font-mono font-black text-base text-slate-900 focus:border-blue-600 focus:outline-none shadow-inner"
                      />

                      <button
                        type="button"
                        onClick={() => onUpdateMultiQuantity(cup.id, qty + cup.pcsPerCarton)}
                        className="w-11 h-11 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-black text-lg flex items-center justify-center shrink-0 shadow-xs cursor-pointer active:scale-95"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => onUpdateMultiQuantity(cup.id, 50000)}
                        className="px-3 h-11 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-900 font-mono text-xs font-black shrink-0 border border-blue-200 cursor-pointer active:scale-95"
                        title="Set 50,000 pcs"
                      >
                        50k
                      </button>
                      {qty > 0 && (
                        <button
                          type="button"
                          onClick={() => onUpdateMultiQuantity(cup.id, 0)}
                          className="w-8 h-11 rounded-xl text-rose-500 hover:bg-rose-50 text-xs font-bold shrink-0 cursor-pointer"
                          title="Reset to 0"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Mobile Stats Pill Bar */}
                  {qty > 0 && (
                    <div className="flex items-center justify-between text-xs font-mono mt-2.5 pt-2 border-t border-blue-200/80 text-slate-700 bg-white/60 p-2 rounded-lg">
                      <div>
                        <span className="text-slate-500 font-medium">Ctns: </span>
                        <strong>{cartons.toLocaleString()}</strong> ({cbm.toFixed(2)} m³)
                      </div>
                      <div className="text-right">
                        <span className="font-black text-blue-900">
                          {formatCurrency(subtotalLocal, currency)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
