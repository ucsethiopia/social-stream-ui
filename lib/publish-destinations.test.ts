import { describe, expect, it } from "vitest";
import { destinationGap, publishLabel, publishOutcome } from "@/lib/publish-destinations";

const SITE = "https://example.com";

describe("destinationGap", () => {
  it.each([
    [SITE, 0, null],
    [null, 1, null],
    [undefined, 1, null],
    [null, 0, "none"],
    [undefined, 0, "unknown"],
  ])("site %s with %i channels → %s", (site, channels, expected) => {
    expect(destinationGap(site, channels)).toBe(expected);
  });
});

describe("publishLabel", () => {
  it.each([
    [SITE, [], "Publish to website"],
    [SITE, ["Telegram"], "Publish to 2 destinations"],
    [null, ["Telegram"], "Publish to Telegram"],
    [null, [], "Publish"],
  ])("site %s, channels %j → %s", (site, channels, expected) => {
    expect(publishLabel(site, channels)).toBe(expected);
  });
});

describe("publishOutcome", () => {
  it.each([
    [SITE, 0, 0, "success"],
    [SITE, 0, 1, "warning"],
    [null, 1, 0, "success"],
    [null, 1, 1, "warning"],
    [null, 0, 2, "error"],
  ])("site %s, %i sent, %i failed → %s", (site, sent, failed, tone) => {
    expect(publishOutcome(site, sent, failed).tone).toBe(tone);
  });

  it("never mentions a website feed for an organisation without a website", () => {
    expect(publishOutcome(null, 1, 0).description).not.toMatch(/website/i);
    expect(publishOutcome(null, 1, 1).description).not.toMatch(/website/i);
  });
});
