import crypto from "crypto";
import { ensureTables, getSql } from "@/lib/db";

function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a.trim()).digest();
  const hashB = crypto.createHash("sha256").update(b.trim()).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function isTeamPasscodeConfigured(): boolean {
  return Boolean(process.env.TEAM_PASSCODE?.trim()) || process.env.NODE_ENV !== "production";
}

export async function isEvalPasscodeConfigured(): Promise<boolean> {
  if (process.env.EVAL_PASSCODES?.trim() || isTeamPasscodeConfigured()) {
    return true;
  }
  try {
    await ensureTables();
    const sql = getSql();
    const rows = await sql`SELECT 1 FROM eval_passcodes LIMIT 1`;
    return rows.length > 0;
  } catch {
    return false;
  }
}

export function verifyTeamPasscode(input: string): boolean {
  const expected =
    process.env.TEAM_PASSCODE?.trim() ||
    (process.env.NODE_ENV !== "production" ? "MSEO-2026" : "");
  if (!expected || !input.trim()) return false;
  return safeCompare(input, expected);
}

export function generateEmployeePasscode(employeeName: string): string {
  const letters = employeeName
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, "X");
  const num = crypto.randomInt(1000, 9999);
  return `${letters}-${num}`;
}

/**
 * Verifies Form 2 (Self-Evaluation) passcode.
 * Priority:
 * 1. Individual passcodes stored in Neon Postgres (`eval_passcodes` table).
 * 2. Optional `EVAL_PASSCODES` env var ("Suhaib:SUH26,Babar:BAB26").
 * 3. If neither has entries, falls back to `TEAM_PASSCODE`.
 */
export async function verifyEvaluationPasscode(input: string): Promise<{
  valid: boolean;
  assignedName?: string;
}> {
  const trimmed = input.trim();
  if (!trimmed) return { valid: false };

  let hasDbPasscodes = false;
  try {
    await ensureTables();
    const sql = getSql();
    const rows = await sql`SELECT employee_name, passcode FROM eval_passcodes`;
    if (rows.length > 0) {
      hasDbPasscodes = true;
      for (const row of rows) {
        const storedCode = String(row.passcode || "").trim();
        if (storedCode && safeCompare(trimmed.toUpperCase(), storedCode.toUpperCase())) {
          return { valid: true, assignedName: String(row.employee_name) };
        }
      }
    }
  } catch (err) {
    console.error("DB eval_passcodes lookup error:", err);
  }

  const rawIndividual = process.env.EVAL_PASSCODES?.trim();
  if (rawIndividual) {
    const entries = rawIndividual
      .split(",")
      .map((pair) => pair.trim())
      .filter(Boolean);

    for (const entry of entries) {
      const colonIdx = entry.indexOf(":");
      if (colonIdx === -1) continue;
      const name = entry.slice(0, colonIdx).trim();
      const code = entry.slice(colonIdx + 1).trim();
      if (code && safeCompare(trimmed, code)) {
        return { valid: true, assignedName: name };
      }
    }
    return { valid: false };
  }

  if (hasDbPasscodes) {
    return { valid: false };
  }

  return { valid: verifyTeamPasscode(trimmed) };
}
