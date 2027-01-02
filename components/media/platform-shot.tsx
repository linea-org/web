import { getImageProps } from "next/image";
import { pictureSet } from "@/lib/picture";
import { SHOT_SIZE } from "@/lib/shots";

export function PlatformShot({
  src,
  alt,
  eager = false,
  soon = false,
  sizes,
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
    <div className={`lp-grain lp-shot ${className}`}>
      <div className="flex h-full w-full items-center justify-center">
        {/* getImageProps keeps responsive optimization without client state. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imageProps} alt={imageAlt} className="h-auto w-full" />
      </div>
    </div>
  );
}
