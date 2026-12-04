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
    const { table, id } = await req.json();
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    }

    await ensureTables();
    const sql = getSql();

    if (table === "anonymous") {
      await sql`DELETE FROM anonymous_feedback WHERE id = ${numericId}`;
    } else if (table === "evaluations") {
      await sql`DELETE FROM self_evaluations WHERE id = ${numericId}`;
    } else {
      return NextResponse.json({ error: "Invalid table." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    return NextResponse.json({ error: "Failed to delete record." }, { status: 500 });
  }
}
