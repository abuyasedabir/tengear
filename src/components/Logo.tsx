import wordmark from "@/data/wordmark.json";

/** The official TenGear mark, traced from the supplied logo. Always one colour. */
export const MARK_PATH = "M0 0h42v82h165v249h-41V124H0zM83 0h207v124h-41V41H83zM83 165h42v166H83z";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 290 331" className={className} fill="currentColor" aria-hidden="true">
      <path d={MARK_PATH} />
    </svg>
  );
}

/** TEN bold, GEAR light, as printed on the shirt hems. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={wordmark.viewBox} className={className} fill="currentColor" aria-hidden="true">
      <g transform="scale(1 -1)" dangerouslySetInnerHTML={{ __html: wordmark.body }} />
    </svg>
  );
}

const LOGO_SIZES = {
  md: { gap: "gap-2.5", mark: "h-8", word: "h-[17px]" },
  nav: { gap: "gap-2.5 lg:gap-3", mark: "h-9 lg:h-11 2xl:h-14", word: "h-[19px] lg:h-[23px] 2xl:h-[29px]" },
  lg: { gap: "gap-3.5", mark: "h-14 md:h-16", word: "h-[30px] md:h-[34px]" },
};

export function Logo({ className = "", light = false, size = "md" }: { className?: string; light?: boolean; size?: keyof typeof LOGO_SIZES }) {
  const s = LOGO_SIZES[size];
  return (
    <span className={`inline-flex items-center ${s.gap} ${light ? "text-bone" : "text-ink"} ${className}`}>
      <LogoMark className={`${s.mark} w-auto`} />
      <Wordmark className={`${s.word} w-auto`} />
    </span>
  );
}
