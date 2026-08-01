import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Send, CheckCircle2, Phone, ArrowRight } from "lucide-react";
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select, Textarea, Skeleton } from "../components/ui";
import { StatusBadge } from "../components/Badges";
import { formatClock } from "../lib/utils";
import { useDocumentTitle } from "../lib/hooks";
import type { StatusKind } from "../convex/parser";
import type { Id } from "../convex/_generated/dataModel";

const STATUS_OPTIONS: { value: StatusKind; label: string; hint: string; emoji: string }[] = [
  { value: "open", label: "Open", hint: "Serving people right now", emoji: "\ud83d\udfe2" },
  { value: "limited", label: "Limited", hint: "Low stock / few spots left", emoji: "\ud83d\udfe1" },
  { value: "closed", label: "Closed", hint: "Not serving right now", emoji: "\ud83d\udd34" },
];

const UNIT_OPTIONS = ["", "meals", "boxes", "bags", "beds", "people", "families"];

export default function Provider() {
  const resources = useQuery(api.resources.listResources);
  const seed = useMutation(api.resources.seedIfEmpty);
  const update = useMutation(api.statuses.updateFromWeb);
  const seededRef = useRef(false);

  useDocumentTitle("Provider update form");

  const [resourceId, setResourceId] = useState<string>("");
  const [status, setStatus] = useState<StatusKind>("open");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [untilText, setUntilText] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ resourceName: string; confirmedAt: number } | null>(null);

  useEffect(() => {
    if (resources !== undefined && resources.length === 0 && !seededRef.current) {
      seededRef.current = true;
      void seed();
    }
  }, [resources, seed]);

  const selectedSite = useMemo(
    () => resources?.find((r) => r._id === resourceId) ?? null,
    [resources, resourceId]
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resourceId) return;
    setSubmitting(true);
    try {
      const res = await update({
        resourceId: resourceId as Id<"resources">,
        status,
        quantity: quantity ? Number(quantity) : undefined,
        unit: unit || undefined,
        untilText: untilText || undefined,
        note: note || undefined,
      });
      setDone({ resourceName: res.resourceName, confirmedAt: res.confirmedAt });
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setDone(null);
    setQuantity("");
    setUnit("");
    setUntilText("");
    setNote("");
  }

  return (
    <div>
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="container-nx py-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Provider update form
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The web form is the backup path \u2014 most providers will text instead. Same
            engine, same live board, same timestamps. No account needed for this prototype.
          </p>
        </div>
      </section>

      <section className="container-nx grid gap-8 py-10 lg:grid-cols-5">
        {/* Form */}
        <div className="lg:col-span-3">
          {done ? (
            <Card className="p-6 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h2 className="mt-4 font-display text-2xl font-bold text-foreground">
                {done.resourceName} updated!
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Status published to the live board at{" "}
                <span className="font-semibold text-foreground">{formatClock(done.confirmedAt)}</span>.
                Anyone checking right now sees it.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/board">
                  <Button>
                    See it on the live board <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="outline" onClick={reset}>
                  Make another update
                </Button>
              </div>
            </Card>
          ) : (
            <form onSubmit={onSubmit} className="card-nx space-y-5 p-6">
              <div>
                <label htmlFor="site-select" className="mb-1.5 block text-sm font-semibold text-foreground">Your site</label>
                {resources === undefined ? (
                  <Skeleton className="h-10" />
                ) : (
                  <Select id="site-select" value={resourceId} onChange={(e) => setResourceId(e.target.value)} required>
                    <option value="" disabled>Select your site\u2026</option>
                    {resources.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name} \u00b7 {r.neighborhood}
                      </option>
                    ))}
                  </Select>
                )}
                {selectedSite && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    Last confirmed: <StatusBadge status={selectedSite.status} />{" "}
                    {selectedSite.lastUpdated ? formatClock(selectedSite.lastUpdated) : "never"}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold text-foreground">Current status</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatus(opt.value)}
                      aria-pressed={status === opt.value}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        status === opt.value
                          ? "border-ring/60 bg-secondary shadow-soft"
                          : "border-border hover:border-ring/30"
                      }`}
                    >
                      <p className="text-sm font-bold text-foreground">
                        {opt.emoji} {opt.label}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{opt.hint}</p>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="qty" className="mb-1.5 block text-sm font-semibold text-foreground">
                    Quantity <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <Input
                    id="qty"
                    type="number"
                    min={0}
                    placeholder="e.g. 24"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="unit" className="mb-1.5 block text-sm font-semibold text-foreground">Unit</label>
                  <Select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>{u || "\u2014 none \u2014"}</option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="until" className="mb-1.5 block text-sm font-semibold text-foreground">
                    Open until <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <Input
                    id="until"
                    placeholder="e.g. 8pm"
                    value={untilText}
                    onChange={(e) => setUntilText(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="note" className="mb-1.5 block text-sm font-semibold text-foreground">
                    Note <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <Input
                    id="note"
                    placeholder="e.g. fresh produce today"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" size="lg" disabled={!resourceId || submitting} className="w-full">
                <Send className="h-4 w-4" />
                {submitting ? "Publishing\u2026" : "Publish status"}
              </Button>
            </form>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> Prefer texting?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Text your site&rsquo;s registered phone with a one-liner:</p>
              <div className="space-y-1.5 rounded-lg border border-border/70 bg-secondary/40 p-3 font-mono text-xs text-foreground/90">
                <p>MEALS 24 till 8pm</p>
                <p>SHELTER 3 beds</p>
                <p>PANT 10 boxes</p>
                <p>CLOSED</p>
                <p>OPEN till 6</p>
              </div>
              <p className="text-xs">
                You get an instant confirmation text back. Try it live in the{" "}
                <Link to="/inbox" className="font-semibold text-primary hover:underline">
                  demo inbox \u2192
                </Link>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why timestamps matter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <p>
                The #1 problem with help networks isn&rsquo;t missing data \u2014 it&rsquo;s{" "}
                <em>silently stale</em> data. Every Nexus card shows how old a status is,
                and the network surfaces it as Live, Fresh, Aging, or Unconfirmed.
              </p>
              <p>
                In this demo, seeded sites age naturally, so you can watch a status move
                from Live to Unconfirmed over time.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
