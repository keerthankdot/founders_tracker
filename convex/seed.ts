import { mutation } from "./_generated/server";

/**
 * Seed the database with 5 people + 24 notes.
 * Run once via: npx convex run seed:seedAll
 *
 * Uses a hardcoded ownerId — for demo, this is just a string identifier.
 * No auth needed for the demo. The bot's access control is at the Telegram layer.
 */
export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    const OWNER = "demo-owner";

    // Check if already seeded
    const existing = await ctx.db
      .query("people")
      .withIndex("by_owner", (q) => q.eq("ownerId", OWNER))
      .first();
    if (existing) {
      throw new Error("Already seeded. Delete existing data first or use a different ownerId.");
    }

    // Helper: parse date string to unix ms
    const ts = (dateStr: string) => new Date(dateStr).getTime();

    // ── PEOPLE ──────────────────────────────────────────────────────────────

    const priya = await ctx.db.insert("people", {
      name: "Priya Sharma",
      role: "Senior Creative Lead",
      department: "Creative",
      startDate: "2023-09-15",
      trajectory: "Rising",
      ownerId: OWNER,
    });

    const arjun = await ctx.db.insert("people", {
      name: "Arjun Mehta",
      role: "Content Strategist",
      department: "Strategy",
      startDate: "2025-03-20",
      trajectory: "Drifting",
      ownerId: OWNER,
    });

    const neha = await ctx.db.insert("people", {
      name: "Neha Iyer",
      role: "Junior Designer",
      department: "Creative",
      startDate: "2025-11-25",
      trajectory: "Steady",
      ownerId: OWNER,
    });

    const rohit = await ctx.db.insert("people", {
      name: "Rohit Kapoor",
      role: "Account Manager",
      department: "Management",
      startDate: "2023-03-10",
      trajectory: "At Risk",
      ownerId: OWNER,
    });

    const kavya = await ctx.db.insert("people", {
      name: "Kavya Reddy",
      role: "Motion Designer",
      department: "Creative",
      startDate: "2026-02-16",
      trajectory: "New",
      ownerId: OWNER,
    });

    // ── PRIYA SHARMA (Rising) — 6 notes: 3 Wins, 3 Growth Notes ────────

    await ctx.db.insert("notes", {
      personId: priya,
      content: "Priya volunteered to lead the Tanishq pitch deck. First time taking ownership of an entire client presentation from brief to delivery. Confident in the room but needs to tighten the strategic rationale section.",
      noteType: "Growth Note",
      urgency: "Note Only",
      context: "Client pitch",
      source: "Observed",
      discussed: true,
      discussedDate: "2026-02-20",
      ownerId: OWNER,
      createdAt: ts("2026-02-16T10:30:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: priya,
      content: "Priya's Boat campaign creative was shortlisted for the agency awards submission. Only second-year lead to make the shortlist this cycle.",
      noteType: "Win",
      urgency: "Note Only",
      context: "Internal review",
      source: "Observed",
      discussed: true,
      discussedDate: "2026-02-27",
      ownerId: OWNER,
      createdAt: ts("2026-02-22T14:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: priya,
      content: "Priya is starting to mentor Neha informally. Saw them working together on the PhonePe fix. Priya's leadership instinct is developing.",
      noteType: "Growth Note",
      urgency: "Note Only",
      context: "Office observation",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-01T11:15:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: priya,
      content: "Priya's Swiggy campaign concept picked in first round. Zero revisions. Gautam highlighted it in weekly sync as the cleanest brief-to-execution he's seen this quarter.",
      noteType: "Win",
      urgency: "Discuss Next 1:1",
      context: "Weekly sync",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-08T16:45:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: priya,
      content: "Priya pushed back on an unrealistic timeline from the Mamaearth team. Did it diplomatically, proposed an alternative schedule. Client accepted. This is senior behavior.",
      noteType: "Growth Note",
      urgency: "Note Only",
      context: "Client call",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-15T09:30:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: priya,
      content: "Priya presented the Q2 creative strategy to the full leadership team. Clear, confident, data-backed. Three partners gave unsolicited positive feedback after.",
      noteType: "Win",
      urgency: "Discuss Next 1:1",
      context: "Leadership meeting",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-22T17:00:00+05:30"),
    });

    // ── ARJUN MEHTA (Drifting) — 5 notes: 1 Win, 2 Losses, 2 Feedback Areas

    await ctx.db.insert("notes", {
      personId: arjun,
      content: "Arjun's content strategy for the Mamaearth relaunch was sharp. Research was thorough, positioning was differentiated. Client signed off same day.",
      noteType: "Win",
      urgency: "Note Only",
      context: "Client presentation",
      source: "Observed",
      discussed: true,
      discussedDate: "2026-02-21",
      ownerId: OWNER,
      createdAt: ts("2026-02-17T13:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: arjun,
      content: "Arjun missed the internal review deadline for the Boat social campaign. Team had to scramble to cover. He said he was 'still refining' but the draft he submitted was clearly started late.",
      noteType: "Loss",
      urgency: "Discuss Next 1:1",
      context: "Internal deadline",
      source: "Reported by Team",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-02T18:30:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: arjun,
      content: "Arjun asked good questions in the Mamaearth kickoff but didn't follow up with the brief document he promised. Need to check if this is a pattern or a one-off.",
      noteType: "Feedback Area",
      urgency: "Discuss Next 1:1",
      context: "Team standup",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-09T10:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: arjun,
      content: "Arjun missed Zomato brief deadline by 2 days. Third deadline slip in 6 weeks. When asked, he said he didn't realize the timeline had changed. Possible communication gap or disengagement.",
      noteType: "Loss",
      urgency: "Discuss This Week",
      context: "Client deadline",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-16T15:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: arjun,
      content: "Arjun's Slack response time has increased noticeably. Messages from last week still unanswered. Team members are working around him.",
      noteType: "Feedback Area",
      urgency: "Discuss This Week",
      context: "Team feedback",
      source: "Reported by Team",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-23T11:30:00+05:30"),
    });

    // ── NEHA IYER (Steady) — 4 notes: 1 Win, 3 Growth Notes ────────────

    await ctx.db.insert("notes", {
      personId: neha,
      content: "Neha's first solo client presentation for the PhonePe social grid. Nervous but prepared. Slides were clean. Client had minor feedback, nothing structural. Good first outing.",
      noteType: "Growth Note",
      urgency: "Note Only",
      context: "Client presentation",
      source: "Observed",
      discussed: true,
      discussedDate: "2026-02-28",
      ownerId: OWNER,
      createdAt: ts("2026-02-23T14:30:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: neha,
      content: "Neha needs to learn to push back on unrealistic timelines instead of accepting and then missing. This is a skill gap, not a motivation issue.",
      noteType: "Growth Note",
      urgency: "Discuss Next 1:1",
      context: "Internal deadline",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-08T16:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: neha,
      content: "Neha's Instagram grid designs for the Myntra campaign were on-brand and delivered on time. First project with zero revision rounds. She's finding her rhythm.",
      noteType: "Win",
      urgency: "Note Only",
      context: "Project delivery",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-15T12:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: neha,
      content: "Neha asked to sit in on the Swiggy strategy session. Not required for her role but she wanted to understand the upstream thinking. Good instinct.",
      noteType: "Growth Note",
      urgency: "Note Only",
      context: "Team standup",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-22T10:45:00+05:30"),
    });

    // ── ROHIT KAPOOR (At Risk) — 6 notes ────────────────────────────────

    await ctx.db.insert("notes", {
      personId: rohit,
      content: "Rohit saved the Boat account renewal. Client was considering pulling out. Rohit flew to Mumbai, sat with them for 4 hours, renegotiated scope. Renewal confirmed.",
      noteType: "Win",
      urgency: "Note Only",
      context: "Client meeting",
      source: "Reported by Client",
      discussed: true,
      discussedDate: "2026-02-28",
      ownerId: OWNER,
      createdAt: ts("2026-02-22T19:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: rohit,
      content: "Rohit mentioned feeling stretched thin across too many accounts. Said he's managing 4 active clients and can't give each the attention they need. Worth monitoring.",
      noteType: "Growth Note",
      urgency: "Discuss Next 1:1",
      context: "Direct conversation",
      source: "Self-Reported",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-01T13:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: rohit,
      content: "Rohit's Noise deck had 4 factual errors. Client caught them before we did. Viren (Talented Grid) flagged it directly.",
      noteType: "Loss",
      urgency: "Discuss This Week",
      context: "Client feedback",
      source: "Reported by Client",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-08T17:30:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: rohit,
      content: "Rohit's client communication tone has shifted. Two emails this week that were defensive rather than solution-oriented. Need to address before it becomes a client issue.",
      noteType: "Feedback Area",
      urgency: "Discuss This Week",
      context: "Email review",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-16T10:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: rohit,
      content: "Rohit missed the weekly status update for the Boat account. Second time this month. Client PM sent a follow-up email asking if everything was okay.",
      noteType: "Loss",
      urgency: "Discuss This Week",
      context: "Client escalation",
      source: "Reported by Client",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-22T16:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: rohit,
      content: "Rohit was visibly disengaged in the Monday all-hands. Checked his phone multiple times. Left immediately after. Two team members mentioned it independently.",
      noteType: "Feedback Area",
      urgency: "Urgent",
      context: "Team standup",
      source: "Reported by Team",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-26T11:00:00+05:30"),
    });

    // ── KAVYA REDDY (New) — 3 notes ─────────────────────────────────────

    await ctx.db.insert("notes", {
      personId: kavya,
      content: "Kavya is fast but doesn't ask questions when she's stuck. Spent 6 hours on something that a 5-minute conversation would have solved.",
      noteType: "Growth Note",
      urgency: "Discuss Next 1:1",
      context: "Team observation",
      source: "Reported by Team",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-10T15:30:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: kavya,
      content: "Kavya delivered her first solo motion piece for the Myntra story. Clean transitions, matched brand guide perfectly. 3 weeks into the role.",
      noteType: "Win",
      urgency: "Note Only",
      context: "Project delivery",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-17T14:00:00+05:30"),
    });

    await ctx.db.insert("notes", {
      personId: kavya,
      content: "Kavya proactively shared a mood board for the upcoming Zomato motion brief before being asked. References were on-point. She's starting to anticipate the work.",
      noteType: "Growth Note",
      urgency: "Note Only",
      context: "Slack message",
      source: "Observed",
      discussed: false,
      ownerId: OWNER,
      createdAt: ts("2026-03-24T10:00:00+05:30"),
    });

    return { people: 5, notes: 24 };
  },
});
