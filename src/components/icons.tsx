type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, viewBox: "0 0 24 24", "aria-hidden": true } as const;

export const IconBag = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 11V6a3 3 0 0 1 6 0v5" /></svg>
);
export const IconHeart = ({ className, filled }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? "currentColor" : "none"}><path d="M12 20.5C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 9 1.9c0 3-2 6.5-9 12Z" /></svg>
);
export const IconSearch = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></svg>
);
export const IconMenu = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 6h18M3 12h18M3 18h18" /></svg>
);
export const IconClose = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 5l14 14M19 5 5 19" /></svg>
);
export const IconArrow = ({ className = "arrow h-4 w-4" }: P) => (
  <svg {...base} className={className}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const IconCheck = ({ className }: P) => (
  <svg {...base} strokeWidth={2.4} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const IconStar = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="m12 2 3 6.9 7.4.7-5.6 4.9 1.7 7.3L12 17.9 5.5 21.8l1.7-7.3L1.6 9.6 9 8.9z" /></svg>
);
export const IconTrash = ({ className }: P) => (
  <svg {...base} className={className}><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13" /></svg>
);
export const IconUndo = ({ className }: P) => (
  <svg {...base} className={className}><path d="M8 5 3.5 9.5 8 14" /><path d="M4 9.5h10a6 6 0 0 1 0 12h-3" /></svg>
);
export const IconRedo = ({ className }: P) => (
  <svg {...base} className={className}><path d="m16 5 4.5 4.5L16 14" /><path d="M20 9.5H10a6 6 0 0 0 0 12h3" /></svg>
);
export const IconShirt = ({ className }: P) => (
  <svg {...base} className={className}><path d="M8 3 2.5 6.5 5 11l2-1v11h10V10l2 1 2.5-4.5L16 3c-.5 2-2 3-4 3s-3.5-1-4-3Z" /></svg>
);
export const IconType = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 7V4h14v3M12 4v16M9 20h6" /></svg>
);
export const IconUpload = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
);
export const IconShapes = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="7.5" cy="7.5" r="4.5" /><rect x="13" y="13" width="8" height="8" /><path d="M17 3l4 6.5h-8z" /></svg>
);
export const IconLayers = ({ className }: P) => (
  <svg {...base} className={className}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></svg>
);
export const IconDownload = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 4v12M7 11l5 5 5-5M4 20h16" /></svg>
);
export const IconCash = ({ className }: P) => (
  <svg {...base} className={className}><rect x="2.5" y="6" width="19" height="12" rx="1.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" /></svg>
);
export const IconTruck = ({ className }: P) => (
  <svg {...base} className={className}><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
);
export const IconSwap = ({ className }: P) => (
  <svg {...base} className={className}><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" /></svg>
);
export const IconEye = ({ className }: P) => (
  <svg {...base} className={className}><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const IconRuler = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 15.5 15.5 3 21 8.5 8.5 21z" /><path d="m7 11.5 2 2M10 8.5l1.5 1.5M13 5.5l2 2M7.5 14l1 1" /></svg>
);
export const IconExpand = ({ className }: P) => (
  <svg {...base} className={className}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
);
export const IconWhatsApp = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.300-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
);
export const IconHome = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6.5h-5V21h-5a1 1 0 0 1-1-1v-9.5Z" /></svg>
);
export const IconGrid = ({ className }: P) => (
  <svg {...base} className={className}><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" /></svg>
);
export const IconSparkle = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></svg>
);
export const IconZoom = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" /></svg>
);
export const IconFlip = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 3v18" strokeDasharray="2 2" /><path d="M9 7 3 17h6zM15 7l6 10h-6z" /></svg>
);
