import { sql } from "drizzle-orm";
import { db } from "@/db";

export type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export type RetrievedChunk = {
  documentId: number;
  documentTitle: string;
  content: string;
  rank: number;
};

/**
 * Full-text search across document_chunks using Postgres' built-in tsvector/tsquery,
 * scoped to a set of document ids (or all documents when none provided).
 */
export async function retrieveRelevantChunks(
  query: string,
  documentIds: number[] | null,
  limit = 4,
): Promise<RetrievedChunk[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const scopeSql =
    documentIds && documentIds.length > 0
      ? sql`and dc.document_id in (${sql.join(
          documentIds.map((id) => sql`${id}`),
          sql`, `,
        )})`
      : sql``;

  try {
    const result = await db.execute(sql`
      select dc.document_id as "documentId",
             d.title as "documentTitle",
             dc.content as "content",
             ts_rank(to_tsvector('english', dc.content), plainto_tsquery('english', ${cleanQuery})) as "rank"
      from document_chunks dc
      join documents d on d.id = dc.document_id
      where to_tsvector('english', dc.content) @@ plainto_tsquery('english', ${cleanQuery})
      ${scopeSql}
      order by rank desc
      limit ${limit}
    `);
    return result.rows as unknown as RetrievedChunk[];
  } catch {
    return [];
  }
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}…`;
}

/**
 * Provider swap (Cecil, 2026-12-30): use Groq instead of OpenAI (zero-spend).
 * Groq is OpenAI-compatible: https://api.groq.com/openai/v1, key from
 * GROQ_API_KEY env only, model GROQ_MODEL (default openai/gpt-oss-120b).
 * No key / call failure returns null and the caller falls back to the local
 * expert engine — never fake generation.
 */
async function callGroq(
  systemPrompt: string,
  history: ChatMessage[],
  userMessage: string,
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.6,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.slice(-8),
          { role: "user", content: userMessage },
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" ? content : null;
  } catch {
    return null;
  }
}

/**
 * Local, deterministic "expert engine" fallback used whenever no external LLM
 * key is configured (or the call fails). It grounds the response in the
 * retrieved document excerpts so answers stay accurate and specific rather
 * than generic filler.
 */
function localExpertReply(params: {
  agentName: string;
  icon: string;
  userMessage: string;
  chunks: RetrievedChunk[];
}): string {
  const { agentName, icon, userMessage, chunks } = params;
  const question = userMessage.trim();

  if (chunks.length === 0) {
    return [
      `${icon} **${agentName}:** Thanks for the question — "${truncate(question, 140)}".`,
      ``,
      `I don't have an indexed reference that directly covers this yet. Try rephrasing with a more specific keyword (e.g. a panel name, tool, or topic), or upload a relevant document on the Documents page so I can ground my answer in it.`,
      ``,
      `In the meantime, here's general guidance: break the problem into the smallest reproducible step, check the official manual section for that exact panel/tool, and verify your project/sequence settings match your source media before troubleshooting further.`,
    ].join("\n");
  }

  const bulletPoints = chunks
    .slice(0, 3)
    .map((chunk, i) => `${i + 1}. **From "${chunk.documentTitle}":** ${truncate(chunk.content.replace(/\n+/g, " "), 320)}`)
    .join("\n");

  return [
    `${icon} **${agentName}:** Great question — "${truncate(question, 140)}"`,
    ``,
    `Here's what the reference material says:`,
    ``,
    bulletPoints,
    ``,
    `**Quick take:** apply the steps above in order, double-check your settings match the scenario you described, and test on a short section before committing to the full timeline/project. Ask a follow-up if you want this broken down further or applied to your specific footage/software version.`,
  ].join("\n");
}

export async function generateAgentReply(params: {
  agentName: string;
  icon: string;
  systemPrompt: string;
  history: ChatMessage[];
  userMessage: string;
  documentIds: number[] | null;
}): Promise<{ reply: string; chunks: RetrievedChunk[]; provider: string }> {
  const { agentName, icon, systemPrompt, history, userMessage, documentIds } = params;

  const rawChunks = await retrieveRelevantChunks(userMessage, documentIds, 8);
  const seenContent = new Set<string>();
  const chunks = rawChunks.filter((c) => {
    if (seenContent.has(c.content)) return false;
    seenContent.add(c.content);
    return true;
  }).slice(0, 4);
  const contextBlock =
    chunks.length > 0
      ? `\n\nRelevant reference material (cite the document title naturally when useful):\n${chunks
          .map((c) => `--- ${c.documentTitle} ---\n${c.content}`)
          .join("\n\n")}`
      : "\n\nNo directly matching reference material was found for this question — answer from general expertise and say so if you are uncertain.";

  const fullSystemPrompt = `${systemPrompt}${contextBlock}`;

  const llmReply = await callGroq(fullSystemPrompt, history, userMessage);
  if (llmReply) {
    return { reply: llmReply, chunks, provider: "groq" };
  }

  return {
    reply: localExpertReply({ agentName, icon, userMessage, chunks }),
    chunks,
    provider: process.env.GROQ_API_KEY ? "local-fallback" : "waiting_for_key",
  };
}
