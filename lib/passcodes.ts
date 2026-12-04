import crypto from "crypto";

function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a.trim()).digest();
  const hashB = crypto.createHash("sha256").update(b.trim()).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function isTeamPasscodeConfigured(): boolean {
  return Boolean(process.env.TEAM_PASSCODE?.trim()) || process.env.NODE_ENV !== "production";
}

export function isEvalPasscodeConfigured(): boolean {
  const hasIndividual = Boolean(process.env.EVAL_PASSCODES?.trim());
  return hasIndividual || isTeamPasscodeConfigured();
}

export function verifyTeamPasscode(input: string): boolean {
  const expected =
    process.env.TEAM_PASSCODE?.trim() ||
    (process.env.NODE_ENV !== "production" ? "MSEO-2026" : "");
  if (!expected || !input.trim()) return false;
  return safeCompare(input, expected);
}

/**
 * Verifies Form 2 (Self-Evaluation) passcode.
 * If EVAL_PASSCODES is configured (e.g. "Suhaib:SUH26,Babar:BAB26"),
 * checks against individual passcodes and returns the matched employee name.
 * Otherwise falls back to TEAM_PASSCODE.
 */
export function verifyEvaluationPasscode(input: string): {
  valid: boolean;
  assignedName?: string;
} {
  if (!input.trim()) return { valid: false };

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
      if (code && safeCompare(input, code)) {
        return { valid: true, assignedName: name };
      }
    }
    return { valid: false };
  }

  return { valid: verifyTeamPasscode(input) };
}
