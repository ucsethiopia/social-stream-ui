"use client";

import { ExternalLink, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { ComposerState } from "@/components/composer/use-composer-state";
import { NoDestinationNotice } from "@/components/publish/no-destination-notice";
import { DestinationRow, type RowPhase } from "@/components/publish/destination-row";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useFocusReturn } from "@/hooks/use-focus-return";
import { usePublishPost } from "@/hooks/use-post-mutations";
import type { ChannelId, PublishResponse } from "@/lib/api/types";
import { errorMessage } from "@/lib/errors";
import { CHANNEL_ORDER, CHANNELS, WEBSITE } from "@/lib/platforms";
import { destinationGap, publishLabel, publishOutcome, type SiteUrl } from "@/lib/publish-destinations";
import { hasErrors } from "@/lib/readiness";
import { articleUrl } from "@/lib/website";

interface PublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: ComposerState;
  onDone: () => void;
}

function outcomeOf(res: PublishResponse, siteUrl: SiteUrl) {
  const results = Object.values(res.channels);
  const failed = results.filter((r) => r?.status === "failed").length;
  return publishOutcome(siteUrl, results.length - failed, failed);
}

export function PublishDialog({ open, onOpenChange, state: s, onDone }: PublishDialogProps) {
  const publish = usePublishPost();
  const router = useRouter();
  const focus = useFocusReturn();
  const [phase, setPhase] = useState<RowPhase>("review");
  const [response, setResponse] = useState<PublishResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const channels = CHANNEL_ORDER.filter((c) => s.selected.has(c));
  const websiteIssues = s.issues.website ?? [];
  const hasSite = s.siteUrl !== null;
  // Without a website its row is off, so say what the post itself still needs next to the button.
  const contentErrors = hasSite ? [] : websiteIssues.filter((i) => i.level === "error");
  const gap = destinationGap(s.siteUrl, channels.length);
  const failedUploads = s.media.failedCount;
  const blocked =
    gap !== null || hasErrors(websiteIssues) || channels.some((c) => hasErrors(s.issues[c] ?? [])) || s.media.isUploading || failedUploads > 0;
  const outcome = response ? outcomeOf(response, s.siteUrl) : null;
  const liveUrl = response && s.post ? articleUrl(s.siteUrl, s.post) : null;

  const run = async () => {
    setError(null);
    setPhase("publishing");
    try {
      const id = await s.autosave.flush(s.form.getValues());
      if (id === null) throw new Error("Add a title or body before publishing.");
      // Publishing can't be undone, so never put the post out under the old date.
      if (s.autosave.isDateUnsaved()) {
        throw new Error("The server refused the new date. Set the date back to the original to publish.");
      }
      const res = await publish.mutateAsync({ id, body: { channels } });
      // Everything is saved now; later edits to the published post start from a clean form.
      s.form.reset(s.form.getValues());
      setResponse(res);
      setPhase("done");
      const { tone, title } = outcomeOf(res, s.siteUrl);
      toast[tone](title);
    } catch (err) {
      setPhase("review");
      setError(errorMessage(err));
    }
  };

  // Save first: creating a draft rewrites the URL, which would cancel a navigation already under way.
  const openSettings = async () => {
    try {
      await s.autosave.flush(s.form.getValues());
      router.push("/settings");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (phase === "publishing") return;
    if (!next && phase === "done") return onDone();
    onOpenChange(next);
  };

  const toggle = (channel: ChannelId, on: boolean) => {
    if (on !== s.destinations.selected.has(channel)) s.destinations.toggle(channel);
  };

  const title = outcome ? outcome.title : phase === "publishing" ? "Publishing" : "Review and publish";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-lg gap-5"
        showCloseButton={phase !== "publishing"}
        onOpenAutoFocus={focus.capture}
        onCloseAutoFocus={focus.restore}
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
          <DialogDescription>
            {outcome
              ? outcome.description
              : "Check where this goes. Publishing can't be undone, and you can't add channels to a post once it's published."}
          </DialogDescription>
        </DialogHeader>

        <ul className="flex flex-col gap-2">
          <DestinationRow platform={WEBSITE} issues={websiteIssues} on={hasSite} locked disabledReason={hasSite ? undefined : "Not set up"} phase={phase} result="website-ok" index={0} />
          {CHANNEL_ORDER.map((c, i) => {
            const notConnected = s.connection.known && !s.connection.connected.has(c);
            return (
              <DestinationRow
                key={c}
                index={i + 1}
                platform={CHANNELS[c]}
                issues={s.issues[c] ?? []}
                on={s.selected.has(c)}
                onToggle={(on) => toggle(c, on)}
                disabledReason={notConnected ? "Not connected" : undefined}
                phase={phase}
                result={response?.channels[c]}
              />
            );
          })}
        </ul>

        {phase === "review" && <NoDestinationNotice gap={gap} siteUrl={s.siteUrl} isAdmin={s.isAdmin} onOpenSettings={() => void openSettings()} />}

        {error && (
          <p role="alert" className="flex gap-2 rounded-md bg-destructive-soft px-3 py-2 text-sm text-destructive">
            <Info className="mt-0.5 size-4 shrink-0" /> {error}
          </p>
        )}

        <DialogFooter className="gap-2">
          {phase === "done" ? (
            <>
              {liveUrl && (
                <Button variant="outline" asChild>
                  <a href={liveUrl} target="_blank" rel="noreferrer">
                    <ExternalLink /> View on website
                  </a>
                </Button>
              )}
              <Button onClick={onDone}>Done</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={phase === "publishing"}>
                Keep editing
              </Button>
              <Button
                onClick={() => void run()}
                disabled={blocked || phase === "publishing"}
                className="font-semibold"
              >
                {phase === "publishing" ? "Publishing" : publishLabel(s.siteUrl, channels.map((c) => CHANNELS[c].label))}
              </Button>
            </>
          )}
        </DialogFooter>
        {blocked && phase === "review" && (gap === null || contentErrors.length > 0) && (
          <p className="-mt-2 text-right text-xs text-muted-foreground">
            {s.media.isUploading
              ? "Wait for images to finish uploading."
              : failedUploads > 0
                ? `${failedUploads} image${failedUploads > 1 ? "s" : ""} failed to upload. Retry or remove ${failedUploads > 1 ? "them" : "it"} first.`
                : contentErrors.length > 0
                  ? contentErrors.map((i) => i.message).join(" ")
                  : "Fix the items marked in red, or turn those channels off."}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
