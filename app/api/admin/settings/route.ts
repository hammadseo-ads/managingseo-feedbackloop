import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureTables, getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { key, value } = await req.json();
    if (key !== "anonymous_open" && key !== "evaluation_open") {
      return NextResponse.json({ error: "Invalid setting key." }, { status: 400 });
    }

    await ensureTables();
    const sql = getSql();
    const strVal = value ? "true" : "false";

    await sql`
      INSERT INTO portal_settings (key, value)
      VALUES (${key}, ${strVal})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Failed to update setting." }, { status: 500 });
  }
}
