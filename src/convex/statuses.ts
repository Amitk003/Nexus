import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { parseSms, normalizePhone, type StatusKind } from "./parser";
import { HELP_REPLY } from "./seedData";
import type { Doc, Id } from "./_generated/dataModel";

/**
 * Core SMS engine. Both the Twilio webhook (via HTTP action) and the in-app
 * demo inbox call this same mutation, so the demo and the real phone number
 * are guaranteed to behave identically.
 *
 * Flows:
 *   HELP             -> help text
 *   STATUS [area]    -> fresh summary of the network (anyone can query)
 *   <update message> -> resolve provider phone -> record status -> confirm
 */

const SUMMARY_WINDOW_MS = 60 * 60 * 1000; // "confirmed within the last hour"

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function freshnessLabel(ts: number | undefined, now: number): string {
  if (!ts) return "never confirmed";
  const mins = Math.max(0, Math.round((now - ts) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

function statusWord(s: StatusKind | "unknown"): string {
  return s === "closed" ? "CLOSED" : s === "limited" ? "LIMITED" : s === "open" ? "OPEN" : "UNKNOWN";
}

function statusEmoji(s: StatusKind | "unknown"): string {
  return s === "closed" ? "🔴" : s === "limited" ? "🟡" : s === "open" ? "🟢" : "⚪";
}

function summarizeResource(r: Doc<"resources">, now: number): string {
  const caps: string[] = [];
  if (r.quantity !== undefined && r.unit) caps.push(`${r.quantity} ${r.unit}`);
  if (r.capacityText) caps.push(r.capacityText);
  if (r.untilText) caps.push(`until ${r.untilText}`);
  const cap = caps.length ? ` · ${caps.join(", ")}` : "";
  return `${r.name}${cap} · ${freshnessLabel(r.lastUpdated, now)}`;
}

export const processSms = mutation({
  args: { from: v.string(), body: v.string() },
  handler: async (ctx, { from, body }) => {
    const now = Date.now();
    const phone = normalizePhone(from);

    const allResources = await ctx.db.query("resources").collect();
    const neighborhoods = [...new Set(allResources.map((r) => r.neighborhood))];

    const parsed = parseSms(body, neighborhoods);

    // ---- HELP ----
    if (parsed.kind === "help") {
      return { reply: HELP_REPLY, matched: false };
    }

    // ---- QUERY: anyone can ask ----
    if (parsed.kind === "query") {
      const filter = parsed.filter?.toUpperCase();
      let candidates = allResources.filter(
        (r) => r.status !== "unknown" && r.status !== "closed"
      );
      if (filter) {
        const zip = /^\d{5}$/.test(filter);
        const byNeighborhood = allResources.filter(
          (r) => r.neighborhood.toUpperCase() === filter || (zip && r.address.toUpperCase().includes(filter))
        );
        candidates = byNeighborhood.length > 0 ? byNeighborhood : allResources.filter((r) =>
          r.name.toUpperCase().includes(filter) ||
          r.neighborhood.toUpperCase().includes(filter) ||
          r.keywords.some((k) => k.toUpperCase().includes(filter))
        );
      }
      // Fresh first, then open status, limit to 5.
      const sorted = [...candidates].sort((a, b) => (b.lastUpdated ?? 0) - (a.lastUpdated ?? 0));
      const top = sorted.slice(0, 5);
      if (top.length === 0) {
        return {
          reply:
            filter
              ? `No open sites matched "${parsed.filter}". Try a different area or text STATUS.`
              : `Nothing reported open right now. Text STATUS <neighborhood> to search, or HELP.`,
          matched: false,
        };
      }
      const header =
        parsed.filter
          ? `Open near ${parsed.filter} (${formatTime(now)}):`
          : `Open now (${formatTime(now)}):`;
      const lines = top.map((r) => `${statusEmoji(r.status)} ${summarizeResource(r, now)}`);
      return {
        reply: [header, ...lines, "Text STATUS <area> to filter · HELP for help."].join("\n"),
        matched: false,
      };
    }

    // ---- UPDATE: resolve provider phone ----
    if (parsed.kind === "unknown") {
      return {
        reply:
          "Couldn't parse that. Try \"MEALS 24 till 8pm\", \"SHELTER 3 beds\", \"CLOSED\", or \"OPEN till 6\". Text HELP for examples.",
        matched: false,
      };
    }

    // Provider identified by registered phone number.
    const mine = allResources.find((r) => r.providerPhones.some((p) => normalizePhone(p) === phone));
    if (!mine) {
      return {
        reply:
          "This number isn't registered to a site yet. Ask your coordinator to add it, or check availability with STATUS. Text HELP for examples.",
        matched: false,
      };
    }

    // Build capacity text from parsed parts.
    const caps: string[] = [];
    if (parsed.quantity !== undefined && parsed.unit) caps.push(`${parsed.quantity} ${parsed.unit}`);
    else if (parsed.quantity !== undefined) caps.push(`${parsed.quantity} available`);
    else if (parsed.unit) caps.push(`${parsed.unit} available`);
    if (parsed.note) caps.push(parsed.note);
    const capacityText = caps.length ? caps.join(", ") : undefined;

    const status: StatusKind = parsed.status;
    const untilText = parsed.until;

    await ctx.db.patch(mine._id, {
      status,
      capacityText,
      quantity: parsed.quantity,
      unit: parsed.unit,
      untilText,
      lastUpdated: now,
      lastSource: "sms",
      lastRaw: body,
    });

    await ctx.db.insert("statusUpdates", {
      resourceId: mine._id,
      resourceName: mine.name,
      status,
      capacityText,
      quantity: parsed.quantity,
      unit: parsed.unit,
      untilText,
      rawText: body,
      source: "sms",
      fromPhone: phone,
      createdAt: now,
    });

    const bits = [`${statusWord(status)}`, ...(capacityText ? [capacityText] : []), ...(untilText ? [`until ${untilText}`] : [])];
    const summary = bits.join(" · ");
    return {
      reply: `${statusEmoji(status)} ${mine.name} updated: ${summary}. Confirmed ${formatTime(now)}. Text STATUS to check the network.`,
      matched: true,
      resourceId: mine._id,
      resourceName: mine.name,
      status,
    };
  },
});

/**
 * Web-form fallback for providers who prefer not to text.
 * source: "web".
 */
export const updateFromWeb = mutation({
  args: {
    resourceId: v.id("resources"),
    status: v.union(v.literal("open"), v.literal("limited"), v.literal("closed")),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
    untilText: v.optional(v.string()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const mine = await ctx.db.get(args.resourceId);
    if (!mine) throw new Error("Site not found");

    const caps: string[] = [];
    if (args.quantity !== undefined && args.unit) caps.push(`${args.quantity} ${args.unit}`);
    else if (args.quantity !== undefined) caps.push(`${args.quantity} available`);
    else if (args.unit) caps.push(`${args.unit} available`);
    if (args.note) caps.push(args.note);
    const capacityText = caps.length ? caps.join(", ") : undefined;

    await ctx.db.patch(mine._id, {
      status: args.status,
      capacityText,
      quantity: args.quantity,
      unit: args.unit,
      untilText: args.untilText,
      lastUpdated: now,
      lastSource: "web",
      lastRaw: "web form",
    });

    await ctx.db.insert("statusUpdates", {
      resourceId: mine._id,
      resourceName: mine.name,
      status: args.status,
      capacityText,
      quantity: args.quantity,
      unit: args.unit,
      untilText: args.untilText,
      rawText: `Web form: ${args.note ?? ""}`.trim(),
      source: "web",
      createdAt: now,
    });

    return { ok: true, resourceName: mine.name, status: args.status, confirmedAt: now };
  },
});

export const demoProviderList = query({
  args: {},
  handler: async (ctx) => {
    const resources = await ctx.db.query("resources").collect();
    return resources.map((r) => ({
      resourceId: r._id as Id<"resources">,
      name: r.name,
      providerPhone: r.providerPhones[0] ?? null,
      neighborhood: r.neighborhood,
    }));
  },
});
