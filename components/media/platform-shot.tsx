import { getImageProps } from "next/image";
import { pictureSet } from "@/lib/picture";
import { SHOT_SIZE } from "@/lib/shots";

export type ShotTone = "neutral" | "warm" | "cool";

const TONE_CLASS: Record<ShotTone, string> = {
  neutral: "",
  warm: "lp-shot-warm",
  cool: "lp-shot-cool",
};

export function PlatformShot({
  src,
  alt,
  eager = false,
  soon = false,
  sizes,
  fill = false,
  fit = "contain",
  tone = "neutral",
  className = "",
  width = SHOT_SIZE.width,
  height = SHOT_SIZE.height,
}: {
  src: string;
  alt: string;
  /** The image's own pixel size when it is not a 1627 x 967 console shot, so its space is reserved. */
  width?: number;
  height?: number;
  eager?: boolean;
  /** Fetched without waiting for the reader to scroll near it, but after everything else. */
  soon?: boolean;
  sizes?: string;
  fill?: boolean;
  /** With `fill`: letterbox the whole shot, or crop it to cover the frame from the top-left. */
  fit?: "contain" | "cover";
  tone?: ShotTone;
  className?: string;
}) {
  const { props } = getImageProps({
    src,
    alt,
    width,
    height,
    sizes,
    quality: 70,
    loading: eager || soon ? "eager" : "lazy",
    fetchPriority: eager ? "high" : soon ? "low" : undefined,
  });
  // The blog's library makes the sizes itself. Going through the site's own image server would fetch each picture twice.
  const { alt: imageAlt, ...imageProps } = { ...props, ...pictureSet(src) };

  return (
    <div
      // `.lp-grain` sets position: relative (for its ::after), which beat `absolute inset-0`;
      // fill by size instead, so the shot really covers its frame.
      className={`lp-grain lp-shot ${TONE_CLASS[tone]} ${fill ? "h-full w-full" : ""} ${className}`}
    >
      <div className="flex h-full w-full items-center justify-center">
        {/* getImageProps keeps responsive optimization without client state. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...imageProps}
          alt={imageAlt}
          className={
            !fill
              ? "h-auto w-full"
              : fit === "cover"
                ? "h-full w-full object-cover object-left-top"
                : "max-h-full w-auto max-w-full object-contain"
          }
        />
      </div>
    </div>
  );
}
