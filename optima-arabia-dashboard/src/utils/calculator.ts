import { CUP_PRODUCTS, INVOICE_METADATA } from '../data/products';
import { CupSpec, Currency, OrderItem, OrderSummary } from '../types';

export function calculateOrderSummary(
  items: OrderItem[],
  currency: Currency,
  customShippingRateUsd?: number,
  customCups?: CupSpec[]
): OrderSummary {
  const shippingRatePerCbm = customShippingRateUsd ?? INVOICE_METADATA.shipping.seaFreightRatePerCbmUsd;
  const rate = currency.rate;
  const cupPool = customCups && customCups.length > 0 ? customCups : CUP_PRODUCTS;

  const calculatedItems = items
    .filter((item) => item.quantity > 0)
    .map((item) => {
      const spec = cupPool.find((p) => p.id === item.cupId) || cupPool[0];
      const quantity = item.quantity;
      const cartons = Math.ceil(quantity / spec.pcsPerCarton);
      const cbm = (quantity / 50000) * spec.cbmPer50k;
      const weightKg = (quantity / 50000) * spec.weightKgPer50k;
      
      const subtotalUsd = quantity * spec.unitPriceUsd;
      const shippingUsd = cbm * shippingRatePerCbm;
      const landedTotalUsd = subtotalUsd + shippingUsd;
      const landedUnitCostUsd = quantity > 0 ? landedTotalUsd / quantity : spec.unitPriceUsd;

      return {
        spec,
        quantity,
        cartons,
        cbm,
        weightKg,
        unitPriceUsd: spec.unitPriceUsd,
        subtotalUsd,
        shippingUsd,
        landedTotalUsd,
        landedUnitCostUsd,

        // Local currency
        unitPriceLocal: spec.unitPriceUsd * rate,
        subtotalLocal: subtotalUsd * rate,
        shippingLocal: shippingUsd * rate,
        landedTotalLocal: landedTotalUsd * rate,
        landedUnitCostLocal: landedUnitCostUsd * rate,
      };
    });

  const totalQuantity = calculatedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartons = calculatedItems.reduce((sum, item) => sum + item.cartons, 0);
  const totalCbm = calculatedItems.reduce((sum, item) => sum + item.cbm, 0);
  const totalWeightKg = calculatedItems.reduce((sum, item) => sum + item.weightKg, 0);

  const totalSubtotalUsd = calculatedItems.reduce((sum, item) => sum + item.subtotalUsd, 0);
  const totalShippingUsd = calculatedItems.reduce((sum, item) => sum + item.shippingUsd, 0);
  const totalLandedUsd = totalSubtotalUsd + totalShippingUsd;
  const overallUnitCostUsd = totalQuantity > 0 ? totalLandedUsd / totalQuantity : 0;

  const totalSubtotalLocal = totalSubtotalUsd * rate;
  const totalShippingLocal = totalShippingUsd * rate;
  const totalLandedLocal = totalLandedUsd * rate;
  const overallUnitCostLocal = overallUnitCostUsd * rate;

  const deposit50PercentUsd = totalLandedUsd * 0.5;
  const deposit50PercentLocal = totalLandedLocal * 0.5;
  const balance50PercentUsd = totalLandedUsd * 0.5;
  const balance50PercentLocal = totalLandedLocal * 0.5;

  const container20ftPercent = totalCbm > 0 ? (totalCbm / 28) * 100 : 0;
  const container40hqPercent = totalCbm > 0 ? (totalCbm / 68) * 100 : 0;

  return {
    items: calculatedItems,
    totalQuantity,
    totalCartons,
    totalCbm,
    totalWeightKg,
    totalSubtotalUsd,
    totalShippingUsd,
    totalLandedUsd,
    overallUnitCostUsd,
    totalSubtotalLocal,
    totalShippingLocal,
    totalLandedLocal,
    overallUnitCostLocal,
    deposit50PercentUsd,
    deposit50PercentLocal,
    balance50PercentUsd,
    balance50PercentLocal,
    container20ftPercent,
    container40hqPercent,
  };
}

export function formatCurrency(
  val: number,
  currency: Currency,
  options?: { isUnit?: boolean; forceDecimals?: number }
): string {
  if (options?.isUnit) {
    // Unit prices are tiny, show 3 or 4 decimal places
    const decimals = currency.code === 'KWD' || currency.code === 'BHD' || currency.code === 'OMR' ? 4 : 3;
    return `${val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} ${currency.code}`;
  }

  const decimals = options?.forceDecimals ?? currency.decimals;
  return `${val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} ${currency.code}`;
}

export function formatUsd(val: number, options?: { isUnit?: boolean }): string {
  if (options?.isUnit) {
    return `$${val.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`;
  }
  return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
