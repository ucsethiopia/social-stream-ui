import { describe, expect, it } from "vitest";
import { createMockTransport } from "@/lib/api/mock/transport";
import { emptyDraft, toNewsPayload, type PostDraft } from "@/lib/post-draft";
import { CITY_MAX, IMAGE_URL_MAX, SUBTITLE_MAX, TITLE_MAX } from "@/lib/validation/limits";
import { postDraftSchema } from "@/lib/validation/post-schema";

const draft: PostDraft = { ...emptyDraft(), title: "T", body: "B" };

describe("postDraftSchema", () => {
  it.each<[string, Partial<PostDraft>, string | null]>([
    ["a new draft", {}, null],
    ["a leap day", { date: "2028-02-29" }, null],
    ["a cleared date", { date: "" }, "Pick a date."],
    ["a day that doesn't exist", { date: "2026-02-30" }, "Pick a real date."],
    ["a six-digit year", { date: "202026-01-01" }, "Pick a real date."],
    ["the longest title", { title: "x".repeat(TITLE_MAX) }, null],
    ["a title that's too long", { title: "x".repeat(TITLE_MAX + 1) }, `Keep the title under ${TITLE_MAX} characters.`],
    ["a subtitle that's too long", { subtitle: "x".repeat(SUBTITLE_MAX + 1) }, `Keep the subtitle under ${SUBTITLE_MAX} characters.`],
    ["a city that's too long", { city: "x".repeat(CITY_MAX + 1) }, `Keep the city under ${CITY_MAX} characters.`],
    ["a country name instead of a code", { country: "Kenya" }, "Pick a country from the list."],
    ["an image link that's too long", { images: ["x".repeat(IMAGE_URL_MAX + 1)] }, "One of the image links is too long."],
  ])("%s", (_label, change, message) => {
    const result = postDraftSchema.safeParse({ ...draft, ...change });
    expect(result.success ? null : result.error.issues.map((i) => i.message)).toEqual(message === null ? null : [message]);
  });
});

describe("mock API validation", () => {
  const api = createMockTransport();
  const good = toNewsPayload(draft, { hashtagsField: false });

  it.each([
    ["date", { ...good, date: "" }],
    ["title", { ...good, title: "x".repeat(TITLE_MAX + 1) }],
    ["body", { ...good, body: undefined }],
    ["country code", { ...good, location: { country_code: "KEN", city: null } }],
  ])("refuses a bad %s with a 422 naming it", async (field, json) => {
    await expect(api.request("POST", "/api/v1/news", { json })).rejects.toMatchObject({ status: 422, message: expect.stringContaining(field) });
  });

  it("accepts what the composer sends", async () => {
    await expect(api.request("POST", "/api/v1/news", { json: good })).resolves.toMatchObject({ scope: "local", status: "draft" });
  });
});
