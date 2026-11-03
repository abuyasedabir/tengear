import { ImageResponse } from "next/og";
import { MARK_PATH } from "@/components/Logo";

export const alt = "TenGear: custom T-shirts, designed by you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#0f0f0f", padding: 80, color: "#f2f0e9" }}>
      <svg width="220" height="251" viewBox="0 0 290 331"><path d={MARK_PATH} fill="#ffffff" /></svg>
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 70 }}>
        <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: 2 }}>TENGEAR</div>
        <div style={{ fontSize: 40, marginTop: 16, maxWidth: 720 }}>Because you&apos;re the main character.</div>
        <div style={{ fontSize: 28, marginTop: 14, color: "#FF6A1A" }}>Design your own T-shirt. www.tengear.shop</div>
      </div>
    </div>,
    size,
  );
}
