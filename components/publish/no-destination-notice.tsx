import { Info } from "lucide-react";
import type { DestinationGap, SiteUrl } from "@/lib/publish-destinations";

interface NoDestinationNoticeProps {
  gap: DestinationGap | null;
  siteUrl: SiteUrl;
  isAdmin: boolean;
  onOpenSettings: () => void;
}

/** Explains why publishing is blocked, or what happens to a post when there's no website yet. */
export function NoDestinationNotice({ gap, siteUrl, isAdmin, onOpenSettings }: NoDestinationNoticeProps) {
  if (gap === "unknown") {
    return <p className="text-sm text-muted-foreground">Checking whether your organisation has a website. If this stays, reload the page or pick a channel.</p>;
  }
  if (gap === "none") {
    return (
      <div role="note" className="flex gap-2 rounded-md bg-warning-soft px-3 py-2 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
        <p>
          <span className="font-medium">This post has nowhere to go yet.</span> Turn on a connected channel, or{" "}
          {isAdmin ? (
            <>
              <button type="button" onClick={onOpenSettings} className="rounded-sm text-left font-medium underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                add your website in Settings
              </button>
              . Your draft will be saved.
            </>
          ) : (
            "ask an admin to add your website in Settings."
          )}
        </p>
      </div>
    );
  }
  if (siteUrl === null) {
    return <p className="text-xs text-muted-foreground">Published posts are also kept in your public feed, so this one will show up if you connect a website later.</p>;
  }
  return null;
}
