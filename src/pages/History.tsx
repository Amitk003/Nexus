import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { useState } from "react";
import { History as HistoryIcon } from "lucide-react";
import { StatusBadge } from "../components/Badges";
import { Badge, Skeleton } from "../components/ui";
import { timeAgo, cn } from "../lib/utils";
import { useDocumentTitle } from "../lib/hooks";
import type { StatusKind } from "../convex/parser";

type SourceFilter = "all" | "sms" | "web" | "seed";

function SourceBadge({ source }: { source: string }) {
  if (source === "sms") return <Badge tone="accent">SMS</Badge>;
  if (source === "web") return <Badge>Web form</Badge>;
  if (source === "seed") return <Badge tone="muted">Seed</Badge>;
  return <Badge tone="muted">Demo</Badge>;
}

export default function History() {
  const updates = useQuery(api.resources.recentUpdates, { limit: 60 });
  const [source, setSource] = useState<SourceFilter>("all");

  useDocumentTitle("Status history");

  const filtered =
    updates?.filter((u) => (source === "all" ? true : u.source === source)) ?? [];

  return (
    <div>
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="container-nx py-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Status history
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The last {updates?.length ?? 0} status updates across the network \u2014 patterns
            show up fast: who stays open, who runs out, who goes quiet.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by source">
            {(["all", "sms", "web", "seed"] as SourceFilter[]).map((s) => (
              <button
                key={s}
                onClick={() => setSource(s)}
                aria-pressed={source === s}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                  source === s
                    ? "border-primary bg-primary text-primary-foreground shadow-soft"
                    : "border-border bg-background text-muted-foreground hover:border-ring/50 hover:text-foreground"
                )}
              >
                {s === "all" ? "All sources" : s === "sms" ? "SMS" : s === "web" ? "Web form" : "Seed"}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-nx py-8">
        {updates === undefined ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            {source === "all"
              ? "No updates yet. Try sending a message in the demo inbox."
              : `No ${source} updates yet.`}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((u, i) => (
              <div
                key={i}
                className="card-nx flex items-center gap-4 p-4"
              >
                <div className="shrink-0">
                  <StatusBadge status={u.status} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{u.resourceName}</span>
                    {u.capacityText && (
                      <span className="text-xs text-muted-foreground">
                        \u00b7 {u.capacityText}{u.untilText ? ` until ${u.untilText}` : ""}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <span className="font-mono opacity-70">{u.rawText}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <SourceBadge source={u.source} />
                  <p className="mt-1 text-[11px] text-muted-foreground">{timeAgo(u.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
