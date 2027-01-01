"use server";

import { isEmail } from "@/lib/email";

const RESEND_CONTACTS_URL = "https://api.resend.com/contacts";

export type PostsState = "idle" | "invalid" | "subscribed" | "already" | "closed" | "refused" | "failed";

/**
 * Adds the address as a Resend contact, in the segment named by RESEND_NEWSLETTER_SEGMENT_ID if there is one, so
 * Broadcasts can target it. Without RESEND_API_KEY it answers "closed", in development too, so no address is dropped
 * silently, and it never adds again someone who unsubscribed.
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
