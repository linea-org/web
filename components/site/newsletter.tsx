"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { subscribeToPosts, type PostsState } from "@/app/actions/newsletter";
import { trackEvent } from "@/lib/analytics";
import { isEmail } from "@/lib/email";

const SAYS: Record<Exclude<PostsState, "idle">, string> = {
  invalid: "Enter a valid email address.",
  subscribed: "You’re on the list.",
  already: "This address is already on the list.",
  closed: "Sign‑up isn’t connected yet, so this address was not saved.",
  refused: "We can’t add this address here. Please email us.",
  failed: "That didn’t go through. Please try again.",
};

/** The newsletter's one field. It has nothing to do with the waitlist, and never says it worked unless it did. */
export function Newsletter({ placement }: { placement: string }) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLParagraphElement>(null);
  const [email, setEmail] = useState("");
  const [state, action, sending] = useActionState(async (_: PostsState, form: FormData): Promise<PostsState> => {
    if (!isEmail(String(form.get("email")))) return "invalid";
    trackEvent("newsletter_submit", { placement });
    const result = await subscribeToPosts(form).catch((): PostsState => "failed");
    if (result === "subscribed") trackEvent("newsletter_success", { placement });
    return result;
  }, "idle");
  const done = state === "subscribed" || state === "already";

  // The field is gone once it is done, and has to be put right when it is not.
  useEffect(() => {
    if (done) message.current?.focus();
    else if (state === "invalid") field.current?.focus();
  }, [done, state, sending]);

  return (
    <form action={action} noValidate data-state={sending ? "sending" : state} className="post-form">
      <div className="post-field">
        {done ? null : (
          <>
            <label htmlFor={id} className="sr-only">
              Email address
            </label>
            <input
              ref={field}
              id={id}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@company.com"
              maxLength={320}
              required
              value={email}
              readOnly={sending}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={state === "invalid" && !sending}
              aria-describedby={`${id}-says`}
            />
            <button type="submit" aria-disabled={sending} onClick={(event) => sending && event.preventDefault()}>
              {sending ? "Sending…" : state === "failed" ? "Try again" : "Subscribe"}
            </button>
          </>
        )}
        {done ? <p className="post-done" aria-hidden>{SAYS[state]}</p> : null}
      </div>
      {/* People never see or reach this one. Whoever fills it in is a script. */}
      <input name="reference" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="post-trap" />
      <p ref={message} id={`${id}-says`} role="status" tabIndex={-1} className={done ? "sr-only" : "post-says"}>
        {sending || state === "idle" ? null : SAYS[state]}
      </p>
      {state === "idle" || sending || done ? (
        <p className="post-small">
          {done ? null : "One email when something ships. "}Unsubscribe anytime. <Link href="/privacy" className="text-link">Privacy policy</Link>
        </p>
      ) : null}
    </form>
  );
}
