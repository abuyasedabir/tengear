import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { deleteBanner, deleteSocialPost, deleteTestimonial, saveBanner, saveSocialPost, saveTestimonial } from "../../actions";
import { Card, Check, Field, PageTitle, Select, TextArea } from "@/components/admin/fields";
import { AdminForm, DeleteButton, ImagePicker } from "@/components/admin/ui";
import { db, schema as s } from "@/db";

export const metadata: Metadata = { title: "Banners & reviews" };

const THEMES = [
  { value: "signal", label: "Red" },
  { value: "bottle", label: "Green" },
  { value: "ink", label: "Black" },
  { value: "bone", label: "Light" },
];

export default async function ContentPage() {
  const [banners, reviews, posts, products] = await Promise.all([
    db.select().from(s.banners).orderBy(asc(s.banners.sort)),
    db.select().from(s.testimonials).orderBy(asc(s.testimonials.sort)),
    db.select().from(s.socialPosts).orderBy(asc(s.socialPosts.sort)),
    db.select({ id: s.products.id, name: s.products.name }).from(s.products).orderBy(asc(s.products.name)),
  ]);
  const productOptions = [{ value: 0, label: "None" }, ...products.map((p) => ({ value: p.id, label: p.name }))];

  return (
    <>
      <PageTitle title="Banners & reviews" description="The homepage's promotional banner, customer reviews and social photos. Change the main headline under Settings." />
      <div className="space-y-6">
        <Card title="Promotional banner" description="The first visible banner appears on the homepage.">
          <div className="space-y-5">
            {banners.map((b) => (
              <div key={b.id} className="border-b border-ink/10 pb-5">
                <AdminForm action={saveBanner} submit="Save banner">
                  <input type="hidden" name="id" value={b.id} />
                  <BannerFields banner={b} />
                  <Check label="Visible" name="active" defaultChecked={b.active} />
                </AdminForm>
                <div className="mt-2"><DeleteButton action={deleteBanner} id={b.id} confirmText="Delete this banner?" /></div>
              </div>
            ))}
            <details>
              <summary className="font-bold">+ Add a banner</summary>
              <AdminForm action={saveBanner} submit="Add banner" resetOnSuccess className="mt-3">
                <input type="hidden" name="id" value="0" />
                <BannerFields />
              </AdminForm>
            </details>
          </div>
        </Card>

        <Card title="Customer reviews" description="Shown on the homepage. Use only real reviews from real customers.">
          <div className="space-y-5">
            {reviews.map((r) => (
              <div key={r.id} className="border-b border-ink/10 pb-5">
                {r.isSample && <p className="mb-2 inline-block bg-[#d49a2a]/25 px-2 py-0.5 text-xs font-semibold">Sample text, hidden on the live site. Replace it with a real review, or delete it.</p>}
                <AdminForm action={saveTestimonial} submit="Save review">
                  <input type="hidden" name="id" value={r.id} />
                  <ReviewFields review={r} />
                  <Check label="Visible" name="active" defaultChecked={r.active} />
                </AdminForm>
                <div className="mt-2"><DeleteButton action={deleteTestimonial} id={r.id} confirmText="Delete this review?" /></div>
              </div>
            ))}
            <details>
              <summary className="font-bold">+ Add a review</summary>
              <AdminForm action={saveTestimonial} submit="Add review" resetOnSuccess className="mt-3">
                <input type="hidden" name="id" value="0" />
                <ReviewFields />
              </AdminForm>
            </details>
          </div>
        </Card>

        <Card title="Social media photos" description="Six tiles near the bottom of the homepage. Upload a photo from your Instagram or Facebook and link it to the post.">
          <div className="grid gap-5 md:grid-cols-2">
            {posts.map((p) => (
              <div key={p.id} className="border border-ink/10 p-4">
                <AdminForm action={saveSocialPost} submit="Save">
                  <input type="hidden" name="id" value={p.id} />
                  <SocialFields post={p} productOptions={productOptions} />
                  <Check label="Visible" name="active" defaultChecked={p.active} />
                </AdminForm>
                <div className="mt-2"><DeleteButton action={deleteSocialPost} id={p.id} confirmText="Delete this tile?" /></div>
              </div>
            ))}
            <div className="border border-dashed border-ink/25 p-4">
              <h3 className="mb-2 font-bold">Add a tile</h3>
              <AdminForm action={saveSocialPost} submit="Add" resetOnSuccess>
                <input type="hidden" name="id" value="0" />
                <SocialFields productOptions={productOptions} />
              </AdminForm>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function BannerFields({ banner }: { banner?: typeof s.banners.$inferSelect }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Small label" name="eyebrow" defaultValue={banner?.eyebrow} />
      <Field label="Headline" name="title" defaultValue={banner?.title} required />
      <TextArea label="Text" name="subtitle" defaultValue={banner?.subtitle} rows={2} className="sm:col-span-2" />
      <Field label="Button text" name="ctaLabel" defaultValue={banner?.ctaLabel} />
      <Field label="Button link" name="ctaHref" defaultValue={banner?.ctaHref ?? "/shop"} hint="For example /studio or /shop?flag=new" />
      <Select label="Colour" name="theme" defaultValue={banner?.theme ?? "signal"} options={THEMES} />
      <Field label="Order" name="sort" type="number" defaultValue={banner?.sort ?? 0} />
      <div className="sm:col-span-2"><span className="field-label">Background photo (optional)</span><ImagePicker max={1} initial={banner?.imageUrl ? [banner.imageUrl] : []} /></div>
    </div>
  );
}

function ReviewFields({ review }: { review?: typeof s.testimonials.$inferSelect }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_6rem_5rem]">
      <Field label="Customer name" name="name" defaultValue={review?.isSample ? "" : review?.name} required />
      <Field label="Location" name="location" defaultValue={review?.isSample ? "" : review?.location} />
      <Select label="Stars" name="rating" defaultValue={review?.rating ?? 5} options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: String(n) }))} />
      <Field label="Order" name="sort" type="number" defaultValue={review?.sort ?? 0} />
      <TextArea label="What they said" name="quote" defaultValue={review?.isSample ? "" : review?.quote} rows={2} className="sm:col-span-4" />
    </div>
  );
}

function SocialFields({ post, productOptions }: { post?: typeof s.socialPosts.$inferSelect; productOptions: { value: number; label: string }[] }) {
  return (
    <div className="space-y-3">
      <div><span className="field-label">Photo</span><ImagePicker max={1} initial={post?.imageUrl ? [post.imageUrl] : []} /></div>
      <Select label="Or show this product" name="productId" defaultValue={post?.productId ?? 0} options={productOptions} />
      <Field label="Link to the post" name="href" defaultValue={post?.href} placeholder="https://instagram.com/p/..." />
      <div className="grid grid-cols-[1fr_5rem] gap-3">
        <Field label="Caption" name="caption" defaultValue={post?.caption} />
        <Field label="Order" name="sort" type="number" defaultValue={post?.sort ?? 0} />
      </div>
    </div>
  );
}
