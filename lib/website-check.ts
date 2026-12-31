// Checks from the browser whether an organisation's website answers. The response is opaque
// (other sites don't allow reading it), so this proves the server replied, not which page it
// served or that it shows the feed.

export type SiteReach = "reachable" | "no-response" | "unknown";

const CHECK_TIMEOUT_MS = 8000;

interface CheckEnv {
  online: boolean;
  /** Browsers block http:// requests from an https:// page, which says nothing about the site. */
  securePage: boolean;
}

function browserEnv(): CheckEnv {
  return { online: navigator.onLine, securePage: window.location.protocol === "https:" };
}

export async function checkSite(siteUrl: string, env: CheckEnv = browserEnv()): Promise<SiteReach> {
  if (!env.online || (env.securePage && siteUrl.startsWith("http:"))) return "unknown";
  try {
    await fetch(siteUrl, {
      mode: "no-cors",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    return "reachable";
  } catch {
    return "no-response";
  }
}
