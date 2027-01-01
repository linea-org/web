"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const SCENES = {
  crash: dynamic(() => import("@/components/scene/crash"), { ssr: false }),
  approval: dynamic(() => import("@/components/scene/approval"), { ssr: false }),
  memory: dynamic(() => import("@/components/scene/memory"), { ssr: false }),
};

/**
 * A demo below the first screen. It loads shortly before it scrolls into view, into a box that already has its size.
 * People who cannot see it get `says` instead.
 */
export function Later({ scene, says }: { scene: keyof typeof SCENES; says: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const Scene = SCENES[scene];

  useEffect(() => {
    if (!box.current || near) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "1200px 0px" });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [near]);

  return (
    <div ref={box} data-arrive="" className={`later ${scene}-later`}>
      <p className="sr-only">{says}</p>
      {near ? <Scene /> : null}
    </div>
  );
}
