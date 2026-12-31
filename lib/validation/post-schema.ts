import { z } from "zod";
import { COUNTRY_CODE_PATTERN } from "@/lib/countries";
import { isCalendarDate } from "@/lib/validation/calendar-date";
import { CITY_MAX, IMAGE_URL_MAX, SUBTITLE_MAX, TITLE_MAX } from "@/lib/validation/limits";

/** Field-level limits from app/schemas/news.py. Publish-readiness lives in lib/readiness.ts. */
export const postDraftSchema = z.object({
  title: z.string().max(TITLE_MAX, `Keep the title under ${TITLE_MAX} characters.`),
  subtitle: z.string().max(SUBTITLE_MAX, `Keep the subtitle under ${SUBTITLE_MAX} characters.`),
  body: z.string(),
  mainTag: z.string().max(TITLE_MAX, `Keep the main tag under ${TITLE_MAX} characters.`),
  highlight: z.boolean(),
  extraTags: z.array(z.string()),
  hashtags: z.array(z.string()),
  // "" only on older posts that never had a location; the city field needs a country first.
  country: z.string().refine((v) => v === "" || COUNTRY_CODE_PATTERN.test(v), "Pick a country from the list."),
  city: z.string().max(CITY_MAX, `Keep the city under ${CITY_MAX} characters.`),
  date: z.string().min(1, "Pick a date.").refine((v) => v === "" || isCalendarDate(v), "Pick a real date."),
  images: z.array(z.string().max(IMAGE_URL_MAX, "One of the image links is too long.")),
});
