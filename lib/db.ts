import { neon } from "@neondatabase/serverless";

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }
  return neon(url);
}

let initialized = false;

export async function ensureTables() {
  if (initialized) return;
  const sql = getSql();

  await sql`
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
    )
  `;

  await sql`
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
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS portal_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `;

  await sql`
    INSERT INTO portal_settings (key, value)
    VALUES ('anonymous_open', 'true'), ('evaluation_open', 'true')
    ON CONFLICT (key) DO NOTHING
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS eval_passcodes (
      id SERIAL PRIMARY KEY,
      employee_name TEXT NOT NULL UNIQUE,
      passcode TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  initialized = true;
}

export async function getPortalSettings(): Promise<{
  anonymousOpen: boolean;
  evaluationOpen: boolean;
}> {
  await ensureTables();
  const sql = getSql();
  const rows = await sql`SELECT key, value FROM portal_settings`;
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[String(row.key)] = String(row.value);
  }
  return {
    anonymousOpen: map.anonymous_open !== "false",
    evaluationOpen: map.evaluation_open !== "false",
  };
}
