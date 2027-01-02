import { preconnect } from "react-dom";
import { PlatformShot } from "@/components/media/platform-shot";

type CoverProps = {
  src: string;
  /** The picture in a few pixels, which fills the frame until the picture is there. */
  blur: string;
  alt?: string;
  sizes: string;
  /** In view when the page opens. */
  eager?: boolean;
  /** Fetched with the page, after everything that is in view. */
  soon?: boolean;
  className?: string;
};

/** A post's picture, in the same frame wherever it is shown. Decorative unless it has its own words. */
export function Cover({ src, blur, alt = "", sizes, eager = false, soon = false, className = "" }: CoverProps) {
  preconnect("https://cdn.sanity.io");
  return (
    <div className={`cover ${className}`} style={blur ? { backgroundImage: `url("${blur}")` } : undefined}>
      <PlatformShot src={src} alt={alt} sizes={sizes} eager={eager} soon={soon} />
    </div>
  );
}
