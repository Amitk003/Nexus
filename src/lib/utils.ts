import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(ts: number | null | undefined): string {
  if (!ts) return "never confirmed";
  const diff = Date.now() - ts;
  const mins = Math.max(0, Math.round(diff / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export function formatClock(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** Staleness tier for a "last confirmed" timestamp. */
export type Freshness = "live" | "fresh" | "aging" | "stale" | "unknown";

export function freshness(ts: number | null | undefined): Freshness {
  if (!ts) return "unknown";
  const mins = (Date.now() - ts) / 60000;
  if (mins < 15) return "live";
  if (mins < 60) return "fresh";
  if (mins < 360) return "aging";
  return "stale";
}
