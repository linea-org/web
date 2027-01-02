import { Icon } from "@/components/scene/icon";

/** The steps of the workflow the site's demos run, by the ids its graph gives them. */
const NODES = ["start", "load_rules", "review_change", "post_comment"] as const;
/** The step under way in the picture: the same id in the graph, on the worker and in the checkpoint. */
const NOW = "review_change";

const STARTS = ["By hand", "Your app", "A webhook", "A schedule"] as const;

/** The four pieces in the order a run meets them, each with what it holds for one run. */
export function Pieces() {
  return (
    <ol className="architecture-pieces">
      <li>
        <div className="architecture-holds">
          <p>Version 4</p>
          <ul className="architecture-path">
            {NODES.map((id) => (
              <li key={id} data-now={id === NOW}>
                <code>{id}</code>
              </li>
            ))}
          </ul>
        </div>
        <h2 className="font-serif">One published graph</h2>
        <p>Publishing freezes the workflow as a version, and a run follows exactly that version.</p>
      </li>
      <li>
        <div className="architecture-holds">
          <p>Started by</p>
          <ul>
            {STARTS.map((start) => (
              <li key={start}>{start}</li>
            ))}
          </ul>
        </div>
        <h2 className="font-serif">An API that starts the run</h2>
        <p>Each start creates one execution and puts it in the queue for a worker.</p>
      </li>
      <li>
        <div className="architecture-holds">
          <p>Worker 1</p>
          <dl>
            <div data-now>
              <dt>Running</dt>
              <dd>
                <code>{NOW}</code>
              </dd>
            </div>
            <div>
              <dt>Lease</dt>
              <dd>30 seconds</dd>
            </div>
            <div>
              <dt>Renewed</dt>
              <dd>while it works</dd>
            </div>
          </dl>
        </div>
        <h2 className="font-serif">Workers on a 30‑second lease</h2>
        <p>If a worker dies, its lease expires and another worker picks the run up.</p>
      </li>
      <li>
        <div className="architecture-holds">
          <p>Checkpoint</p>
          <ul>
            {NODES.slice(0, 2).map((id) => (
              <li key={id}>
                <code>{id}</code>
                <span className="architecture-state">
                  <Icon name="check" className="size-4" />
                  Saved
                </span>
              </li>
            ))}
            <li data-now>
              <code>{NOW}</code>
              <span className="architecture-state">Next</span>
            </li>
          </ul>
        </div>
        <h2 className="font-serif">A checkpoint per completed node</h2>
        <p>Each finished node records its input and output. Resume and replay both read them.</p>
      </li>
    </ol>
  );
}

const WAIT = [
  { id: "review_change", icon: "check", state: "Saved", says: "Everything up to here is kept." },
  { id: "approval", icon: "clock", state: "Waiting", says: "The run is paused, and no worker is held." },
  { id: "post_comment", icon: "play", state: "Next", says: "It runs once someone answers." },
] as const;

/** A run around an approval: what is saved, what it waits on, and where it goes on. */
export function Wait() {
  return (
    <ol className="architecture-wait">
      {WAIT.map(({ id, icon, state, says }) => (
        <li key={id} data-now={id === "approval"}>
          <p className="architecture-state">
            <Icon name={icon} className="size-4" />
            {state}
          </p>
          <code>{id}</code>
          <p>{says}</p>
        </li>
      ))}
    </ol>
  );
}
