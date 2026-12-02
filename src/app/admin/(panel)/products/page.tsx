import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { PageTitle } from "@/components/admin/fields";
import { ProductTee } from "@/components/Tee";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";
import { decorate } from "@/lib/store";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const rows = await decorate(await db.select().from(s.products).orderBy(desc(s.products.createdAt)));
  return (
    <>
      <PageTitle title="Products" description="Click any product to edit its photos, price, colours and sizes." action={<Link href="/admin/products/new" className="btn btn-signal">+ Add a product</Link>} />
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="spec border-b border-ink/10 text-muted"><th className="p-3 font-normal">Product</th><th className="p-3 font-normal">Colours</th><th className="p-3 font-normal">Labels</th><th className="p-3 font-normal">Shown on site</th><th className="p-3 text-right font-normal">Price</th></tr></thead>
          <tbody className="divide-y divide-ink/10">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-bone/60">
                <td className="p-2">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <span className="h-14 w-12 shrink-0 bg-bone-2 p-0.5">
                      {p.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ProductTee style={p.style} color={p.hex} art={p.art} shadow={false} className="h-full w-full" />
                      )}
                    </span>
                    <span><b className="underline-offset-2 hover:underline">{p.name}</b><span className="block text-xs text-muted">{p.code}</span></span>
                  </Link>
                </td>
                <td className="p-3"><span className="flex gap-1">{p.swatches.slice(0, 6).map((c) => <span key={c.key} title={c.label} className="h-3.5 w-3.5 rounded-full border border-ink/25" style={{ background: c.hex }} />)}</span></td>
                <td className="p-3 text-xs text-muted">{[p.featured && "Featured", p.bestseller && "Best seller", p.isNew && "New"].filter(Boolean).join(", ") || "None"}</td>
                <td className="p-3">{p.active ? "Yes" : <b className="text-signal-2">Hidden</b>}</td>
                <td className="p-3 text-right font-bold">{formatTaka(p.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
