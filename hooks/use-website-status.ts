"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/use-api";
import { useCompany } from "@/hooks/use-company";
import { queryKeys, staleTimes } from "@/lib/api/query-keys";
import { siteUrlFor } from "@/lib/website";
import { checkSite } from "@/lib/website-check";

const FEED_SAMPLE = 1;

/** The organisation's website: a URL, null when it has none, undefined while loading or if it couldn't load. */
export function useSiteUrl(): string | null | undefined {
  const { data: company } = useCompany();
  return company ? siteUrlFor(company) : undefined;
}

/** Whether the website answers this browser. */
export function useSiteReach(siteUrl: string | null | undefined) {
  const { org } = useApi();
  return useQuery({
    queryKey: queryKeys.siteReach(org, siteUrl ?? ""),
    queryFn: () => checkSite(siteUrl ?? ""),
    staleTime: staleTimes.siteReach,
    enabled: Boolean(siteUrl),
  });
}

/** The public feed the website reads, and how many posts are in it. */
export function usePublicFeed(slug: string | undefined) {
  const { api, org, ready } = useApi();
  return useQuery({
    queryKey: queryKeys.publicFeed(org, slug ?? ""),
    queryFn: () => api.publicNews.feed(slug ?? "", { page: 1, page_size: FEED_SAMPLE }),
    staleTime: staleTimes.posts,
    enabled: ready && Boolean(slug),
  });
}
