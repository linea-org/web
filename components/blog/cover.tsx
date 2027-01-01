import { PlatformShot } from "@/components/media/platform-shot";

/** A post's picture, in the same frame wherever it is shown. Decorative unless it has its own words. */
export function Cover({ src, alt = "", sizes, eager = false, className = "" }: { src: string; alt?: string; sizes: string; eager?: boolean; className?: string }) {
  return (
    <div className={`cover ${className}`}>
      <PlatformShot src={src} alt={alt} sizes={sizes} eager={eager} />
    </div>
  );
}
