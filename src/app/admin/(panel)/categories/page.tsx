import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { deleteCategory, deleteCollection, saveCategory, saveCollection } from "../../actions";
import { Card, Check, Field, PageTitle } from "@/components/admin/fields";
import { AdminForm, DeleteButton } from "@/components/admin/ui";
import { db, schema as s } from "@/db";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const [categories, collections] = await Promise.all([
    db.select().from(s.categories).orderBy(asc(s.categories.sort)),
    db.select().from(s.collections).orderBy(asc(s.collections.sort)),
  ]);
  return (
    <>
      <PageTitle title="Categories" description="Categories are the types of product. Collections are themed groups, shown large on the homepage." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Categories">
          <div className="space-y-4">
            {categories.map((c) => (
              <div key={c.id} className="border-b border-ink/10 pb-4">
                <AdminForm action={saveCategory} submit="Save">
                  <input type="hidden" name="id" value={c.id} />
                  <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_5rem]">
                    <Field label="Name" name="name" defaultValue={c.name} required />
                    <Field label="Description" name="description" defaultValue={c.description} />
                    <Field label="Order" name="sort" type="number" defaultValue={c.sort} />
                  </div>
                  <Check label="Show on website" name="active" defaultChecked={c.active} />
                </AdminForm>
                <div className="mt-2"><DeleteButton action={deleteCategory} id={c.id} confirmText={`Delete the category "${c.name}"? Its products stay, without a category.`} /></div>
              </div>
            ))}
            <AdminForm action={saveCategory} submit="Add category" resetOnSuccess>
              <input type="hidden" name="id" value="0" />
              <h3 className="mb-2 font-bold">Add a category</h3>
              <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_5rem]">
                <Field label="Name" name="name" required />
                <Field label="Description" name="description" />
                <Field label="Order" name="sort" type="number" defaultValue={categories.length} />
              </div>
            </AdminForm>
          </div>
        </Card>

        <Card title="Collections">
          <div className="space-y-4">
            {collections.map((c) => (
              <div key={c.id} className="border-b border-ink/10 pb-4">
                <AdminForm action={saveCollection} submit="Save">
                  <input type="hidden" name="id" value={c.id} />
                  <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_5rem]">
                    <Field label="Name" name="name" defaultValue={c.name} required />
                    <Field label="Tagline" name="tagline" defaultValue={c.tagline} />
                    <Field label="Order" name="sort" type="number" defaultValue={c.sort} />
                  </div>
                  <Check label="Show on website" name="active" defaultChecked={c.active} />
                </AdminForm>
                <div className="mt-2"><DeleteButton action={deleteCollection} id={c.id} confirmText={`Delete the collection "${c.name}"? Its products stay.`} /></div>
              </div>
            ))}
            <AdminForm action={saveCollection} submit="Add collection" resetOnSuccess>
              <input type="hidden" name="id" value="0" />
              <h3 className="mb-2 font-bold">Add a collection</h3>
              <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_5rem]">
                <Field label="Name" name="name" required />
                <Field label="Tagline" name="tagline" />
                <Field label="Order" name="sort" type="number" defaultValue={collections.length} />
              </div>
            </AdminForm>
          </div>
        </Card>
      </div>
    </>
  );
}
