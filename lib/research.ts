export type ResearchNote = {
  href: string;
  title: string;
  date: string;
  kind: "Note" | "Thesis";
  copy: string;
};

export const RESEARCH: ResearchNote[] = [
  {
    href: "/blog/why-replay-needs-the-checkpoint",
    title: "Why replay needs the checkpoint",
    date: "2026-08-18",
    kind: "Note",
    copy: "A step can only be replayed against the payload it originally received. On Linea, that payload is the checkpoint the host writes as it runs the node.",
  },
  {
    href: "/blog/the-half-frameworks-do-not-ship",
    title: "The half frameworks do not ship",
    date: "2026-08-04",
    kind: "Thesis",
    copy: "Frameworks help you write the agent loop. Linea runs the rest in production: crash recovery, step records, approvals, memory and one-step replay.",
  },
  {
    href: "/blog/memory-is-not-a-side-quest",
    title: "Memory is not a side quest",
    date: "2026-07-28",
    kind: "Note",
    copy: "The graph asks for memory. The host keeps it. Future executions can read what earlier ones learned.",
  },
];
