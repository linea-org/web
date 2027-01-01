/**
 * A full-width painting. It has its own sizes, because the site's image settings stop at 1920 pixels and a painting
 * that is stretched goes soft. `least` is the narrowest it is ever drawn, when a tall section makes it wider than the page. Phones get a picture composed for them where there is one.
 */
export function Paint({ name, widths, phone, least = 1440 }: { name: string; widths: readonly number[]; phone?: string; least?: number }) {
  const file = (size: number | string) => `/linea/scene/${name}-${size}.webp`;
  return (
    <picture>
      {phone ? <source media={`(max-width: ${phone})`} srcSet={file("phone")} /> : null}
      <img src={file(widths[0])} srcSet={widths.map((w) => `${file(w)} ${w}w`).join(", ")} sizes={`max(100vw, ${least}px)`} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

/** Thin clouds that cross a painted sky very slowly. */
export function Clouds({ dusk = false }: { dusk?: boolean }) {
  return <i aria-hidden className="scene-clouds" data-dusk={dusk} />;
}
