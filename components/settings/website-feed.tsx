"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { feedExample, feedUrl } from "@/lib/website-feed";

const COPIED_MS = 2000;

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      toast.error("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => void copy()} aria-label={label}>
      {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
    </Button>
  );
}

/** What the organisation's developer needs to show posts on the site. */
export function WebsiteFeed({ slug }: { slug: string }) {
  const url = feedUrl(slug);
  const example = feedExample(slug);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-medium">For your developer</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          The feed is public and lists your published posts, newest first. Drafts are never in it, and it doesn&apos;t need a key.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-2 pl-3">
        <code className="min-w-0 flex-1 font-mono text-xs break-all">{url}</code>
        <CopyButton text={url} label="Copy feed address" />
      </div>
      <div className="rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b py-2 pr-2 pl-3">
          <span className="text-xs text-muted-foreground">Example (JavaScript)</span>
          <CopyButton text={example} label="Copy code example" />
        </div>
        <pre tabIndex={0} aria-label="Code example" className="overflow-x-auto p-3 font-mono text-xs leading-relaxed"><code>{example}</code></pre>
      </div>
    </div>
  );
}
