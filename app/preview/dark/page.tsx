import type { Metadata, Viewport } from "next";
import { ScenePage } from "@/components/scene/scene-page";

/** A design preview of the home page's first screen. Not in the sitemap, not indexed, not tracked. */
export const metadata: Metadata = {
  title: "First screen, dark",
  alternates: { canonical: null },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = { themeColor: "#0a0b10", colorScheme: "dark" };

export default function DarkPreview() {
  return <ScenePage theme="dark" />;
}
