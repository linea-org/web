import Image from "next/image";

/** The Linea cat. Its eyes are drawn over the picture, so it can look about and blink. */
export function Cat({ late = false }: { late?: boolean }) {
  return (
    <>
      <Image src={`/linea/scene/${late ? "cat-dusk" : "cat"}.avif`} alt="" fill unoptimized draggable={false} loading={late ? "lazy" : "eager"} />
      {(["left", "right"] as const).map((side) => (
        <span key={side} className="cat-eye" data-side={side} data-late={late}>
          <i className="cat-iris" />
          <i className="cat-lid" />
        </span>
      ))}
    </>
  );
}
