"use client";

import { useEffect } from "react";

/**
 * Lets each `data-arrive` element below the window arrive softly, once, when it is reached. They are hidden only from
 * here, so without scripts, or with reduced motion, everything is simply there.
 */
export function Arrivals() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-arrive]")].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    const arrive = (el: Element) => el.setAttribute("data-arrive", "done");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          arrive(target);
          observer.unobserve(target);
        }
      },
      // Everything above counts too: a fast scroll may have gone straight past it.
      { rootMargin: "100000px 0px -12% 0px" },
    );
    for (const el of waiting) {
      el.setAttribute("data-arrive", "wait");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      waiting.forEach(arrive);
    };
  }, []);

  return null;
}
