// Which places a post can go, and what to say about it. A post can only be published once,
// so publishing with nowhere to go would use it up for nothing.

/** The organisation's site: a URL, null when it has none, undefined while that isn't known. */
export type SiteUrl = string | null | undefined;

export type DestinationGap = "none" | "unknown";

/** Why there's nowhere to publish yet, or null when there's at least one destination. */
export function destinationGap(siteUrl: SiteUrl, channelCount: number): DestinationGap | null {
  if (siteUrl || channelCount > 0) return null;
  return siteUrl === null ? "none" : "unknown";
}

export function publishLabel(siteUrl: SiteUrl, channelLabels: string[]): string {
  const names = [...(siteUrl === null ? [] : ["website"]), ...channelLabels];
  if (names.length === 0) return "Publish";
  return names.length === 1 ? `Publish to ${names[0]}` : `Publish to ${names.length} destinations`;
}

export interface PublishOutcome {
  tone: "success" | "warning" | "error";
  title: string;
  description: string;
}

const NO_RESEND = "Fix the cause and post there manually; Social Stream can't resend a published post yet.";

export function publishOutcome(siteUrl: SiteUrl, sent: number, failed: number): PublishOutcome {
  const hasSite = siteUrl !== null;
  if (failed > 0 && !hasSite && sent === 0) {
    return {
      tone: "error",
      title: "Not delivered anywhere",
      description: `No channel accepted the post, and there's no website to show it. ${NO_RESEND}`,
    };
  }
  if (failed > 0) {
    const reached = hasSite ? "The post is in your website feed." : "The post went out.";
    return { tone: "warning", title: "Published with problems", description: `${reached} The channels marked below didn't accept it. ${NO_RESEND}` };
  }
  if (!hasSite) return { tone: "success", title: "Published", description: "The post was sent to every channel you chose." };
  return {
    tone: "success",
    title: "Published",
    description: sent > 0 ? "The post is in your website feed and was sent to every channel you chose." : "The post is in your website feed.",
  };
}
