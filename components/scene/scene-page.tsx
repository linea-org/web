import Image from "next/image";
import type { CSSProperties } from "react";
import { Button } from "@/components/landing/button";
import { Search } from "@/components/landing/search";
import { Arrivals } from "@/components/scene/arrivals";
import { Desktop } from "@/components/scene/desktop";
import { Clouds } from "@/components/scene/paint";
import { SceneFooter } from "@/components/scene/scene-footer";
import { SceneHeader } from "@/components/scene/scene-header";
import { Sections } from "@/components/scene/sections";
import { PLATFORM_URL } from "@/lib/docs";
import { listPosts } from "@/lib/blog";
import { getSearchEntries } from "@/lib/search-entries";
import canyon from "@/public/linea/scene/canyon-day.webp";
import "./scene.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The first screen: words on plain paper, which melts into a painted canyon. A computer with Linea running on it stands
 * there on a shelf of rock. The one button is the waitlist, because the console below already plays by itself. The
 * sections under it follow the same landscape through the day.
 */
export async function ScenePage() {
  const covers = Object.fromEntries((await listPosts()).map(({ slug, image }) => [`/blog/${slug}`, image]));
  return (
    <div id="top" className="scene scene-light relative isolate flex min-h-dvh flex-col overflow-clip">
      <SceneHeader search={<Search entries={await getSearchEntries()} />} covers={covers} />
      <main className="relative">
        <div className="scene-words px-5 text-center sm:px-8">
          <p className="scene-rise scene-eyebrow text-sm leading-5 font-medium tracking-tight" style={order(0)}>
            AI agent runtime
          </p>
          <h1 className="scene-rise font-serif leading-[1.04] font-normal tracking-[-0.03em] text-balance" style={{ ...order(1), "--from": 1 } as CSSProperties}>
            Run AI agents in production.
            <br />
            <em className="italic">Replay the step that failed.</em>
          </h1>
          <p
            className="scene-rise scene-sentence mx-auto max-w-[24rem] text-base leading-6 text-balance sm:max-w-none text-(--scene-sentence) sm:text-lg sm:leading-7"
            style={order(2)}
          >
            Linea runs your agent, saves every step, and lets you rerun just the one that went wrong.
          </p>
          <div data-main-cta className="scene-rise scene-button flex justify-center" style={order(3)}>
            <Button href={PLATFORM_URL} externalIcon={false} className="h-10! px-4!">
              Join the waitlist
            </Button>
          </div>
        </div>
        <div className="scene-desk">
          <div aria-hidden className="scene-canyon">
            <Image src={canyon} alt="" fill preload sizes="(min-width: 40rem) max(100vw, 1500px), 480px" />
            <Clouds />
          </div>
          <Desktop />
        </div>
        <Sections />
      </main>
      <SceneFooter />
      <Arrivals />
    </div>
  );
}
