"use client";

import { BADGE } from "@/components/scene/console";
import { Icon } from "@/components/scene/icon";
import { RUNS, type Run } from "@/components/scene/runs";

/** As the app lists them: the newest first, and a run that has not ended has no duration yet. */
const ROWS: readonly { run: Run; status: keyof typeof BADGE; ran?: string }[] = [
  { run: RUNS.approval, status: "Paused", ran: "Running…" },
  { run: RUNS.crash, status: "Succeeded", ran: "1m08s" },
  { run: RUNS.whole, status: "Succeeded" },
  { run: RUNS.first, status: "Succeeded" },
];

const HEAD = ["Execution", "Environment", "Status", "Trigger", "Duration", "Cost", "When"] as const;
/** On a phone there is room for a run's name and its status, and on a tablet for all but the time. */
const SMALL: readonly string[] = ["Execution", "Status"];
const room = (name: string) => (name === "When" ? "tablet-none" : SMALL.includes(name) ? "" : "phone-none");

/** The list of a workflow's runs in the console. */
export function RunList() {
  return (
    <table className="w-full">
      <thead>
        <tr className="h-9 border-b border-(--c-border)/60 bg-(--c-muted)/40 text-left text-xs text-(--c-muted-fg)">
          {HEAD.map((name) => (
            <th key={name} className={`px-4 font-normal ${room(name)}`}>
              {name}
            </th>
          ))}
          <th className="tablet-none w-12" />
        </tr>
      </thead>
      <tbody>
        {ROWS.map(({ run, status, ran = run.ran }, i) => (
          <tr key={run.id} className={`${i > 2 ? "phone-none" : ""} border-b border-(--c-border)/60 whitespace-nowrap text-(--c-muted-fg) last:border-b-0`}>
            <td className="px-4 py-2">
              <span className="block font-medium text-(--c-fg)">{run.workflow}</span>
              <span className="block font-mono text-xs leading-4">{run.id}</span>
            </td>
            <td className="phone-none px-4">Production</td>
            <td className="px-4">
              <span className={`inline-flex h-5 items-center rounded-full px-2 text-xs font-medium ${BADGE[status]}`}>{status}</span>
            </td>
            <td className="phone-none px-4">Webhook</td>
            <td className="phone-none px-4">{ran}</td>
            <td className="phone-none px-4">{run.cost}</td>
            <td className="tablet-none px-4 tabular-nums">{run.started}</td>
            <td className="tablet-none px-4">
              <Icon name="more" className="size-4 text-(--c-fg)/80" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
