import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  creditsEnabled,
  createLicenseForSession,
  PACKS,
  type PackId,
} from "@/lib/credits";

// POST /api/stripe/webhook
// Verifies the Stripe signature manually against the RAW request body
// (Stripe's HMAC-SHA256 scheme: signed payload is "<timestamp>.<raw body>").
// Handles only checkout.session.completed: the pack comes from
// session.metadata.pack (starter | pro | power), a license key is created
// with that pack's balance, and a session -> key mapping is stored so the
// /buy/success page can display the key once. Re-delivery of the same
// session is idempotent and never double-credits.

const SIGNATURE_TOLERANCE_SECONDS = 300; // 5 minutes, same as Stripe's default

function verifyStripeSignature(
  rawBody: string,
  sigHeader: string,
  secret: string
): boolean {
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of sigHeader.split(",")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const k = part.slice(0, eq);
    const v = part.slice(eq + 1);
    if (k === "t") timestamp = v;
    if (k === "v1") signatures.push(v);
  }
  if (!timestamp || signatures.length === 0) return false;

  const ts = parseInt(timestamp, 10);
  if (Number.isNaN(ts)) return false;
  if (Math.abs(Date.now() / 1000 - ts) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");

  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return (
      sigBuf.length === expectedBuf.length && timingSafeEqual(sigBuf, expectedBuf)
    );
  });
}

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "webhook_not_configured" }, { status: 503 });
  }

  const rawBody = await req.text();
  const sigHeader = req.headers.get("stripe-signature");
  if (!sigHeader || !verifyStripeSignature(rawBody, sigHeader, secret)) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  const session = event.data?.object ?? {};
  const packId = session.metadata?.pack as PackId | undefined;
  if (!packId || !(packId in PACKS)) {
    // Payment arrived without a recognizable pack — acknowledge so Stripe
    // stops retrying, and surface it loudly in the logs for manual follow-up.
    console.error(
      "Stripe webhook: checkout.session.completed without valid metadata.pack"
    );
    return NextResponse.json({ received: true, error: "pack_missing" });
  }

  if (!creditsEnabled()) {
    return NextResponse.json(
      { error: "credits_store_not_configured" },
      { status: 500 }
    );
  }

  try {
    await createLicenseForSession(session.id, packId);
  } catch (err) {
    console.error(
      "Stripe webhook: license creation failed:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json({ error: "license_creation_failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
