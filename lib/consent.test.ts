import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONSENT_KEY,
  closeConsentSettings,
  consentSnapshot,
  cookieDomains,
  currentConsent,
  expireGoogleCookies,
  openConsentSettings,
  parseConsent,
  resetConsent,
  setConsent,
  setGoogleAnalyticsEnabled,
  subscribeConsent,
} from "./consent";

function fakeStorage(overrides: Partial<Storage> = {}) {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    ...overrides,
  } as unknown as Storage;
  return { data, storage };
}

function stubBrowser(storage: Storage, cookie = "", hostname = "www.getlinea.app") {
  const writes: string[] = [];
  const doc = {
    get cookie() {
      return cookie;
    },
    set cookie(value: string) {
      writes.push(value);
    },
  };
  const win = {
    localStorage: storage,
    location: { hostname },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  return { writes, win };
}

beforeEach(() => resetConsent());
afterEach(() => vi.unstubAllGlobals());

describe("parseConsent", () => {
  it("accepts only the two choices", () => {
    expect(parseConsent("granted")).toBe("granted");
    expect(parseConsent("denied")).toBe("denied");
    expect(parseConsent("yes")).toBeNull();
    expect(parseConsent("")).toBeNull();
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent(undefined)).toBeNull();
  });
});

describe("stored choice", () => {
  it("is not granted when nothing is stored, and on the server", () => {
    stubBrowser(fakeStorage().storage);
    expect(currentConsent()).toBeNull();
    expect(consentSnapshot()).toBe("unset");
    vi.unstubAllGlobals();
    expect(currentConsent()).toBeNull();
  });

  it("remembers Accept and Decline", () => {
    const { data, storage } = fakeStorage();
    stubBrowser(storage);
    setConsent("granted");
    expect(data.get(CONSENT_KEY)).toBe("granted");
    expect(currentConsent()).toBe("granted");
    setConsent("denied");
    expect(data.get(CONSENT_KEY)).toBe("denied");
    expect(consentSnapshot()).toBe("denied");
  });

  it("ignores a stored value it does not recognise", () => {
    const { data, storage } = fakeStorage();
    stubBrowser(storage);
    data.set(CONSENT_KEY, "maybe");
    expect(currentConsent()).toBeNull();
  });

  it("still follows the click when storage throws", () => {
    const { storage } = fakeStorage({
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    stubBrowser(storage);
    expect(currentConsent()).toBeNull();
    expect(() => setConsent("granted")).not.toThrow();
    expect(currentConsent()).toBe("granted");
  });
});

describe("a click the browser could not save", () => {
  it("still beats an older choice that is stored", () => {
    const { data, storage } = fakeStorage({
      setItem: () => {
        throw new Error("quota");
      },
    });
    stubBrowser(storage);
    data.set(CONSENT_KEY, "granted");
    expect(currentConsent()).toBe("granted");
    setConsent("denied");
    expect(data.get(CONSENT_KEY)).toBe("granted");
    expect(currentConsent()).toBe("denied");
    expect(consentSnapshot()).toBe("denied");
  });

  it("gives way to another tab's later choice", () => {
    const { data, storage } = fakeStorage({
      setItem: () => {
        throw new Error("quota");
      },
    });
    const { win } = stubBrowser(storage);
    subscribeConsent(() => {});
    setConsent("denied");
    data.set(CONSENT_KEY, "granted");
    const onStorage = win.addEventListener.mock.calls[0]![1] as (e: { key: string | null }) => void;
    onStorage({ key: CONSENT_KEY });
    expect(currentConsent()).toBe("granted");
  });
});

describe("reopening the banner", () => {
  it("flags the snapshot without changing the stored choice", () => {
    const { data, storage } = fakeStorage();
    stubBrowser(storage);
    setConsent("granted");
    openConsentSettings();
    expect(consentSnapshot()).toBe("granted+open");
    expect(data.get(CONSENT_KEY)).toBe("granted");
    closeConsentSettings();
    expect(consentSnapshot()).toBe("granted");
  });

  it("closes once a choice is made", () => {
    stubBrowser(fakeStorage().storage);
    openConsentSettings();
    setConsent("denied");
    expect(consentSnapshot()).toBe("denied");
  });
});

describe("subscribeConsent", () => {
  it("notifies on changes and stops after unsubscribe", () => {
    const { win } = stubBrowser(fakeStorage().storage);
    const listener = vi.fn();
    const unsubscribe = subscribeConsent(listener);
    setConsent("granted");
    openConsentSettings();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    setConsent("denied");
    expect(listener).toHaveBeenCalledTimes(2);
    expect(win.removeEventListener).toHaveBeenCalledWith("storage", expect.any(Function));
  });

  it("follows another tab changing the choice", () => {
    const { win } = stubBrowser(fakeStorage().storage);
    const listener = vi.fn();
    subscribeConsent(listener);
    const onStorage = win.addEventListener.mock.calls[0]![1] as (e: { key: string | null }) => void;
    onStorage({ key: "something-else" });
    expect(listener).not.toHaveBeenCalled();
    onStorage({ key: CONSENT_KEY });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("withdrawing consent", () => {
  it("lists every domain a cookie could have been set for", () => {
    expect(cookieDomains("www.getlinea.app")).toEqual(["www.getlinea.app", ".www.getlinea.app", ".getlinea.app"]);
    expect(cookieDomains("localhost")).toEqual(["localhost"]);
  });

  it("deletes the _ga cookies, and only those, when the visitor declines", () => {
    const { writes } = stubBrowser(fakeStorage().storage, "_ga=GA1.1.1; _ga_ABC123=GS1; theme=dark; _gaming=1x");
    setConsent("denied");
    const expired = writes.filter((w) => w.includes("expires=Thu, 01 Jan 1970"));
    expect(expired.some((w) => w.startsWith("_ga=;") && w.includes("domain=.getlinea.app"))).toBe(true);
    expect(expired.some((w) => w.startsWith("_ga_ABC123=;") && w.includes("domain=www.getlinea.app"))).toBe(true);
    expect(expired.some((w) => w.startsWith("theme="))).toBe(false);
    expect(expired.some((w) => w.startsWith("_gaming="))).toBe(false);
  });

  it("leaves cookies alone when the visitor accepts", () => {
    const { writes } = stubBrowser(fakeStorage().storage, "_ga=GA1.1.1");
    setConsent("granted");
    expect(writes).toEqual([]);
  });

  it("does nothing outside a browser", () => {
    expect(() => expireGoogleCookies()).not.toThrow();
  });
});

describe("Google's off switch", () => {
  it("sets ga-disable-<ID> to the opposite of enabled", () => {
    const { win } = stubBrowser(fakeStorage().storage);
    const flags = win as unknown as Record<string, boolean>;
    setGoogleAnalyticsEnabled("G-TEST", false);
    expect(flags["ga-disable-G-TEST"]).toBe(true);
    setGoogleAnalyticsEnabled("G-TEST", true);
    expect(flags["ga-disable-G-TEST"]).toBe(false);
  });
});
