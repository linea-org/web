import { createOgImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "Contact · Linea Labs";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return createOgImage({
    eyebrow: "Contact",
    title: "Talk to the people building Linea.",
    description: "One address reaches the whole team at Linea Labs.",
  });
}
