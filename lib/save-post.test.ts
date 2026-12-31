import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import type { NewsCreate, NewsItem, NewsUpdate } from "@/lib/api/types";
import { emptyDraft, toNewsPayload } from "@/lib/post-draft";
import { saveExistingPost } from "@/lib/save-post";

const payload: NewsCreate = { ...toNewsPayload(emptyDraft(), { hashtagsField: false }), title: "T", date: "2026-12-31" };
const OLD_DATE = "2026-12-01";

const stored: NewsItem = {
  ...payload, id: 1, public_id: "a23d4f65-a8c1-4461-bb45-afd418385cb8", company_id: 1, status: "draft", created_by: 1,
  created_at: "2026-12-01T00:00:00", updated_at: "2026-12-01T00:00:00", published_at: null, date: OLD_DATE,
};

const rejection = (...fields: string[]) =>
  ApiError.fromBody(422, JSON.stringify({ detail: { errors: fields.map((f) => ({ loc: ["body", f], msg: "Input should be None" })) } }));

/** An older backend: any PATCH that carries a date is refused. */
const refusesDates = () =>
  vi.fn(async (patch: NewsUpdate) => {
    if (patch.date !== undefined) throw rejection("date");
    return { ...stored, ...patch } as NewsItem;
  });

describe("saveExistingPost", () => {
  it("leaves an unchanged date out", async () => {
    const update = refusesDates();
    const { unsaved } = await saveExistingPost(update, payload, payload.date);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update.mock.calls[0][0]).not.toHaveProperty("date");
    expect(unsaved).toEqual([]);
  });

  it("saves everything else when a new date is refused, and says so", async () => {
    const { item, unsaved } = await saveExistingPost(refusesDates(), payload, OLD_DATE);
    expect(item).toMatchObject({ title: "T", date: OLD_DATE });
    expect(unsaved).toEqual(["date"]);
  });

  it("sends a new date in the same request", async () => {
    const update = vi.fn(async (patch: NewsUpdate) => ({ ...stored, ...patch }) as NewsItem);
    const { item, unsaved } = await saveExistingPost(update, payload, OLD_DATE);
    expect(update).toHaveBeenCalledTimes(1);
    expect(item.date).toBe(payload.date);
    expect(unsaved).toEqual([]);
  });

  it.each([
    ["another field is refused too", rejection("date", "title")],
    ["it isn't a validation error", new ApiError(500, "internal_error", "boom")],
  ])("doesn't retry when %s", async (_label, error) => {
    const update = vi.fn().mockRejectedValue(error);
    await expect(saveExistingPost(update, payload, OLD_DATE)).rejects.toBe(error);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("reports a location the backend ignored", async () => {
    const older: NewsItem = { ...stored, location: undefined };
    const { unsaved } = await saveExistingPost(vi.fn(async () => older), payload, payload.date);
    expect(unsaved).toEqual(["location"]);
  });
});
