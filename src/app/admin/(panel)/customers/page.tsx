import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, like, or, sql } from "drizzle-orm";
import { PageTitle } from "@/components/admin/fields";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = q ? `%${q.trim().replace(/[%_]/g, "")}%` : null;
  const rows = await db
    .select({
      id: s.customers.id,
      name: s.customers.name,
      phone: s.customers.phone,
      email: s.customers.email,
      district: s.customers.district,
      address: s.customers.address,
      orders: sql<number>`count(${s.orders.id})`,
      spent: sql<number>`coalesce(sum(case when ${s.orders.status} != 'cancelled' then ${s.orders.total} end), 0)`,
      last: sql<number>`max(${s.orders.createdAt})`,
    })
    .from(s.customers)
    .leftJoin(s.orders, eq(s.orders.customerId, s.customers.id))
    .where(term ? or(like(s.customers.name, term), like(s.customers.phone, term), like(s.customers.email, term)) : undefined)
    .groupBy(s.customers.id)
    .orderBy(desc(sql`max(${s.orders.createdAt})`))
    .limit(500);

  return (
    <>
      <PageTitle title="Customers" description="Everyone who has placed an order, recognised by their mobile number." />
      <form className="mb-4 flex max-w-sm gap-2">
        <input name="q" defaultValue={q} placeholder="Name, phone or email" aria-label="Search customers" className="field !min-h-10" />
        <button className="btn btn-line !min-h-10 !py-1">Find</button>
      </form>
      {rows.length === 0 ? (
        <p className="border border-ink/10 bg-white p-8 text-center text-muted">No customers yet.</p>
      ) : (
        <div className="overflow-x-auto border border-ink/10 bg-white">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead><tr className="spec border-b border-ink/10 text-muted"><th className="p-3 font-normal">Customer</th><th className="p-3 font-normal">Address</th><th className="p-3 text-right font-normal">Orders</th><th className="p-3 text-right font-normal">Spent</th><th className="p-3 text-right font-normal">Last order</th></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="p-3"><b>{c.name}</b><span className="block"><a href={`tel:${c.phone}`} className="underline">{c.phone}</a></span>{c.email && <span className="block text-xs text-muted">{c.email}</span>}</td>
                  <td className="p-3">{c.address}<span className="block text-xs text-muted">{c.district}</span></td>
                  <td className="p-3 text-right"><Link className="font-semibold underline" href={`/admin/orders?q=${c.phone}`}>{c.orders}</Link></td>
                  <td className="p-3 text-right font-bold">{formatTaka(Number(c.spent))}</td>
                  <td className="p-3 text-right whitespace-nowrap">{c.last ? new Date(Number(c.last)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }) : "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
