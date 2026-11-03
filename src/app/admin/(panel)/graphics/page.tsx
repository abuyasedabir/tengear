import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { addGraphic, toggleGraphic } from "../../actions";
import { Card, Field, PageTitle } from "@/components/admin/fields";
import { graphicUrl } from "@/components/Tee";
import { AdminForm, GraphicUpload } from "@/components/admin/ui";
import { db, schema as s } from "@/db";

export const metadata: Metadata = { title: "Design library" };

export default async function GraphicsPage() {
  const graphics = await db.select().from(s.graphics).orderBy(asc(s.graphics.sort), asc(s.graphics.id));
  return (
    <>
      <PageTitle title="Design library" description="The ready-made graphics customers can add to their shirt in the studio." />
      <Card title="Add a graphic" className="mb-6">
        <AdminForm action={addGraphic} submit="Add to library" resetOnSuccess>
          <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr]">
            <GraphicUpload />
            <Field label="Name" name="name" required />
            <Field label="Group" name="category" placeholder="General" hint="Customers can filter by group." />
          </div>
        </AdminForm>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {graphics.map((g) => (
          <div key={g.id} className={`border border-ink/10 bg-white p-3 ${g.active ? "" : "opacity-50"}`}>
            <div className="flex aspect-square items-center justify-center bg-bone-2 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.imageUrl ?? graphicUrl(g.id, "#111111")} alt={g.name} loading="lazy" className="max-h-full max-w-full" />
            </div>
            <p className="mt-2 truncate text-sm font-bold">{g.name}</p>
            <p className="text-xs text-muted">{g.category}</p>
            <form action={toggleGraphic} className="mt-1">
              <input type="hidden" name="id" value={g.id} />
              <input type="hidden" name="active" value={g.active ? "0" : "1"} />
              <button className="text-sm font-semibold underline underline-offset-2">{g.active ? "Hide" : "Show again"}</button>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
