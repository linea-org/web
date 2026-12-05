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
});
