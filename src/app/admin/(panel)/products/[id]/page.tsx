import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { deleteProduct, saveProduct } from "../../../actions";
import { Card, Check, Field, PageTitle, Select, TextArea } from "@/components/admin/fields";
import { AdminForm, DeleteButton, ImagePicker } from "@/components/admin/ui";
import { db, schema as s } from "@/db";
import { getOptions } from "@/lib/store";

export const metadata: Metadata = { title: "Edit product" };

export default async function ProductEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const isNew = id === "new";
  let product: typeof s.products.$inferSelect | undefined;
  if (!isNew) {
    [product] = await db.select().from(s.products).where(eq(s.products.id, Number(id) || 0));
    if (!product) notFound();
  }

  const [options, categories, collections, graphics] = await Promise.all([
    getOptions(),
    db.select().from(s.categories).orderBy(asc(s.categories.sort)),
    db.select().from(s.collections).orderBy(asc(s.collections.sort)),
    db.select().from(s.graphics).where(eq(s.graphics.active, true)).orderBy(asc(s.graphics.sort)),
  ]);
  const recolorable = graphics.filter((g) => g.svg);
  const graphicOptions = [{ value: 0, label: "None" }, ...recolorable.map((g) => ({ value: g.id, label: g.name }))];
  const front = product?.art.front;
  const back = product?.art.back;

  return (
    <>
      <Link href="/admin/products" className="text-sm underline underline-offset-2">← All products</Link>
      <div className="mt-3"><PageTitle title={product ? product.name : "New product"} action={product && <Link href={`/product/${product.slug}`} target="_blank" className="text-sm underline">View on website ↗</Link>} /></div>
      {created && <p role="status" className="mb-4 bg-bottle/15 p-3 text-sm font-semibold text-bottle">Product created.</p>}

      <AdminForm action={saveProduct} submit={product ? "Save changes" : "Create product"}>
        <input type="hidden" name="id" value={product?.id ?? 0} />
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Card title="Details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Product name" name="name" defaultValue={product?.name} required className="sm:col-span-2" />
                <TextArea label="Description" name="description" defaultValue={product?.description} rows={3} className="sm:col-span-2" />
                <Field label="Price (৳)" name="price" type="number" defaultValue={product?.price ?? ""} required />
                <Field label="Old price (৳), for showing a sale" name="compareAt" type="number" defaultValue={product?.compareAt} hint="Leave empty if it isn't on sale." />
                <Select label="Category" name="categoryId" defaultValue={product?.categoryId ?? 0} options={[{ value: 0, label: "None" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
                <Select label="Collection" name="collectionId" defaultValue={product?.collectionId ?? 0} options={[{ value: 0, label: "None" }, ...collections.map((c) => ({ value: c.id, label: c.name }))]} />
                <Select label="Shirt style" name="style" defaultValue={product?.style ?? "classic"} options={options.styles.map((o) => ({ value: o.key, label: o.label }))} />
                <Select label="Fabric" name="fabric" defaultValue={product?.fabric ?? options.fabrics[0]?.key} options={options.fabrics.map((o) => ({ value: o.key, label: o.label }))} />
                <Field label="Product code" name="code" defaultValue={product?.code} hint="Created for you if left empty." />
              </div>
            </Card>

            <Card title="Photos" description="The first photo is the main one. Until you add photos, a generated shirt image is shown instead.">
              <ImagePicker initial={product?.images ?? []} />
            </Card>

            <Card title="Generated shirt image" description="Used when there are no photos. Choose a graphic from your library and where it sits on the shirt.">
              <div className="grid gap-4 sm:grid-cols-4">
                <Select label="Front graphic" name="graphicFront" defaultValue={front?.graphicId ?? 0} options={graphicOptions} className="sm:col-span-4" />
                <Field label="Width" name="wFront" type="number" defaultValue={front?.w ?? 190} />
                <Field label="Across" name="xFront" type="number" defaultValue={front?.x ?? 300} hint="300 is centre" />
                <Field label="Down" name="yFront" type="number" defaultValue={front?.y ?? 300} hint="150 to 480" />
                <div className="hidden sm:block" />
                <Select label="Back graphic" name="graphicBack" defaultValue={back?.graphicId ?? 0} options={graphicOptions} className="sm:col-span-4" />
                <Field label="Width" name="wBack" type="number" defaultValue={back?.w ?? 190} />
                <Field label="Across" name="xBack" type="number" defaultValue={back?.x ?? 300} />
                <Field label="Down" name="yBack" type="number" defaultValue={back?.y ?? 280} />
              </div>
            </Card>
          </div>

          <div className="space-y-5">
            <Card title="Show on website">
              <Check label="Visible in the shop" name="active" defaultChecked={product?.active ?? true} />
              <Check label="Featured" name="featured" defaultChecked={product?.featured} />
              <Check label="Best seller" name="bestseller" defaultChecked={product?.bestseller} />
              <Check label="New arrival" name="isNew" defaultChecked={product?.isNew ?? true} />
            </Card>
            <Card title="Colours" description="The first ticked colour is shown first.">
              <div className="grid grid-cols-2 gap-x-3">
                {options.colors.map((c) => (
                  <label key={c.key} className="flex min-h-9 items-center gap-2 text-sm">
                    <input type="checkbox" name="colors" value={c.key} defaultChecked={product?.colors.includes(c.key)} className="h-4 w-4 accent-[#FF6A1A]" />
                    <span className="h-4 w-4 rounded-full border border-ink/25" style={{ background: c.value }} /> {c.label}
                  </label>
                ))}
              </div>
            </Card>
            <Card title="Sizes">
              <div className="flex flex-wrap gap-x-5">
                {options.sizes.map((o) => <Check key={o.key} label={o.label} name="sizes" value={o.key} defaultChecked={product ? product.sizes.includes(o.key) : true} />)}
              </div>
            </Card>
          </div>
        </div>
      </AdminForm>

      {product && (
        <div className="mt-8 border-t border-ink/15 pt-4">
          <DeleteButton action={deleteProduct} id={product.id} label="Delete this product" confirmText={`Delete "${product.name}"? Past orders keep their details. This can't be undone.`} />
        </div>
      )}
    </>
  );
}
