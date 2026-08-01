import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { SEED_RESOURCES, SEED_PROVIDER_PHONES } from "./seedData";
import { normalizePhone } from "./parser";

export const listResources = query({
  args: {},
  handler: async (ctx) => {
    const resources = await ctx.db.query("resources").collect();
    return resources
      .map((r) => ({
        _id: r._id,
        name: r.name,
        slug: r.slug,
        type: r.type,
        address: r.address,
        neighborhood: r.neighborhood,
        lat: r.lat,
        lng: r.lng,
        phone: r.phone ?? null,
        hours: r.hours,
        notes: r.notes ?? null,
        website: r.website ?? null,
        status: r.status,
        capacityText: r.capacityText ?? null,
        quantity: r.quantity ?? null,
        unit: r.unit ?? null,
        untilText: r.untilText ?? null,
        lastUpdated: r.lastUpdated ?? null,
        lastSource: r.lastSource ?? null,
        lastRaw: r.lastRaw ?? null,
      }))
      .sort((a, b) => (b.lastUpdated ?? 0) - (a.lastUpdated ?? 0));
  },
});

/**
 * Network-level stats for the landing ticker + board header.
 */
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const resources = await ctx.db.query("resources").collect();
    const now = Date.now();
    const open = resources.filter((r) => r.status === "open" || r.status === "limited");
    const fresh = resources.filter((r) => r.lastUpdated && now - r.lastUpdated < 60 * 60 * 1000);
    const stale = resources.filter(
      (r) => r.lastUpdated && now - r.lastUpdated > 24 * 60 * 60 * 1000
    );
    return {
      total: resources.length,
      open: open.length,
      fresh: fresh.length,
      stale: stale.length,
      lastNetworkUpdate: Math.max(0, ...resources.map((r) => r.lastUpdated ?? 0)),
    };
  },
});

export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("resources").first();
    if (existing) return { seeded: false, count: 0 };

    const now = Date.now();
    // Staggered demo freshness: a couple of sites confirmed minutes ago,
    // most within hours, one or two stale so the staleness UI is visible.
    const ageOffsetsMin = [
      4, 9, 17, 32, 51, 78, 120, 195, 300, 480, 900, 1560,
    ];

    for (let i = 0; i < SEED_RESOURCES.length; i++) {
      const s = SEED_RESOURCES[i];
      const providerPhone = SEED_PROVIDER_PHONES[i] ?? `+14155550${100 + i}`;
      const updatedAt = now - ageOffsetsMin[i] * 60 * 1000;

      // Roughly a third closed, rest open/limited, so the board looks alive.
      const status = i % 3 === 2 ? "closed" : i % 3 === 1 ? "limited" : "open";
      const quantity = i % 3 === 0 ? Math.floor(Math.random() * 30) + 10 : undefined;
      const unit = quantity ? (s.type === "shelter" ? "beds" : s.type === "meals" ? "meals" : "boxes") : undefined;
      const untilText =
        i % 3 === 2 ? undefined : i % 2 === 0 ? "6pm" : i % 3 === 1 ? "4pm" : "8pm";

      const resourceId = await ctx.db.insert("resources", {
        name: s.name,
        slug: s.slug,
        type: s.type,
        address: s.address,
        neighborhood: s.neighborhood,
        lat: s.lat,
        lng: s.lng,
        phone: s.phone,
        hours: s.hours,
        notes: s.notes,
        website: s.website,
        providerPhones: [providerPhone],
        keywords: s.keywords,
        status,
        capacityText: quantity ? `${quantity} ${unit}` : undefined,
        quantity,
        unit,
        untilText,
        lastUpdated: updatedAt,
        lastSource: "seed",
        lastRaw: "seeded demo status",
      });

      // A little history so the log isn't empty on day one.
      for (let h = 1; h <= 3; h++) {
        const t = updatedAt - h * (5 + Math.floor(Math.random() * 18)) * 60 * 1000;
        await ctx.db.insert("statusUpdates", {
          resourceId,
          resourceName: s.name,
          status: h % 2 === 0 ? "open" : h % 3 === 0 ? "limited" : "open",
          capacityText: quantity ? `${quantity + h} ${unit}` : undefined,
          quantity: quantity ? quantity + h : undefined,
          unit,
          untilText,
          rawText: "seeded history entry",
          source: "seed",
          createdAt: t,
        });
      }
    }

    return { seeded: true, count: SEED_RESOURCES.length };
  },
});

export const getHistory = query({
  args: { resourceId: v.id("resources") },
  handler: async (ctx, { resourceId }) => {
    const updates = await ctx.db
      .query("statusUpdates")
      .withIndex("by_resource", (q) => q.eq("resourceId", resourceId))
      .order("desc")
      .take(50);
    return updates.map((u) => ({
      status: u.status,
      capacityText: u.capacityText ?? null,
      quantity: u.quantity ?? null,
      unit: u.unit ?? null,
      untilText: u.untilText ?? null,
      rawText: u.rawText,
      source: u.source,
      createdAt: u.createdAt,
    }));
  },
});

export const recentUpdates = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit = 40 }) => {
    const updates = await ctx.db
      .query("statusUpdates")
      .withIndex("by_createdAt")
      .order("desc")
      .take(Math.min(limit, 100));
    return updates.map((u) => ({
      resourceId: u.resourceId,
      resourceName: u.resourceName,
      status: u.status,
      capacityText: u.capacityText ?? null,
      quantity: u.quantity ?? null,
      unit: u.unit ?? null,
      untilText: u.untilText ?? null,
      rawText: u.rawText,
      source: u.source,
      createdAt: u.createdAt,
    }));
  },
});

export const isSeeded = query({
  args: {},
  handler: async (ctx) => {
    const first = await ctx.db.query("resources").first();
    return first !== null;
  },
});

export { normalizePhone };
