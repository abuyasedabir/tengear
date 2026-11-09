import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { updateBulk } from "../../actions";
import { PageTitle, Select, TextArea } from "@/components/admin/fields";
import { AdminForm } from "@/components/admin/ui";
import { db, schema as s } from "@/db";
import { formatTaka } from "@/lib/bd";
import { ensureBulkTable } from "@/lib/bulk";
import { getOptions } from "@/lib/store";

export const metadata: Metadata = { title: "Bulk requests" };

const LABELS: Record<s.BulkStatus, string> = { new: "New", contacted: "Contacted", quoted: "Quote sent", won: "Confirmed", lost: "Not going ahead" };
const TONES: Record<s.BulkStatus, string> = {
  new: "bg-[#d49a2a]/25",
  contacted: "bg-[#8fb6d1]/40",
  quoted: "bg-[#8fb6d1]/40",
  won: "bg-bottle text-bone",
  lost: "bg-bone-2 text-muted",
};
const PRINT: Record<string, string> = { front: "Front", back: "Back", both: "Front + back" };

export default async function BulkRequestsPage() {
  await ensureBulkTable();
  const [rows, options] = await Promise.all([db.select().from(s.bulkRequests).orderBy(desc(s.bulkRequests.createdAt)).limit(200), getOptions(true)]);
  const colorName = (k: string) => options.colors.find((c) => c.key === k)?.label ?? k;

  return (
    <>
      <PageTitle title="Bulk requests" description="Quote requests from the Bulk Orders page. Call or WhatsApp the customer, then update the status here." />
      {rows.length === 0 ? (
        <p className="border border-ink/10 bg-white p-8 text-center text-muted">No bulk requests yet. They appear here as soon as someone sends the form on /bulk.</p>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => {
            const wa = `https://wa.me/88${r.phone}?text=${encodeURIComponent(`Assalamu alaikum ${r.name}, this is TenGear about your bulk order ${r.number} for ${r.quantity} shirts.`)}`;
            return (
              <details key={r.id} className="group border border-ink/10 bg-white" open={r.status === "new"}>
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-4">
                  <span className="font-bold">{r.number}</span>
                  <span className={`px-2 py-0.5 text-xs font-semibold ${TONES[r.status]}`}>{LABELS[r.status]}</span>
                  <span className="font-semibold">{r.quantity} shirts</span>
                  <span className="text-sm text-muted">{r.name}{r.organisation && ` · ${r.organisation}`} · {r.district}</span>
                  <span className="ml-auto text-sm text-muted">{new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}</span>
                </summary>
                <div className="grid gap-6 border-t border-ink/10 p-4 lg:grid-cols-[1fr_320px]">
                  <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <Row label="Phone"><a href={`tel:${r.phone}`} className="font-semibold underline">{r.phone}</a> · <a href={wa} target="_blank" rel="noopener" className="font-semibold text-bottle underline">WhatsApp</a></Row>
                    {r.email && <Row label="Email"><a href={`mailto:${r.email}`} className="underline">{r.email}</a></Row>}
                    <Row label="Style">{r.style || "—"}</Row>
                    <Row label="Print">{PRINT[r.print] ?? r.print}</Row>
                    <Row label="Colours">{r.colors.length ? r.colors.map(colorName).join(", ") : "—"}</Row>
                    <Row label="Needed by">{r.neededBy || "—"}</Row>
                    <Row label="Sizes">{r.sizes || "—"}</Row>
                    <Row label="Guide price">{formatTaka(r.estimate)}</Row>
                    <Row label="Design">
                      {r.designUrl ? (
                        <a href={r.designUrl} target="_blank" rel="noopener" className="inline-block border border-ink/10 bg-bone-2 p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={r.designUrl} alt="Customer design" className="h-24 w-24 object-contain" />
                        </a>
                      ) : r.designHelp ? "Needs help making a design" : "Not sent yet"}
                    </Row>
                    {r.notes && <Row label="Notes" wide><span className="whitespace-pre-wrap">{r.notes}</span></Row>}
                  </dl>
                  <AdminForm action={updateBulk} submit="Update">
                    <input type="hidden" name="id" value={r.id} />
                    <Select label="Status" name="status" defaultValue={r.status} options={s.BULK_STATUSES.map((v) => ({ value: v, label: LABELS[v] }))} />
                    <TextArea label="Private note" name="adminNote" defaultValue={r.adminNote} rows={3} hint="Price quoted, sample sent, advance received…" className="mt-3" />
                  </AdminForm>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </>
  );
}

function Row({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="spec text-muted">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
