import type { Metadata } from "next";
import { Studio } from "@/components/studio/Studio";
import { getGraphics, getOptions, getProductBySlug, getSettings } from "@/lib/store";
import "@/lib/studio-fonts";

export const metadata: Metadata = {
  title: "Design Your Own T-Shirt",
  description: "Add your text, photos and logos to a T-shirt and see it live, front and back. No design skills needed.",
};

type Search = { product?: string; color?: string; text?: string; edit?: string; style?: string; graphic?: string; side?: string };

export default async function StudioPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const [options, graphics, settings, product] = await Promise.all([
    getOptions(),
    getGraphics(),
    getSettings(),
    params.product ? getProductBySlug(params.product) : Promise.resolve(null),
  ]);

  return (
    <Studio
      options={options}
      graphics={graphics.map((g) => ({ id: g.id, name: g.name, category: g.category, aspect: g.aspect, imageUrl: g.imageUrl, recolorable: /(fill|stroke)="currentColor"/.test(g.svg ?? "") }))}
      fees={settings.pricing}
      initial={{
        color: params.color,
        style: params.style,
        text: params.text?.slice(0, 40),
        graphic: Number(params.graphic) || undefined,
        side: params.side === "back" ? "back" : "front",
        editKey: params.edit,
        product: product ? { name: product.name, style: product.style, art: product.art, color: product.colors[0] } : undefined,
      }}
    />
  );
}
