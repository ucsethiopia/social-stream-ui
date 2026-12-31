"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/states";
import { WebsiteFeed } from "@/components/settings/website-feed";
import { WebsiteForm } from "@/components/settings/website-form";
import { WebsiteStatus } from "@/components/settings/website-status";
import { useCompany } from "@/hooks/use-company";
import { siteUrlFor } from "@/lib/website";

export function WebsitePanel() {
  const { data: company, error, refetch } = useCompany();
  if (error && !company) return <ErrorState error={error} onRetry={() => void refetch()} className="py-8" />;
  if (!company) return <Skeleton className="h-72 rounded-xl" />;

  return (
    <div className="flex flex-col gap-8">
      <WebsiteForm company={company} />
      <WebsiteFeed slug={company.slug} />
      <WebsiteStatus slug={company.slug} siteUrl={siteUrlFor(company)} />
    </div>
  );
}
