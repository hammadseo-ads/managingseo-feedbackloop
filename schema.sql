-- ManagingSEO Year-End Feedback & Evaluation Portal Schema
-- Note: The app automatically creates these tables on first request,
-- so you do NOT need to run this manually unless you prefer to.

CREATE TABLE IF NOT EXISTS anonymous_feedback (
  id SERIAL PRIMARY KEY,
  submitted_date TEXT NOT NULL,
  culture_score INTEGER NOT NULL CHECK (culture_score >= 1 AND culture_score <= 10),
  keep_doing TEXT NOT NULL,
  frustrations TEXT NOT NULL,
  process_bottlenecks TEXT NOT NULL,
  collaboration_gaps TEXT NOT NULL,
  tools_and_support TEXT NOT NULL,
  ceo_for_a_day TEXT NOT NULL,
  additional_notes TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS self_evaluations (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  employee_name TEXT NOT NULL,
  role_track TEXT NOT NULL,
  role_title TEXT NOT NULL,
  top_achievements TEXT NOT NULL,
  beyond_jd TEXT NOT NULL,
  kpi_reflection TEXT NOT NULL,
  skills_mastered TEXT NOT NULL,
  market_comparison TEXT NOT NULL,
  areas_to_improve TEXT NOT NULL,
  next_year_goals TEXT NOT NULL,
  deserves_increment TEXT NOT NULL,
  expected_increment TEXT NOT NULL,
  increment_justification TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portal_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT INTO portal_settings (key, value) VALUES
  ('anonymous_open', 'true'),
  ('evaluation_open', 'true')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS eval_passcodes (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL UNIQUE,
  passcode TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
