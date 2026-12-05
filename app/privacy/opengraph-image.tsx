import { createOgImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "Privacy policy · Linea Labs";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return createOgImage({
    eyebrow: "Privacy",
    title: "What this site collects, and why.",
    description: "The privacy policy for the Linea Labs website.",
  });
}
