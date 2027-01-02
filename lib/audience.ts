import type { Drawing } from "@/lib/drawings";

export type AudienceIcon = "stack" | "replay" | "host";

export type AudienceGroup = {
  label: string;
  icon: AudienceIcon;
  title: string;
  copy: string;
  /** The page for this reader, and what the card calls it. */
  href: string;
  link: string;
  drawing: Drawing;
};

export const AUDIENCE: AudienceGroup[] = [
  {
    label: "Technical founders",
    icon: "stack",
    title: "You would have assembled this stack",
    copy: "Durable execution, a framework, observability, evals and memory are five products. Linea is one.",
    href: "/runtime",
    link: "See the runtime",
    drawing: "runtime",
  },
  {
    label: "AI engineers",
    icon: "replay",
    title: "You need to fix the step that failed",
    copy: "Replay that step on the input it saw, and keep it as a regression case.",
    href: "/replay",
    link: "See replay",
    drawing: "replay",
  },
  {
    label: "Builders who operate the run",
    icon: "host",
    title: "You have a framework, but no host",
    copy: "LangGraph writes the loop, and you still host it. Linea runs the graph.",
    href: "/architecture",
    link: "See the architecture",
    drawing: "half",
  },
];
