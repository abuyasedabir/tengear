import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/fields";
import { listSubscribers } from "@/lib/subscribers";

export const metadata: Metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  const rows = await listSubscribers();
  const emails = rows.filter((r) => r.kind === "email").map((r) => r.contact);
  const phones = rows.filter((r) => r.kind === "phone").map((r) => r.contact);

  return (
    <>
      <PageTitle title="Subscribers" description="People who signed up in the website footer for new drops and offers. Copy a list below to send a message or a campaign." />
      {rows.length === 0 ? (
        <p className="border border-ink/10 bg-white p-8 text-center text-muted">No subscribers yet. They appear here as soon as someone signs up in the footer.</p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="overflow-x-auto border border-ink/10 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 bg-bone-2 text-xs uppercase tracking-wide text-muted">
                <tr><th className="p-3">Contact</th><th className="p-3">Type</th><th className="p-3">Language</th><th className="p-3">Joined</th></tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="p-3 font-semibold">
                      {r.kind === "email" ? <a href={`mailto:${r.contact}`} className="underline">{r.contact}</a> : <a href={`https://wa.me/88${r.contact}`} target="_blank" rel="noopener" className="underline">{r.contact}</a>}
                    </td>
                    <td className="p-3">{r.kind === "email" ? "Email" : "Mobile"}</td>
                    <td className="p-3">{r.lang === "bn" ? "বাংলা" : "English"}</td>
                    <td className="p-3 text-muted">{new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-4">
            <p className="border border-ink/10 bg-white p-4 text-sm"><span className="text-2xl font-bold">{rows.length}</span> subscribers · {emails.length} email · {phones.length} mobile</p>
            {emails.length > 0 && <CopyBox label="All emails" value={emails.join(", ")} />}
            {phones.length > 0 && <CopyBox label="All mobile numbers" value={phones.join(", ")} />}
          </div>
        </div>
      )}
    </>
  );
}

function CopyBox({ label, value }: { label: string; value: string }) {
  return (
    <label className="block border border-ink/10 bg-white p-4 text-sm">
      <span className="font-semibold">{label}</span>
      <span className="mt-1 block text-xs text-muted">Click inside, select all and copy.</span>
      <textarea readOnly value={value} rows={5} className="mt-2 w-full resize-y border border-ink/15 bg-bone-2 p-2 font-mono text-xs" />
    </label>
  );
}
