import { NextResponse } from "next/server";
import { ensureTables, getPortalSettings, getSql } from "@/lib/db";
import { verifyTeamPasscode } from "@/lib/passcodes";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      passcode,
      cultureScore,
      keepDoing,
      frustrations,
      processBottlenecks,
      collaborationGaps,
      toolsAndSupport,
      ceoForADay,
      additionalNotes,
    } = body;

    if (!verifyTeamPasscode(String(passcode || ""))) {
      return NextResponse.json({ error: "Invalid team passcode." }, { status: 401 });
    }

    const settings = await getPortalSettings();
    if (!settings.anonymousOpen) {
      return NextResponse.json(
        { error: "Anonymous feedback form is currently closed." },
        { status: 403 }
      );
    }

    const score = Number(cultureScore);
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      return NextResponse.json({ error: "Culture score must be between 1 and 10." }, { status: 400 });
    }

    if (
      !keepDoing?.trim() ||
      !frustrations?.trim() ||
      !processBottlenecks?.trim() ||
      !collaborationGaps?.trim() ||
      !toolsAndSupport?.trim() ||
      !ceoForADay?.trim()
    ) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    await ensureTables();
    const sql = getSql();
    // Date-only timestamp (YYYY-MM-DD) to preserve anonymity
    const submittedDate = new Date().toISOString().slice(0, 10);

    await sql`
      INSERT INTO anonymous_feedback (
        submitted_date,
        culture_score,
        keep_doing,
        frustrations,
        process_bottlenecks,
        collaboration_gaps,
        tools_and_support,
        ceo_for_a_day,
        additional_notes
      ) VALUES (
        ${submittedDate},
        ${score},
        ${keepDoing.trim()},
        ${frustrations.trim()},
        ${processBottlenecks.trim()},
        ${collaborationGaps.trim()},
        ${toolsAndSupport.trim()},
        ${ceoForADay.trim()},
        ${String(additionalNotes || "").trim()}
      )
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Anonymous submit error:", err);
    return NextResponse.json({ error: "Failed to save response." }, { status: 500 });
  }
}
