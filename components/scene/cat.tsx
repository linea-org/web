import Image from "next/image";
import day from "@/public/linea/scene/cat.webp";
import dusk from "@/public/linea/scene/cat-dusk.webp";

/** The Linea cat. Its eyes are drawn over the picture, so it can look about and blink. */
export function Cat({ late = false, sizes }: { late?: boolean; sizes: string }) {
  return (
    <>
      <Image src={late ? dusk : day} alt="" fill sizes={sizes} loading={late ? "lazy" : "eager"} />
      {(["left", "right"] as const).map((side) => (
        <span key={side} className="cat-eye" data-side={side} data-late={late}>
          <i className="cat-iris" />
          <i className="cat-lid" />
        </span>
      ))}
    </>
  );
}
