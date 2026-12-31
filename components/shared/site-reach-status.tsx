import type { SiteReach } from "@/lib/website-check";
import { cn } from "@/lib/utils";

const REACH: Record<SiteReach | "checking", { label: string; text: string; dot: string }> = {
  checking: { label: "Checking", text: "text-muted-foreground", dot: "bg-muted-foreground" },
  reachable: { label: "Reachable", text: "text-success", dot: "bg-success" },
  "no-response": { label: "No response", text: "text-warning", dot: "bg-warning" },
  unknown: { label: "Can't check", text: "text-muted-foreground", dot: "bg-muted-foreground" },
};

/** undefined = the check is still running. */
export function SiteReachStatus({ reach }: { reach: SiteReach | undefined }) {
  const { label, text, dot } = REACH[reach ?? "checking"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", text)}>
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />
      {label}
    </span>
  );
}
