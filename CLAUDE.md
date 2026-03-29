# CLAUDE.md — Team Memory by Ascnd (MVP Build)
# Version: 2.0
# Last Updated: 2026-03-29
# Builder: Keerthan (KDOT) / Ascnd

---

## PRODUCT IDENTITY

**Product Name:** Team Memory by Ascnd
**Internal Codename:** TM-TNT (Team Memory, TNT deployment)
**What it is:** A private, founder-only intelligence system that externalizes the mental model a founder carries about every person on their team. It ensures no observation is lost, no conversation starts from scratch, and no trajectory goes unnoticed.
**What it is NOT:** An HR tool. A performance management system. A 360-review platform. A project tracker. A shared team system. The team never sees this. The team never knows this exists.

**Client:** Viren, CEO of TNT (The New Thing)
**Stack:** Telegram Bot API (demo) / WhatsApp Cloud API (production) → Node.js backend on Railway → Supabase Postgres → Next.js React app on Vercel
**Privacy model:** Founder-only access. Zero team visibility. Supabase RLS ensures only Viren's auth session can read/write data. Bot only responds to whitelisted sender ID.

---

## THE PROBLEM THIS SOLVES

Viren carries a mental model of every person on his team. Who is performing, who is drifting, who needs a harder conversation. That model lives entirely in his head. When he walks into a 1:1, he reconstructs it from memory. He gets the big things. He misses the small things. Small things compound.

**Three failure modes this system prevents:**
1. A high-potential person doesn't get promoted because the decision came down to who Viren remembered most clearly
2. A difficult conversation is delayed because there's no documented trail to anchor it
3. Someone leaves and in retrospect there were three inflection points where a different conversation might have kept them

**Industry context:** Indian advertising agencies run 35-40% annual attrition. 54% of departures cite limited advancement opportunities. Replacing one person costs 1.5-2x annual salary. TNT's creator-staffed model makes every departure more expensive than a traditional agency. This system is a retention insurance policy.

---

## SYSTEM ARCHITECTURE

**Stack:** Telegram Bot API [demo] / WhatsApp Cloud API [production] → Node.js backend on Railway (parsing + message handling) → Supabase Postgres (data layer with RLS + Auth) → Next.js React app on Vercel (dashboard)

**Flow:**
1. Viren sends message via Telegram (demo) or WhatsApp (production)
2. Backend receives message via polling (Telegram) or webhook (WhatsApp)
3. Messaging adapter normalizes to `{ senderId, text, timestamp }`
4. If command (/prep, /floor, etc): handler queries Supabase, returns formatted reply
5. If note: message sent to Claude Haiku API for parsing → extracts person, content, note_type, urgency
6. Parsed note written to Supabase (notes table)
7. Confirmation reply sent back: "✓ Noted for Rohit. Type: Loss. Urgency: Discuss This Week."
8. Web dashboard updates in real-time (Supabase Realtime subscription)

**Retrieval (two channels):**
- Bot commands: `/prep`, `/floor`, `/urgent`, `/help`
- Web dashboard: `/dashboard`, `/person/:id`, `/notes`, `/radar`, `/add`

---

## MESSAGING LAYER (TWO-PHASE APPROACH)

### Phase 1 (Demo/MVP): Telegram Bot API
- Free, no rate limits, no approval process
- Setup: one message to @BotFather, register commands, get token
- Polling mode (no webhook, no SSL certificate needed)
- Access control: hardcode Viren's Telegram user ID, bot ignores all other senders silently
- Done. Under 5 minutes of setup.

### Phase 2 (Production): WhatsApp Cloud API
- Migration when Viren commits to the product
- Requires: Meta Business account, dedicated phone number (not already on WhatsApp), webhook endpoint, permanent access token
- Swap Telegram adapter for WhatsApp adapter. Everything else stays.
- Estimated migration effort: half a day

**Architecture requirement:** The backend MUST use a messaging abstraction layer. Bot logic, command parsing, Claude API integration, and database writes all sit behind an interface that doesn't care whether the incoming message came from Telegram or WhatsApp.

```
/adapters
  /telegram.js    (active for demo)
  /whatsapp.js    (stubbed, ready for production)
/handlers
  /parse-note.js  (platform-agnostic)
  /commands.js    (platform-agnostic)
  /store.js       (platform-agnostic)
```

Handler functions receive: `{ senderId, text, timestamp }`
Handler functions return: `{ text }`
Adapters translate between platform-specific payloads and these normalized objects.

### Telegram Bot Setup
- Message @BotFather to create bot
- Register commands: /prep, /floor, /urgent, /help, /undo
- Get bot token → store in env var
- Polling mode for MVP (no webhook/SSL needed)
- Access control: hardcode Viren's Telegram user ID. Bot ignores all other senders silently.

### WhatsApp Migration Path
When Viren says "I want this on WhatsApp," the migration requires:
- Meta Business account
- Dedicated phone number not already registered on WhatsApp
- Cloud API webhook endpoint (backend already exists, add a new route)
- Permanent access token (not the temporary test token)
- SSL (already handled by Railway)
- Swap the Telegram adapter for the WhatsApp adapter
- Everything else stays
- Estimate: half a day of work

**Phone number note:** Demo requires no special setup from Viren. He messages a Telegram bot from his existing account. Production WhatsApp integration will require a dedicated phone number — that decision happens after Viren commits.

---

## DATA MODEL

### Table: people (the portfolio view)

This is the "see your entire floor at a glance" view.

| Column | Type | Purpose | Options/Config |
|---|---|---|---|
| id | UUID | Primary key | gen_random_uuid() |
| name | TEXT NOT NULL | Person's full name | — |
| role | TEXT | Current role/title at TNT | — |
| department | ENUM | Team/function | Creative, Strategy, Production, Operations, Management |
| start_date | DATE | When they joined TNT | — |
| trajectory | ENUM | Current growth direction | Rising, Steady, Drifting, At Risk, New |
| photo_url | TEXT | Optional headshot URL | — |
| created_by | UUID | FK to auth.users | RLS anchor |
| created_at | TIMESTAMPTZ | Record creation | DEFAULT now() |

**Computed via `people_with_stats` view:** notes_count, last_note_date, days_since_last_note, needs_attention (>14 days = true).

**Web app views:**
1. **Floor View** (`/dashboard`): Cards per person, grouped by Trajectory, color-coded. Shows Name + Role + Days Since Last Note.
2. **Attention Needed** (filter on `/dashboard`): Filtered to needs_attention = true OR Trajectory = 'At Risk' OR 'Drifting'. Sorted by days_since_last_note descending.
3. **All Team** (filter on `/dashboard`): Sorted alphabetically. All properties visible.

### Table: notes (the intelligence log)

This is the heart of the system. Every row is one observation, one moment, one data point.

| Column | Type | Purpose | Options/Config |
|---|---|---|---|
| id | UUID | Primary key | gen_random_uuid() |
| person_id | UUID | FK to people | NOT NULL |
| content | TEXT NOT NULL | The actual observation | Specific, not vague. "Delivered client deck 2 days early" not "doing well" |
| note_type | ENUM | Category of observation | Win, Loss, Growth Note, Feedback Area |
| urgency | ENUM | When to act on this | Note Only, Discuss Next 1:1, Discuss This Week, Urgent |
| context | TEXT | What triggered this observation | Optional. "Client call", "Team standup", "Overheard conversation" |
| source | ENUM | How you learned this | Observed, Reported by Client, Reported by Team, Self-Reported |
| discussed | BOOLEAN | Has this been addressed in a 1:1? | DEFAULT false |
| discussed_date | DATE | When this was discussed | Filled after the conversation happens |
| created_by | UUID | FK to auth.users | RLS anchor |
| created_at | TIMESTAMPTZ | When this was observed | DEFAULT now() |

**Web app views:**
1. **Recent Notes** (`/notes`): Table, sorted by date descending. All properties visible.
2. **1:1 Prep** (`/person/:id`): Filtered to discussed = false. Sorted by date descending. Shows content, note_type, urgency, date. This is what Viren opens 60 seconds before every 1:1.
3. **By Person** (`/person/:id`): Full note timeline. All properties. The "click into someone's full history" view.
4. **Wins Log** (filter on `/notes`): Filtered to note_type = 'Win'. Sorted by date descending.
5. **Risk Radar** (`/radar`): Filtered to note_type = 'Loss' OR 'Feedback Area'. Filtered to last 30 days. Plus anyone with no notes in 14+ days.
6. **Undiscussed Urgent** (filter on `/notes`): Filtered to discussed = false AND (urgency = 'Discuss This Week' OR 'Urgent').

### Table: one_on_one_log (Phase 2, not MVP)

Track when 1:1s actually happen. Architecture it into the schema but don't build UI for it.

| Column | Type | Purpose |
|---|---|---|
| id | UUID | Primary key |
| person_id | UUID | FK to people |
| date | DATE | When it happened |
| key_takeaways | TEXT | Summary of conversation |
| next_actions | TEXT | What was agreed |
| mood | ENUM | How the person seemed: Energized, Neutral, Low, Concerned |
| created_by | UUID | FK to auth.users |
| created_at | TIMESTAMPTZ | Record creation |

### Supabase Schema

```sql
-- Enums
CREATE TYPE note_type AS ENUM ('Win', 'Loss', 'Growth Note', 'Feedback Area');
CREATE TYPE urgency AS ENUM ('Note Only', 'Discuss Next 1:1', 'Discuss This Week', 'Urgent');
CREATE TYPE trajectory AS ENUM ('Rising', 'Steady', 'Drifting', 'At Risk', 'New');
CREATE TYPE department AS ENUM ('Creative', 'Strategy', 'Production', 'Operations', 'Management');
CREATE TYPE source AS ENUM ('Observed', 'Reported by Client', 'Reported by Team', 'Self-Reported');

-- People
CREATE TABLE people (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT,
  department department,
  start_date DATE,
  trajectory trajectory DEFAULT 'New',
  photo_url TEXT,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Notes
CREATE TABLE notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  person_id UUID REFERENCES people(id) NOT NULL,
  content TEXT NOT NULL,
  note_type note_type DEFAULT 'Growth Note',
  urgency urgency DEFAULT 'Note Only',
  context TEXT,
  source source DEFAULT 'Observed',
  discussed BOOLEAN DEFAULT false,
  discussed_date DATE,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner only" ON people FOR ALL USING (auth.uid() = created_by);
CREATE POLICY "Owner only" ON notes FOR ALL USING (auth.uid() = created_by);

-- Useful views
CREATE VIEW people_with_stats AS
SELECT
  p.*,
  COUNT(n.id) AS notes_count,
  MAX(n.created_at) AS last_note_date,
  EXTRACT(DAY FROM now() - MAX(n.created_at)) AS days_since_last_note,
  CASE WHEN EXTRACT(DAY FROM now() - MAX(n.created_at)) > 14 THEN true ELSE false END AS needs_attention
FROM people p
LEFT JOIN notes n ON n.person_id = p.id
GROUP BY p.id;
```

---

## INPUT SYSTEM

### Primary Input: Telegram/WhatsApp Message

Viren sends a message to the bot. Natural language. No forms, no fields, no friction.

**Natural language mode (primary):** Viren types whatever he wants. Claude Haiku parses it.
- Example: "Rohit missed the Noise deck deadline again, third time. Need to discuss this week."
- Parsed: Person=Rohit, Type=Loss, Urgency=Discuss This Week, Content="Missed Noise deck deadline, third time"

**Structured fallback mode:** `Person / Type / Content`
- Example: "Priya / Win / Swiggy deck picked first round, zero revisions"

Bot sends confirmation reply with parsed fields. Viren can reply "wrong" or `/undo` to correct.

### Bot Commands

- `/prep Rohit` → Last 5-6 undiscussed notes about Rohit, formatted cleanly
- `/floor` → One-line status per person: name + trajectory + days since last note
- `/urgent` → All undiscussed notes marked Discuss This Week or Urgent
- `/help` → Command list
- `/undo` → Delete the last note (trust signal, low effort)

### Secondary Input: Web App Quick Add (`/add`)

Mobile-friendly web form as fallback when the bot isn't convenient. Same fields: person, content, type, urgency, context.

### Future Input (Ascnd upsell):

Voice note → Whisper transcription → Claude parsing → database. Much closer now since the messaging pipeline already exists. Viren sends a 15-second voice memo after a meeting. It arrives as a structured note.

---

## ACCESS CONTROL ARCHITECTURE

### Data Layer: Supabase RLS

- Row Level Security on both tables: `auth.uid() = created_by`
- Every row is stamped with the user who created it
- No data is accessible without a valid auth session
- Even direct API access returns nothing without Viren's JWT

### Auth Layer: Supabase Auth

- Magic link login only (email)
- Single authorized email: Viren's
- No registration page, no sign-up flow
- Session persists via secure cookie

### Bot Layer: Sender ID Whitelist

- Telegram: hardcode Viren's Telegram user ID in env var
- WhatsApp (production): hardcode Viren's phone number
- Bot silently ignores all messages from non-whitelisted senders
- No error message, no acknowledgment — complete silence to unauthorized users

### Transport Layer

- HTTPS everywhere (automatic on Railway, Vercel, Supabase)
- No data transmitted in plaintext

### Verification Checklist (run during onboarding)

- [ ] Supabase RLS policies active on both tables
- [ ] Magic link login works for Viren's email only
- [ ] Bot ignores messages from non-whitelisted sender IDs (tested with a second account)
- [ ] Web app returns 401/redirect for unauthenticated requests
- [ ] No public API routes expose data without auth

---

## DEMO DATA SPEC (for Loom recording)

### 5 Fictional Team Members

Build these with realistic Indian agency names, roles, and trajectories. Seed via `seed.sql` into Supabase.

1. **Priya Sharma** — Senior Creative Lead, 2.5 years at TNT. Trajectory: Rising. 6 notes over 6 weeks. Mix of Wins and Growth Notes. Story: consistently leveling up, ready for a bigger role.

2. **Arjun Mehta** — Content Strategist, 1 year at TNT. Trajectory: Drifting. 5 notes over 6 weeks. Pattern: one Win early, then two Losses and two Feedback Areas. Story: started strong, something changed, needs intervention.

3. **Neha Iyer** — Junior Designer, 4 months at TNT. Trajectory: Steady. 4 notes. Mix of Growth Notes and one Win. Story: learning, on track, no red flags.

4. **Rohit Kapoor** — Account Manager, 3 years at TNT. Trajectory: At Risk. 6 notes. Two Losses, two Feedback Areas, one Growth Note, one Win from 5 weeks ago. Story: the Win is getting further away. Client feedback is negative. Internal behavior is changing. This is the person who leaves in 2 months if nothing changes.

5. **Kavya Reddy** — Motion Designer, 6 weeks at TNT. Trajectory: New. 3 notes. Two Growth Notes and one Win. Story: promising new hire, still onboarding, early signals are positive.

### Sample Notes (specificity is everything)

**BAD note:** "Arjun is struggling"
**GOOD note:** "Arjun missed the Zomato brief deadline by 2 days. Third time in 6 weeks a deadline has slipped. When asked, he said he didn't realize the timeline had changed. Possible communication gap or disengagement."

**BAD note:** "Priya did well"
**GOOD note:** "Priya's Swiggy campaign concept was picked by the client in the first round. No revisions. Gautam specifically called it out in the weekly sync as the cleanest brief-to-execution he's seen this quarter."

Every demo note must be:
- Specific (names, dates, projects, outcomes)
- Dated (spread across 6 weeks)
- Typed correctly (Win/Loss/Growth Note/Feedback Area)
- Actionable (reader can immediately understand what happened)

---

## LOOM RECORDING SEQUENCE

### Shot 1: The Floor (15 seconds)
Open the web app dashboard. Five person cards visible, grouped by trajectory, color-coded. "This is your entire team at a glance. Two people rising. One steady. One drifting. One at risk."

### Shot 2: The Trajectory (30 seconds)
Click into Rohit Kapoor (At Risk). Show his full note timeline on the person detail page. 6 entries over 6 weeks. The narrative tells itself: a Win 5 weeks ago, then a slow decline. "Look at this timeline. You can see exactly when things started to shift."

### Shot 3: The Money Shot (30 seconds)
Show Rohit's 1:1 prep view — undiscussed notes filtered and formatted. "It's Tuesday. You have a 1:1 with Rohit at 3pm. You open this at 2:55. In 60 seconds you know exactly what to acknowledge, what to address, and what to push on. You have never walked into a 1:1 this prepared."

### Shot 4: The Invisibility (20 seconds)
Show login requirement on web app. Show bot ignoring a message from a non-whitelisted account. "Your team can't access this. The bot doesn't respond to anyone except you. And that's exactly the point."

### Shot 5: The Input (15 seconds)
Viren sends a Telegram message to the bot: a natural language note about a team member. Confirmation reply appears. Switch to web app — note appears on dashboard in real-time via Supabase Realtime. "That's 10 seconds. No form. No fields. Just type what you saw." *(Production version uses WhatsApp. Demo uses Telegram for speed of setup.)*

### Shot 6: The Close (15 seconds)
Back to the dashboard. "One system. Five minutes a week. Every observation preserved. Every 1:1 prepared. Every trajectory visible. This is Team Memory by Ascnd."

**Total Loom length target: 2 to 2.5 minutes. No longer.**

---

## BUILD SEQUENCE

### Phase 1: MVP Build (Day 1)

**Step 1:** Create Supabase project (free tier)
**Step 2:** Run `schema.sql` — enums, tables, RLS policies, views
**Step 3:** Configure Supabase Auth (magic link, whitelist Viren's email)
**Step 4:** Build Node.js backend — messaging adapter interface
**Step 5:** Build Telegram adapter (polling mode)
**Step 6:** Stub WhatsApp adapter (same interface, not active)
**Step 7:** Build Claude Haiku integration for natural language note parsing
**Step 8:** Build bot command handlers (/prep, /floor, /urgent, /help, /undo)
**Step 9:** Build Supabase read/write handlers (store.js)
**Step 10:** Create Telegram bot via @BotFather, register commands, get token
**Step 11:** Deploy backend to Railway
**Step 12:** Build Next.js frontend — login, /dashboard, /person/:id, /notes, /radar, /add
**Step 13:** Wire up Supabase Realtime subscription on notes table
**Step 14:** Deploy frontend to Vercel
**Step 15:** Run `seed.sql` — 5 people + 24 notes
**Step 16:** Test end-to-end: Telegram message → parsed note → confirmation reply → dashboard updates
**Step 17:** Test access control: bot ignores non-whitelisted sender, web app requires auth
**Step 18:** Record Loom

### Phase 2: Post-Sale Enhancements (Month 1-2)

- Build 1:1 Log table and UI
- Create weekly Monday reminder automation (Google Calendar or bot scheduled message)
- Build "Person Brief" — AI-generated coaching brief from last 4-6 notes (Claude reads notes, generates summary)
- WhatsApp Cloud API migration (when Viren commits)

### Phase 3: Ascnd Upsell (Month 3+)

- Voice-to-note pipeline (voice memo → Whisper transcription → Claude parsing → database)
- AI-generated 1:1 prep briefs (Claude reads last N notes, generates coaching brief)
- Retention Risk Score (computed from note type frequency and trajectory changes)
- Quarterly Team Health Report (automated summary across all team members)

---

## WHAT THIS SYSTEM MUST NEVER BECOME

1. **Never add employee self-service.** The moment anyone on the team can see or contribute, the system becomes a performance tool and loses its private intelligence function.
2. **Never add compensation data.** Compliance risk. Different product category.
3. **Never add project management.** Tasks and deadlines turn this into a project tracker. Viren stops using it for observations.
4. **Never add peer feedback.** That's 360-review territory. Different product.
5. **Never add automated notifications to team members.** The system is a one-way mirror. Information flows in from Viren's observations. Nothing flows out to the team.
6. **Never call it "People Intelligence" or "Performance Tracker" in any client-facing material.** It sounds like surveillance. Call it what it is: "Your Team Memory."

---

## PRICING

**Build fee:** Rs 1,00,000 to Rs 1,50,000
- Custom web app + Telegram bot + AI parsing pipeline
- Supabase schema with RLS + Auth
- All dashboard views (Floor, Person Detail, Notes, Radar, Quick Add)
- 5 demo profiles populated with realistic data
- Access control configured and verified
- Loom walkthrough recorded
- One live onboarding session with Viren

**Monthly retainer:** Rs 15,000 to Rs 25,000 (folds into existing Ascnd retainer)
- Ongoing maintenance and new view/feature requests
- WhatsApp migration when ready
- Automation additions
- Quarterly review of system usage and recommendations
- Phase 2 and Phase 3 builds

**Value justification:** One retained employee per year pays for the entire system 50x over. At Indian agency salaries, even a Rs 6L/year person costs Rs 9-12L to replace (recruitment + productivity loss + training + morale impact). This system costs Rs 1.5-3L/year total.

---

## FAILURE MODES AND FAILSAFES

| Failure Mode | Probability | Impact | Failsafe |
|---|---|---|---|
| Viren stops using it after week 2 | HIGH | System dies | Telegram/WhatsApp input = zero friction, he's already in the app. No context switching. Weekly Monday reminder. Check-in at week 2 and week 4. |
| Data becomes stale (notes only during crises) | MEDIUM | Unreliable system | days_since_last_note computed view flags anyone without a note in 14+ days. Dashboard surfaces stale records automatically. |
| Someone discovers it | LOW | Severe trust damage | Supabase RLS + auth + whitelisted sender ID. No public URLs. Bot silently ignores unauthorized senders. |
| Viren logs vague notes | MEDIUM | System loses value | Demo data models specificity. Onboarding session teaches "specific, dated, actionable" note-writing. Bad example vs good example shown in Loom. |
| Too many note types overwhelm | LOW | Friction increases | Only 4 types. No sub-types. No custom tags. Simplicity is non-negotiable. |
| Messaging API goes down | LOW | Input blocked | Web app /add page exists as backup input. Both channels write to the same database. |
| Telegram to WhatsApp migration breaks things | LOW | Disruption | Abstraction layer ensures swap is a module change. Both adapters exist in codebase from day one. Tested by keeping whatsapp.js stubbed but conforming to the same interface. |

---

## STANDING RULES

1. Every note must be specific enough that someone reading it 3 months later understands exactly what happened without additional context.
2. The system is private. No exceptions. No "let me show my HR lead." No "can we add a shared view for managers." If Viren wants a shared system, that is a different product and a different build.
3. The messaging bot is the primary input. The web form (/add) is the fallback. Never prioritize the form over the bot.
4. The webapp is mobile-first. Every view must work on 375px screens.
5. Trajectory status is manually updated by Viren. Never auto-calculate it. The founder's judgment is the input, not an algorithm's.
6. The messaging layer is always abstracted. Every function that sends or receives a message goes through an adapter interface. Never write Telegram-specific or WhatsApp-specific logic directly in the parsing, storage, or command handler code. The adapter handles: receive message, send reply, get sender ID, get message text. Everything above that is platform-agnostic.

---

## TECHNICAL NOTES

### Deployment

- **Backend:** Railway (persistent process for Telegram polling / WhatsApp webhook)
- **Frontend:** Vercel (free tier, auto-deploy from git)
- **Database:** Supabase (free tier, 500MB)
- **Domain:** Optional for MVP, Vercel default URL works
- **SSL:** Automatic on all platforms

### Cost

- Telegram Bot API: **completely free**. No conversation limits, no per-message pricing.
- Supabase: free up to 500MB
- Vercel: free for personal projects
- Railway: $5 credit/month free
- Claude Haiku API: ~$0.01-0.03 per note parsed (~Rs 100-200/mo at 5-10 notes/week)
- **Total MVP cost: under $5/month**
- Note: WhatsApp Cloud API (production) adds cost — first 1,000 service conversations/month free, then per-conversation pricing applies.

### Security
- All secrets stored in .env files (never committed)
- .gitignore covers all env files, node_modules, build artifacts
- Public env vars (NEXT_PUBLIC_*) are safe by design — Convex client URLs are not secrets
- Backend secrets (TELEGRAM_BOT_TOKEN, ANTHROPIC_API_KEY) are Railway env vars only
- Frontend has zero secrets — only the public Convex URL

### Web App Pages

- `/` → Login (magic link, single email)
- `/dashboard` → Floor View: cards per person, grouped by trajectory, color-coded. Days since last note shown.
- `/person/:id` → Person Detail: full note timeline, trajectory editable, 1:1 prep view. The "money shot."
- `/notes` → All Notes: filterable table (person, type, urgency, discussed)
- `/radar` → Risk Radar: auto-filtered to Loss + Feedback Area from last 30 days + anyone with no notes in 14+ days
- `/add` → Quick Add: mobile-friendly form as web fallback
- No settings, no profile, no onboarding. Login → Dashboard. That's it.

---

## CONTENT STANDARDS FOR DEMO NOTES

### Win Examples
- "Priya's Swiggy campaign concept picked in first round. Zero revisions. Gautam highlighted it in weekly sync."
- "Kavya delivered her first solo motion piece for the Myntra story. Clean transitions, matched brand guide perfectly. 3 weeks into the role."
- "Rohit saved the Boat account renewal. Client was considering pulling out. Rohit flew to Mumbai, sat with them for 4 hours, renegotiated scope. Renewal confirmed."

### Loss Examples
- "Arjun missed Zomato brief deadline by 2 days. Third deadline slip in 6 weeks."
- "Rohit's Noise deck had 4 factual errors. Client caught them before we did. Viren (Talented Grid) flagged it directly."
- "Neha's Instagram grid designs for PhonePe were off-brand. Had to redo 6 of 9 frames. 2 days of rework."

### Growth Note Examples
- "Arjun asked good questions in the Mamaearth kickoff but didn't follow up with the brief document he promised. Need to check if this is a pattern or a one-off."
- "Priya is starting to mentor Neha informally. Saw them working together on the PhonePe fix. Priya's leadership instinct is developing."
- "Kavya is fast but doesn't ask questions when she's stuck. Spent 6 hours on something that a 5-minute conversation would have solved."

### Feedback Area Examples
- "Rohit's client communication tone has shifted. Two emails this week that were defensive rather than solution-oriented. Need to address before it becomes a client issue."
- "Arjun's Slack response time has increased noticeably. Messages from last week still unanswered. Team members are working around him."
- "Neha needs to learn to push back on unrealistic timelines instead of accepting and then missing. This is a skill gap, not a motivation issue."

---

## WHAT THIS SYSTEM MUST NEVER BECOME

1. **Never add employee self-service.** The moment anyone on the team can see or contribute, the system becomes a performance tool and loses its private intelligence function.
2. **Never add compensation data.** Compliance risk. Different product category.
3. **Never add project management.** Tasks and deadlines turn this into a project tracker. Viren stops using it for observations.
4. **Never add peer feedback.** That's 360-review territory. Different product.
5. **Never add automated notifications to team members.** The system is a one-way mirror. Information flows in from Viren's observations. Nothing flows out to the team.
6. **Never call it "People Intelligence" or "Performance Tracker" in any client-facing material.** It sounds like surveillance. Call it what it is: "Your Team Memory."
