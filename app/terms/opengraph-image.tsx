import { createOgImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "Terms of use · Linea Labs";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return createOgImage({
    eyebrow: "Terms",
    title: "The terms for using this site.",
    description: "The terms of use for the Linea Labs website and early access.",
  });
}
