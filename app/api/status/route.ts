import { NextResponse } from "next/server";
import { getPortalSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getPortalSettings();
    return NextResponse.json(settings);
  } catch (err) {
    console.error("Status error:", err);
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 500 }
    );
  }
}
