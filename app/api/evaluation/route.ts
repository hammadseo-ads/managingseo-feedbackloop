import { NextResponse } from "next/server";
import { ensureTables, getPortalSettings, getSql } from "@/lib/db";
import { verifyEvaluationPasscode } from "@/lib/passcodes";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      passcode,
      employeeName,
      roleTrack,
      roleTitle,
      topAchievements,
      beyondJd,
      kpiReflection,
      skillsMastered,
      marketComparison,
      areasToImprove,
      nextYearGoals,
      deservesIncrement,
      expectedIncrement,
      incrementJustification,
    } = body;

    const auth = await verifyEvaluationPasscode(String(passcode || ""));
    if (!auth.valid) {
      return NextResponse.json({ error: "Invalid passcode." }, { status: 401 });
    }

    const settings = await getPortalSettings();
    if (!settings.evaluationOpen) {
      return NextResponse.json(
        { error: "Self-evaluation form is currently closed." },
        { status: 403 }
      );
    }

    const allowedIncrementOptions = new Set([
      "Yes",
      "Open to discussion",
      "Not right now",
    ]);
    const cleanDeservesIncrement = allowedIncrementOptions.has(String(deservesIncrement))
      ? String(deservesIncrement)
      : "Open to discussion";

    const cleanExpectedIncrement =
      String(expectedIncrement || "").trim() ||
      (cleanDeservesIncrement === "Not right now" ? "N/A" : "");

    const finalName = auth.assignedName || String(employeeName || "").trim();
    if (
      !finalName ||
      !roleTitle?.trim() ||
      !topAchievements?.trim() ||
      !beyondJd?.trim() ||
      !kpiReflection?.trim() ||
      !skillsMastered?.trim() ||
      !marketComparison?.trim() ||
      !areasToImprove?.trim() ||
      !nextYearGoals?.trim() ||
      !cleanExpectedIncrement ||
      !incrementJustification?.trim()
    ) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    await ensureTables();
    const sql = getSql();

    await sql`
      INSERT INTO self_evaluations (
        employee_name,
        role_track,
        role_title,
        top_achievements,
        beyond_jd,
        kpi_reflection,
        skills_mastered,
        market_comparison,
        areas_to_improve,
        next_year_goals,
        deserves_increment,
        expected_increment,
        increment_justification
      ) VALUES (
        ${finalName},
        ${roleTrack === "lead" ? "lead" : "specialist_junior"},
        ${roleTitle.trim()},
        ${topAchievements.trim()},
        ${beyondJd.trim()},
        ${kpiReflection.trim()},
        ${skillsMastered.trim()},
        ${marketComparison.trim()},
        ${areasToImprove.trim()},
        ${nextYearGoals.trim()},
        ${cleanDeservesIncrement},
        ${cleanExpectedIncrement},
        ${incrementJustification.trim()}
      )
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Evaluation submit error:", err);
    return NextResponse.json({ error: "Failed to save evaluation." }, { status: 500 });
  }
}
