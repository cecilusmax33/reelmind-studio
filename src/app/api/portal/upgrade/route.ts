import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { accessGroups, memberships } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });

  const groupRows = await db
    .select()
    .from(accessGroups)
    .where(eq(accessGroups.slug, "studio-pro"))
    .limit(1);
  const group = groupRows[0];
  if (!group) return Response.json({ error: "Studio Pro group not found." }, { status: 500 });

  const existing = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, user.id), eq(memberships.accessGroupId, group.id)))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(memberships).values({ userId: user.id, accessGroupId: group.id });
  }

  return Response.json({ ok: true });
}
