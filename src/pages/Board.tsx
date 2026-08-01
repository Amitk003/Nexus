import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LayoutList, Map as MapIcon, MapPin, Phone, Clock, ExternalLink, PenLine } from "lucide-react";
import ResourceCard, { TYPE_LABEL, type ResourceCardData } from "../components/ResourceCard";
import SiteMap from "../components/SiteMap";
import { StatusBadge, StalenessBadge } from "../components/Badges";
import { Button, Dialog, Skeleton, Select, Badge } from "../components/ui";
import { timeAgo, cn } from "../lib/utils";
import { useDocumentTitle } from "../lib/hooks";
import type { ResourceType } from "../convex/parser";

const TYPE_FILTERS: (ResourceType | "all")[] = ["all", "meals", "pantry", "shelter", "clinic", "mutual_aid"];

export default function Board() {
  const resources = useQuery(api.resources.listResources);
  const stats = useQuery(api.resources.stats);
  const seed = useMutation(api.resources.seedIfEmpty);
  const seededRef = useRef(false);

  useDocumentTitle("Live capacity board");

  const [view, setView] = useState<"list" | "map">("list");
  const [typeFilter, setTypeFilter] = useState<ResourceType | "all">("all");
  const [hoodFilter, setHoodFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (resources !== undefined && resources.length === 0 && !seededRef.current) {
      seededRef.current = true;
      void seed();
    }
  }, [resources, seed]);

  const neighborhoods = useMemo(
    () => [...new Set((resources ?? []).map((r) => r.neighborhood))].sort(),
    [resources]
  );

  const filtered = useMemo(() => {
    const all = resources ?? [];
    return all
      .filter((r) => (typeFilter === "all" ? true : r.type === typeFilter))
      .filter((r) => (hoodFilter === "all" ? true : r.neighborhood === hoodFilter))
      .sort((a, b) => (b.lastUpdated ?? 0) - (a.lastUpdated ?? 0));
  }, [resources, typeFilter, hoodFilter]);

  const selected =
    resources?.find((r) => r._id === selectedId) ?? null;
  const history = useQuery(api.resources.getHistory, selected ? { resourceId: selected._id } : "skip");

  const cards: ResourceCardData[] = (filtered ?? []).map((r) => ({
    _id: r._id,
    name: r.name,
    type: r.type,
    address: r.address,
    neighborhood: r.neighborhood,
    phone: r.phone,
    hours: r.hours,
    status: r.status,
    capacityText: r.capacityText,
    untilText: r.untilText,
    lastUpdated: r.lastUpdated,
    notes: r.notes,
  }));

  return (
    <div>
      {/* Header */}
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="container-nx py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Live capacity board
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                San Francisco · self-reported by providers ·{" "}
                <span className="font-medium text-foreground/80">
                  {stats ? `${stats.open} open now` : "…"}
                </span>{" "}
                · last network update{" "}
                {stats?.lastNetworkUpdate ? timeAgo(stats.lastNetworkUpdate) : "…"}
              </p>
            </div>
            <Link to="/provider">
              <Button size="sm">
                <PenLine className="h-3.5 w-3.5" /> Update a site
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {TYPE_FILTERS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  aria-pressed={typeFilter === t}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                    typeFilter === t
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : "border-border bg-background text-muted-foreground hover:border-ring/50 hover:text-foreground"
                  )}
                >
                  {t === "all" ? "All" : TYPE_LABEL[t]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Select
                value={hoodFilter}
                onChange={(e) => setHoodFilter(e.target.value)}
                className="max-w-[220px]"
                aria-label="Filter by neighborhood"
              >
                <option value="all">All neighborhoods</option>
                {neighborhoods.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </Select>
              <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-1" role="group" aria-label="View mode">
                <button
                  onClick={() => setView("list")}
                  aria-pressed={view === "list"}
                  aria-label="Switch to list view"
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                    view === "list" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutList className="h-3.5 w-3.5" /> List
                </button>
                <button
                  onClick={() => setView("map")}
                  aria-pressed={view === "map"}
                  aria-label="Switch to map view"
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                    view === "map" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MapIcon className="h-3.5 w-3.5" /> Map
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container-nx py-8">
        {resources === undefined ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44" />
            ))}
          </div>
        ) : view === "map" ? (
          <div className="card-nx h-[560px] overflow-hidden" role="region" aria-label="Map of community resources">
            {filtered.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <MapIcon className="h-10 w-10 text-muted-foreground/40" />
                <p className="mt-3 text-sm text-muted-foreground">No sites match those filters.</p>
              </div>
            ) : (
              <SiteMap
                sites={filtered.map((r) => ({
                  _id: r._id,
                  name: r.name,
                  neighborhood: r.neighborhood,
                  lat: r.lat,
                  lng: r.lng,
                  status: r.status,
                  capacityText: r.capacityText,
                  untilText: r.untilText,
                  lastUpdated: r.lastUpdated,
                }))}
                className="h-full w-full"
              />
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
                No sites match those filters.
              </div>
            )}
            {cards.map((site) => (
              <ResourceCard key={site._id} site={site} onClick={() => setSelectedId(site._id)} />
            ))}
          </div>
        )}
      </section>

      {/* Detail dialog */}
      <Dialog open={selected !== null} onClose={() => setSelectedId(null)}>
        {selected && (
          <div>
            <div className="flex items-start justify-between gap-4 p-5 pb-3">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-lg">
                  {selected.type === "meals" ? "🍽️" : selected.type === "pantry" ? "🧺" : selected.type === "shelter" ? "🛏️" : selected.type === "clinic" ? "🩺" : "🤝"}
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-foreground">{selected.name}</h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {selected.address}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Close detail panel"
              >
                ✕
              </button>
            </div>

            <div className="px-5 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selected.status} />
                <Badge tone="muted">{TYPE_LABEL[selected.type]}</Badge>
                <StalenessBadge ts={selected.lastUpdated} />
              </div>
              {selected.capacityText && (
                <p className="mt-3 text-base font-semibold text-foreground">
                  {selected.capacityText}
                  {selected.untilText ? ` · until ${selected.untilText}` : ""}
                </p>
              )}
              {selected.notes && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{selected.notes}</p>
              )}
            </div>

            <div className="grid gap-3 px-5 py-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 shrink-0" /> {selected.hours}
              </div>
              {selected.phone && (
                <a
                  href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}
                  className="flex items-center gap-2 text-foreground/80 hover:text-primary"
                >
                  <Phone className="h-4 w-4 shrink-0" /> {selected.phone}
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-2 px-5 pb-5">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.address)}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button size="sm" variant="outline">
                  <MapPin className="h-3.5 w-3.5" /> Directions
                </Button>
              </a>
              {selected.website && (
                <a href={selected.website} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="ghost">
                    <ExternalLink className="h-3.5 w-3.5" /> Website
                  </Button>
                </a>
              )}
              <Link to="/provider" className="ml-auto">
                <Button size="sm">
                  <PenLine className="h-3.5 w-3.5" /> Update this site
                </Button>
              </Link>
            </div>

            {/* History */}
            <div className="border-t border-border/70 bg-secondary/20 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Status history · last 48h
              </p>
              <div className="mt-3 space-y-2">
                {history === undefined && <Skeleton className="h-10" />}
                {history?.length === 0 && (
                  <p className="text-xs text-muted-foreground">No recorded updates yet.</p>
                )}
                {history?.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-card px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={h.status} />
                        {h.capacityText && (
                          <span className="truncate text-xs font-medium text-foreground/90">
                            {h.capacityText}
                            {h.untilText ? ` · until ${h.untilText}` : ""}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        via {h.source === "sms" ? "SMS" : h.source === "web" ? "web form" : h.source === "seed" ? "seed" : "demo"} · {h.rawText}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(h.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
