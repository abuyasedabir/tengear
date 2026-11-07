"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatTaka } from "@/lib/bd";
import { useCart } from "@/lib/cart";
import { priceProduct, sumLines } from "@/lib/pricing";
import type { ProductView } from "@/lib/store";
import { ProductTee } from "./Tee";
import { SizeGuideButton } from "./SizeGuide";
import { TrustBar } from "./TrustBar";
import { IconArrow, IconClose, IconExpand, IconHeart, IconTruck } from "./icons";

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
      <ProductTee style={p.style} side={s.side} color={color?.hex ?? p.hex} art={p.art} detail={!thumb} viewBox={s.zoom ? zoomBox : undefined} shadow={!s.zoom} className="h-full w-full" title={`${p.name}, ${color?.label}, ${s.zoom ? "print detail" : s.side}`} />
    );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      <div className="min-w-0">
        <button type="button" onClick={() => zoom.current?.showModal()} aria-label="Zoom image" className="group relative block aspect-[5/6] w-full cursor-zoom-in overflow-hidden bg-bone-2 p-[4%]">
          {render(slides[slide])}
          <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-bone/90 opacity-80 transition-opacity group-hover:opacity-100"><IconExpand className="h-5 w-5" /></span>
        </button>
        <dialog
          ref={zoom}
          className="m-0 h-full max-h-none w-full max-w-none bg-ink/95 p-0 backdrop:bg-ink/80"
        >
          <div className="relative flex h-full w-full items-center justify-center p-4 md:p-10" onClick={(e) => { if (e.target === e.currentTarget) zoom.current?.close(); }}>
            <div className="h-full max-h-[92vh] w-full max-w-[92vh] bg-bone-2">{render(slides[slide])}</div>
            <button type="button" onClick={() => zoom.current?.close()} aria-label="Close zoom" className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-bone text-ink"><IconClose className="h-6 w-6" /></button>
            {slides.length > 1 && (
              <>
                <button type="button" aria-label="Previous image" onClick={() => setSlide((i) => (i - 1 + slides.length) % slides.length)} className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-bone text-2xl text-ink">&lsaquo;</button>
                <button type="button" aria-label="Next image" onClick={() => setSlide((i) => (i + 1) % slides.length)} className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-bone text-2xl text-ink">&rsaquo;</button>
              </>
            )}
          </div>
        </dialog>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto" role="tablist" aria-label="Product images">
          {slides.map((s, i) => (
            <button key={i} role="tab" aria-selected={i === slide} aria-label={`Image ${i + 1}`} onClick={() => setSlide(i)} className={`h-24 w-20 shrink-0 bg-bone-2 p-1 transition-opacity ${i === slide ? "outline-2 outline-ink" : "opacity-70 hover:opacity-100"}`}>
              {render(s, true)}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="spec text-muted">{p.code} · {styleLabel}</p>
        <h1 className="display mt-2 text-[clamp(3rem,6vw,5.5rem)]">{p.name}</h1>
        <p className="mt-4 flex items-baseline gap-3 text-2xl font-bold">
          <span className={onSale ? "text-signal-2" : ""}>{formatTaka(unit)}</span>
          {onSale && <s className="text-base font-normal text-muted">{formatTaka(p.compareAt! + (size?.priceDelta ?? 0))}</s>}
        </p>
        <p className="mt-4 max-w-lg leading-relaxed text-ink/80">{p.description}</p>

        <fieldset className="mt-7">
          <legend className="text-sm font-bold">Colour: <span className="font-normal">{color?.label}</span></legend>
          <div className="mt-2 flex flex-wrap gap-1">
            {p.swatches.map((c) => (
              <button key={c.key} onClick={() => setColor(c)} aria-label={c.label} aria-pressed={c.key === color?.key} className="flex h-11 w-11 items-center justify-center">
                <span className={`block h-8 w-8 rounded-full border border-ink/25 transition-transform hover:scale-110 ${c.key === color?.key ? "ring-2 ring-ink ring-offset-2 ring-offset-bone" : ""}`} style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset ref={sizeBlock} className="mt-5 scroll-mt-32">
          <legend className="flex w-full items-center justify-between text-sm font-bold">
            <span>Size{size ? <span className="font-normal">: {size.label} ({size.value})</span> : ""}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sizes.map((s) => (
              <button
                key={s.key}
                onClick={() => {
                  setSizeKey(s.key);
                  setSizeError(false);
                }}
                aria-pressed={s.key === sizeKey}
                className={`h-12 min-w-14 border px-3 font-semibold transition-colors ${s.key === sizeKey ? "border-ink bg-ink text-bone" : "border-ink/25 hover:border-ink"}`}
              >
                {s.label}
                {s.priceDelta > 0 && <span className="ml-1 text-[10px] font-normal opacity-70">+{s.priceDelta}</span>}
              </button>
            ))}
          </div>
          {sizeError && <p role="alert" className="mt-2 text-sm font-semibold text-signal-2">Please choose a size first.</p>}
          <SizeGuideButton sizes={sizes} whatsapp={whatsapp} />
        </fieldset>

        <div ref={buyRow} className="mt-6 flex gap-2">
          <div className="flex h-12 items-center border border-ink/25">
            <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-10 text-lg">−</button>
            <span className="w-7 text-center font-semibold" aria-live="polite">{qty}</span>
            <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(200, q + 1))} className="h-full w-10 text-lg">+</button>
          </div>
          <button onClick={addToCart} className="btn btn-signal flex-1">Add to cart · {formatTaka(unit * qty)}</button>
          <button onClick={() => toggleWish(p.id)} aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} className={`flex h-12 w-12 shrink-0 items-center justify-center border transition-colors ${wished ? "border-signal text-signal" : "border-ink/25 hover:border-ink"}`}>
            <IconHeart className="h-5 w-5" filled={wished} />
          </button>
        </div>
        <button onClick={buyNow} className="btn btn-ink mt-2 w-full">Buy now · Cash on Delivery</button>

        {hasArt && <Link href={`/studio?product=${p.slug}&color=${color?.key ?? ""}`} className="group mt-3 flex items-center justify-between gap-3 bg-bottle px-4 py-3 text-bone transition-colors hover:bg-ink">
          <span><b>Make it yours.</b> <span className="text-sm text-bone/80">Open this design in the studio and add your name.</span></span>
          <IconArrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>}

        <TrustBar compact />

        {shipping && (
          <div className="mt-5 rounded-2xl bg-bone-2 p-4">
            <p className="flex items-center gap-2 font-bold"><IconTruck className="h-5 w-5" /> Delivery charge <span className="font-bangla text-sm font-semibold text-muted">· ডেলিভারি চার্জ</span></p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              {([["Kushtia", "কুষ্টিয়া", shipping.kushtia], ["Dhaka", "ঢাকা", shipping.dhaka], ["Other districts", "অন্যান্য জেলা", shipping.outside]] as const).map(([en, bn, fee]) => (
                <div key={en} className="rounded-xl bg-bone px-2 py-2.5">
                  <dt className="text-xs font-semibold leading-tight text-muted">{en}<span className="font-bangla block">{bn}</span></dt>
                  <dd className="mt-1 text-lg font-bold">{formatTaka(fee)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-muted">
              {shipping.freeAbove > 0 && <>Free delivery on orders over {formatTaka(shipping.freeAbove)}. </>}
              Pay cash to the delivery person when your parcel arrives. <span className="font-bangla">পণ্য হাতে পেয়ে টাকা দিন।</span>
            </p>
          </div>
        )}

        <div className="mt-6 divide-y divide-ink/15 border-y border-ink/15 text-sm">
          <Detail title="Fabric and fit" open>
            <p><b>{fabricLabel}</b>{fabricNote && `. ${fabricNote}`}</p>
          </Detail>
          <Detail title="Delivery"><p>{shippingEta} Cash on Delivery is available in all 64 districts.</p></Detail>
          <Detail title="Returns"><p>{returnsNote}</p></Detail>
        </div>
      </div>

      <div aria-hidden={!showBar} className={`fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-40 border-t border-ink/15 bg-bone/95 px-4 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${showBar ? "translate-y-0" : "pointer-events-none translate-y-full opacity-0"}`}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{p.name}</p>
            <p className="text-sm text-muted">{color?.label}{size ? ` · ${size.label}` : " · Choose a size"}</p>
          </div>
          <button onClick={addToCart} tabIndex={showBar ? 0 : -1} className="btn btn-signal shrink-0 !px-5">Add · {formatTaka(unit * qty)}</button>
        </div>
      </div>
    </div>
  );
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
