import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const GA = "G-TEST123";

async function load(consent: string | null) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GA_ID", GA);
  const gtag = vi.fn();
  vi.stubGlobal("window", {
    gtag,
    location: { hostname: "www.getlinea.app", pathname: "/" },
    localStorage: { getItem: () => consent, setItem() {}, removeItem() {} },
    addEventListener() {},
    removeEventListener() {},
  });
  const { trackEvent } = await import("./analytics");
  return { trackEvent, gtag };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("trackEvent and consent", () => {
  it("sends nothing before the visitor chooses", async () => {
    const { trackEvent, gtag } = await load(null);
    trackEvent("view_pricing");
    vi.runAllTimers();
    expect(gtag).not.toHaveBeenCalled();
  });

  it("sends nothing after Decline", async () => {
    const { trackEvent, gtag } = await load("denied");
    trackEvent("view_pricing");
    vi.runAllTimers();
    expect(gtag).not.toHaveBeenCalled();
  });

  it("sends the event after Accept", async () => {
    const { trackEvent, gtag } = await load("granted");
    trackEvent("waitlist_click", { location: "hero" });
    expect(gtag).toHaveBeenCalledWith("event", "waitlist_click", { location: "hero" });
  });

  it("reports whether the event was taken", async () => {
    expect((await load(null)).trackEvent("newsletter_submit")).toBe(false);
    expect((await load("granted")).trackEvent("newsletter_submit")).toBe(true);
  });
});

describe("what the privacy page promises", () => {
  it("never sends an email address", async () => {
    const { trackEvent, gtag } = await load("granted");
    trackEvent("newsletter_submit", { placement: "reader@example.com" });
    trackEvent("cta_click", { cta_id: "contact_mail", placement: "contact", destination: "/unsubscribe/reader%40example.com/now" });
    const sent = JSON.stringify(gtag.mock.calls);
    expect(sent).not.toMatch(/@|%40|reader|example/i);
    expect(sent).toContain("/unsubscribe/email/now");
  });

  it("sends the newsletter form's page and result, and nothing that was typed", () => {
    const form = readFileSync("components/site/newsletter.tsx", "utf8");
    expect([...form.matchAll(/trackEvent\(.*?\);/g)].map(([call]) => call)).toEqual([
      'trackEvent("newsletter_submit", { placement });',
      'trackEvent("newsletter_success", { placement });',
    ]);
  });
});

describe("cta_click parameters", () => {
  const page = { origin: "https://www.getlinea.app", pathname: "/" };
  const params = async (placement: string, href: string, name?: string) => {
    const { ctaParams } = await import("./analytics");
    return ctaParams(placement, new URL(href, "https://www.getlinea.app/"), page, name);
  };

  it.each([
    ["header", "/runtime", "header_runtime", "/runtime"],
    ["header", "/", "header_home", "/"],
    ["blog", "/blog/what-is-an-ai-agent-runtime", "blog_blog_what_is_an_ai_agent_runtime", "/blog/what-is-an-ai-agent-runtime"],
    ["footer", "https://docs.getlinea.app", "footer_docs", "docs.getlinea.app"],
    ["footer", "https://docs.getlinea.app/docs/getting-started", "footer_docs_getting_started", "docs.getlinea.app/docs/getting-started"],
    ["header", "https://platform.getlinea.app", "header_waitlist", "platform.getlinea.app"],
    ["footer", "https://github.com/linea-org/linea", "footer_github", "github.com/linea-org/linea"],
    ["hero", "#replay-demo", "hero_replay_demo", "#replay-demo"],
  ])("names a %s link to %s", async (placement, href, cta_id, destination) => {
    expect(await params(placement, href)).toEqual({ cta_id, placement, destination });
  });

  it("prefers the link's own name and drops the query", async () => {
    expect(await params("header", "/blog/latest?ref=menu", "featured")).toEqual({
      cta_id: "header_featured",
      placement: "header",
      destination: "/blog/latest",
    });
  });
});
