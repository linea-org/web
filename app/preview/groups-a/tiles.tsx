"use client";

import { useEffect, useRef, useState } from "react";
import { Details, Trace } from "@/components/scene/console";
import { FIRST, REPLAYED, RUNS } from "@/components/scene/runs";
import { FIXED_PROMPT, lettersAt, PROMPT, type RunView } from "@/components/scene/story";
import "./page.css";

/** When each thing happens, in milliseconds. It plays once, when the tiles come into view, and stays on its last picture. */
const AT = { select: 700, type: 1000, typed: 2500, run: 2900, done: 3900 } as const;

const step = (id: string) => REPLAYED.bars.find((bar) => bar.step.id === id)!.step;
const REVIEW = step("review");
const REPLAY = step("replay");

const view = (line: typeof FIRST, more: Partial<RunView> = {}): RunView => ({
  run: RUNS.first,
  status: "Succeeded",
  bars: line.bars,
  settled: true,
  axis: line.axis,
  fold: line.fold,
  total: line.total,
  open: null,
  press: null,
  ...more,
});

const ANSWERS = view(REPLAYED);

/** The story's time: its end at first, so the page is whole without a script, then from its start once, on screen. */
function useOnce(length: number) {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(length);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    let frame = 0;
    const reset = requestAnimationFrame(() => setT(0));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let last = 0;
        let now = 0;
        const tick = (time: number) => {
          now += last ? Math.min(time - last, 64) : 0;
          last = time;
          setT(Math.min(now, length));
          if (now < length) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -45% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(reset);
      cancelAnimationFrame(frame);
    };
  }, [length]);
  return { box, t };
}

function Head({ title, children }: { title: string; children: string }) {
  return (
    <div className="groups-a-head">
      <h3 className="font-serif">{title}</h3>
      <p>{children}</p>
    </div>
  );
}

const SCREEN = "console @container text-left text-[13px] leading-5 text-(--c-fg)";

export function Tiles() {
  const { box, t } = useOnce(AT.done);
  const done = t >= AT.done;
  const typing = t >= AT.type && t < AT.typed;
  return (
    <div ref={box} data-arrive="" className="groups-a">
      <section className="groups-a-tile" data-wide="">
        <Head title="Pick the step">Everything before it stays as it was.</Head>
        <p className="sr-only">The run’s trace: Start, Load team rules, Review change and Post comment. Under Review change there is one new row, Replay of Review change.</p>
        <div inert aria-hidden data-picked={done ? "replay" : "review"} className="groups-a-screen groups-a-trace scene-demo">
          <div className={SCREEN}>
            <Trace view={done ? view(REPLAYED, { replayed: true }) : view(FIRST)} />
          </div>
        </div>
      </section>

      <section className="groups-a-tile">
        <Head title="Change it">Its prompt, model or configuration. No deploy.</Head>
        <p className="sr-only">The step’s configuration, open for editing. Its prompt now says: {FIXED_PROMPT}</p>
        <div inert aria-hidden className="groups-a-screen groups-a-editor scene-demo">
          <div className={SCREEN}>
            <Details
              step={REVIEW}
              view={view(FIRST, {
                open: REVIEW,
                press: t >= AT.run && t < AT.run + 160 ? "run-button" : null,
                editor: {
                  words: t < AT.type ? PROMPT : typing ? FIXED_PROMPT.slice(0, lettersAt(t, AT.type, AT.typed, FIXED_PROMPT)) : FIXED_PROMPT,
                  selected: t >= AT.select && t < AT.type,
                  sending: t >= AT.run && !done,
                },
              })}
            />
          </div>
        </div>
      </section>

      <section className="groups-a-tile">
        <Head title="Compare the answers">Same input, new answer.</Head>
        <p className="sr-only">
          The original answer: {String(REVIEW.output.text)} The replay’s answer: {String(REPLAY.output.text)}
        </p>
        <div inert aria-hidden data-done={done} className="groups-a-answers scene-demo">
          {[REVIEW, REPLAY].map((one) => (
            <div key={one.id} className={`groups-a-screen groups-a-answer ${SCREEN}`}>
              <Details step={one} view={ANSWERS} bare />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
