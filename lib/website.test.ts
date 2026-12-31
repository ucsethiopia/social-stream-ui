import { describe, expect, it } from "vitest";
import { articleUrl, siteUrlFor } from "@/lib/website";

describe("siteUrlFor", () => {
  it.each([
    [{ website_url: "https://dev.ucsethiopia.com/" }, "https://dev.ucsethiopia.com"],
    [{ website_url: "http://localhost:3001" }, "http://localhost:3001"],
    [{ website_url: "" }, null],
    [{ website_url: null }, null],
    [{ website_url: "javascript:alert(1)" }, null],
    [null, null],
    [undefined, null],
  ])("%j → %s", (company, expected) => {
    expect(siteUrlFor(company)).toBe(expected);
  });

  it("gives no article link when the org has no website", () => {
    expect(articleUrl(siteUrlFor({ website_url: null }), { title: "Hello" })).toBeNull();
  });
});

describe("articleUrl (ucs-ui: /news/{public_id}/{title-words})", () => {
  const public_id = "a23d4f65-a8c1-4461-bb45-afd418385cb8";
  it.each([
    [{ public_id, title: "UCS Signs a Deal!" }, `https://x.test/news/${public_id}/ucs-signs-a-deal`],
    [{ public_id, title: "ዜና" }, `https://x.test/news/${public_id}`],
    // Older backends leave public_id out: link to the news page, not a dead article URL.
    [{ title: "Hello" }, "https://x.test/news"],
  ])("%j → %s", (post, expected) => {
    expect(articleUrl("https://x.test/", post)).toBe(expected);
  });
});
