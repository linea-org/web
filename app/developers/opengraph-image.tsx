import { createOgImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "Developers · Linea Labs";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return createOgImage({
    eyebrow: "Developers",
    title: "Build on the Linea API.",
    description: "The API description, documentation, SDK and source for Linea.",
  });
}
