import type { NewsScope } from "@/lib/api/types";
import { config } from "@/lib/config";

/** What the website calls each scope in its news filter. */
export const SCOPE_LABELS: Record<NewsScope, string> = { local: "Local", international: "Overseas" };

/** Anywhere outside the home country is overseas. */
export function scopeFor(country: string, home: string = config.homeCountry): NewsScope {
  return country === home ? "local" : "international";
}
