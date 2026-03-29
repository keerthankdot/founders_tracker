import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  people: defineTable({
    name: v.string(),
    role: v.optional(v.string()),
    department: v.optional(
      v.union(
        v.literal("Creative"),
        v.literal("Strategy"),
        v.literal("Production"),
        v.literal("Operations"),
        v.literal("Management")
      )
    ),
    startDate: v.optional(v.string()), // ISO date string
    trajectory: v.union(
      v.literal("Rising"),
      v.literal("Steady"),
      v.literal("Drifting"),
      v.literal("At Risk"),
      v.literal("New")
    ),
    photoUrl: v.optional(v.string()),
    ownerId: v.string(), // hardcoded owner ID for demo
  })
    .index("by_owner", ["ownerId"])
    .index("by_trajectory", ["trajectory"]),

  notes: defineTable({
    personId: v.id("people"),
    content: v.string(),
    noteType: v.union(
      v.literal("Win"),
      v.literal("Loss"),
      v.literal("Growth Note"),
      v.literal("Feedback Area")
    ),
    urgency: v.union(
      v.literal("Note Only"),
      v.literal("Discuss Next 1:1"),
      v.literal("Discuss This Week"),
      v.literal("Urgent")
    ),
    context: v.optional(v.string()),
    source: v.optional(
      v.union(
        v.literal("Observed"),
        v.literal("Reported by Client"),
        v.literal("Reported by Team"),
        v.literal("Self-Reported")
      )
    ),
    discussed: v.boolean(),
    discussedDate: v.optional(v.string()), // ISO date string
    ownerId: v.string(),
    // Use _creationTime for created_at (Convex auto-sets this)
    // But for seed data with specific dates, store an explicit timestamp
    createdAt: v.optional(v.number()), // unix ms, overrides _creationTime for display
  })
    .index("by_person", ["personId"])
    .index("by_owner", ["ownerId"])
    .index("by_discussed", ["discussed", "urgency"]),
});
