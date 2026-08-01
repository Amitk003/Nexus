import { MapPin, Phone, Clock } from "lucide-react";
import type { ResourceType } from "../convex/parser";
import { StatusBadge, StalenessBadge, type BoardStatus } from "./Badges";
import { cn } from "../lib/utils";

export interface ResourceCardData {
  _id: string;
  name: string;
  type: ResourceType;
  address: string;
  neighborhood: string;
  phone: string | null;
  hours: string;
  status: BoardStatus;
  capacityText: string | null;
  untilText: string | null;
  lastUpdated: number | null;
  notes?: string | null;
}

export const TYPE_ICON: Record<ResourceType, string> = {
  meals: "[M]",
  pantry: "[P]",
  shelter: "[S]",
  clinic: "[C]",
  mutual_aid: "[MA]",
};

export const TYPE_LABEL: Record<ResourceType, string> = {
  meals: "Meals",
  pantry: "Pantry",
  shelter: "Shelter",
  clinic: "Clinic",
  mutual_aid: "Mutual aid",
};

export default function ResourceCard({
  site,
  onClick,
  className,
}: {
  site: ResourceCardData;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "card-nx card-nx-hover w-full cursor-pointer text-left",
        site.status === "closed" && "opacity-80",
        className
      )}
    >
      <div className="flex items-start gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-lg">
          {TYPE_ICON[site.type]}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-[15px] font-semibold leading-snug text-foreground">
              {site.name}
            </p>
            <StatusBadge status={site.status} />
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{site.neighborhood}</span>
            <span className="text-border">/</span>
            <span className="truncate">{TYPE_LABEL[site.type]}</span>
          </p>
          {site.capacityText && (
            <p className="mt-1.5 text-sm font-medium text-foreground/90">
              {site.capacityText}
              {site.untilText ? ` / until ${site.untilText}` : ""}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <StalenessBadge ts={site.lastUpdated} />
            {site.phone && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Phone className="h-3 w-3" />
                {site.phone}
              </span>
            )}
          </div>
        </div>
      </div>
      {site.hours && (
        <div className="flex items-center gap-1.5 border-t border-border/60 px-4 py-2 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" />
          {site.hours}
        </div>
      )}
    </button>
  );
}
