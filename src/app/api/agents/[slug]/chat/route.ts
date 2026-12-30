import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agents, conversations, documents, messages } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { generateAgentReply, type ChatMessage } from "@/lib/ai";
import { ensureSeeded } from "@/db/seed";
import { gateAiRequest, gateBlockResponse, refundCredit } from "@/lib/credits";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  await ensureSeeded();
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });

  const agentRows = await db.select().from(agents).where(eq(agents.slug, slug)).limit(1);
  const agent = agentRows[0];
  if (!agent) return Response.json({ error: "Agent not found." }, { status: 404 });

  const convoRows = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.agentId, agent.id), eq(conversations.userId, user.id)))
    .orderBy(asc(conversations.createdAt))
    .limit(1);

  if (convoRows.length === 0) {
    return Response.json({ conversationId: null, messages: [] });
  }

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, convoRows[0].id))
    .orderBy(asc(messages.createdAt));

  return Response.json({ conversationId: convoRows[0].id, messages: history });
}

async function handlePost(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  await ensureSeeded();
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const userMessage = typeof body?.message === "string" ? body.message.trim() : "";
  if (!userMessage) return Response.json({ error: "Message is required." }, { status: 400 });

  const agentRows = await db.select().from(agents).where(eq(agents.slug, slug)).limit(1);
  const agent = agentRows[0];
  if (!agent) return Response.json({ error: "Agent not found." }, { status: 404 });

  if (user.maxTier < agent.requiredTier) {
    return Response.json(
      { error: "This agent requires Studio Pro access. Upgrade from the Member Portal." },
      { status: 403 },
    );
  }

  let convoRows = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.agentId, agent.id), eq(conversations.userId, user.id)))
    .orderBy(asc(conversations.createdAt))
    .limit(1);

  let conversationId: number;
  if (convoRows.length === 0) {
    const [created] = await db
      .insert(conversations)
      .values({ userId: user.id, agentId: agent.id, title: `${agent.name} chat` })
      .returning();
    conversationId = created.id;
  } else {
    conversationId = convoRows[0].id;
  }

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));

  await db.insert(messages).values({ conversationId, role: "user", content: userMessage });

  const chatHistory: ChatMessage[] = history.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
  }));

  // Scope retrieval to documents tied to this agent, plus any docs the user
  // uploaded themselves (relevant for PDF buddy's personal library).
  const docRows = await db
    .select({ id: documents.id })
    .from(documents)
    .where(eq(documents.agentId, agent.id));
  let documentIds: number[] | null = docRows.map((d) => d.id);

  if (agent.slug === "pdf-buddy") {
    const uploaded = await db
      .select({ id: documents.id })
      .from(documents)
      .where(eq(documents.uploadedByUserId, user.id));
    documentIds = [...documentIds, ...uploaded.map((d) => d.id)];
    if (documentIds.length === 0) documentIds = null;
  }

  const { reply, provider } = await generateAgentReply({
    agentName: agent.name,
    icon: agent.icon,
    systemPrompt: agent.systemPrompt,
    history: chatHistory,
    userMessage,
    documentIds,
  });

  const [assistantMessage] = await db
    .insert(messages)
    .values({ conversationId, role: "assistant", content: reply })
    .returning();

  return Response.json({ conversationId, message: assistantMessage, provider });
}

// AI action: 1 credit per agent reply. The credit is spent up front and
// refunded if the request fails for any reason (auth, tier, validation,
// or an AI/server error), so a failed call never consumes a paid credit.
export async function POST(request: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const gate = await gateAiRequest(request);
  const blocked = gateBlockResponse(gate);
  if (blocked) return blocked;
  try {
    const res = await handlePost(request, ctx);
    if (gate.status === "charged" && res.status >= 400) {
      await refundCredit(gate.keyHash);
    }
    return res;
  } catch (err) {
    if (gate.status === "charged") await refundCredit(gate.keyHash);
    console.error("Agent chat error:", err instanceof Error ? err.message : "unknown");
    return Response.json({ error: "Something went wrong." }, { status: 500 });
  }
}
