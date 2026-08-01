import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageSquareText, Radio, Eye, Phone, ArrowRight, Sparkles, MapPin } from "lucide-react";
import { Button, Skeleton } from "../components/ui";
import ResourceCard, { TYPE_LABEL } from "../components/ResourceCard";
import { timeAgo } from "../lib/utils";
import { useDocumentTitle } from "../lib/hooks";

function PhoneMock() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-[300px]"
    >
      {/* Glow */}
      <div className="absolute -inset-6 rounded-[3rem] bg-primary/15 blur-2xl" />
      <div className="relative rounded-[2.6rem] border-[10px] border-foreground/90 bg-background shadow-lift">
        {/* notch */}
        <div className="absolute left-1/2 top-2 h-4 w-24 -translate-x-1/2 rounded-full bg-foreground/90" />
        <div className="flex flex-col gap-2.5 px-4 pb-5 pt-10">
          <div className="rounded-xl border border-border/60 bg-secondary/50 px-3 py-2 text-[10px] text-muted-foreground">
            Nexus · Demo SMS — text us anytime
          </div>
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-3 py-2 text-xs text-secondary-foreground shadow-sm">
              MEALS 24 till 8pm
            </div>
          </div>
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-xs text-primary-foreground shadow-sm">
              🟢 St. Anthony&apos;s updated: OPEN · 24 meals · until 8pm. Confirmed 3:42 PM.
            </div>
          </div>
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-3 py-2 text-xs text-secondary-foreground shadow-sm">
              SHELTER 3 beds
            </div>
          </div>
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-xs text-primary-foreground shadow-sm">
              🟢 SVDP South Shelter updated: OPEN · 3 beds. Confirmed 3:47 PM.
            </div>
          </div>
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-3 py-2 text-xs text-secondary-foreground shadow-sm">
              STATUS
            </div>
          </div>
          <div className="flex justify-end">
            <div className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-xs leading-relaxed text-primary-foreground shadow-sm">
              {`Open now (3:48 PM):
🟢 St. Anthony's · 4 min ago
🟢 GLIDE · 9 min ago
🟡 Project Open Hand · 17 min ago
🟢 SVDP South · 5 min ago

Text STATUS <area> to filter · HELP for help.`}
            </div>
          </div>
          <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-emerald-500" />
            Live · updates appear everywhere instantly
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Landing() {
  const resources = useQuery(api.resources.listResources);
  const stats = useQuery(api.resources.stats);
  const seed = useMutation(api.resources.seedIfEmpty);
  const seededRef = useRef(false);

  useDocumentTitle(null); // "Nexus" only

  useEffect(() => {
    if (resources !== undefined && resources.length === 0 && !seededRef.current) {
      seededRef.current = true;
      void seed();
    }
  }, [resources, seed]);

  const preview =
    resources && resources.length > 0
      ? [...resources]
          .sort((a, b) => (b.lastUpdated ?? 0) - (a.lastUpdated ?? 0))
          .slice(0, 4)
      : [];

  const steps = [
    {
      icon: <MessageSquareText className="h-5 w-5" />,
      title: "1 · Providers text",
      body: "Pantry staff, shelter workers, mutual-aid coordinators text one line: \u201cMEALS 24 till 8pm\u201d. Under 20 seconds, no app, no training.",
    },
    {
      icon: <Radio className="h-5 w-5" />,
      title: "2 · We parse & publish",
      body: "The message becomes a status card with capacity, notes and a \u201clast confirmed\u201d timestamp \u2014 live on the board for everyone.",
    },
    {
      icon: <Eye className="h-5 w-5" />,
      title: "3 · Anyone checks",
      body: "People text STATUS or open the web board to see who has capacity right now. Coordinators stop calling around.",
    },
  ];

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_10%,hsl(var(--accent)/0.18),transparent),radial-gradient(50%_40%_at_10%_20%,hsl(var(--primary)/0.14),transparent)]" />
        <div className="container-nx relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="chip-nx mb-5">
                <Sparkles className="h-3.5 w-3.5 text-accent-foreground" />
                Hackathon prototype · Community Resource Matching
              </span>
              <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Your neighborhood&rsquo;s help network,{" "}
                <span className="text-primary">one text away</span>.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Food pantries, shelters and mutual-aid sites update their capacity by
                texting a short message. Everyone else sees the live picture instantly \u2014
                no more outdated sheets, chaotic group chats, or phone tag.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/board">
                  <Button size="lg">
                    See what&rsquo;s open now <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/provider">
                  <Button size="lg" variant="outline">
                    I run a site \u2014 update it
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Live stats strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-border/70 rounded-2xl border border-border/70 bg-card/70 py-4 shadow-soft backdrop-blur"
              role="region"
              aria-label="Network statistics"
            >
              <div className="px-4 text-center">
                <p className="font-display text-2xl font-bold text-foreground">
                  {stats ? stats.total : <Skeleton className="mx-auto h-7 w-8" />}
                </p>
                <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Sites</p>
              </div>
              <div className="px-4 text-center">
                <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                  {stats ? stats.open : <Skeleton className="mx-auto h-7 w-8" />}
                </p>
                <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Open now</p>
              </div>
              <div className="px-4 text-center">
                <p className="font-display text-2xl font-bold text-foreground">
                  {stats ? stats.fresh : <Skeleton className="mx-auto h-7 w-8" />}
                </p>
                <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                  Confirmed &lt;1h
                </p>
              </div>
            </motion.div>
          </div>

          <PhoneMock />
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="border-t border-border/60 bg-secondary/30 py-16">
        <div className="container-nx">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
              Replace the phone tag with a text
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              The status quo \u2014 Google Sheets, WhatsApp chaos, callback marathons \u2014 fails
              exactly when it matters most. Nexus makes the update loop nearly free.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="card-nx p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
                  {s.icon}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Live preview ---------- */}
      <section className="py-16">
        <div className="container-nx">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
                Live right now
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Seeded with {resources?.length ?? 0} real San Francisco community sites.
                Statuses are self-reported \u2014 confirm before you travel.
              </p>
            </div>
            <Link to="/board" className="text-sm font-semibold text-primary hover:underline">
              Open the full board \u2192
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resources === undefined &&
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40" />)}
            {preview.map((r) => (
              <ResourceCard
                key={r._id}
                site={{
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
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Provider CTA ---------- */}
      <section className="relative overflow-hidden bg-primary py-16 text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_80%_20%,hsl(var(--accent)/0.25),transparent)]" />
        <div className="container-nx relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Running a pantry, shelter or mutual-aid site?
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              Update your status in under 20 seconds by texting, or use the web form.
              No app to install, no training, no passwords to forget. If you can text,
              you can keep your neighbors informed.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/provider">
                <Button size="lg" variant="secondary">
                  Open the web form <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/inbox">
                <Button size="lg" variant="ghost" className="border border-primary-foreground/30">
                  <Phone className="h-4 w-4" /> Try the demo inbox
                </Button>
              </Link>
            </div>
          </div>
          <div className="space-y-2.5">
            {[
              "MEALS 24 till 8pm",
              "SHELTER 3 beds",
              "PANT 10 boxes",
              "CLOSED",
              "OPEN till 6",
            ].map((ex, i) => (
              <motion.div
                key={ex}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="flex items-center justify-between rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-3 backdrop-blur"
              >
                <span className="font-mono text-sm">{ex}</span>
                <span className="text-[11px] text-primary-foreground/70">\u2192 parses to a live status</span>
              </motion.div>
            ))}
            <p className="pt-2 text-center text-xs text-primary-foreground/70">
              Unknown messages always get a helpful reply \u2014 never silence.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- FAQ / trust ---------- */}
      <section className="py-16">
        <div className="container-nx mx-auto max-w-3xl">
          <h2 className="text-center font-display text-3xl font-bold tracking-tight text-foreground">
            Built for trust, not just speed
          </h2>
          <div className="mt-8 space-y-3">
            {[
              {
                q: "How do I know a status is current?",
                a: "Every card shows a \u201clast confirmed\u201d timestamp with a freshness color \u2014 Live (<15 min), Fresh (<1 hr), Aging, or Unconfirmed (>6 hrs). Stale sites are never hidden, because hiding them is how people get let down.",
              },
              {
                q: "Who can update a site?",
                a: "Registered provider phone numbers can post updates. Anyone can query availability with STATUS. This prototype seeds demo providers; real networks would onboard their own staff numbers.",
              },
              {
                q: "What about people without smartphones?",
                a: "The whole system runs over plain SMS. No app, no data plan beyond texting \u2014 that\u2019s the point. The Twilio webhook and the in-app demo inbox share the exact same engine.",
              },
              {
                q: "Is this an official service?",
                a: "No. Nexus is a community tool for hackathon demonstration. Always call the site directly to confirm availability. See the disclaimer in the footer.",
              },
            ].map((f) => (
              <details key={f.q} className="card-nx group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-foreground">
                  {f.q}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45">\uff0b</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {stats ? `${stats.total} sites \u00b7 ${new Set(resources?.map((r) => r.neighborhood)).size} neighborhoods \u00b7 last network update ${timeAgo(stats.lastNetworkUpdate)}` : "\u2026"}
            </span>
            <span className="text-xs text-muted-foreground">\u00b7</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              {resources?.length
                ? `Types: ${[...new Set(resources.map((r) => r.type))].map((t) => TYPE_LABEL[t]).join(", ")}`
                : "\u2026"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
