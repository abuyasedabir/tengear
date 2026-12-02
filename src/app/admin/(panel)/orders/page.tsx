import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, like, or } from "drizzle-orm";
import { PageTitle, Pill } from "@/components/admin/fields";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";
import { advanceOrder } from "../../actions";
import { IconWhatsApp } from "@/components/icons";
import { NEXT_LABEL, waNumber } from "@/lib/order-steps";
import { METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "@/lib/orders";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; payment?: string; q?: string }> }) {
  const { status, payment, q } = await searchParams;
  const where = [];
  if (status && s.ORDER_STATUSES.includes(status as s.OrderStatus)) where.push(eq(s.orders.status, status as s.OrderStatus));
  if (payment && s.PAYMENT_STATUSES.includes(payment as s.PaymentStatus)) where.push(eq(s.orders.paymentStatus, payment as s.PaymentStatus));
  if (q) {
    const term = `%${q.trim().replace(/[%_]/g, "")}%`;
    where.push(or(like(s.orders.number, term), like(s.orders.name, term), like(s.orders.phone, term))!);
  }
  const rows = await db.select().from(s.orders).where(where.length ? and(...where) : undefined).orderBy(desc(s.orders.createdAt)).limit(300);

  const tabs = [["", "All"], ...s.ORDER_STATUSES.map((v) => [v, STATUS_LABELS[v]])];

  return (
    <>
      <PageTitle title="Orders" description="Open an order to see the design, update its status or check a payment." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="no-scrollbar flex min-w-0 max-w-full gap-1.5 overflow-x-auto">
          {tabs.map(([v, label]) => (
            <Link key={v} href={v ? `/admin/orders?status=${v}` : "/admin/orders"} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${(status ?? "") === v ? "border-leaf bg-leaf text-white" : "border-ink/20 bg-white hover:border-leaf hover:bg-pale"}`}>{label}</Link>
          ))}
        </div>
        <form className="ml-auto flex w-full gap-2 sm:w-72">
          <input name="q" defaultValue={q} placeholder="Order number, name or phone" aria-label="Search orders" className="field !min-h-10" />
          <button className="btn btn-line !min-h-10 !py-1">Find</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-ink/10 bg-white p-8 text-center text-muted">No orders match.</p>
      ) : (
        <>
        {/* Phones: one card per order */}
        <ul className="space-y-3 lg:hidden">
          {rows.map((o) => (
            <li key={o.id} className="rounded-2xl border border-ink/10 bg-white p-4">
              <Link href={`/admin/orders/${o.id}`} className="block">
                <span className="flex items-start justify-between gap-3"><b className="text-[17px]">{o.number}</b><b className="text-[17px]">{formatTaka(o.total)}</b></span>
                <span className="mt-0.5 block text-[15px]">{o.name} <span className="text-muted">· {o.district}</span></span>
                <span className="mt-2 flex flex-wrap gap-1.5"><Pill status={o.status} label={STATUS_LABELS[o.status]} /><Pill status={o.paymentStatus} label={`${METHOD_LABELS[o.paymentMethod]}: ${PAYMENT_LABELS[o.paymentStatus]}`} /></span>
              </Link>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`tel:${o.phone}`} className="flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-sm font-semibold">Call</a>
                <a href={`https://wa.me/${waNumber(o.phone)}`} target="_blank" rel="noopener" aria-label={`WhatsApp ${o.name}`} className="flex min-h-11 items-center rounded-full bg-[#25d366] px-4 text-[#0b3d1f]"><IconWhatsApp className="h-5 w-5" /></a>
                <AdvanceButton id={o.id} status={o.status} />
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white lg:block">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead><tr className="spec border-b border-ink/10 text-muted"><th className="p-3 font-normal">Order</th><th className="p-3 font-normal">Customer</th><th className="p-3 font-normal">Date</th><th className="p-3 font-normal">Status</th><th className="p-3 font-normal">Payment</th><th className="p-3 text-right font-normal">Total</th><th className="p-3 font-normal"><span className="sr-only">Next step</span></th></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {rows.map((o) => (
                <tr key={o.id} className="hover:bg-bone/60">
                  <td className="p-3 font-bold"><Link href={`/admin/orders/${o.id}`} className="underline underline-offset-2">{o.number}</Link></td>
                  <td className="p-3">{o.name}<span className="block text-xs text-muted">{o.phone} · {o.district}</span></td>
                  <td className="p-3 whitespace-nowrap">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}</td>
                  <td className="p-3"><Pill status={o.status} label={STATUS_LABELS[o.status]} /></td>
                  <td className="p-3"><Pill status={o.paymentStatus} label={PAYMENT_LABELS[o.paymentStatus]} /><span className="block text-xs text-muted">{METHOD_LABELS[o.paymentMethod]}</span></td>
                  <td className="p-3 text-right font-bold">{formatTaka(o.total)}</td>
                  <td className="p-3"><AdvanceButton id={o.id} status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}

function AdvanceButton({ id, status }: { id: number; status: s.OrderStatus }) {
  const label = NEXT_LABEL[status];
  if (!label) return null;
  return (
    <form action={advanceOrder}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="from" value={status} />
      <button className="min-h-11 whitespace-nowrap rounded-full bg-leaf px-4 text-sm font-semibold text-white transition-colors hover:bg-bottle">{label}</button>
    </form>
  );
}
