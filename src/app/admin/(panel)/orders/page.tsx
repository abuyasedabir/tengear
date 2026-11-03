import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, like, or } from "drizzle-orm";
import { PageTitle, Pill } from "@/components/admin/fields";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";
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
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {tabs.map(([v, label]) => (
            <Link key={v} href={v ? `/admin/orders?status=${v}` : "/admin/orders"} className={`shrink-0 border px-3 py-1.5 text-sm font-semibold ${(status ?? "") === v ? "border-ink bg-ink text-bone" : "border-ink/20 hover:border-ink"}`}>{label}</Link>
          ))}
        </div>
        <form className="ml-auto flex w-full gap-2 sm:w-72">
          <input name="q" defaultValue={q} placeholder="Order number, name or phone" aria-label="Search orders" className="field !min-h-10" />
          <button className="btn btn-line !min-h-10 !py-1">Find</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <p className="border border-ink/10 bg-white p-8 text-center text-muted">No orders match.</p>
      ) : (
        <div className="overflow-x-auto border border-ink/10 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead><tr className="spec border-b border-ink/10 text-muted"><th className="p-3 font-normal">Order</th><th className="p-3 font-normal">Customer</th><th className="p-3 font-normal">Date</th><th className="p-3 font-normal">Status</th><th className="p-3 font-normal">Payment</th><th className="p-3 text-right font-normal">Total</th></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {rows.map((o) => (
                <tr key={o.id} className="hover:bg-bone/60">
                  <td className="p-3 font-bold"><Link href={`/admin/orders/${o.id}`} className="underline underline-offset-2">{o.number}</Link></td>
                  <td className="p-3">{o.name}<span className="block text-xs text-muted">{o.phone} · {o.district}</span></td>
                  <td className="p-3 whitespace-nowrap">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}</td>
                  <td className="p-3"><Pill status={o.status} label={STATUS_LABELS[o.status]} /></td>
                  <td className="p-3"><Pill status={o.paymentStatus} label={PAYMENT_LABELS[o.paymentStatus]} /><span className="block text-xs text-muted">{METHOD_LABELS[o.paymentMethod]}</span></td>
                  <td className="p-3 text-right font-bold">{formatTaka(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
