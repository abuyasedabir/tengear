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
  <svg {...base} className={className}><path d="M3 8h18M3 16h18" /></svg>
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
  <svg {...base} className={className}><path d="M8 3 2.5 6.5 5 11l2-1v11h10V10l2 1 2.5-4.5L16 3c-.5 2-2 3-4 3s-3.500-1-4-3Z" /></svg>
);
export const IconType = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 7V4h14v3M12 4v16M9 20h6" /></svg>
);
export const IconUpload = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
);
export const IconShapes = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="7.500" cy="7.500" r="4.500" /><rect x="13" y="13" width="8" height="8" /><path d="M17 3l4 6.500h-8z" /></svg>
);
export const IconLayers = ({ className }: P) => (
  <svg {...base} className={className}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></svg>
);
export const IconDownload = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 4v12M7 11l5 5 5-5M4 20h16" /></svg>
);
