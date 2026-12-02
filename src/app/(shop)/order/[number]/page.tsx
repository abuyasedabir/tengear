import { timingSafeEqual } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { CopyButton } from "@/components/CopyButton";
import { IconCheck, IconWhatsApp } from "@/components/icons";
import { OrderItemImage } from "@/components/OrderItemImage";
import { db, schema as s } from "@/db";
import { formatTaka, waDigits } from "@/lib/bd";
import { getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/store";
import { METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const STEPS = ["pending", "confirmed", "printing", "shipped", "delivered"] as const;

/** What the customer can expect at each stage. */
const NEXT: Record<(typeof STEPS)[number], string> = {
  pending: "We'll call you soon to confirm your order.",
  confirmed: "Your order is confirmed and waiting to be printed.",
  printing: "Your shirt is being printed now.",
  shipped: "Your parcel is with the courier. Please keep your phone on.",
  delivered: "Your order has been delivered. Enjoy your shirt!",
};

function sameToken(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ t?: string; new?: string }>;
}) {
  const { number } = await params;
  const { t, new: isNew } = await searchParams;
  const tr = await getT();
  const [order] = await db.select().from(s.orders).where(eq(s.orders.number, number));
  if (!order || !t || !sameToken(t, order.token)) notFound();

  const [settings, items, events] = await Promise.all([
    getSettings(),
    db.select().from(s.orderItems).where(eq(s.orderItems.orderId, order.id)),
    db.select().from(s.orderEvents).where(eq(s.orderEvents.orderId, order.id)).orderBy(asc(s.orderEvents.createdAt)),
  ]);

  const productIds = items.flatMap((i) => (i.productId ? [i.productId] : []));
  const products = productIds.length ? await db.select().from(s.products).where(inArray(s.products.id, productIds)) : [];

  const wa = waDigits(settings.store.whatsapp);
  const cancelled = order.status === "cancelled";
  const reached = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="wrap py-8 md:py-12">
      {isNew && (
        <div className="mb-8 flex items-start gap-3 rounded-2xl bg-bottle p-5 text-bone">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bone text-bottle"><IconCheck className="h-5 w-5" /></span>
          <div>
            <p className="text-lg font-bold">{tr("Thank you, {name}. Your order is in.", { name: order.name.split(" ")[0] })}</p>
            <p className="text-sm text-bone/80">{tr("Save your order number,")} <b>{order.number}</b>. {tr("You can check on your order any time using it and your mobile number. We'll call you to confirm the details.")}</p>
          </div>
        </div>
      )}

      <p className="spec text-muted">{tr("Order")}</p>
      <h1 className="display mt-2 text-[clamp(2.25rem,6vw,4rem)]">{order.number}</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        <CopyButton text={order.number} label={tr("Copy order number")} done={tr("Copied")} />
        {wa && (
          <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi TenGear, I have a question about order ${order.number}.`)}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#25d366] px-4 text-[14px] font-semibold text-[#0b3d1f] transition-[filter] hover:brightness-105">
            <IconWhatsApp className="h-5 w-5" /> {tr("Ask about this order")}
          </a>
        )}
      </div>
      <p className="mt-3 text-muted">{tr("Placed")} {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}</p>

      <section aria-label={tr("Order progress")} className="mt-8">
        {cancelled ? (
          <p className="rounded-2xl bg-signal/10 p-4 font-semibold text-signal-2">{tr("This order was cancelled. If this seems wrong, please contact us.")}</p>
        ) : (
          <div className="rounded-3xl bg-bone-2 p-5 md:p-8">
            <p className="text-lg font-bold text-leaf md:text-xl">{tr(NEXT[STEPS[Math.max(0, reached)]])}</p>
            <ol className="mt-5 md:grid md:grid-cols-5">
              {STEPS.map((step, i) => (
                <li key={step} aria-current={i === reached ? "step" : undefined} className="relative flex gap-4 pb-5 last:pb-0 md:flex-col md:items-center md:gap-2 md:pb-0 md:text-center">
                  {i < STEPS.length - 1 && <span aria-hidden="true" className={`absolute left-[17px] top-9 h-[calc(100%-36px)] w-0.5 md:left-[calc(50%+18px)] md:top-[17px] md:h-0.5 md:w-[calc(100%-36px)] ${i < reached ? "bg-leaf" : "bg-bone-3"}`} />}
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i <= reached ? "bg-leaf text-white" : "bg-white text-muted ring-1 ring-ink/15"} ${i === reached ? "shadow-[0_0_0_5px_rgb(161_204_149/0.5)]" : ""}`}>{i < reached || step === "delivered" && i === reached ? <IconCheck className="h-5 w-5" /> : i + 1}</span>
                  <span className={`pt-1.5 text-[15px] md:pt-0 ${i === reached ? "font-bold" : i < reached ? "" : "text-muted"}`}>{tr(STATUS_LABELS[step])}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <section>
          <h2 className="spec border-b border-ink/15 pb-2 text-muted">{tr("Items")}</h2>
          <ul className="divide-y divide-ink/15">
            {items.map((item) => (
              <li key={item.id} className="flex gap-4 py-4">
                <OrderItemImage item={item} product={products.find((p) => p.id === item.productId)} className="h-28 w-24 shrink-0 p-1" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.name}</p>
                  <p className="mt-1 text-sm text-muted">{tr(item.colorLabel)} · {tr("Size")} {item.size}{item.fabric && ` · ${tr(item.fabric)}`}</p>
                  <p className="mt-1 text-sm">{tr("Qty")} {item.qty} × {formatTaka(item.unitPrice)}</p>
                </div>
                <p className="shrink-0 font-bold">{formatTaka(item.unitPrice * item.qty)}</p>
              </li>
            ))}
          </ul>

          <h2 className="spec mt-8 border-b border-ink/15 pb-2 text-muted">{tr("History")}</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {[...events].reverse().map((event) => (
              <li key={event.id} className="flex gap-3">
                <time className="w-32 shrink-0 text-muted">{new Date(event.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" })}</time>
                <span><b>{tr(STATUS_LABELS[event.status as s.OrderStatus] ?? event.status)}</b>{event.note && `. ${event.note}`}</span>
              </li>
            ))}
          </ol>
        </section>

        <aside className="space-y-6 self-start rounded-3xl bg-bone-2 p-6 text-[15px]">
          <div>
            <h2 className="spec text-muted">{tr("Delivering to")}</h2>
            <p className="mt-2 font-semibold">{order.name}</p>
            <p>{order.phone}</p>
            <p>{order.address}{order.area && `, ${order.area}`}, {tr(order.district)}</p>
          </div>
          <div>
            <h2 className="spec text-muted">{tr("Payment")}</h2>
            <p className="mt-2 font-semibold">{tr(METHOD_LABELS[order.paymentMethod])} · {tr(PAYMENT_LABELS[order.paymentStatus])}</p>
            {order.paymentTrx && <p>{tr("Transaction ID")}: {order.paymentTrx}</p>}
          </div>
          <dl className="space-y-1.5 border-t border-ink/15 pt-4">
            <div className="flex justify-between"><dt>{tr("Subtotal")}</dt><dd>{formatTaka(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>{tr("Delivery")}</dt><dd>{order.shipping === 0 ? tr("Free") : formatTaka(order.shipping)}</dd></div>
            <div className="flex justify-between pt-1 text-lg font-bold"><dt>{tr("Total")}</dt><dd>{formatTaka(order.total)}</dd></div>
          </dl>
          <Link href="/shop" className="btn btn-ink w-full">{tr("Keep shopping")}</Link>
        </aside>
      </div>
    </div>
  );
}
