import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureTables, getSql } from "@/lib/db";
import { generateEmployeePasscode } from "@/lib/passcodes";

export const dynamic = "force-dynamic";

async function generateUniquePasscode(
  sql: ReturnType<typeof getSql>,
  employeeName: string
): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generateEmployeePasscode(employeeName);
    const existing = await sql`
      SELECT id FROM eval_passcodes WHERE UPPER(passcode) = ${candidate} LIMIT 1
    `;
    if (existing.length === 0) return candidate;
  }
  throw new Error("Could not generate a unique passcode.");
}

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, id, employeeName, passcode } = body;

    await ensureTables();
    const sql = getSql();

    if (action === "create") {
      const cleanName = String(employeeName || "").trim();
      if (!cleanName) {
        return NextResponse.json({ error: "Employee name is required." }, { status: 400 });
      }

      const existingName = await sql`
        SELECT id FROM eval_passcodes WHERE LOWER(employee_name) = ${cleanName.toLowerCase()} LIMIT 1
      `;
      if (existingName.length > 0) {
        return NextResponse.json(
          { error: `A passcode for "${cleanName}" already exists.` },
          { status: 409 }
        );
      }

      const cleanCode = String(passcode || "").trim().toUpperCase();
      const finalCode = cleanCode || (await generateUniquePasscode(sql, cleanName));

      if (cleanCode) {
        const existingCode = await sql`
          SELECT id FROM eval_passcodes WHERE UPPER(passcode) = ${finalCode} LIMIT 1
        `;
        if (existingCode.length > 0) {
          return NextResponse.json(
            { error: `Passcode "${finalCode}" is already assigned to someone else.` },
            { status: 409 }
          );
        }
      }

      const rows = await sql`
        INSERT INTO eval_passcodes (employee_name, passcode)
        VALUES (${cleanName}, ${finalCode})
        RETURNING id, employee_name, passcode, created_at
      `;
      return NextResponse.json({ passcode: rows[0] });
    }

    if (action === "regenerate") {
      const numericId = Number(id);
      if (!Number.isInteger(numericId)) {
        return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
      }
      const existing = await sql`
        SELECT employee_name FROM eval_passcodes WHERE id = ${numericId} LIMIT 1
      `;
      if (existing.length === 0) {
        return NextResponse.json({ error: "Employee passcode not found." }, { status: 404 });
      }
      const nextCode = await generateUniquePasscode(sql, String(existing[0].employee_name));
      const rows = await sql`
        UPDATE eval_passcodes
        SET passcode = ${nextCode}
        WHERE id = ${numericId}
        RETURNING id, employee_name, passcode, created_at
      `;
      return NextResponse.json({ passcode: rows[0] });
    }

    if (action === "delete") {
      const numericId = Number(id);
      if (!Number.isInteger(numericId)) {
        return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
      }
      await sql`DELETE FROM eval_passcodes WHERE id = ${numericId}`;
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    console.error("Admin passcodes error:", err);
    return NextResponse.json({ error: "Failed to update passcodes." }, { status: 500 });
  }
}
