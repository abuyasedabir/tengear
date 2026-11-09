import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { Sidebar } from "@/components/admin/Sidebar";
import { db, schema as s } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { ensureBulkTable } from "@/lib/bulk";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | TenGear Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  await ensureBulkTable();
  const [[{ pending }], [{ bulkNew }]] = await Promise.all([
    db.select({ pending: count() }).from(s.orders).where(eq(s.orders.status, "pending")),
    db.select({ bulkNew: count() }).from(s.bulkRequests).where(eq(s.bulkRequests.status, "new")),
  ]);
  return (
    <div className="min-h-screen bg-bone lg:flex">
      <Sidebar pending={pending} bulkNew={bulkNew} />
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
