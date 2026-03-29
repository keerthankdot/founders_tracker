-- =============================================================================
-- Team Memory by Ascnd — Supabase Schema
-- Version: 1.0
-- Run this in a fresh Supabase project via SQL Editor
-- =============================================================================

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------

CREATE TYPE note_type AS ENUM ('Win', 'Loss', 'Growth Note', 'Feedback Area');
CREATE TYPE urgency AS ENUM ('Note Only', 'Discuss Next 1:1', 'Discuss This Week', 'Urgent');
CREATE TYPE trajectory AS ENUM ('Rising', 'Steady', 'Drifting', 'At Risk', 'New');
CREATE TYPE department AS ENUM ('Creative', 'Strategy', 'Production', 'Operations', 'Management');
CREATE TYPE source AS ENUM ('Observed', 'Reported by Client', 'Reported by Team', 'Self-Reported');
CREATE TYPE mood AS ENUM ('Energized', 'Neutral', 'Low', 'Concerned');

-- -----------------------------------------------------------------------------
-- TABLES
-- -----------------------------------------------------------------------------

-- People: the portfolio view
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

-- Notes: the intelligence log
CREATE TABLE notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  person_id UUID REFERENCES people(id) ON DELETE CASCADE NOT NULL,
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

-- 1:1 Log (Phase 2 — table exists, no UI yet)
CREATE TABLE one_on_one_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  person_id UUID REFERENCES people(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  key_takeaways TEXT,
  next_actions TEXT,
  mood mood,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- INDEXES
-- -----------------------------------------------------------------------------

CREATE INDEX idx_notes_person_id ON notes(person_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX idx_notes_note_type ON notes(note_type);
CREATE INDEX idx_notes_discussed ON notes(discussed) WHERE discussed = false;
CREATE INDEX idx_people_trajectory ON people(trajectory);
CREATE INDEX idx_people_created_by ON people(created_by);
CREATE INDEX idx_notes_created_by ON notes(created_by);

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------

ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE one_on_one_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner only" ON people
  FOR ALL USING (auth.uid() = created_by);

CREATE POLICY "Owner only" ON notes
  FOR ALL USING (auth.uid() = created_by);

CREATE POLICY "Owner only" ON one_on_one_log
  FOR ALL USING (auth.uid() = created_by);

-- -----------------------------------------------------------------------------
-- VIEWS
-- -----------------------------------------------------------------------------

-- People with computed stats (notes_count, last_note_date, staleness)
-- Uses security_invoker so RLS on underlying tables applies to the caller.
CREATE VIEW people_with_stats
WITH (security_invoker = true)
AS
SELECT
  p.*,
  COUNT(n.id) AS notes_count,
  MAX(n.created_at) AS last_note_date,
  EXTRACT(DAY FROM now() - MAX(n.created_at))::INT AS days_since_last_note,
  CASE
    WHEN MAX(n.created_at) IS NULL THEN true
    WHEN EXTRACT(DAY FROM now() - MAX(n.created_at)) > 14 THEN true
    ELSE false
  END AS needs_attention
FROM people p
LEFT JOIN notes n ON n.person_id = p.id
GROUP BY p.id;

-- Grant the authenticated role access to read the view
GRANT SELECT ON people_with_stats TO authenticated;

-- -----------------------------------------------------------------------------
-- REALTIME (enable for live dashboard updates)
-- -----------------------------------------------------------------------------

ALTER PUBLICATION supabase_realtime ADD TABLE notes;
ALTER PUBLICATION supabase_realtime ADD TABLE people;
