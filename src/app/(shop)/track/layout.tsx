import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Check where your TenGear order is with your order number and phone number.",
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
