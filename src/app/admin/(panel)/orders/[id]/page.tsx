import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { advanceOrder, updateOrder } from "../../../actions";
import { Card, Pill, Select, TextArea, Field } from "@/components/admin/fields";
import { OrderItemImage } from "@/components/OrderItemImage";
import { PrintFiles } from "@/components/admin/PrintFiles";
import { AdminForm } from "@/components/admin/ui";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";
import { CopyButton } from "@/components/CopyButton";
import { IconWhatsApp } from "@/components/icons";
import { NEXT_LABEL, waNumber } from "@/lib/order-steps";
import type { Layer } from "@/lib/design";
import { METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "@/lib/orders";
import "@/lib/studio-fonts";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [order] = await db.select().from(s.orders).where(eq(s.orders.id, id || 0));
  if (!order) notFound();
  const [items, events] = await Promise.all([
    db.select().from(s.orderItems).where(eq(s.orderItems.orderId, id)),
    db.select().from(s.orderEvents).where(eq(s.orderEvents.orderId, id)).orderBy(asc(s.orderEvents.createdAt)),
  ]);
  const productIds = items.flatMap((i) => (i.productId ? [i.productId] : []));
  const products = productIds.length ? await db.select().from(s.products).where(inArray(s.products.id, productIds)) : [];
  const when = (t: number) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

  return (
    <>
      <Link href="/admin/orders" className="text-sm underline underline-offset-2">← All orders</Link>
      <header className="mb-6 mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-5xl md:text-6xl">{order.number}</h1>
          <p className="mt-1 text-sm text-muted">Placed {when(order.createdAt)}</p>
        </div>
        <div className="flex gap-2"><Pill status={order.status} label={STATUS_LABELS[order.status]} /><Pill status={order.paymentStatus} label={PAYMENT_LABELS[order.paymentStatus]} /></div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card title={`Items (${items.reduce((n, i) => n + i.qty, 0)})`}>
            <ul className="divide-y divide-ink/10">
              {items.map((item) => {
                const design = item.design as { layers?: Layer[] } | null;
                const layers = design?.layers ?? [];
                return (
                  <li key={item.id} className="py-4 first:pt-0">
                    <div className="flex flex-wrap gap-4">
                      <div className="flex gap-2">
                        {item.kind === "product" && <OrderItemImage item={item} product={products.find((p) => p.id === item.productId)} className="h-40 w-32" />}
                        {[item.previewFront, item.previewBack].filter(Boolean).map((src) => (
                          <a key={src} href={src} target="_blank" rel="noopener">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src} alt={`${item.name} preview`} className="h-40 w-32 bg-bone-2 object-contain" />
                          </a>
                        ))}
                      </div>
                      <div className="min-w-48 flex-1 text-sm">
                        <div className="flex justify-between gap-3">
                          <p className="text-base font-bold">{item.name}</p>
                          <p className="font-bold">{formatTaka(item.unitPrice * item.qty)}</p>
                        </div>
                        <dl className="mt-2 grid grid-cols-[5rem_1fr] gap-y-0.5">
                          <dt className="text-muted">Quantity</dt><dd className="font-semibold">{item.qty} × {formatTaka(item.unitPrice)}</dd>
                          <dt className="text-muted">Size</dt><dd className="font-semibold">{item.size}</dd>
                          <dt className="text-muted">Colour</dt><dd className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-full border border-ink/25" style={{ background: item.colorHex }} />{item.colorLabel}</dd>
                          <dt className="text-muted">Style</dt><dd>{item.style}</dd>
                          {item.fit && <><dt className="text-muted">Fit</dt><dd>{item.fit}</dd></>}
                          {item.fabric && <><dt className="text-muted">Fabric</dt><dd>{item.fabric}</dd></>}
                        </dl>
                        {item.breakdown.length > 1 && (
                          <details className="mt-2 text-xs text-muted"><summary>Price breakdown</summary>
                            <ul className="mt-1">{item.breakdown.map((l) => <li key={l.label} className="flex max-w-64 justify-between"><span>{l.label}</span><span>{formatTaka(l.amount)}</span></li>)}</ul>
                          </details>
                        )}
                      </div>
                    </div>
                    {item.kind === "custom" && layers.length > 0 && <PrintFiles layers={layers} orderNumber={order.number} itemId={item.id} />}
                  </li>
                );
              })}
            </ul>
            <dl className="mt-2 ml-auto max-w-64 space-y-1 border-t border-ink/10 pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatTaka(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{formatTaka(order.shipping)}</dd></div>
              <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatTaka(order.total)}</dd></div>
            </dl>
          </Card>

          <Card title="History">
            <ol className="space-y-1.5 text-sm">
              {events.map((e) => (
                <li key={e.id}><span className="text-muted">{when(e.createdAt)}</span> · <b>{STATUS_LABELS[e.status as s.OrderStatus] ?? e.status}</b>{e.note && ` · ${e.note}`}</li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Update order">
            {NEXT_LABEL[order.status] && (
              <form action={advanceOrder} className="mb-4 border-b border-ink/10 pb-4">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="from" value={order.status} />
                <button className="btn btn-leaf w-full">{NEXT_LABEL[order.status]}</button>
              </form>
            )}
            {/* Keyed so the form shows the new status after a one-tap step. */}
            <AdminForm key={order.status} action={updateOrder} className="space-y-3">
              <input type="hidden" name="id" value={order.id} />
              <Select label="Order status" name="status" defaultValue={order.status} options={s.ORDER_STATUSES.map((v) => ({ value: v, label: STATUS_LABELS[v] }))} hint="Customers see this on their tracking page." />
              <Select label="Payment status" name="paymentStatus" defaultValue={order.paymentStatus} options={s.PAYMENT_STATUSES.map((v) => ({ value: v, label: PAYMENT_LABELS[v] }))} />
              <Field label="Message for the customer's tracking page (optional)" name="note" placeholder="Handed to courier, tracking no. 12345" />
              <TextArea label="Private note (only you see this)" name="adminNote" defaultValue={order.adminNote} rows={2} />
            </AdminForm>
          </Card>

          <Card title="Payment">
            <p className="font-semibold">{METHOD_LABELS[order.paymentMethod]}</p>
            {order.paymentMethod !== "cod" && (
              <dl className="mt-2 grid grid-cols-[7rem_1fr] gap-y-1 text-sm">
                <dt className="text-muted">Paid from</dt><dd className="font-semibold">{order.paymentSender}</dd>
                <dt className="text-muted">Transaction ID</dt><dd className="font-semibold">{order.paymentTrx}</dd>
                <dt className="text-muted">Amount due</dt><dd className="font-semibold">{formatTaka(order.total)}</dd>
              </dl>
            )}
            {order.paymentStatus === "awaiting_verification" && <p className="mt-3 bg-[#d49a2a]/20 p-2.5 text-sm">Check this transaction in your {METHOD_LABELS[order.paymentMethod]} app, then set the payment status to Paid.</p>}
          </Card>

          <Card title="Customer">
            <address className="space-y-0.5 text-sm not-italic">
              <p className="text-base font-semibold">{order.name}</p>
              <p className="text-base">{order.phone}</p>
              <div className="flex flex-wrap gap-2 py-2">
                <a href={`tel:${order.phone}`} className="inline-flex min-h-10 items-center rounded-full border border-ink/20 px-4 font-semibold hover:border-leaf hover:bg-pale">Call</a>
                <a href={`https://wa.me/${waNumber(order.phone)}?text=${encodeURIComponent(`Hello ${order.name}, this is TenGear about your order ${order.number}.`)}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#25d366] px-4 font-semibold text-[#0b3d1f]"><IconWhatsApp className="h-5 w-5" /> WhatsApp</a>
                <CopyButton text={`${order.name}\n${order.phone}\n${order.address}\n${order.area ? `${order.area}, ` : ""}${order.district}`} label="Copy address" done="Copied" />
              </div>
              {order.email && <p><a className="underline" href={`mailto:${order.email}`}>{order.email}</a></p>}
              <p className="pt-2">{order.address}</p>
              <p>{order.area && `${order.area}, `}{order.district}</p>
            </address>
            {order.notes && <p className="mt-3 border-t border-ink/10 pt-3 text-sm"><b>Note from customer:</b> {order.notes}</p>}
            <p className="mt-3 text-sm"><Link className="underline" href={`/order/${order.number}?t=${order.token}`} target="_blank">See what the customer sees ↗</Link></p>
          </Card>
        </div>
      </div>
    </>
  );
}
