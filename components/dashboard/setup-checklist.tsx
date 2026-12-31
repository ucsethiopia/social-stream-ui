"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { ACTION_CLASS, MODULE_GAP_CLASS, MODULE_TITLE_CLASS, PANEL_CLASS } from "@/components/dashboard/panel";
import { useChannelStatus } from "@/hooks/use-channels";
import { useSiteUrl } from "@/hooks/use-website-status";
import { cn } from "@/lib/utils";

interface SetupChecklistProps {
  /** undefined while loading */
  publishedCount: number | undefined;
  onCreate: () => void;
}

/** First steps for a new organisation. Goes away once posts have somewhere to go and one is published. */
export function SetupChecklist({ publishedCount, onCreate }: SetupChecklistProps) {
  const siteUrl = useSiteUrl();
  const { data: channels } = useChannelStatus();
  // Wait for everything, so the list never flashes for an organisation that's already set up.
  if (siteUrl === undefined || !channels || publishedCount === undefined) return null;

  const hasSite = siteUrl !== null;
  const hasChannel = channels.some((c) => c.is_active);
  const hasDestination = hasSite || hasChannel;
  const hasPublished = publishedCount > 0;
  if (hasDestination && hasPublished) return null;

  const steps = [
    { title: "Add your website", detail: "Your site shows posts by reading your feed. Settings has the details for your developer.", done: hasSite, action: <Link href="/settings" className={ACTION_CLASS}>Add website</Link> },
    { title: "Connect a social channel", detail: "LinkedIn, Telegram, Facebook or Instagram.", done: hasChannel, action: <Link href="/channels" className={ACTION_CLASS}>Connect</Link> },
    {
      title: "Publish your first post",
      detail: hasDestination ? "Write it once and check each preview before it goes out." : "You can draft now. Publishing opens once you have a website or a channel.",
      done: hasPublished,
      action: <button type="button" onClick={onCreate} className={ACTION_CLASS}>Write a post</button>,
    },
  ];

  return (
    <section aria-labelledby="setup-heading" className={MODULE_GAP_CLASS}>
      <div>
        <h2 id="setup-heading" className={MODULE_TITLE_CLASS}>Get set up</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">You need a website or a social channel before you can publish. You can add the other later.</p>
      </div>
      <ol className={cn(PANEL_CLASS, "divide-y")}>
        {steps.map((step, i) => (
          <li key={step.title} className="flex items-center gap-3 px-4 py-3">
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full text-xs font-medium",
                step.done ? "bg-success-soft text-success" : "bg-muted text-muted-foreground",
              )}
            >
              {step.done ? <Check className="size-3.5" aria-label="Done" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm font-medium", step.done && "text-muted-foreground")}>{step.title}</p>
              {!step.done && <p className="text-xs text-muted-foreground">{step.detail}</p>}
            </div>
            {!step.done && step.action}
          </li>
        ))}
      </ol>
    </section>
  );
}
