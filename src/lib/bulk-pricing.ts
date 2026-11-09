import type { PrintFees } from "./pricing";

export type BulkTier = { min: number; off: number };

/** The discount that applies at a quantity: the best tier reached, or none. */
export function bulkDiscount(qty: number, tiers: BulkTier[]): number {
  return [...tiers].sort((a, b) => a.min - b.min).reduce((off, t) => (qty >= t.min ? t.off : off), 0);
}

/** A rough guide price for a bulk order. The final quote is confirmed after seeing the design. */
export function bulkEstimate(input: { qty: number; fees: PrintFees; styleDelta: number; sides: number; tiers: BulkTier[] }) {
  const unit = input.fees.customBase + input.styleDelta + input.fees.sidePrint * input.sides;
  const off = bulkDiscount(input.qty, input.tiers);
  const unitAfter = Math.round(unit * (1 - off / 100));
  return { unit, off, unitAfter, total: unitAfter * input.qty };
}
