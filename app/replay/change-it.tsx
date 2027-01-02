"use client";

import { useEffect, useRef, useState } from "react";
import { openAt, Screen } from "@/components/product/tiles";
import { Details } from "@/components/scene/console";
import { FIRST } from "@/components/scene/runs";
import { FIXED_PROMPT, lettersAt, PROMPT } from "@/components/scene/story";

const AT = { select: 600, type: 1000, typed: 2600 } as const;

/** The step's prompt, rewritten once when it comes into view. It is the new prompt before that too, so it is whole without a script or with reduced motion. */
export function ChangeIt() {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState<number>(AT.typed);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < window.innerHeight) return;
    let frame = requestAnimationFrame(() => setT(0));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let last = 0;
        let now = 0;
        const tick = (time: number) => {
          // A long gap means the page was asleep: carry on from where it was.
          now += last ? Math.min(time - last, 64) : 0;
          last = time;
          setT(Math.min(now, AT.typed));
          if (now < AT.typed) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const words = t < AT.type ? PROMPT : FIXED_PROMPT.slice(0, lettersAt(t, AT.type, AT.typed, FIXED_PROMPT));
  const view = openAt(FIRST, "review", { editor: { words, selected: t >= AT.select && t < AT.type, sending: false } });
  return (
    <div ref={box} className="grid">
      <Screen className="replay-edit">{view.open ? <Details step={view.open} view={view} bare /> : null}</Screen>
    </div>
  );
}
