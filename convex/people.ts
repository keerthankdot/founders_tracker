import { query } from "./_generated/server";
import { v } from "convex/values";

/** List all people for the owner. */
export const list = query({
  args: { ownerId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("people")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .collect();
  },
});

/** Get a single person by ID. */
export const get = query({
  args: { id: v.id("people") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/** Get all people with computed stats (notes_count, last_note_date, etc.). */
export const getWithStats = query({
  args: { ownerId: v.string() },
  handler: async (ctx, args) => {
    const people = await ctx.db
      .query("people")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .collect();

    const results = [];
    for (const person of people) {
      const notes = await ctx.db
        .query("notes")
        .withIndex("by_person", (q) => q.eq("personId", person._id))
        .collect();

      const notesCount = notes.length;
      let lastNoteDate: number | null = null;
      for (const n of notes) {
        const ts = n.createdAt ?? n._creationTime;
        if (lastNoteDate === null || ts > lastNoteDate) lastNoteDate = ts;
      }

      const daysSinceLastNote =
        lastNoteDate !== null
          ? Math.floor((Date.now() - lastNoteDate) / (1000 * 60 * 60 * 24))
          : null;

      const needsAttention =
        lastNoteDate === null || (daysSinceLastNote !== null && daysSinceLastNote > 14);

      results.push({
        ...person,
        // Normalize to match the shape the frontend and backend expect
        id: person._id,
        notes_count: notesCount,
        last_note_date: lastNoteDate ? new Date(lastNoteDate).toISOString() : null,
        days_since_last_note: daysSinceLastNote,
        needs_attention: needsAttention,
      });
    }

    return results;
  },
});

/** Fuzzy match a person by name. Returns the best match or null. */
export const matchByName = query({
  args: { ownerId: v.string(), name: v.string() },
  handler: async (ctx, args) => {
    const people = await ctx.db
      .query("people")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .collect();

    const lower = args.name.toLowerCase().trim();

    // Exact full name
    let match = people.find((p) => p.name.toLowerCase() === lower);
    if (match) return { ...match, id: match._id };

    // First name
    match = people.find((p) => p.name.toLowerCase().split(" ")[0] === lower);
    if (match) return { ...match, id: match._id };

    // Last name
    match = people.find((p) => p.name.toLowerCase().split(" ").pop() === lower);
    if (match) return { ...match, id: match._id };

    // Partial
    match = people.find((p) => p.name.toLowerCase().includes(lower));
    if (match) return { ...match, id: match._id };

    return null;
  },
});
