import { cn } from "../lib/utils";
import type { StatusKind } from "../convex/parser";
import type { Freshness } from "../lib/utils";
import { Badge } from "./ui";

/** DB status union, including the "unknown" fallback for never-confirmed sites. */
export type BoardStatus = StatusKind | "unknown";

export const STATUS_LABEL: Record<BoardStatus, string> = {
  open: "Open",
  limited: "Limited",
  closed: "Closed",
  unknown: "No update",
};

export function StatusBadge({ status, className }: { status: BoardStatus; className?: string }) {
  const tone =
    status === "open" ? "success" : status === "limited" ? "warning" : status === "closed" ? "danger" : "muted";
  return (
    <Badge tone={tone} className={className}>
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "open" && "bg-emerald-600 dark:bg-emerald-400",
          status === "limited" && "bg-amber-500",
          status === "closed" && "bg-red-600",
          status === "unknown" && "bg-muted-foreground/60"
        )}
      />
      {STATUS_LABEL[status]}
    </Badge>
  );
}

/** "Last confirmed" staleness pill — the trust mechanism of the whole app. */
export function StalenessBadge({ ts, className }: { ts: number | null; className?: string }) {
  const level: Freshness = !ts
    ? "unknown"
    : (Date.now() - ts) / 60000 < 15
      ? "live"
      : (Date.now() - ts) / 60000 < 60
        ? "fresh"
        : (Date.now() - ts) / 60000 < 360
          ? "aging"
          : "stale";

  const labels: Record<Freshness, string> = {
    live: "Live",
    fresh: "Fresh",
    aging: "Aging",
    stale: "Unconfirmed",
    unknown: "Never",
  };

  const classes: Record<Freshness, string> = {
    live: "text-emerald-700 dark:text-emerald-400",
    fresh: "text-teal-700 dark:text-teal-400",
    aging: "text-amber-700 dark:text-amber-400",
    stale: "text-red-700 dark:text-red-400",
    unknown: "text-muted-foreground",
  };

  const dots: Record<Freshness, string> = {
    live: "bg-emerald-500",
    fresh: "bg-teal-500",
    aging: "bg-amber-500",
    stale: "bg-red-500",
    unknown: "bg-muted-foreground/60",
  };

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide", classes[level], className)}>
      <span className="relative flex h-2 w-2">
        {level === "live" && (
          <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-60", dots[level])} />
        )}
        <span className={cn("relative inline-flex h-2 w-2 rounded-full", dots[level])} />
      </span>
      {labels[level]} · {ts ? timeAgoShort(ts) : "no update yet"}
    </span>
  );
}

function timeAgoShort(ts: number): string {
  const mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}
