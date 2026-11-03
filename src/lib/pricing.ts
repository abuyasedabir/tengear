export type PriceLine = { label: string; amount: number };
export type PrintFees = { customBase: number; sidePrint: number; extraLayer: number; uploadFee: number };
export type PricedOption = { label: string; priceDelta: number };
type PricedLayer = { side: "front" | "back"; type: string; source?: string };

function addDelta(lines: PriceLine[], prefix: string, option?: PricedOption) {
  if (option && option.priceDelta !== 0) lines.push({ label: `${prefix}: ${option.label}`, amount: option.priceDelta });
}

export const sumLines = (lines: PriceLine[]) => lines.reduce((total, line) => total + line.amount, 0);

/**
 * Price of one customized shirt. The same function runs in the studio for the live price and on the
 * server when the order is placed, so the two can't disagree.
 */
export function priceCustom(input: {
  fees: PrintFees;
  style?: PricedOption;
  fabric?: PricedOption;
  fit?: PricedOption;
  size?: PricedOption;
  layers: PricedLayer[];
}): PriceLine[] {
  const { fees } = input;
  const lines: PriceLine[] = [{ label: "Blank shirt", amount: fees.customBase }];
  addDelta(lines, "Style", input.style);
  addDelta(lines, "Fabric", input.fabric);
  addDelta(lines, "Fit", input.fit);
  addDelta(lines, "Size", input.size);

  for (const side of ["front", "back"] as const) {
    const count = input.layers.filter((l) => l.side === side).length;
    if (count === 0) continue;
    const label = side === "front" ? "Front" : "Back";
    lines.push({ label: `${label} print`, amount: fees.sidePrint });
    if (count > 1) {
      lines.push({
        label: `${label}: ${count - 1} extra element${count > 2 ? "s" : ""}`,
        amount: (count - 1) * fees.extraLayer,
      });
    }
  }
  const uploads = input.layers.filter((l) => l.source === "upload").length;
  if (uploads > 0) lines.push({ label: `Your artwork setup × ${uploads}`, amount: uploads * fees.uploadFee });
  return lines;
}

export function priceProduct(input: { base: number; size?: PricedOption }): PriceLine[] {
  const lines: PriceLine[] = [{ label: "Shirt", amount: input.base }];
  addDelta(lines, "Size", input.size);
  return lines;
}

export type ShippingRates = { kushtia: number; dhaka: number; outside: number; freeAbove: number };

export function shippingFor(district: string, subtotal: number, rates: ShippingRates): number {
  if (rates.freeAbove > 0 && subtotal >= rates.freeAbove) return 0;
  if (district === "Kushtia") return rates.kushtia;
  if (district === "Dhaka") return rates.dhaka;
  return rates.outside;
}
