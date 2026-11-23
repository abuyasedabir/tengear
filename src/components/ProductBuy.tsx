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
import { IconArrow, IconCheck, IconClose, IconExpand, IconHeart, IconWhatsApp } from "./icons";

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
  /** Public address of the site, for share links. */
  siteUrl?: string;
}) {
  const { product: p, sizes, fabricLabel, fabricNote, styleLabel, shippingEta, shipping, returnsNote, whatsapp, siteUrl = "" } = props;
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
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<"details" | "sizes" | "delivery" | "returns">("details");
  const swipeX = useRef<number | null>(null);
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

  const go = (step: number) => setSlide((i) => (i + step + slides.length) % slides.length);

  /** Share this product: the phone's own share sheet when there is one, else copy the link. */
  async function shareLink(kind: "native" | "copy") {
    const url = window.location.href.split("#")[0];
    if (kind === "native" && navigator.share) {
      try {
        await navigator.share({ title: p.name, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  }

  const render = (s: Slide, thumb = false) =>
    s.kind === "photo" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={s.src} alt={thumb ? "" : p.name} className={`h-full w-full ${thumb ? "object-cover" : "object-contain"}`} />
    ) : (
      <ProductTee style={p.style} side={s.side} color={color?.hex ?? p.hex} art={p.art} detail={!thumb} viewBox={s.zoom ? zoomBox : undefined} shadow={!s.zoom} className="h-full w-full" title={`${p.name}, ${t(color?.label ?? "")}, ${t(s.zoom ? "print detail" : s.side)}`} />
    );

  return (
    <div className="space-y-10 md:space-y-12">
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div
          className="group/gallery relative"
          onPointerDown={(e) => { if (e.pointerType !== "mouse") swipeX.current = e.clientX; }}
          onPointerUp={(e) => {
            const start = swipeX.current;
            swipeX.current = null;
            if (start == null || slides.length < 2) return;
            const dx = e.clientX - start;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          <button type="button" onClick={() => zoom.current?.showModal()} aria-label={t("Zoom image")} className="group relative block aspect-[5/6] w-full cursor-zoom-in touch-pan-y overflow-hidden rounded-2xl bg-white p-[4%]">
            {render(slides[slide])}
            <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-bone/90 opacity-80 transition-opacity group-hover:opacity-100"><IconExpand className="h-5 w-5" /></span>
          </button>
          {slides.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label={t("Previous image")} className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-ink shadow-[0_4px_14px_rgb(0_0_0/0.15)] transition-all hover:bg-white lg:opacity-0 lg:group-hover/gallery:opacity-100">&lsaquo;</button>
              <button type="button" onClick={() => go(1)} aria-label={t("Next image")} className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-ink shadow-[0_4px_14px_rgb(0_0_0/0.15)] transition-all hover:bg-white lg:opacity-0 lg:group-hover/gallery:opacity-100">&rsaquo;</button>
              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white" aria-hidden="true">{slide + 1} / {slides.length}</span>
            </>
          )}
        </div>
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

      <div className="min-w-0">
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
                className={`rounded-md border-2 border-[#222] transition-all ${c.key === color?.key ? "h-11 w-11 shadow-[3px_4px_8px_rgba(0,0,0,0.4)]" : "h-9 w-9 hover:scale-110"}`} style={{ background: c.hex }} />
            ))}
            {color && <span className="self-center pl-1 text-[15px] font-medium text-muted">{t(color.label)}</span>}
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

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-muted">{t("Share")}:</span>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${p.name} · ${formatTaka(p.price)}\n${siteUrl}/product/${p.slug}`)}`}
            target="_blank"
            rel="noopener"
            aria-label={t("Share on WhatsApp")}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25d366] text-white transition-transform hover:-translate-y-0.5"
          >
            <IconWhatsApp className="h-[18px] w-[18px]" />
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${siteUrl}/product/${p.slug}`)}`}
            target="_blank"
            rel="noopener"
            aria-label={t("Share on Facebook")}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877f2] text-white transition-transform hover:-translate-y-0.5"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3A21 21 0 0 0 14.4 4c-2.3 0-3.9 1.4-3.9 4v2.5H8v3h2.5V21h3Z" /></svg>
          </a>
          <button type="button" onClick={() => shareLink("copy")} className="flex h-9 items-center gap-1.5 rounded-full border border-ink/20 px-3.5 text-sm font-semibold transition-colors hover:border-leaf hover:text-leaf">
            {copied ? <><IconCheck className="h-4 w-4 text-leaf" />{t("Link copied")}</> : t("Copy link")}
          </button>
          <button type="button" onClick={() => shareLink("native")} className="flex h-9 items-center rounded-full border border-ink/20 px-3.5 text-sm font-semibold transition-colors hover:border-leaf hover:text-leaf md:hidden">
            {t("More")}
          </button>
        </div>

        {hasArt && <Link href={`/studio?product=${p.slug}&color=${color?.key ?? ""}`} className="group mt-4 flex items-center justify-between gap-3 rounded-xl bg-bottle px-4 py-3 text-white transition-colors hover:bg-leaf">
          <span><b>{t("Make it yours.")}</b> <span className="text-sm text-white/85">{t("Open this design in the studio and add your name.")}</span></span>
          <IconArrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>}

        <Link href="/bulk" className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-leaf/30 bg-pale px-4 py-3 text-sm transition-colors hover:border-leaf">
          <span><b>{t("Need 20+ shirts?")}</b> {t("Get a bulk quote with team pricing.")}</span>
          <IconArrow className="h-4 w-4 shrink-0 text-leaf" />
        </Link>

        <TrustBar compact />

      </div>


    </div>

      {/* Details, sizes, delivery and returns as tabs, full width under the gallery and buy box */}
      <section aria-label={t("Product details")}>
        <div role="tablist" aria-label={t("Product details")} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-ink/15">
          {([["details", t("Description")], ["sizes", t("Size Chart")], ["delivery", t("Delivery")], ["returns", t("Returns")]] as const).map(([key, label]) => (
            <button
              key={key}
              role="tab"
              type="button"
              id={`tab-${key}`}
              aria-selected={tab === key}
              aria-controls={`panel-${key}`}
              onClick={() => setTab(key)}
              className={`relative shrink-0 px-4 py-3 text-[15.5px] font-semibold transition-colors md:px-6 md:text-[17px] ${tab === key ? "text-leaf" : "text-muted hover:text-ink"}`}
            >
              {label}
              <span aria-hidden="true" className={`absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-leaf transition-transform duration-200 ${tab === key ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="max-w-3xl py-6 text-[15px] leading-relaxed">
          {tab === "details" && (
            <>
              <p>{p.description}</p>
              <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {[[t("Product code"), p.code], [t("Style"), t(styleLabel)], [t("Fabric"), `${t(fabricLabel)}${fabricNote ? `. ${t(fabricNote)}` : ""}`], [t("Colours"), p.swatches.map((c) => t(c.label)).join(", ")]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-bone-2 px-4 py-3">
                    <dt className="text-[13px] font-semibold text-muted">{k}</dt>
                    <dd className="mt-0.5 font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {tab === "sizes" && (
            <>
              <table className="w-full overflow-hidden rounded-xl text-center text-[14px]">
                <thead className="bg-leaf text-white">
                  <tr><th className="py-2.5 font-semibold">{t("Size")}</th><th className="font-semibold">{t("Chest")}</th><th className="font-semibold">{t("Length")}</th><th className="font-semibold">{t("Extra")}</th></tr>
                </thead>
                <tbody className="divide-y divide-ink/10 bg-bone-2">
                  {sizes.map((s) => (
                    <tr key={s.key} className={s.key === sizeKey ? "bg-pale font-semibold" : ""}>
                      <td className="py-2.5 font-semibold">{s.label}</td>
                      <td>{measure(s.value, "Chest")}</td>
                      <td>{measure(s.value, "Length")}</td>
                      <td>{s.priceDelta > 0 ? `+${formatTaka(s.priceDelta)}` : "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3"><SizeGuideButton sizes={sizes} whatsapp={whatsapp} /></div>
            </>
          )}

          {tab === "delivery" && shipping && (
            <>
              <dl className="grid grid-cols-3 gap-2 text-center">
                {([["Kushtia", "কুষ্টিয়া", shipping.kushtia], ["Dhaka", "ঢাকা", shipping.dhaka], ["Other districts", "অন্যান্য জেলা", shipping.outside]] as const).map(([en, bn, fee]) => (
                  <div key={en} className="rounded-xl bg-pale px-2 py-3">
                    <dt className="text-xs font-semibold leading-tight">{lang === "bn" ? <span className="font-bangla">{bn}</span> : en}</dt>
                    <dd className="mt-1 text-lg font-bold">{formatTaka(fee)}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-4 space-y-1.5">
                <li>{t("Pay the delivery person when your order arrives (Cash on Delivery).")}</li>
                {shipping.freeAbove > 0 && <li>{t("Free delivery on orders over {amount}.", { amount: formatTaka(shipping.freeAbove) })}</li>}
                <li className="text-muted">{shippingEta}</li>
              </ul>
            </>
          )}

          {tab === "returns" && <p>{returnsNote}</p>}
        </div>
      </section>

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
