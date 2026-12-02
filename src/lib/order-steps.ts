import type { OrderStatus } from "@/db/schema";
import { waDigits } from "@/lib/bd";

/** The usual next step for an order, and the button that takes it there. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = { pending: "confirmed", confirmed: "printing", printing: "shipped", shipped: "delivered" };
export const NEXT_LABEL: Partial<Record<OrderStatus, string>> = { pending: "Confirm order", confirmed: "Start printing", printing: "Mark as shipped", shipped: "Mark as delivered" };

/** 017… → 88017…, the form wa.me needs. */
export const waNumber = (phone: string) => waDigits(phone);
