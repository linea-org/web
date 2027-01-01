import { CustomerMessage, RunLine, StepMark, type RunLineStep } from "@/components/landing/run-line";
import { NEXT_TICKET } from "@/lib/home-run";
import { DEMO_STEPS, FAILED_STEP_ID } from "@/lib/replay-demo";

/** Scene 3: the finished run above, the same customer's next ticket below, and the fact that links them. */
export function MemoryScene() {
  const content: Record<string, Partial<RunLineStep>> = {
    ticket_received: { carries: true, children: <CustomerMessage>{NEXT_TICKET.message}</CustomerMessage> },
    load_facts: { state: "recovered", stateText: "read the saved fact" },
    [FAILED_STEP_ID]: {
      wide: true,
      children: (
        <p className="rounded-[14px] bg-white/[0.09] px-4 py-3 text-base leading-6 text-pretty lg:px-5 lg:py-4 lg:text-lg lg:leading-7">
          {NEXT_TICKET.reply}
        </p>
      ),
    },
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      {/* The first ticket, small: it is done, only what it saved matters now. */}
      <div className="flex items-center gap-4 lg:relative lg:mt-20 lg:grid lg:grid-cols-4 lg:gap-0">
        <p className="order-last text-base text-muted lg:absolute lg:-top-8 lg:left-[12.5%] lg:-translate-x-1/2">First ticket</p>
        {DEMO_STEPS.map((step, index) => (
          <div key={step.id} className={`relative justify-center lg:flex ${index === DEMO_STEPS.length - 1 ? "flex w-10 lg:w-auto" : "hidden"}`}>
            <StepMark state="done" small />
            {index < DEMO_STEPS.length - 1 ? (
              <span aria-hidden className="absolute top-1/2 left-[calc(50%+0.875rem)] w-[calc(100%-1.75rem)] border-t border-white/30" />
            ) : null}
          </div>
        ))}
      </div>
      {/* The saved fact's path: out of the first run, into "Load customer facts" of the next. */}
      <div className="relative flex h-24 items-center lg:h-28">
        <span aria-hidden className="absolute inset-y-0 left-5 border-l-2 border-[#9dbde4] lg:hidden" />
        <span aria-hidden className="absolute top-0 right-[12.5%] left-1/2 hidden h-1/2 rounded-br-[14px] border-r-2 border-b-2 border-[#9dbde4] lg:block" />
        <span aria-hidden className="absolute top-[calc(50%-2px)] right-1/2 bottom-1 left-[37.5%] hidden rounded-tl-[14px] border-t-2 border-l-2 border-[#9dbde4] lg:block" />
        <p className="relative ml-14 rounded-full bg-[#9dbde4] px-4 py-2 text-base leading-5 font-medium text-black lg:absolute lg:left-[62.5%] lg:ml-0 lg:-translate-x-1/2">
          {NEXT_TICKET.fact}
        </p>
      </div>
      <RunLine
        label="The same customer's next ticket"
        steps={DEMO_STEPS.map(({ id, title }) => ({ id, title, state: "done", ...content[id] }))}
      />
    </div>
  );
}
