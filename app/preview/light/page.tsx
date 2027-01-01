import type { Metadata, Viewport } from "next";
import { ScenePage } from "@/components/scene/scene-page";

/** A design preview of the home page's first screen. Not in the sitemap, not indexed, not tracked. */
export const metadata: Metadata = {
  title: "First screen, light",
  alternates: { canonical: null },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = { themeColor: "#f6efe2", colorScheme: "light" };

export default function LightPreview() {
  return <ScenePage theme="light" />;
}
