import { afterEach, describe, expect, it, vi } from "vitest";
import { checkSite } from "@/lib/website-check";

const ENV = { online: true, securePage: true };

afterEach(() => vi.unstubAllGlobals());

describe("checkSite", () => {
  it.each([
    ["answers", () => Promise.resolve(new Response()), "reachable"],
    ["fails", () => Promise.reject(new TypeError("Failed to fetch")), "no-response"],
  ])("site %s", async (_label, respond, expected) => {
    vi.stubGlobal("fetch", vi.fn(respond));
    expect(await checkSite("https://example.com", ENV)).toBe(expected);
  });

  it.each([
    ["offline", "https://example.com", { ...ENV, online: false }],
    ["an http site from an https page", "http://example.com", ENV],
  ])("doesn't blame the site when the browser can't check: %s", async (_label, url, env) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await checkSite(url, env)).toBe("unknown");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
