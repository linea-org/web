import type { ReactNode } from "react";
import { Icon } from "@/components/scene/icon";

/*
 * The panel the builder opens beside the canvas for a step's settings, at its real size and with the app's own labels.
 * `phone={false}` leaves a field out on a phone, as if the panel had been scrolled.
 */

const BOX = "rounded-lg border border-(--c-input) bg-(--c-muted) px-3";

export function NodePanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className="flex h-11 items-center justify-between border-b border-(--c-border) px-3 font-medium">
        {title}
        <span className="grid size-7 place-items-center text-(--c-fg)/80">
          <Icon name="x" className="size-3.5" />
        </span>
      </div>
      <div className="flex flex-col gap-4 p-4">{children}</div>
    </>
  );
}

function Info() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 text-(--c-muted-fg)">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

/** `info`: the app explains the field in a tip. */
export function Field({ label, info = false, phone = true, children }: { label: string; info?: boolean; phone?: boolean; children: ReactNode }) {
  return (
    <div data-phone={phone} className="tile-field flex flex-col gap-1.5">
      <div className="flex h-5 items-center gap-1">
        <span className="font-medium text-(--c-fg)/85">{label}</span>
        {info ? <Info /> : null}
      </div>
      {children}
    </div>
  );
}

export const Typed = ({ children }: { children?: string }) => <div className={`${BOX} flex h-8 items-center`}>{children}</div>;

export const Code = ({ children }: { children: string }) => <div className={`${BOX} py-2 font-mono whitespace-pre-wrap`}>{children}</div>;

/** A choice. With `among`, its list is open. */
export function Choice({ children, among }: { children: string; among?: readonly string[] }) {
  return (
    <div>
      <div className={`${BOX} flex h-8 items-center justify-between pr-2.5 ${among ? "border-(--c-primary)" : ""}`}>
        {children}
        <Icon name="down" className="size-4 text-(--c-muted-fg)" />
      </div>
      {among ? (
        <div className="mt-1 rounded-lg border border-(--c-input) bg-white p-1 shadow-(--c-shadow-pop)">
          {among.map((option) => (
            <p key={option} className={`flex h-8 items-center rounded-md px-2 ${option === children ? "bg-[#4f39f61a] font-medium text-(--c-primary)" : "text-(--c-fg)/85"}`}>
              {option}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
