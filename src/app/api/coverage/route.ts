import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { coverageReports } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { generateScriptCoverage } from "@/lib/coverage";
import { gateAiRequest, gateBlockResponse, refundCredit } from "@/lib/credits";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });

  const rows = await db
    .select()
    .from(coverageReports)
    .where(eq(coverageReports.userId, user.id))
    .orderBy(desc(coverageReports.createdAt))
    .limit(20);

  return Response.json({ reports: rows });
}

async function handlePost(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  if (user.maxTier < 1) {
    return Response.json(
      { error: "AI Script Coverage requires Studio Pro access. Upgrade from the Member Portal." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const logline = typeof body?.logline === "string" ? body.logline.trim() : "";
  const scriptText = typeof body?.scriptText === "string" ? body.scriptText.trim() : "";

  if (!scriptText || scriptText.length < 40) {
    return Response.json(
      { error: "Paste at least a few paragraphs of script for meaningful coverage." },
      { status: 400 },
    );
  }

  const { report, rating } = generateScriptCoverage({ title, logline, scriptText });

  const [saved] = await db
    .insert(coverageReports)
    .values({
      userId: user.id,
      title: title || "Untitled Script",
      logline: logline || null,
      scriptExcerpt: scriptText.slice(0, 6000),
      report,
      rating,
    })
    .returning();

  return Response.json({ report: saved });
}

// AI action: 1 credit per script coverage report. Spent up front, refunded
// on any failure so a failed call never consumes a paid credit.
export async function POST(request: NextRequest) {
  const gate = await gateAiRequest(request);
  const blocked = gateBlockResponse(gate);
  if (blocked) return blocked;
  try {
    const res = await handlePost(request);
    if (gate.status === "charged" && res.status >= 400) {
      await refundCredit(gate.keyHash);
    }
    return res;
  } catch (err) {
    if (gate.status === "charged") await refundCredit(gate.keyHash);
    console.error("Coverage error:", err instanceof Error ? err.message : "unknown");
    return Response.json({ error: "Something went wrong." }, { status: 500 });
  }
}
