import { NextRequest, NextResponse } from "next/server";
import { creditsEnabled, getLicenseForSession } from "@/lib/credits";

// GET /api/credits/key-for-session?session_id=cs_...
// Returns the license key issued for a completed checkout session. This is
// the one place a full key is ever sent back — the buyer saves it here.
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json(
      { success: false, error: "session_id_required" },
      { status: 400 }
    );
  }

  if (!creditsEnabled()) {
    return NextResponse.json(
      { success: false, error: "not_found" },
      { status: 404 }
    );
  }

  try {
    const record = await getLicenseForSession(sessionId);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "not_found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      key: record.key,
      pack: record.pack,
      balance: record.balance,
    });
  } catch (error: unknown) {
    console.error(
      "Session key lookup error:",
      error instanceof Error ? error.message : "unknown"
    );
    return NextResponse.json(
      { success: false, error: "lookup_failed" },
      { status: 500 }
    );
  }
}
