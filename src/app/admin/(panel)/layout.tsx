import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { Sidebar } from "@/components/admin/Sidebar";
import { db, schema as s } from "@/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | TenGear Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ pending }] = await db.select({ pending: count() }).from(s.orders).where(eq(s.orders.status, "pending"));
  return (
    <div className="min-h-screen bg-bone lg:flex">
      <Sidebar pending={pending} />
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
