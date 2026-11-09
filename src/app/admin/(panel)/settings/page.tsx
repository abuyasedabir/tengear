import type { Metadata } from "next";
import { changePassword, saveSettings } from "../../actions";
import { Card, Check, Field, PageTitle, TextArea } from "@/components/admin/fields";
import { AdminForm } from "@/components/admin/ui";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Settings & pricing" };

export default async function SettingsPage() {
  const { store, announcement, hero, about, policies, pricing, shipping, payments, bulk } = await getSettings();
  return (
    <>
      <PageTitle title="Settings" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Payment methods" description="bKash and Nagad appear at checkout only once a valid number is saved." className="scroll-mt-6" >
          <div id="payments" className="scroll-mt-6" />
          <AdminForm action={saveSettings}>
            <input type="hidden" name="section" value="payments" />
            <Check label="Accept Cash on Delivery" name="codEnabled" defaultChecked={payments.cod.enabled} />
            <div className="mt-3 grid gap-3 border-t border-ink/10 pt-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><Check label="Accept bKash" name="bkashEnabled" defaultChecked={payments.bkash.enabled} /></div>
              <Field label="bKash number" name="bkashNumber" defaultValue={payments.bkash.number} placeholder="017XXXXXXXX" />
              <Field label="Account type" name="bkashType" defaultValue={payments.bkash.accountType} placeholder="Personal, Agent or Merchant" />
            </div>
            <div className="mt-3 grid gap-3 border-t border-ink/10 pt-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><Check label="Accept Nagad" name="nagadEnabled" defaultChecked={payments.nagad.enabled} /></div>
              <Field label="Nagad number" name="nagadNumber" defaultValue={payments.nagad.number} placeholder="017XXXXXXXX" />
              <Field label="Account type" name="nagadType" defaultValue={payments.nagad.accountType} placeholder="Personal, Agent or Merchant" />
            </div>
          </AdminForm>
        </Card>

        <Card title="Custom shirt pricing and delivery" description="The studio's live price and checkout both use these numbers.">
          <div id="pricing" className="scroll-mt-6" />
          <AdminForm action={saveSettings}>
            <input type="hidden" name="section" value="pricing" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Blank shirt price (৳)" name="customBase" type="number" defaultValue={pricing.customBase} hint="Before style, fabric and size extras." />
              <Field label="Printing, per side (৳)" name="sidePrint" type="number" defaultValue={pricing.sidePrint} />
              <Field label="Each extra element on a side (৳)" name="extraLayer" type="number" defaultValue={pricing.extraLayer} />
              <Field label="Customer image setup, each (৳)" name="uploadFee" type="number" defaultValue={pricing.uploadFee} />
            </div>
            <h3 className="mb-2 mt-5 border-t border-ink/10 pt-4 font-bold">Delivery charges</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Inside Kushtia (৳)" name="kushtia" type="number" defaultValue={shipping.kushtia} />
              <Field label="Dhaka (৳)" name="dhaka" type="number" defaultValue={shipping.dhaka} />
              <Field label="Other districts (৳)" name="outside" type="number" defaultValue={shipping.outside} />
              <Field label="Free delivery above (৳)" name="freeAbove" type="number" defaultValue={shipping.freeAbove} hint="0 turns this off." className="sm:col-span-3" />
              <Field label="Delivery time message" name="eta" defaultValue={shipping.eta} className="sm:col-span-3" />
            </div>
          </AdminForm>
        </Card>

        <Card title="Bulk order discounts" description="Shown on the Bulk Orders page and used for its guide price. Leave a row at 0 to hide it.">
          <AdminForm action={saveSettings}>
            <input type="hidden" name="section" value="bulk" />
            <Field label="Smallest bulk order (shirts)" name="minQty" type="number" defaultValue={bulk.minQty} />
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="contents">
                  <Field label={`From (shirts) · row ${i + 1}`} name={`tierMin${i + 1}`} type="number" defaultValue={bulk.tiers[i]?.min ?? 0} />
                  <Field label="Discount (%)" name={`tierOff${i + 1}`} type="number" defaultValue={bulk.tiers[i]?.off ?? 0} />
                </div>
              ))}
            </div>
          </AdminForm>
        </Card>

        <Card title="Business details" description="Shown in the footer and on the contact page. Empty fields are hidden.">
          <AdminForm action={saveSettings}>
            <input type="hidden" name="section" value="store" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Phone" name="phone" defaultValue={store.phone} placeholder="+880 1XXX-XXXXXX" />
              <Field label="WhatsApp" name="whatsapp" defaultValue={store.whatsapp} placeholder="+880 1XXX-XXXXXX" />
              <Field label="Email" name="email" type="email" defaultValue={store.email} />
              <Field label="Address" name="address" defaultValue={store.address} />
              <Field label="Tagline" name="tagline" defaultValue={store.tagline} className="sm:col-span-2" />
              <Field label="Facebook page link" name="facebook" defaultValue={store.facebook} />
              <Field label="Instagram link" name="instagram" defaultValue={store.instagram} />
              <Field label="TikTok link" name="tiktok" defaultValue={store.tiktok} />
              <Field label="YouTube link" name="youtube" defaultValue={store.youtube} />
            </div>
          </AdminForm>
        </Card>

        <Card title="Homepage text">
          <AdminForm action={saveSettings}>
            <input type="hidden" name="section" value="homepage" />
            <Check label="Show the announcement bar" name="announcementActive" defaultChecked={announcement.active} />
            <Field label="Announcement text" name="announcementText" defaultValue={announcement.text} />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Main headline" name="headline" defaultValue={hero.headline} hint="Short works best: 3 or 4 words." required />
              <Field label="Small label" name="eyebrow" defaultValue={hero.eyebrow} />
              <TextArea label="Text under the headline" name="subhead" defaultValue={hero.subhead} rows={2} className="sm:col-span-2" />
              <Field label="Main button" name="ctaPrimary" defaultValue={hero.ctaPrimary} />
              <Field label="Second button" name="ctaSecondary" defaultValue={hero.ctaSecondary} />
            </div>
          </AdminForm>
        </Card>

        <Card title="Our Story and policies" description="Leave a blank line between paragraphs." className="xl:col-span-2">
          <div id="pages" className="scroll-mt-6" />
          <AdminForm action={saveSettings}>
            <input type="hidden" name="section" value="pages" />
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Our Story headline" name="aboutHeading" defaultValue={about.heading} className="md:col-span-2" />
              <TextArea label="Our Story" name="aboutBody" defaultValue={about.body} rows={7} className="md:col-span-2" />
              <TextArea label="Delivery policy" name="shipping" defaultValue={policies.shipping} rows={5} />
              <TextArea label="Return policy" name="returns" defaultValue={policies.returns} rows={5} />
              <TextArea label="Privacy policy" name="privacy" defaultValue={policies.privacy} rows={5} />
              <TextArea label="Terms" name="terms" defaultValue={policies.terms} rows={5} />
            </div>
          </AdminForm>
        </Card>

        <Card title="Change your password">
          <AdminForm action={changePassword} submit="Change password" resetOnSuccess>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Current password" name="current" type="password" required />
              <Field label="New password" name="next" type="password" required hint="At least 10 characters." />
            </div>
          </AdminForm>
        </Card>
      </div>
    </>
  );
}
