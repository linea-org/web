import Image from "next/image";
import type { CSSProperties } from "react";
import { Button } from "@/components/landing/button";
import { SiteHeader } from "@/components/landing/site-header";
import { ProductWindow } from "@/components/scene/product-window";
import catDay from "@/public/linea/scene/cat-day.webp";
import catNight from "@/public/linea/scene/cat-night.webp";
import canyonDay from "@/public/linea/scene/canyon-day.webp";
import canyonNight from "@/public/linea/scene/canyon-night.webp";
import { PLATFORM_URL } from "@/lib/docs";
import "./scene.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** The cat on its rock. Lids sit over the eyes so it can blink. */
function CatOnRock({ night, className }: { night: boolean; className: string }) {
  return (
    <div aria-hidden className={`scene-rock ${className}`}>
      <Image src={night ? catNight : catDay} alt="" fill sizes="560px" loading="eager" />
      <span className="scene-lid" style={{ left: "30.95%", top: "27.5%" }} />
      <span className="scene-lid" style={{ left: "43.3%", top: "27.5%" }} />
    </div>
  );
}

/**
 * The first screen on a painted canyon, in two themes with one structure. The river is the line Linea is named for.
 * The one button is the waitlist: the window below already plays the demo and has its own Replay button.
 */
export function ScenePage({ theme }: { theme: "light" | "dark" }) {
  const night = theme === "dark";

  return (
    <div id="top" className={`scene scene-${theme} relative isolate flex min-h-dvh flex-col overflow-clip`}>
      <div aria-hidden className="scene-stage absolute inset-0 -z-10 overflow-hidden">
        <div className="scene-canvas">
        <Image
          src={night ? canyonNight : canyonDay}
          alt=""
          fill
          preload
          sizes="(min-width: 1920px) 100vw, 1920px"
          className="scene-painting"
        />
        </div>
      </div>
      <div className="sticky top-0 z-40 mx-auto w-full max-w-[80rem]">
        <SiteHeader />
      </div>
      <main className="relative flex-1">
        <div className="px-5 pt-3 text-center sm:pt-5 sm:px-8 lg:pt-6">
          <p className="scene-rise text-sm font-medium tracking-tight" style={order(0)}>
            AI agent runtime
          </p>
          <h1
            className="scene-rise mt-2 font-serif text-[2rem] leading-[1.04] font-normal tracking-[-0.03em] text-balance sm:text-5xl lg:text-[3.75rem]"
            style={order(1)}
          >
            Run AI agents in production.
            <br />
            <em className="italic">Replay the step that failed.</em>
          </h1>
          <p
            className="scene-rise mx-auto mt-3 max-w-[40rem] text-base leading-6 text-balance text-(--scene-sentence) sm:text-lg sm:leading-7"
            style={order(2)}
          >
            Linea runs your agent, saves every step, and lets you rerun just the one that went wrong.
          </p>
          <div className="scene-rise mt-4 flex justify-center lg:mt-5" style={order(3)}>
            <Button href={PLATFORM_URL} externalIcon={false} className="h-10! px-4!">
              Join the waitlist
            </Button>
          </div>
        </div>
        {/* On wide screens the rock stands on the page's bottom edge, beside the window. */}
        <CatOnRock
          night={night}
          className="scene-rock-foot bottom-0 max-sm:hidden sm:-left-20 sm:w-[28rem] xl:left-auto xl:right-[max(-17rem,calc(50%-61.5rem))] xl:w-[35rem]"
        />
        <div className="relative mx-auto mt-[5.25rem] max-w-[67.5rem] px-3 pb-8 sm:mt-7 sm:px-6 sm:pb-60 xl:pb-32 xl:px-0">
          <CatOnRock
            night={night}
            className="-top-[5.15rem] right-[-5.5rem] w-[17.5rem] [clip-path:inset(0_0_54%_0)] sm:hidden"
          />
          <div className="scene-rise relative" style={{ ...order(4), "--rise": "28px" } as CSSProperties}>
            <ProductWindow />
          </div>
        </div>
      </main>
    </div>
  );
}
