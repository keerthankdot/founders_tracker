import { mutation } from "./_generated/server";
import { v } from "convex/values";

/** Insert a new note. */
export const insertNote = mutation({
  args: {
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
    source: v.optional(v.string()),
    ownerId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("notes", {
      personId: args.personId,
      content: args.content,
      noteType: args.noteType,
      urgency: args.urgency,
      context: args.context,
      source: (args.source as any) ?? "Observed",
      discussed: false,
      ownerId: args.ownerId,
      createdAt: Date.now(),
    });
  },
});

/** Delete the most recent note for an owner (for /undo). */
export const deleteLastNote = mutation({
  args: { ownerId: v.string() },
  handler: async (ctx, args) => {
    const allNotes = await ctx.db
      .query("notes")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .collect();

    if (allNotes.length === 0) return null;

    // Find most recent
    let latest = allNotes[0];
    for (const n of allNotes) {
      const nTime = n.createdAt ?? n._creationTime;
      const latestTime = latest.createdAt ?? latest._creationTime;
      if (nTime > latestTime) latest = n;
    }

    const person = await ctx.db.get(latest.personId);
    await ctx.db.delete(latest._id);

    return {
      id: latest._id,
      content: latest.content,
      note_type: latest.noteType,
      people: person ? { name: person.name } : { name: "Unknown" },
    };
  },
});

/** Toggle discussed status on a note. */
export const toggleDiscussed = mutation({
  args: { noteId: v.id("notes") },
  handler: async (ctx, args) => {
    const note = await ctx.db.get(args.noteId);
    if (!note) throw new Error("Note not found");

    const newDiscussed = !note.discussed;
    await ctx.db.patch(args.noteId, {
      discussed: newDiscussed,
      discussedDate: newDiscussed
        ? new Date().toISOString().split("T")[0]
        : undefined,
    });
  },
});

/** Update a person's trajectory. */
export const updateTrajectory = mutation({
  args: {
    personId: v.id("people"),
    trajectory: v.union(
      v.literal("Rising"),
      v.literal("Steady"),
      v.literal("Drifting"),
      v.literal("At Risk"),
      v.literal("New")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.personId, { trajectory: args.trajectory });
  },
});

/** Insert a new person. */
export const insertPerson = mutation({
  args: {
    name: v.string(),
    role: v.optional(v.string()),
    department: v.optional(v.string()),
    startDate: v.optional(v.string()),
    trajectory: v.union(
      v.literal("Rising"),
      v.literal("Steady"),
      v.literal("Drifting"),
      v.literal("At Risk"),
      v.literal("New")
    ),
    ownerId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("people", {
      name: args.name,
      role: args.role,
      department: args.department as any,
      startDate: args.startDate,
      trajectory: args.trajectory,
      ownerId: args.ownerId,
    });
  },
});
