import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { accessGroups, memberships, sessions, users } from "@/db/schema";

export const SESSION_COOKIE = "vc_session";
const SESSION_TTL_DAYS = 30;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function generateToken() {
  return randomBytes(32).toString("hex");
}

export async function createSession(userId: number) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ userId, token, expiresAt });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.token, token));
  }
  cookieStore.delete(SESSION_COOKIE);
}

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
  maxTier: number;
  groups: { id: number; slug: string; name: string; tierLevel: number }[];
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await db
    .select({
      userId: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.token, token))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) {
    await db.delete(sessions).where(eq(sessions.token, token));
    return null;
  }

  const groupRows = await db
    .select({
      id: accessGroups.id,
      slug: accessGroups.slug,
      name: accessGroups.name,
      tierLevel: accessGroups.tierLevel,
    })
    .from(memberships)
    .innerJoin(accessGroups, eq(memberships.accessGroupId, accessGroups.id))
    .where(eq(memberships.userId, row.userId));

  const maxTier = groupRows.reduce((max, g) => Math.max(max, g.tierLevel), 0);

  return {
    id: row.userId,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.createdAt,
    maxTier,
    groups: groupRows,
  };
}

export async function ensureFreeMembership(userId: number) {
  const groupRows = await db
    .select()
    .from(accessGroups)
    .where(eq(accessGroups.slug, "free-members"))
    .limit(1);
  const group = groupRows[0];
  if (!group) return;
  const existing = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, userId), eq(memberships.accessGroupId, group.id)))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(memberships).values({ userId, accessGroupId: group.id });
  }
}
