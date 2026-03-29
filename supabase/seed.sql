-- =============================================================================
-- Team Memory by Ascnd — Seed Data
-- 5 people + 24 notes (demo data for Loom recording)
--
-- BEFORE RUNNING: Find-and-replace this placeholder UUID with Viren's real
-- auth.users id:
--
--   REPLACE_WITH_USER_UUID
--
-- To get the UUID: Go to Supabase Dashboard → Authentication → Users
-- Copy the UUID for Viren's email account.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- PEOPLE (5 team members)
-- -----------------------------------------------------------------------------

INSERT INTO people (id, name, role, department, start_date, trajectory, created_by) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Priya Sharma',  'Senior Creative Lead', 'Creative',   '2023-09-15', 'Rising',   'REPLACE_WITH_USER_UUID'),
  ('a1000000-0000-0000-0000-000000000002', 'Arjun Mehta',   'Content Strategist',   'Strategy',   '2025-03-20', 'Drifting', 'REPLACE_WITH_USER_UUID'),
  ('a1000000-0000-0000-0000-000000000003', 'Neha Iyer',     'Junior Designer',      'Creative',   '2025-11-25', 'Steady',   'REPLACE_WITH_USER_UUID'),
  ('a1000000-0000-0000-0000-000000000004', 'Rohit Kapoor',  'Account Manager',      'Management', '2023-03-10', 'At Risk',  'REPLACE_WITH_USER_UUID'),
  ('a1000000-0000-0000-0000-000000000005', 'Kavya Reddy',   'Motion Designer',      'Creative',   '2026-02-16', 'New',      'REPLACE_WITH_USER_UUID');

-- -----------------------------------------------------------------------------
-- NOTES (24 total)
-- Dates spread across 6 weeks back from 2026-03-29
-- Each person's notes follow their narrative arc
-- -----------------------------------------------------------------------------

-- ── Priya Sharma (Rising) — 6 notes: 3 Wins, 3 Growth Notes ─────────────────

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, discussed_date, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001',
   'Priya volunteered to lead the Tanishq pitch deck. First time taking ownership of an entire client presentation from brief to delivery. Confident in the room but needs to tighten the strategic rationale section.',
   'Growth Note', 'Note Only', 'Client pitch', 'Observed',
   true, '2026-02-20', 'REPLACE_WITH_USER_UUID', '2026-02-16 10:30:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, discussed_date, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001',
   'Priya''s Boat campaign creative was shortlisted for the agency awards submission. Only second-year lead to make the shortlist this cycle.',
   'Win', 'Note Only', 'Internal review', 'Observed',
   true, '2026-02-27', 'REPLACE_WITH_USER_UUID', '2026-02-22 14:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001',
   'Priya is starting to mentor Neha informally. Saw them working together on the PhonePe fix. Priya''s leadership instinct is developing.',
   'Growth Note', 'Note Only', 'Office observation', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-01 11:15:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001',
   'Priya''s Swiggy campaign concept picked in first round. Zero revisions. Gautam highlighted it in weekly sync as the cleanest brief-to-execution he''s seen this quarter.',
   'Win', 'Discuss Next 1:1', 'Weekly sync', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-08 16:45:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001',
   'Priya pushed back on an unrealistic timeline from the Mamaearth team. Did it diplomatically, proposed an alternative schedule. Client accepted. This is senior behavior.',
   'Growth Note', 'Note Only', 'Client call', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-15 09:30:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000001',
   'Priya presented the Q2 creative strategy to the full leadership team. Clear, confident, data-backed. Three partners gave unsolicited positive feedback after.',
   'Win', 'Discuss Next 1:1', 'Leadership meeting', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-22 17:00:00+05:30');


-- ── Arjun Mehta (Drifting) — 5 notes: 1 Win, 2 Losses, 2 Feedback Areas ─────

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, discussed_date, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000002',
   'Arjun''s content strategy for the Mamaearth relaunch was sharp. Research was thorough, positioning was differentiated. Client signed off same day.',
   'Win', 'Note Only', 'Client presentation', 'Observed',
   true, '2026-02-21', 'REPLACE_WITH_USER_UUID', '2026-02-17 13:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000002',
   'Arjun missed the internal review deadline for the Boat social campaign. Team had to scramble to cover. He said he was ''still refining'' but the draft he submitted was clearly started late.',
   'Loss', 'Discuss Next 1:1', 'Internal deadline', 'Reported by Team',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-02 18:30:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000002',
   'Arjun asked good questions in the Mamaearth kickoff but didn''t follow up with the brief document he promised. Need to check if this is a pattern or a one-off.',
   'Feedback Area', 'Discuss Next 1:1', 'Team standup', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-09 10:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000002',
   'Arjun missed Zomato brief deadline by 2 days. Third deadline slip in 6 weeks. When asked, he said he didn''t realize the timeline had changed. Possible communication gap or disengagement.',
   'Loss', 'Discuss This Week', 'Client deadline', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-16 15:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000002',
   'Arjun''s Slack response time has increased noticeably. Messages from last week still unanswered. Team members are working around him.',
   'Feedback Area', 'Discuss This Week', 'Team feedback', 'Reported by Team',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-23 11:30:00+05:30');


-- ── Neha Iyer (Steady) — 4 notes: 1 Win, 3 Growth Notes ─────────────────────

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, discussed_date, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000003',
   'Neha''s first solo client presentation for the PhonePe social grid. Nervous but prepared. Slides were clean. Client had minor feedback, nothing structural. Good first outing.',
   'Growth Note', 'Note Only', 'Client presentation', 'Observed',
   true, '2026-02-28', 'REPLACE_WITH_USER_UUID', '2026-02-23 14:30:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000003',
   'Neha needs to learn to push back on unrealistic timelines instead of accepting and then missing. This is a skill gap, not a motivation issue.',
   'Growth Note', 'Discuss Next 1:1', 'Internal deadline', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-08 16:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000003',
   'Neha''s Instagram grid designs for the Myntra campaign were on-brand and delivered on time. First project with zero revision rounds. She''s finding her rhythm.',
   'Win', 'Note Only', 'Project delivery', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-15 12:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000003',
   'Neha asked to sit in on the Swiggy strategy session. Not required for her role but she wanted to understand the upstream thinking. Good instinct.',
   'Growth Note', 'Note Only', 'Team standup', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-22 10:45:00+05:30');


-- ── Rohit Kapoor (At Risk) — 6 notes: 1 Win, 2 Losses, 2 Feedback Areas, 1 Growth Note ──

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, discussed_date, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'Rohit saved the Boat account renewal. Client was considering pulling out. Rohit flew to Mumbai, sat with them for 4 hours, renegotiated scope. Renewal confirmed.',
   'Win', 'Note Only', 'Client meeting', 'Reported by Client',
   true, '2026-02-28', 'REPLACE_WITH_USER_UUID', '2026-02-22 19:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'Rohit mentioned feeling stretched thin across too many accounts. Said he''s managing 4 active clients and can''t give each the attention they need. Worth monitoring.',
   'Growth Note', 'Discuss Next 1:1', 'Direct conversation', 'Self-Reported',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-01 13:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'Rohit''s Noise deck had 4 factual errors. Client caught them before we did. Viren (Talented Grid) flagged it directly.',
   'Loss', 'Discuss This Week', 'Client feedback', 'Reported by Client',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-08 17:30:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'Rohit''s client communication tone has shifted. Two emails this week that were defensive rather than solution-oriented. Need to address before it becomes a client issue.',
   'Feedback Area', 'Discuss This Week', 'Email review', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-16 10:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'Rohit missed the weekly status update for the Boat account. Second time this month. Client PM sent a follow-up email asking if everything was okay.',
   'Loss', 'Discuss This Week', 'Client escalation', 'Reported by Client',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-22 16:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000004',
   'Rohit was visibly disengaged in the Monday all-hands. Checked his phone multiple times. Left immediately after. Two team members mentioned it independently.',
   'Feedback Area', 'Urgent', 'Team standup', 'Reported by Team',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-26 11:00:00+05:30');


-- ── Kavya Reddy (New) — 3 notes: 1 Win, 2 Growth Notes ──────────────────────

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000005',
   'Kavya is fast but doesn''t ask questions when she''s stuck. Spent 6 hours on something that a 5-minute conversation would have solved.',
   'Growth Note', 'Discuss Next 1:1', 'Team observation', 'Reported by Team',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-10 15:30:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000005',
   'Kavya delivered her first solo motion piece for the Myntra story. Clean transitions, matched brand guide perfectly. 3 weeks into the role.',
   'Win', 'Note Only', 'Project delivery', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-17 14:00:00+05:30');

INSERT INTO notes (person_id, content, note_type, urgency, context, source, discussed, created_by, created_at) VALUES
  ('a1000000-0000-0000-0000-000000000005',
   'Kavya proactively shared a mood board for the upcoming Zomato motion brief before being asked. References were on-point. She''s starting to anticipate the work.',
   'Growth Note', 'Note Only', 'Slack message', 'Observed',
   false, 'REPLACE_WITH_USER_UUID', '2026-03-24 10:00:00+05:30');
