import type { Metadata } from "next";
import { ScenePage } from "@/components/scene/scene-page";

/** The home page at the address it was designed at. Not in the sitemap, not indexed, not tracked. */
export const metadata: Metadata = {
  title: "Home page, light",
  alternates: { canonical: null },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function LightPreview() {
  return <ScenePage />;
}
