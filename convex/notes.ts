import { query } from "./_generated/server";
import { v } from "convex/values";

/** List all notes for a person, sorted newest first. */
export const listByPerson = query({
  args: { personId: v.id("people") },
  handler: async (ctx, args) => {
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_person", (q) => q.eq("personId", args.personId))
      .collect();

    // Sort by createdAt (or _creationTime) descending
    notes.sort((a, b) => {
      const aTime = a.createdAt ?? a._creationTime;
      const bTime = b.createdAt ?? b._creationTime;
      return bTime - aTime;
    });

    return notes.map((n) => ({
      ...n,
      id: n._id,
      person_id: n.personId,
      note_type: n.noteType,
      discussed_date: n.discussedDate ?? null,
      created_at: new Date(n.createdAt ?? n._creationTime).toISOString(),
    }));
  },
});

/** List undiscussed notes for a person (for /prep command). */
export const listUndiscussed = query({
  args: { personId: v.id("people"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_person", (q) => q.eq("personId", args.personId))
      .filter((q) => q.eq(q.field("discussed"), false))
      .collect();

    notes.sort((a, b) => {
      const aTime = a.createdAt ?? a._creationTime;
      const bTime = b.createdAt ?? b._creationTime;
      return bTime - aTime;
    });

    const limited = args.limit ? notes.slice(0, args.limit) : notes;

    return limited.map((n) => ({
      ...n,
      id: n._id,
      person_id: n.personId,
      note_type: n.noteType,
      created_at: new Date(n.createdAt ?? n._creationTime).toISOString(),
    }));
  },
});

/** List urgent undiscussed notes across all people (for /urgent command). */
export const listUrgent = query({
  args: { ownerId: v.string() },
  handler: async (ctx, args) => {
    const allNotes = await ctx.db
      .query("notes")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .filter((q) =>
        q.and(
          q.eq(q.field("discussed"), false),
          q.or(
            q.eq(q.field("urgency"), "Discuss This Week"),
            q.eq(q.field("urgency"), "Urgent")
          )
        )
      )
      .collect();

    allNotes.sort((a, b) => {
      const aTime = a.createdAt ?? a._creationTime;
      const bTime = b.createdAt ?? b._creationTime;
      return bTime - aTime;
    });

    // Attach person name
    const results = [];
    for (const n of allNotes) {
      const person = await ctx.db.get(n.personId);
      results.push({
        ...n,
        id: n._id,
        person_id: n.personId,
        note_type: n.noteType,
        created_at: new Date(n.createdAt ?? n._creationTime).toISOString(),
        people: person ? { name: person.name } : { name: "Unknown" },
      });
    }
    return results;
  },
});

/** List all recent notes across all people, sorted newest first. */
export const listRecent = query({
  args: { ownerId: v.string() },
  handler: async (ctx, args) => {
    const allNotes = await ctx.db
      .query("notes")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .collect();

    allNotes.sort((a, b) => {
      const aTime = a.createdAt ?? a._creationTime;
      const bTime = b.createdAt ?? b._creationTime;
      return bTime - aTime;
    });

    const results = [];
    for (const n of allNotes) {
      const person = await ctx.db.get(n.personId);
      results.push({
        ...n,
        id: n._id,
        person_id: n.personId,
        note_type: n.noteType,
        discussed_date: n.discussedDate ?? null,
        created_at: new Date(n.createdAt ?? n._creationTime).toISOString(),
        people: person ? { name: person.name } : { name: "Unknown" },
      });
    }
    return results;
  },
});

/** List notes by type (for radar: Loss + Feedback Area in last 30 days). */
export const listByType = query({
  args: {
    ownerId: v.string(),
    types: v.array(v.string()),
    sinceDaysAgo: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const allNotes = await ctx.db
      .query("notes")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .collect();

    const cutoff = args.sinceDaysAgo
      ? Date.now() - args.sinceDaysAgo * 24 * 60 * 60 * 1000
      : 0;

    const filtered = allNotes.filter((n) => {
      const ts = n.createdAt ?? n._creationTime;
      return args.types.includes(n.noteType) && ts >= cutoff;
    });

    filtered.sort((a, b) => {
      const aTime = a.createdAt ?? a._creationTime;
      const bTime = b.createdAt ?? b._creationTime;
      return bTime - aTime;
    });

    const results = [];
    for (const n of filtered) {
      const person = await ctx.db.get(n.personId);
      results.push({
        ...n,
        id: n._id,
        person_id: n.personId,
        note_type: n.noteType,
        discussed_date: n.discussedDate ?? null,
        created_at: new Date(n.createdAt ?? n._creationTime).toISOString(),
        people: person ? { name: person.name } : { name: "Unknown" },
      });
    }
    return results;
  },
});
