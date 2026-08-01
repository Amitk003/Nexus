import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const statusValues = v.union(
  v.literal("open"),
  v.literal("limited"),
  v.literal("closed"),
  v.literal("unknown")
);

export const resourceTypeValues = v.union(
  v.literal("meals"),
  v.literal("pantry"),
  v.literal("shelter"),
  v.literal("clinic"),
  v.literal("mutual_aid")
);

/**
 * Nexus data model -- deliberately tiny.
 *
 * `resources` holds the static directory info plus the *current* (denormalized)
 * status so the live board is a single cheap read. `statusUpdates` is the
 * append-only history log (last 48h shown in the UI).
 */
export default defineSchema({
  resources: defineTable({
    name: v.string(),
    slug: v.string(),
    type: resourceTypeValues,
    address: v.string(),
    neighborhood: v.string(),
    lat: v.number(),
    lng: v.number(),
    // Public contact line shown to people seeking help.
    phone: v.optional(v.string()),
    hours: v.string(),
    notes: v.optional(v.string()),
    website: v.optional(v.string()),
    // Phone numbers registered to update this site over SMS (E.164, digits only).
    providerPhones: v.array(v.string()),
    // Keywords used by the SMS parser to identify this site by name.
    keywords: v.array(v.string()),
    // ---- denormalized current status ----
    status: statusValues,
    capacityText: v.optional(v.string()),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
    untilText: v.optional(v.string()),
    lastUpdated: v.optional(v.number()),
    lastSource: v.optional(v.string()), // sms | web | seed | demo
    lastRaw: v.optional(v.string()),
  })
    .index("by_neighborhood", ["neighborhood"])
    .index("by_type", ["type"])
    .index("by_slug", ["slug"]),

  statusUpdates: defineTable({
    resourceId: v.id("resources"),
    resourceName: v.string(), // denormalized so history views need no join
    status: statusValues,
    capacityText: v.optional(v.string()),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
    untilText: v.optional(v.string()),
    rawText: v.string(),
    source: v.string(), // sms | web | seed | demo
    fromPhone: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_resource", ["resourceId", "createdAt"])
    .index("by_createdAt", ["createdAt"]),
});
