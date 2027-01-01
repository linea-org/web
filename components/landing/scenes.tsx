import { GLASS_INNER } from "@/components/landing/framed-shot";

const NOTES = [
  {
    label: "Fact",
    copy: "Refunds over $50 need an approval.",
    tone: "lp-surface-sky",
  },
  {
    label: "Workspace",
    copy: "Tickets from EU accounts go to the EU queue.",
    tone: "lp-surface-mist",
  },
  {
    label: "Last run",
    copy: "Order lookup times out after 10s. Retry once.",
    tone: "lp-surface-floor",
  },
] as const;

/** Notes the host carries from one run to the next: a row in wide frames, a stack on phones or when asked. */
export function MemoryNotes({ stack = false }: { stack?: boolean }) {
  return (
    <div
      aria-hidden
      className={`${GLASS_INNER} grid gap-3 bg-[#0a0a0a] p-3 sm:p-4 ${stack ? "" : "md:grid-cols-3"}`}
    >
      {NOTES.map((note) => (
        <div key={note.label} className={`lp-surface rounded-[10px] px-5 py-4 ${stack ? "flex flex-col justify-center" : "md:py-6"} ${note.tone}`}>
          <p className="text-sm font-medium tracking-tight text-muted">{note.label}</p>
          <p className={`mt-1 text-lg leading-6 font-medium tracking-tight text-balance ${stack ? "" : "md:mt-10"}`}>
            {note.copy}
          </p>
        </div>
      ))}
    </div>
  );
}
