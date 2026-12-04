import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, createAdminToken, verifyAdminPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!process.env.ADMIN_PASSWORD?.trim()) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD is not configured in environment variables." },
        { status: 500 }
      );
    }
    if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET?.trim()) {
      return NextResponse.json(
        { error: "SESSION_SECRET is not configured in environment variables." },
        { status: 500 }
      );
    }

    const { password } = await req.json();
    if (!verifyAdminPassword(String(password || ""))) {
      return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
    }

    const token = createAdminToken();
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
