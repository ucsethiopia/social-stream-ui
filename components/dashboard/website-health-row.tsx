"use client";

import Link from "next/link";
import { ACTION_CLASS } from "@/components/dashboard/panel";
import { PlatformIcon } from "@/components/shared/platform-icon";
import { SiteReachStatus } from "@/components/shared/site-reach-status";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompany } from "@/hooks/use-company";
import { useSiteReach, useSiteUrl } from "@/hooks/use-website-status";
import { WEBSITE } from "@/lib/platforms";
import { cn } from "@/lib/utils";

const SETTINGS_HREF = "/settings";

function Status() {
  const siteUrl = useSiteUrl();
  const { isError } = useCompany();
  const reach = useSiteReach(siteUrl);

  if (siteUrl === null) {
    return <Link href={SETTINGS_HREF} aria-label="Add your website" className={ACTION_CLASS}>Add</Link>;
  }
  if (siteUrl === undefined) {
    return isError ? <span className="text-xs text-muted-foreground">Couldn&apos;t load</span> : <Skeleton className="h-4 w-16" />;
  }
  return (
    <>
      <SiteReachStatus reach={reach.data} />
      {reach.data === "no-response" && (
        <Link href={SETTINGS_HREF} aria-label="Check your website settings" className={ACTION_CLASS}>Check</Link>
      )}
    </>
  );
}

/** The website's line in Channel health: set up or not, and whether it answers. */
export function WebsiteHealthRow() {
  const siteUrl = useSiteUrl();
  return (
    <div className="flex items-center gap-3 border-b px-4 py-3">
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full",
          siteUrl ? cn(WEBSITE.bgClass, "text-brand-foreground") : "bg-muted text-muted-foreground",
        )}
      >
        <PlatformIcon id="website" className="size-3.5" />
      </span>
      <span className="min-w-0 truncate text-sm font-medium">Website</span>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <Status />
      </div>
    </div>
  );
}
