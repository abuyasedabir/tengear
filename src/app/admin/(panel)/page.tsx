import Link from "next/link";
import { and, count, desc, eq, gte, ne, sql } from "drizzle-orm";
import { Card, PageTitle, Pill } from "@/components/admin/fields";
import { IconCheck } from "@/components/icons";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";
import { STATUS_LABELS } from "@/lib/orders";
import { getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  // Midnight in Bangladesh (UTC+6).
  const dayMs = 86_400_000;
  const today = Math.floor((Date.now() + 6 * 3_600_000) / dayMs) * dayMs - 6 * 3_600_000;
  const since = async (from: number) => {
    const [row] = await db.select({ orders: count(), revenue: sql<number>`coalesce(sum(${s.orders.total}), 0)` }).from(s.orders).where(and(ne(s.orders.status, "cancelled"), gte(s.orders.createdAt, from)));
    return { orders: row.orders, revenue: Number(row.revenue) };
  };
  const [day, week, month] = await Promise.all([since(today), since(today - 6 * dayMs), since(today - 29 * dayMs)]);
  const [settings, [totals], [toVerify], [customers], recent, [samples], [photos]] = await Promise.all([
    getSettings(),
    db.select({ orders: count(), revenue: sql<number>`coalesce(sum(${s.orders.total}), 0)` }).from(s.orders).where(ne(s.orders.status, "cancelled")),
    db.select({ n: count() }).from(s.orders).where(eq(s.orders.paymentStatus, "awaiting_verification")),
    db.select({ n: count() }).from(s.customers),
    db.select().from(s.orders).orderBy(desc(s.orders.createdAt)).limit(8),
    db.select({ n: count() }).from(s.testimonials).where(eq(s.testimonials.isSample, true)),
    db.select({ n: count() }).from(s.products).where(sql`json_array_length(${s.products.images}) > 0`),
  ]);
  const [{ pending }] = await db.select({ pending: count() }).from(s.orders).where(eq(s.orders.status, "pending"));

  const stats = [
    ["Orders to confirm", pending, "/admin/orders?status=pending"],
    ["Payments to check", toVerify.n, "/admin/orders?payment=awaiting_verification"],
    ["Total sales", formatTaka(Number(totals.revenue)), "/admin/orders"],
    ["Customers", customers.n, "/admin/customers"],
  ] as const;

  const { store, payments } = settings;
  const checklist = [
    { done: Boolean(store.phone && store.email), label: "Add your phone number and email", href: "/admin/settings" },
    { done: Boolean(store.instagram || store.facebook), label: "Add your Facebook or Instagram link", href: "/admin/settings" },
    { done: Boolean(payments.bkash.number || payments.nagad.number), label: "Add your bKash or Nagad number to accept mobile payments", href: "/admin/settings#payments" },
    { done: photos.n > 0, label: "Upload real photos of your products", href: "/admin/products" },
    { done: samples.n === 0, label: "Replace the sample reviews with real customer reviews", href: "/admin/content" },
    { done: false, label: "Check prices, delivery charges and fabric names match what you offer", href: "/admin/settings#pricing" },
    { done: false, label: "Read the delivery and return policies and change anything that doesn't match how you work", href: "/admin/settings#pages" },
  ];

  return (
    <>
      <PageTitle title="Overview" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="lift rounded-2xl border border-ink/10 bg-white p-5 hover:border-leaf">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </Link>
        ))}
      </div>

      <section aria-label="Sales" className="mt-3 grid gap-3 sm:grid-cols-3">
        {([["Today", day], ["Last 7 days", week], ["Last 30 days", month]] as const).map(([label, v]) => (
          <div key={label} className="rounded-2xl bg-bone-2 p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold text-leaf">{formatTaka(v.revenue)}</p>
            <p className="text-sm text-muted">{v.orders} {v.orders === 1 ? "order" : "orders"}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Latest orders">
          {recent.length === 0 ? (
            <p className="text-sm text-muted">No orders yet. They'll appear here as soon as someone checks out.</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-bone/60">
                    <span><b>{o.number}</b> <span className="text-sm text-muted">{o.name}</span></span>
                    <span className="flex items-center gap-3"><Pill status={o.status} label={STATUS_LABELS[o.status]} /> <b>{formatTaka(o.total)}</b></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Before you launch" description="Things only you can provide.">
          <ul className="space-y-2">
            {checklist.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-start gap-2.5 text-sm hover:underline">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${c.done ? "border-bottle bg-bottle text-white" : "border-ink/30"}`}>
                    {c.done && <IconCheck className="h-3 w-3" />}
                  </span>
                  <span className={c.done ? "text-muted line-through" : ""}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
