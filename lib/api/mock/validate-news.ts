// The field checks FastAPI runs on news bodies (app/schemas/news.py), so mock
// mode refuses what the API would, with the same 422 body.

import { ApiError } from "@/lib/api/client";
import type { NewsUpdate } from "@/lib/api/types";
import { isCalendarDate } from "@/lib/validation/calendar-date";
import { CITY_MAX, IMAGE_URL_MAX, SUBTITLE_MAX, TITLE_MAX } from "@/lib/validation/limits";

const REQUIRED = ["title", "date", "body"] as const;
const MAX_LENGTHS = { title: TITLE_MAX, subtitle: SUBTITLE_MAX, main_image: IMAGE_URL_MAX } as const;
const COUNTRY_CODE_LENGTH = 2;

interface FieldError {
  loc: string[];
  msg: string;
}

export function validateNews(body: NewsUpdate, mode: "create" | "patch"): void {
  const errors: FieldError[] = [];
  const add = (msg: string, ...path: string[]) => errors.push({ loc: ["body", ...path], msg });

  if (mode === "create") {
    for (const field of REQUIRED) if (body[field] === undefined) add("Field required", field);
  }
  if (body.date !== undefined && body.date !== null && !isCalendarDate(body.date)) add("Input should be a valid date", "date");
  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    const value = body[field as keyof typeof MAX_LENGTHS];
    if (value && [...value].length > max) add(`String should have at most ${max} characters`, field);
  }
  if (body.scope && body.scope !== "local" && body.scope !== "international") add("Input should be 'local' or 'international'", "scope");
  if (body.location) {
    if (body.location.country_code?.length !== COUNTRY_CODE_LENGTH) add("String should have 2 characters", "location", "country_code");
    if ([...(body.location.city ?? "")].length > CITY_MAX) add(`String should have at most ${CITY_MAX} characters`, "location", "city");
  }
  if (errors.length) {
    const detail = { errors };
    throw ApiError.fromBody(422, JSON.stringify({ error: "validation_error", message: "Request validation failed", detail }));
  }
}
