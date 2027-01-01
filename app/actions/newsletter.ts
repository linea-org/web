"use server";

import { isEmail } from "@/lib/email";

export type NewsletterState =
  | { status: "idle" }
  | { status: "subscribed"; email: string }
  | { status: "error"; message: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RESEND_CONTACTS_URL = "https://api.resend.com/contacts";

const FAILED: NewsletterState = {
  status: "error",
  message: "Something went wrong. Try again.",
};

/**
 * Adds the address as a Resend contact (POST /contacts), optionally into the
 * segment named by RESEND_NEWSLETTER_SEGMENT_ID so Broadcasts can target it.
 * Without RESEND_API_KEY the signup only succeeds in development, so
 * production never drops addresses silently.
 */
export async function subscribe(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!EMAIL_PATTERN.test(email)) {
    return { status: "error", message: "Enter a valid email address." };
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === "development") {
      return { status: "subscribed", email };
    }
    return {
      status: "error",
      message: "Signups are not open yet. Check back soon.",
    };
  }

  const segmentId = process.env.RESEND_NEWSLETTER_SEGMENT_ID;

  try {
    const response = await fetch(RESEND_CONTACTS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        unsubscribed: false,
        ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (response.ok) {
      return { status: "subscribed", email };
    }

    const detail = await response.text();

    // Signing up twice is not an error for the visitor: they are on the list either way.
    if (/already exists/i.test(detail)) {
      return { status: "subscribed", email };
    }

    if (response.status === 429) {
      return {
        status: "error",
        message: "Too many signups right now. Try again in a minute.",
      };
    }

    // Visible in server logs; a 401/403 here usually means a sending-only API key.
    console.error(`Resend contact signup failed (${response.status}): ${detail}`);
    return FAILED;
  } catch (error) {
    console.error("Resend contact signup failed:", error);
    return FAILED;
  }
}

export type PostsState = "idle" | "invalid" | "subscribed" | "already" | "closed" | "refused" | "failed";

/**
 * The same sign-up for the new home page, telling its form more: RESEND_API_KEY connects both, and the segment is
 * optional for both. Without the key it answers "closed", in development too, and it never adds again someone who
 * unsubscribed.
 */
export async function subscribeToPosts(formData: FormData): Promise<PostsState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!isEmail(email)) return "invalid";
  // A person cannot see this field, so a script filled it in.
  if (formData.get("reference")) return "failed";

  const apiKey = process.env.RESEND_API_KEY;
  const segment = process.env.RESEND_NEWSLETTER_SEGMENT_ID;
  if (!apiKey) return "closed";

  const resend = (path: string, body?: object) =>
    fetch(`${RESEND_CONTACTS_URL}${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

  try {
    const created = await resend("", { email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) });
    if (created.ok) return "subscribed";
    if (!/already exists/i.test(await created.text())) {
      console.error(`Newsletter signup failed (${created.status})`);
      return "failed";
    }

    // Resend knows the address already, maybe from something else.
    const contact = `/${encodeURIComponent(email)}`;
    const known = await resend(contact);
    if (!known.ok) return "failed";
    // Someone who once unsubscribed stays so: this form cannot tell who typed the address.
    if ((await known.json()).unsubscribed) return "refused";
    if (!segment) return "already";
    const segments = await resend(`${contact}/segments`);
    if (!segments.ok) return "failed";
    if ((await segments.json()).data?.some(({ id }: { id: string }) => id === segment)) return "already";
    return (await resend(`${contact}/segments/${segment}`, {})).ok ? "subscribed" : "failed";
  } catch {
    console.error("Newsletter signup failed: no answer from Resend");
    return "failed";
  }
}
