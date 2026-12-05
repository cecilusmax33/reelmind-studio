import { NextRequest, NextResponse } from "next/server";
import { creditsEnabled, getBalanceForKey } from "@/lib/credits";

// POST /api/credits/balance  { key } -> { success: true, balance }
export async function POST(req: NextRequest) {
  if (!creditsEnabled()) {
    return NextResponse.json(
      { success: false, error: "credits_not_configured" },
      { status: 503 }
    );
  }

  try {
    const { key } = await req.json();
    if (!key || typeof key !== "string") {
      return NextResponse.json(
        { success: false, error: "key_required" },
        { status: 400 }
      );
    }

    const balance = await getBalanceForKey(key);
    if (balance === null) {
      return NextResponse.json(
        { success: false, error: "unknown_key" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, balance });
  } catch (error: unknown) {
    console.error(
      "Balance lookup error:",
      error instanceof Error ? error.message : "unknown"
    );
    return NextResponse.json(
      { success: false, error: "balance_lookup_failed" },
      { status: 500 }
    );
  }
}
