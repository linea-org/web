import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { subscribeToPosts } from "./newsletter";

const form = (email: string, more: Record<string, string> = {}) => {
  const data = new FormData();
  for (const [name, value] of Object.entries({ email, ...more })) data.set(name, value);
  return data;
};
const answer = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const EXISTS = () => answer({ message: "Contact already exists" }, 409);

describe("subscribeToPosts", () => {
  const fetch = vi.fn();

  beforeEach(() => {
    fetch.mockReset();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("RESEND_API_KEY", "test");
    vi.stubEnv("RESEND_NEWSLETTER_SEGMENT_ID", "posts");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("is closed without a key, in development too", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(await subscribeToPosts(form("a@b.example"))).toBe("closed");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends nothing for an invalid address or a script", async () => {
    expect(await subscribeToPosts(form("nobody"))).toBe("invalid");
    expect(await subscribeToPosts(form("a@b.example", { reference: "x" }))).toBe("failed");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("adds a new address to the newsletter's own segment", async () => {
    fetch.mockResolvedValueOnce(answer({ id: "1" }, 201));
    expect(await subscribeToPosts(form(" A@B.example "))).toBe("subscribed");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ email: "a@b.example", unsubscribed: false, segments: [{ id: "posts" }] });
  });

  it("says so when the address is already on the list", async () => {
    fetch.mockResolvedValueOnce(EXISTS()).mockResolvedValueOnce(answer({ unsubscribed: false })).mockResolvedValueOnce(answer({ data: [{ id: "posts" }] }));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("already");
  });

  it("works without a segment, as the live form does", async () => {
    vi.stubEnv("RESEND_NEWSLETTER_SEGMENT_ID", "");
    fetch.mockResolvedValueOnce(answer({ id: "1" }, 201));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("subscribed");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ email: "a@b.example", unsubscribed: false });
    fetch.mockResolvedValueOnce(EXISTS()).mockResolvedValueOnce(answer({ unsubscribed: false }));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("already");
  });

  it("adds an address Resend knows from elsewhere", async () => {
    fetch.mockResolvedValueOnce(EXISTS()).mockResolvedValueOnce(answer({ unsubscribed: false })).mockResolvedValueOnce(answer({ data: [] })).mockResolvedValueOnce(answer({ id: "posts" }));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("subscribed");
    expect(fetch.mock.calls[3][0]).toMatch(/a%40b\.example\/segments\/posts$/);
  });

  it("never signs up again someone who unsubscribed", async () => {
    fetch.mockResolvedValueOnce(EXISTS()).mockResolvedValueOnce(answer({ unsubscribed: true }));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("refused");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("fails, and says nothing else, when Resend does", async () => {
    fetch.mockResolvedValueOnce(answer({ message: "no" }, 401));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("failed");
    fetch.mockRejectedValueOnce(new Error("timeout"));
    expect(await subscribeToPosts(form("a@b.example"))).toBe("failed");
  });
});
