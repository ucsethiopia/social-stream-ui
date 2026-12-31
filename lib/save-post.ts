// Saving edits to an existing post, tolerating two gaps in older backends (a local API that's behind main):
//   - before 5181c0d, PATCH /news/{id} rejects every date
//   - backends from before migration 0004 ignore `location` without an error
// Both are reported as unsaved fields, so the rest of the edit still saves and
// the UI never claims more than was stored. Neither triggers on a current backend.

import { ApiError } from "@/lib/api/client";
import type { NewsCreate, NewsItem, NewsUpdate } from "@/lib/api/types";

export type UnsavedField = "date" | "location";

export interface SaveOutcome {
  item: NewsItem;
  unsaved: UnsavedField[];
}

const UNPROCESSABLE = 422;

function isDateRejection(err: unknown): boolean {
  if (!(err instanceof ApiError) || err.status !== UNPROCESSABLE) return false;
  const errors = (err.detail as { errors?: Array<{ loc?: unknown[] }> } | null)?.errors;
  return Array.isArray(errors) && errors.length > 0 && errors.every((e) => e.loc?.includes("date"));
}

/** `location` missing from the response (rather than null) means the backend doesn't know the field. */
export function ignoredLocation(payload: NewsUpdate, item: NewsItem): UnsavedField[] {
  return payload.location && item.location === undefined ? ["location"] : [];
}

/** Sends the date only when it differs from the stored one, and saves the rest if the API refuses it. */
export async function saveExistingPost(
  update: (patch: NewsUpdate) => Promise<NewsItem>,
  payload: NewsCreate,
  savedDate: string | null,
): Promise<SaveOutcome> {
  const { date, ...rest } = payload;
  const done = (item: NewsItem, unsaved: UnsavedField[] = []): SaveOutcome => ({
    item,
    unsaved: [...unsaved, ...ignoredLocation(payload, item)],
  });
  if (date === savedDate) return done(await update(rest));
  try {
    return done(await update(payload));
  } catch (err) {
    if (!isDateRejection(err)) throw err;
    return done(await update(rest), ["date"]);
  }
}
