import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureTables, getPortalSettings, getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureTables();
    const sql = getSql();
    const [anonymous, evaluations, settings] = await Promise.all([
      sql`SELECT * FROM anonymous_feedback ORDER BY id DESC`,
      sql`SELECT * FROM self_evaluations ORDER BY created_at DESC`,
      getPortalSettings(),
    ]);

    return NextResponse.json({ anonymous, evaluations, settings });
  } catch (err) {
    console.error("Admin data error:", err);
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}
