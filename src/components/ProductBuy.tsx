"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatTaka } from "@/lib/bd";
import { useCart } from "@/lib/cart";
import { priceProduct, sumLines } from "@/lib/pricing";
import type { ProductView } from "@/lib/store";
import { useLang, useT } from "./LangProvider";
import { ProductTee } from "./Tee";
import { SizeGuideButton } from "./SizeGuide";
import { TrustBar } from "./TrustBar";
import { IconArrow, IconClose, IconExpand, IconHeart } from "./icons";

type SizeOption = { key: string; label: string; priceDelta: number; value: string };
type Slide = { kind: "photo"; src: string } | { kind: "tee"; side: "front" | "back"; zoom?: boolean };

export function ProductBuy(props: {
  product: ProductView;
  sizes: SizeOption[];
  fabricLabel: string;
  fabricNote: string;
  styleLabel: string;
  shippingEta: string;
  shipping?: { kushtia: number; dhaka: number; outside: number; freeAbove: number };
  returnsNote: string;
  whatsapp?: string;
}) {
  const { product: p, sizes, fabricLabel, fabricNote, styleLabel, shippingEta, shipping, returnsNote, whatsapp } = props;
  const t = useT();
  const lang = useLang();
  const { add, wishlist, toggleWish, dismissAdded } = useCart();
  const router = useRouter();
  const [color, setColor] = useState(p.swatches[0]);
  const [sizeKey, setSizeKey] = useState("");
  const [qty, setQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [sizeError, setSizeError] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const buyRow = useRef<HTMLDivElement>(null);
  const sizeBlock = useRef<HTMLFieldSetElement>(null);
  const zoom = useRef<HTMLDialogElement>(null);

  // On phones, keep "Add to cart" within reach once the main button scrolls away.
  useEffect(() => {
    const el = buyRow.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hasArt = Boolean(p.art.front ?? p.art.back);
  const slides: Slide[] = [
    ...p.images.map((src): Slide => ({ kind: "photo", src })),
    ...(hasArt || p.images.length === 0
      ? ([
          { kind: "tee", side: "front" },
          { kind: "tee", side: "back" },
          { kind: "tee", side: p.art.front ? "front" : "back", zoom: true },
        ] as Slide[])
      : []),
  ];

  const size = sizes.find((s) => s.key === sizeKey);
  const unit = sumLines(priceProduct({ base: p.price, size }));
  const wished = wishlist.includes(p.id);
  const onSale = p.compareAt != null && p.compareAt > p.price;

  function addToCart() {
    if (!size || !color) {
      setSizeError(true);
      sizeBlock.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    add({
      key: `p${p.id}-${color.key}-${size.key}`,
      kind: "product",
      qty,
      name: p.name,
      productId: p.id,
      slug: p.slug,
      style: p.style,
      color: color.key,
      colorLabel: color.label,
      colorHex: color.hex,
      size: size.key,
      unitPrice: unit,
      art: p.art,
      image: p.images[0],
    });
    return true;
  }

  /** Straight to checkout, for shoppers who already know what they want. */
  function buyNow() {
    if (!addToCart()) return;
    dismissAdded();
    router.push("/checkout");
  }

  const art = p.art.front ?? p.art.back;
  const zoomBox = art ? `${art.x - art.w * 0.82} ${art.y - art.w * 0.98} ${art.w * 1.64} ${art.w * 1.97}` : "170 120 260 312";

  const render = (s: Slide, thumb = false) =>
    s.kind === "photo" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={s.src} alt={thumb ? "" : p.name} className={`h-full w-full ${thumb ? "object-cover" : "object-contain"}`} />
    ) : (
      <ProductTee style={p.style} side={s.side} color={color?.hex ?? p.hex} art={p.art} detail={!thumb} viewBox={s.zoom ? zoomBox : undefined} shadow={!s.zoom} className="h-full w-full" title={`${p.name}, ${t(color?.label ?? "")}, ${t(s.zoom ? "print detail" : s.side)}`} />
    );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      <div className="min-w-0">
        <button type="button" onClick={() => zoom.current?.showModal()} aria-label={t("Zoom image")} className="group relative block aspect-[5/6] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-white p-[4%]">
          {render(slides[slide])}
          <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-bone/90 opacity-80 transition-opacity group-hover:opacity-100"><IconExpand className="h-5 w-5" /></span>
        </button>
        <dialog
          ref={zoom}
          className="m-0 h-full max-h-none w-full max-w-none bg-ink/95 p-0 backdrop:bg-ink/80"
        >
          <div className="relative flex h-full w-full items-center justify-center p-4 md:p-10" onClick={(e) => { if (e.target === e.currentTarget) zoom.current?.close(); }}>
            <div className="h-full max-h-[92vh] w-full max-w-[92vh] bg-bone-2">{render(slides[slide])}</div>
            <button type="button" onClick={() => zoom.current?.close()} aria-label={t("Close zoom")} className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-bone text-ink"><IconClose className="h-6 w-6" /></button>
            {slides.length > 1 && (
              <>
                <button type="button" aria-label={t("Previous image")} onClick={() => setSlide((i) => (i - 1 + slides.length) % slides.length)} className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-bone text-2xl text-ink">&lsaquo;</button>
                <button type="button" aria-label={t("Next image")} onClick={() => setSlide((i) => (i + 1) % slides.length)} className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-bone text-2xl text-ink">&rsaquo;</button>
              </>
            )}
          </div>
        </dialog>
        <div className="mx-auto -mt-4 h-5 w-3/4 rounded-[50%] bg-black/35 blur-md" aria-hidden="true" />
        <div className="no-scrollbar mt-4 flex justify-center gap-2 overflow-x-auto" role="tablist" aria-label={t("Product images")}>
          {slides.map((s, i) => (
            <button key={i} role="tab" aria-selected={i === slide} aria-label={t("Image {n}", { n: i + 1 })} onClick={() => setSlide(i)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-white p-1 transition-opacity ${i === slide ? "border-leaf ring-2 ring-signal" : "border-ink/20 opacity-70 hover:opacity-100"}`}>
              {render(s, true)}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="text-sm font-medium text-muted">{p.code} · {t(styleLabel)}</p>
        <h1 className="mt-1 text-[26px] leading-tight lg:text-4xl">{p.name}</h1>
        <p className="mt-1 flex items-baseline gap-3 text-[24px] font-bold lg:text-3xl">
          <span>{t("Price")}: <span className={onSale ? "text-[#c62828]" : ""}>{formatTaka(unit)}</span></span>
          {onSale && <s className="text-base font-normal text-muted">{formatTaka(p.compareAt! + (size?.priceDelta ?? 0))}</s>}
        </p>
        <hr className="my-5 border-ink/25" />

        <fieldset className="flex items-center gap-3">
          <legend className="float-left w-28 shrink-0 text-[20px] font-semibold">{t("Colour")}:</legend>
          <div className="flex flex-wrap gap-2">
            {p.swatches.map((c) => (
              <button key={c.key} onClick={() => setColor(c)} aria-label={t(c.label)} aria-pressed={c.key === color?.key} title={t(c.label)}
                className={`rounded-md border-2 border-[#222] transition-all ${c.key === color?.key ? "h-11 w-11 shadow-[3px_4px_8px_rgba(0,0,0,0.4)]" : "h-9 w-9"}`} style={{ background: c.hex }} />
            ))}
          </div>
        </fieldset>

        <fieldset ref={sizeBlock} className="mt-5 flex scroll-mt-32 items-start gap-3">
          <legend className="float-left w-28 shrink-0 pt-1.5 text-[20px] font-semibold">{t("Size")}:</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s.key}
                onClick={() => {
                  setSizeKey(s.key);
                  setSizeError(false);
                }}
                aria-pressed={s.key === sizeKey}
                title={s.value}
                className={`h-11 min-w-12 rounded-md px-2.5 text-[16px] font-semibold transition-colors ${s.key === sizeKey ? "bg-leaf text-white" : "bg-signal hover:bg-signal-hover"}`}
              >
                {s.label}
                {s.priceDelta > 0 && <span className="ml-0.5 text-[10px] font-normal opacity-80">+{s.priceDelta}</span>}
              </button>
            ))}
          </div>
        </fieldset>
        {sizeError && <p role="alert" className="mt-2 pl-[7.75rem] text-sm font-semibold text-[#c62828]">{t("Please choose a size first.")}</p>}
        <div className="pl-[7.75rem]"><SizeGuideButton sizes={sizes} whatsapp={whatsapp} /></div>

        <div className="mt-4 flex items-center gap-3">
          <span className="w-28 shrink-0 text-[20px] font-semibold">{t("Quantity")}:</span>
          <div className="flex h-11 overflow-hidden rounded-md bg-signal text-[18px] font-semibold">
            <button aria-label={t("Decrease quantity")} onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-12">−</button>
            <span className="flex w-16 items-center justify-center bg-[#7fb571] text-white" aria-live="polite">{qty}</span>
            <button aria-label={t("Increase quantity")} onClick={() => setQty((q) => Math.min(200, q + 1))} className="w-12">+</button>
          </div>
          <button onClick={() => toggleWish(p.id)} aria-pressed={wished} aria-label={wished ? t("Remove from wishlist") : t("Add to wishlist")} className={`ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${wished ? "border-[#e3262c] text-[#e3262c]" : "border-ink/25 hover:border-ink"}`}>
            <IconHeart className="h-5 w-5" filled={wished} />
          </button>
        </div>
        <hr className="my-5 border-ink/25" />

        <div ref={buyRow} className="grid grid-cols-2 gap-4">
          <button onClick={addToCart} className="btn btn-signal text-[19px] !font-medium">{t("Add to Cart")}</button>
          <button onClick={buyNow} className="btn btn-sky text-[19px]">{t("Buy Now")}</button>
        </div>
        <p className="mt-2 text-center text-sm text-muted">{t("Total {amount} · Cash on Delivery", { amount: formatTaka(unit * qty) })}</p>

        {hasArt && <Link href={`/studio?product=${p.slug}&color=${color?.key ?? ""}`} className="group mt-4 flex items-center justify-between gap-3 rounded-xl bg-bottle px-4 py-3 text-white transition-colors hover:bg-leaf">
          <span><b>{t("Make it yours.")}</b> <span className="text-sm text-white/85">{t("Open this design in the studio and add your name.")}</span></span>
          <IconArrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>}

        <Link href="/bulk" className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-leaf/30 bg-pale px-4 py-3 text-sm transition-colors hover:border-leaf">
          <span><b>{t("Need 20+ shirts?")}</b> {t("Get a bulk quote with team pricing.")}</span>
          <IconArrow className="h-4 w-4 shrink-0 text-leaf" />
        </Link>

        <TrustBar compact />

        <h2 className="mt-10 text-[22px] font-semibold">{t("Size Chart")}:</h2>
        <table className="mt-3 w-full border-separate border-spacing-y-2 text-center text-[13px]">
          <thead>
            <tr className="outline outline-1 outline-ink/40"><th className="py-2 font-medium">{t("Size")}</th><th className="font-medium">{t("Chest")}</th><th className="font-medium">{t("Length")}</th><th className="font-medium">{t("Extra")}</th></tr>
          </thead>
          <tbody>
            {sizes.map((s) => (
              <tr key={s.key} className="outline outline-1 outline-ink/40">
                <td className="py-2 font-semibold">{s.label}</td>
                <td>{measure(s.value, "Chest")}</td>
                <td>{measure(s.value, "Length")}</td>
                <td>{s.priceDelta > 0 ? `+${formatTaka(s.priceDelta)}` : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="mt-10 text-[22px] font-semibold">{t("Product Description")}:</h2>
        <p className="mt-2 text-[14px] leading-relaxed">{p.description}</p>
        <p className="mt-3 text-[14px] font-semibold">{t("Detailed Specification")}:</p>
        <p className="text-[14px] leading-relaxed">{t(fabricLabel)}{fabricNote && `. ${t(fabricNote)}`}<br />{t(styleLabel)}</p>

        {shipping && (
          <>
            <h2 className="mt-10 text-[22px] font-semibold">{t("Delivery Options")}:</h2>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              {([["Kushtia", "কুষ্টিয়া", shipping.kushtia], ["Dhaka", "ঢাকা", shipping.dhaka], ["Other districts", "অন্যান্য জেলা", shipping.outside]] as const).map(([en, bn, fee]) => (
                <div key={en} className="rounded-xl bg-pale px-2 py-2.5">
                  <dt className="text-xs font-semibold leading-tight">{lang === "bn" ? <span className="font-bangla">{bn}</span> : <>{en}<span className="font-bangla block">{bn}</span></>}</dt>
                  <dd className="mt-1 text-lg font-bold">{formatTaka(fee)}</dd>
                </div>
              ))}
            </dl>
            <div className="font-bangla mt-3 space-y-2 text-[14px] leading-relaxed">
              <p>কুষ্টিয়ায় হোম ডেলিভারি {shipping.kushtia} টাকা, ঢাকায় {shipping.dhaka} টাকা এবং সারা বাংলাদেশে {shipping.outside} টাকা।</p>
              <p>পণ্য হাতে পেয়ে ডেলিভারিম্যানকে টাকা পরিশোধ করুন (ক্যাশ অন ডেলিভারি)।</p>
              {shipping.freeAbove > 0 && <p>{shipping.freeAbove} টাকার বেশি অর্ডারে ডেলিভারি ফ্রি।</p>}
            </div>
            <p className="mt-2 text-[13px] text-muted">{shippingEta}</p>
          </>
        )}

        <div className="mt-6 divide-y divide-ink/15 border-y border-ink/15 text-sm">
          <Detail title={t("Returns and replacement")}><p>{returnsNote}</p></Detail>
        </div>
      </div>

      <div aria-hidden={!showBar} className={`fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 border-t border-ink/15 bg-white/95 px-4 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${showBar ? "translate-y-0" : "pointer-events-none translate-y-full opacity-0"}`}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{p.name}</p>
            <p className="text-sm text-muted">{t(color?.label ?? "")}{size ? ` · ${size.label}` : ` · ${t("Choose a size")}`}</p>
          </div>
          <button onClick={addToCart} tabIndex={showBar ? 0 : -1} className="btn btn-sky shrink-0 !px-5">{t("Add")} · {formatTaka(unit * qty)}</button>
        </div>
      </div>
    </div>
  );
}

/** Pulls one measurement out of a size note such as 'Chest 40", Length 28"'. */
function measure(value: string, label: string) {
  const m = value.match(new RegExp(`${label}\\s*([\\d.]+)`, "i"));
  return m ? `${m[1]}"` : "–";
}

function Detail({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group py-3">
      <summary className="flex list-none items-center justify-between font-semibold">
        {title}
        <span className="text-lg leading-none transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="mt-2 leading-relaxed text-ink/75">{children}</div>
    </details>
  );
}
