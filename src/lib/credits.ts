import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// Credit packs (approved pricing — do not change)
// 1 credit = 1 AI action across the agent chat
// (/api/agents/[slug]/chat) and AI script coverage (/api/coverage).
// Browsing, documents, and other non-AI features stay free.
// ---------------------------------------------------------------------------
export const PACKS = {
  starter: { id: "starter", name: "Starter", credits: 25, priceUsd: 5 },
  pro: { id: "pro", name: "Pro", credits: 100, priceUsd: 15 },
  power: { id: "power", name: "Power", credits: 300, priceUsd: 35 },
} as const;

export type PackId = keyof typeof PACKS;

// ---------------------------------------------------------------------------
// Config: credits are enforced only when the Upstash store is configured.
// With the env vars absent (the state before launch), every AI route behaves
// exactly as it did before the paywall existed — free and ungated.
// ---------------------------------------------------------------------------
// The Vercel Marketplace Upstash integration injects KV-branded names
// (KV_REST_API_URL / KV_REST_API_TOKEN) for the same Upstash REST endpoint
// and read/write token — accept either pair.
export function storeConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

export function creditsEnabled(): boolean {
  return storeConfig() !== null;
}

// ---------------------------------------------------------------------------
// License keys: RM-XXXXXX-XXXXXX-XXXXXX, stored only as SHA-256 hashes.
// Full keys are never logged anywhere.
// ---------------------------------------------------------------------------
const KEY_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L — easy to read & type

function keySegment(): string {
  const bytes = randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) out += KEY_ALPHABET[bytes[i] % KEY_ALPHABET.length];
  return out;
}

export function generateLicenseKey(): string {
  return `RM-${keySegment()}-${keySegment()}-${keySegment()}`;
}

export function normalizeLicenseKey(key: string): string {
  return key.trim().toUpperCase().replace(/\s+/g, "");
}

export function hashLicenseKey(key: string): string {
  return createHash("sha256").update(normalizeLicenseKey(key)).digest("hex");
}

// ---------------------------------------------------------------------------
// Balance store adapter — Upstash Redis over its REST API (plain fetch,
// no extra SDK). Keys in Redis:
//   rm:bal:<sha256>     -> integer balance (atomic DECR/INCR for spend/refund)
//   rm:meta:<sha256>    -> JSON { pack, createdAt, sessionId }
//   rm:session:<id>     -> JSON { key, pack, createdAt } (one-time display)
// ---------------------------------------------------------------------------
async function redisCommand<T = unknown>(...args: string[]): Promise<T> {
  const cfg = storeConfig();
  if (!cfg) throw new Error("Credit store is not configured");
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Credit store request failed (HTTP ${res.status})`);
  const data = await res.json();
  if (data.error) throw new Error(`Credit store error: ${data.error}`);
  return data.result as T;
}

const balKey = (hash: string) => `rm:bal:${hash}`;
const metaKey = (hash: string) => `rm:meta:${hash}`;
const sessionKey = (sessionId: string) => `rm:session:${sessionId}`;

async function readBalance(hash: string): Promise<number | null> {
  const raw = await redisCommand<string | null>("GET", balKey(hash));
  if (raw === null || raw === undefined) return null;
  const n = parseInt(raw, 10);
  return Number.isNaN(n) ? null : n;
}

/** Balance for a full license key, or null when the key is unknown. */
export async function getBalanceForKey(licenseKey: string): Promise<number | null> {
  const hash = hashLicenseKey(licenseKey);
  // A meta record distinguishes a real key from a stray counter left behind
  // by a rejected spend attempt on an unknown key.
  const meta = await redisCommand<string | null>("GET", metaKey(hash));
  if (!meta) return null;
  return readBalance(hash);
}

/**
 * Create the license for a completed checkout session. Idempotent: if the
 * session already has a license (Stripe re-delivered the webhook), the
 * existing key is returned and no new credits are issued.
 */
export async function createLicenseForSession(
  sessionId: string,
  packId: PackId
): Promise<{ key: string; balance: number; pack: PackId; created: boolean }> {
  const existingRaw = await redisCommand<string | null>("GET", sessionKey(sessionId));
  if (existingRaw) {
    const existing = JSON.parse(existingRaw);
    const balance = await readBalance(hashLicenseKey(existing.key));
    return {
      key: existing.key,
      balance: balance ?? PACKS[existing.pack as PackId].credits,
      pack: existing.pack as PackId,
      created: false,
    };
  }

  const pack = PACKS[packId];
  const key = generateLicenseKey();
  const hash = hashLicenseKey(key);
  const createdAt = new Date().toISOString();

  await redisCommand("SET", balKey(hash), String(pack.credits));
  await redisCommand(
    "SET",
    metaKey(hash),
    JSON.stringify({ pack: packId, createdAt, sessionId })
  );

  const record = JSON.stringify({ key, pack: packId, createdAt });
  const setResult = await redisCommand<string | null>(
    "SET",
    sessionKey(sessionId),
    record,
    "NX"
  );
  if (setResult === null) {
    // A concurrent delivery won the race — return the stored record instead.
    const winnerRaw = await redisCommand<string | null>("GET", sessionKey(sessionId));
    if (winnerRaw) {
      const winner = JSON.parse(winnerRaw);
      const balance = await readBalance(hashLicenseKey(winner.key));
      return {
        key: winner.key,
        balance: balance ?? PACKS[winner.pack as PackId].credits,
        pack: winner.pack as PackId,
        created: false,
      };
    }
  }

  return { key, balance: pack.credits, pack: packId, created: true };
}

/** Look up the license issued for a checkout session (success page only). */
export async function getLicenseForSession(
  sessionId: string
): Promise<{ key: string; pack: PackId; balance: number | null } | null> {
  const raw = await redisCommand<string | null>("GET", sessionKey(sessionId));
  if (!raw) return null;
  const record = JSON.parse(raw);
  const balance = await getBalanceForKey(record.key);
  return { key: record.key, pack: record.pack as PackId, balance };
}

// ---------------------------------------------------------------------------
// Per-request gate used by the AI routes.
// - "disabled": credits not configured -> caller proceeds exactly as before.
// - "charged":  1 credit was spent up front; caller refunds on AI failure.
// - "denied":   missing / unknown key or zero balance -> 402.
// - "error":    store configured but unreachable -> 503.
// ---------------------------------------------------------------------------
export type AiGate =
  | { status: "disabled" }
  | { status: "charged"; keyHash: string; balance: number }
  | { status: "denied" }
  | { status: "error" };

export async function gateAiRequest(req: NextRequest): Promise<AiGate> {
  if (!creditsEnabled()) return { status: "disabled" };

  const rawKey = req.headers.get("x-license-key");
  if (!rawKey) return { status: "denied" };

  const keyHash = hashLicenseKey(rawKey);
  try {
    const newBalance = await redisCommand<number>("DECR", balKey(keyHash));
    if (newBalance < 0) {
      // Unknown key (DECR created the counter at -1) or empty balance: undo.
      await redisCommand("INCR", balKey(keyHash));
      return { status: "denied" };
    }
    return { status: "charged", keyHash, balance: newBalance };
  } catch (err) {
    console.error("Credit gate error:", err instanceof Error ? err.message : "unknown");
    return { status: "error" };
  }
}

/** Give a spent credit back (used when the AI call itself fails). */
export async function refundCredit(keyHash: string): Promise<void> {
  try {
    await redisCommand("INCR", balKey(keyHash));
  } catch {
    // Best effort — never let a refund failure mask the original error.
  }
}

/** Response to return when the gate blocks a request, or null to proceed. */
export function gateBlockResponse(gate: AiGate): NextResponse | null {
  if (gate.status === "denied") {
    return NextResponse.json(
      { success: false, error: "credits_required", buyUrl: "/buy" },
      { status: 402 }
    );
  }
  if (gate.status === "error") {
    return NextResponse.json(
      { success: false, error: "credits_unavailable" },
      { status: 503 }
    );
  }
  return null;
}
