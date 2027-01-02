import { ProductPage } from "@/components/product/product-page";
import { StepOutput, Tile, Tiles } from "@/components/product/tiles";
import { ReplayScene } from "@/components/scene/replay-scene";
import { Demo } from "@/components/scene/room";
import { FIRST, REPLAYED, RIGHT_REVIEW, WRONG_REVIEW } from "@/components/scene/runs";
import { FIXED_PROMPT } from "@/components/scene/story";
import { getProduct } from "@/lib/product";
import { pageMeta } from "@/lib/seo";
import { ChangeIt } from "./change-it";
import "./page.css";

const product = getProduct("replay");

export const metadata = pageMeta({
  title: "Step-level replay for AI agents",
  description: product.description,
  path: product.href,
});

const SAVED_INPUT = `{
  "nodeId": "review_change",
  "input": {
    "found": true,
    "value": "Keep table names lowercase."
  },
  "references": {
    "steps.start.data.diff":
      "+ -- Old tables we no longer use\\n+ DROP TABLE customers;"
  }
}`;

export default function ReplayPage() {
  return (
    <ProductPage
      product={product}
      says="Step-level replay runs one step of your agent again with the exact input it had. No deploy, and no full re-run."
      demo={
        <Demo
          name="replay"
          says="A finished run in Linea’s console reviewed a pull request and missed that it deletes the customers table. Its Review change step is opened, the prompt is changed to flag anything that deletes data, and only that step runs again. It now answers: do not merge."
        >
          <ReplayScene />
        </Demo>
      }
      notes={{
        title: "Fix one step. Keep the rest.",
        copy: "Replay takes one step of a finished run and runs only that step again, with the input, memory and tool results it had then.",
        href: "/runtime",
        link: "See the runtime behind it",
        tiles: (
          <Tiles shape="top">
            <Tile
              tone="sky"
              title="Keep what is done"
              line="The steps before it stay as they were."
              says="Two finished steps of the run and what they returned: Start has the pull request and its change, and Load team rules has the rule it found."
            >
              <StepOutput line={FIRST} id="start" className="tile-side replay-start phone-none" />
              <StepOutput line={FIRST} id="load" />
            </Tile>
            <Tile
              tone="sand"
              title="Change the step"
              line="Its prompt, model or configuration. No deploy."
              says={`The step’s configuration, open for editing. Its prompt now says: ${FIXED_PROMPT} Under it are two buttons: Run replay, and Add to regression suite.`}
            >
              <ChangeIt />
            </Tile>
            <Tile tone="rust" title="Compare the answers" line="Same input, new answer." says={`The step’s first answer: ${WRONG_REVIEW} Its replay’s answer: ${RIGHT_REVIEW}`}>
              <div className="replay-answers">
                <StepOutput line={REPLAYED} id="review" />
                <StepOutput line={REPLAYED} id="replay" />
              </div>
            </Tile>
          </Tiles>
        ),
      }}
      example={{
        title: "It starts from what was saved.",
        copy: "Linea saves what each step receives as the run goes. This is what Review change received in the run above, and its replay starts from it.",
        href: "/blog/why-replay-needs-the-checkpoint",
        link: "Why replay needs the checkpoint",
        code: SAVED_INPUT,
      }}
      questions={["What is step-level replay?", "What happens after the fix?", "How is this different from LangGraph?", "How is this different from n8n or Zapier?"]}
      read="replay"
      last="Fix the step, not the whole run."
    />
  );
}
