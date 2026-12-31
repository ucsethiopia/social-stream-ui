"use client";

import { RefreshCw } from "lucide-react";
import { SiteReachStatus } from "@/components/shared/site-reach-status";
import { Button } from "@/components/ui/button";
import { usePublicFeed, useSiteReach } from "@/hooks/use-website-status";
import { errorMessage } from "@/lib/errors";

interface WebsiteStatusProps {
  slug: string;
  siteUrl: string | null;
}

function postCount(total: number): string {
  return `Working, ${total} published post${total === 1 ? "" : "s"}`;
}

export function WebsiteStatus({ slug, siteUrl }: WebsiteStatusProps) {
  const feed = usePublicFeed(slug);
  const reach = useSiteReach(siteUrl);
  const checking = feed.isFetching || reach.isFetching;
  const recheck = () => {
    void feed.refetch();
    if (siteUrl) void reach.refetch();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium">Connection check</h3>
        <Button type="button" variant="outline" size="sm" onClick={recheck} disabled={checking}>
          <RefreshCw /> {checking ? "Checking" : "Check again"}
        </Button>
      </div>
      <dl className="divide-y rounded-lg border bg-card px-4 text-sm" aria-live="polite">
        <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
          <dt className="text-muted-foreground">Your feed</dt>
          <dd className={feed.error ? "text-xs text-destructive" : "text-xs"}>
            {feed.isFetching ? "Checking" : feed.error ? errorMessage(feed.error) : feed.data ? postCount(feed.data.total) : "Checking"}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
          <dt className="text-muted-foreground">Your website</dt>
          <dd>
            {siteUrl ? <SiteReachStatus reach={reach.isFetching ? undefined : reach.data} /> : <span className="text-xs text-muted-foreground">Not added yet</span>}
          </dd>
        </div>
      </dl>
      <p className="text-xs text-muted-foreground">
        {reach.data === "no-response"
          ? "The site didn't answer. Check the address, then open the site yourself: some sites block this check even when they're up."
          : "This checks that the site answers. It can't tell whether the site shows your posts, so open its news page to confirm."}
      </p>
    </div>
  );
}
