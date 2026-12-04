import { NextResponse } from "next/server";
import {
  isEvalPasscodeConfigured,
  isTeamPasscodeConfigured,
  verifyEvaluationPasscode,
  verifyTeamPasscode,
} from "@/lib/passcodes";
import { getPortalSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { passcode, formType } = await req.json();
    if (!passcode || typeof passcode !== "string") {
      return NextResponse.json({ error: "Passcode is required." }, { status: 400 });
    }

    const settings = await getPortalSettings();

    if (formType === "anonymous") {
      if (!settings.anonymousOpen) {
        return NextResponse.json(
          { error: "The anonymous feedback form is currently closed." },
          { status: 403 }
        );
      }
      if (!isTeamPasscodeConfigured()) {
        return NextResponse.json(
          { error: "TEAM_PASSCODE is not configured on the server." },
          { status: 500 }
        );
      }
      if (!verifyTeamPasscode(passcode)) {
        return NextResponse.json({ error: "Incorrect team passcode." }, { status: 401 });
      }
      return NextResponse.json({ valid: true });
    }

    if (formType === "evaluation") {
      if (!settings.evaluationOpen) {
        return NextResponse.json(
          { error: "The self-evaluation form is currently closed." },
          { status: 403 }
        );
      }
      if (!(await isEvalPasscodeConfigured())) {
        return NextResponse.json(
          { error: "TEAM_PASSCODE or EVAL_PASSCODES is not configured on the server." },
          { status: 500 }
        );
      }
      const result = await verifyEvaluationPasscode(passcode);
      if (!result.valid) {
        return NextResponse.json({ error: "Incorrect passcode." }, { status: 401 });
      }
      return NextResponse.json({ valid: true, assignedName: result.assignedName || null });
    }

    return NextResponse.json({ error: "Invalid form type." }, { status: 400 });
  } catch (err) {
    console.error("Verify passcode error:", err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
