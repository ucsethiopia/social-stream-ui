// Build-time configuration. NEXT_PUBLIC_* values are inlined by Next.js, so
// each one must be read with a literal `process.env.X` expression.

const DEFAULT_API_URL = "http://localhost:8002";

function flag(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true";
}

function list(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim().replace(/^@/, ""))
    .filter(Boolean);
}

const DEFAULT_HOME_COUNTRY = "ET";

/** ISO 3166-1 alpha-2, falling back when unset or malformed. */
function countryCode(value: string | undefined): string {
  const code = value?.trim().toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(code) ? code : DEFAULT_HOME_COUNTRY;
}

export const config = {
  apiUrl: (process.env.NEXT_PUBLIC_SOCIAL_STREAM_API_URL?.trim() || DEFAULT_API_URL).replace(/\/$/, ""),
  /** Fixture adapter + mock session: no Clerk, no backend. For design review and offline dev. */
  mock: flag(process.env.NEXT_PUBLIC_API_MOCK),
  /** Real Clerk + a *local* API, with uploads, channels and team changes kept off real systems (lib/api/safe-transport.ts). */
  localSafeMode: flag(process.env.NEXT_PUBLIC_LOCAL_SAFE_MODE),
  /** Optional Clerk JWT template name passed to getToken({ template }). */
  jwtTemplate: process.env.NEXT_PUBLIC_CLERK_JWT_TEMPLATE?.trim() || undefined,
  /** Email domains that may use the app: the sign-in hint, and the gate in proxy.ts. Empty means anyone (open sign-up). */
  allowedEmailDomains: list(process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS),
  /** Where the organisation is based: new posts start here, and any other country counts as overseas. */
  homeCountry: countryCode(process.env.NEXT_PUBLIC_HOME_COUNTRY),
  /** Flip on once the backend accepts `hashtags: string[]` on news (see CLAUDE.md → Backend requests). */
  hashtagsField: flag(process.env.NEXT_PUBLIC_API_HASHTAGS_FIELD),
} as const;
