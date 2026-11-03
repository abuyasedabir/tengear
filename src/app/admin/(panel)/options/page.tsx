import type { Metadata } from "next";
import { deleteOption, saveOption } from "../../actions";
import { Card, Check, Field, PageTitle } from "@/components/admin/fields";
import { AdminForm, DeleteButton } from "@/components/admin/ui";
import type { OptionType } from "@/db/schema";
import { getOptions } from "@/lib/store";

export const metadata: Metadata = { title: "Colours, sizes & options" };

const SECTIONS: { type: OptionType; title: string; description: string; valueLabel: string; canAdd: boolean }[] = [
  { type: "color", title: "Shirt colours", description: "Shown in the shop and the design studio.", valueLabel: "Colour", canAdd: true },
  { type: "size", title: "Sizes", description: "Extra cost is added for that size, for example XXL.", valueLabel: "Measurements", canAdd: true },
  { type: "fabric", title: "Fabrics", description: "Offered in the design studio.", valueLabel: "Short description", canAdd: true },
  { type: "fit", title: "Fits", description: "Offered in the design studio.", valueLabel: "Short description", canAdd: true },
  { type: "style", title: "Shirt styles", description: "These match the shirt drawings, so you can rename, reprice or hide them. New drawings need a developer.", valueLabel: "Short description", canAdd: false },
];

export default async function OptionsPage() {
  const options = await getOptions(true);
  const lists: Record<OptionType, typeof options.colors> = { color: options.colors, size: options.sizes, fabric: options.fabrics, fit: options.fits, style: options.styles };

  return (
    <>
      <PageTitle title="Options" description="Everything customers can choose, and what each choice costs." />
      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <Card key={section.type} title={section.title} description={section.description}>
            <div className="space-y-3">
              {lists[section.type].map((o) => (
                <div key={o.id} className="border-b border-ink/10 pb-3">
                  <AdminForm action={saveOption} submit="Save">
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="type" value={section.type} />
                    <div className="grid items-start gap-3 sm:grid-cols-[1.2fr_1.6fr_7rem_5rem]">
                      <Field label="Name" name="label" defaultValue={o.label} required />
                      <ValueField section={section} value={o.value} />
                      <Field label="Extra cost (৳)" name="priceDelta" type="number" defaultValue={o.priceDelta} />
                      <Field label="Order" name="sort" type="number" defaultValue={o.sort} />
                    </div>
                    <Check label="Available" name="active" defaultChecked={o.active} />
                  </AdminForm>
                  {section.canAdd && <div className="mt-2"><DeleteButton action={deleteOption} id={o.id} confirmText={`Delete "${o.label}"? Tip: unticking Available hides it without deleting it.`} /></div>}
                </div>
              ))}
              {section.canAdd && (
                <AdminForm action={saveOption} submit="Add" resetOnSuccess>
                  <input type="hidden" name="id" value="0" />
                  <input type="hidden" name="type" value={section.type} />
                  <h3 className="mb-2 font-bold">Add new</h3>
                  <div className="grid items-start gap-3 sm:grid-cols-[1.2fr_1.6fr_7rem_5rem]">
                    <Field label="Name" name="label" required />
                    <ValueField section={section} value={section.type === "color" ? "#888888" : ""} />
                    <Field label="Extra cost (৳)" name="priceDelta" type="number" defaultValue={0} />
                    <Field label="Order" name="sort" type="number" defaultValue={lists[section.type].length} />
                  </div>
                </AdminForm>
              )}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

function ValueField({ section, value }: { section: { type: OptionType; valueLabel: string }; value: string }) {
  if (section.type === "color") {
    return (
      <label className="block">
        <span className="field-label">{section.valueLabel}</span>
        <input type="color" name="value" defaultValue={value} className="h-[2.875rem] w-full cursor-pointer border-[1.5px] border-bone-3 bg-white p-1" />
      </label>
    );
  }
  return <Field label={section.valueLabel} name="value" defaultValue={value} />;
}
