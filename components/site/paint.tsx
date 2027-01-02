/**
 * A full-width painting. It has its own sizes, because the site's image settings stop at 1920 pixels and a painting
 * that is stretched goes soft. `least` is the narrowest it is ever drawn, when a tall section makes it wider than the
 * page. Phones get a picture composed for them. Like every picture in the scenery it is out of the pointer's reach
 * (`.scenery`), so a right click, a drag or a long press lands on the page and not on a file to save.
 */
export function Paint({ name, widths, phone, least, first = false }: { name: string; widths: readonly number[]; phone: string; least: number; first?: boolean }) {
  const file = (size: number | string) => `/linea/scene/${name}-${size}.avif`;
  return (
    <picture>
      <source media={`(max-width: ${phone})`} srcSet={file("phone")} />
      <img
        src={file(widths[0])}
        srcSet={widths.map((w) => `${file(w)} ${w}w`).join(", ")}
        sizes={`max(100vw, ${least}px)`}
        alt=""
        draggable={false}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}

/** Thin clouds that cross a painted sky very slowly. */
export function Clouds({ dusk = false }: { dusk?: boolean }) {
  return <i aria-hidden className="scene-clouds" data-dusk={dusk} />;
}
