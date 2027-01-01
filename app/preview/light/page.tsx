import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { ScenePage } from "@/components/scene/scene-page";

/** The typeface of the iPhone app in the picture. */
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });

/** A design preview of the home page's first screen. Not in the sitemap, not indexed, not tracked. */
export const metadata: Metadata = {
  title: "First screen, light",
  alternates: { canonical: null },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = { themeColor: "#f6efe2", colorScheme: "light" };

export default function LightPreview() {
  return (
    <div className={dmSans.variable}>
      <ScenePage />
    </div>
  );
}
