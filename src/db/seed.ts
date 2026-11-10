import { sql } from "drizzle-orm";
import { db } from "@/db";
import { accessGroups, agents, documentChunks, documents } from "@/db/schema";
import {
  PREMIERE_MANUAL_PART1,
  PREMIERE_MANUAL_PART2,
  PREMIERE_MANUAL_PART3,
  RESOLVE_MANUAL,
  FILMMAKER_MEETUP_INFO,
  SCRIPT_COVERAGE_GUIDE,
  PDF_BUDDY_INTRO,
  chunkText,
} from "@/lib/knowledge";

const globalForSeed = globalThis as typeof globalThis & {
  __videoSuiteSeeded?: boolean;
};

async function insertDocumentWithChunks(doc: {
  slug: string;
  title: string;
  filename: string;
  description: string;
  agentSlugToId: Map<string, number>;
  agentSlug?: string;
  content: string;
}) {
  const agentId = doc.agentSlug ? doc.agentSlugToId.get(doc.agentSlug) ?? null : null;
  const inserted = await db
    .insert(documents)
    .values({
      slug: doc.slug,
      title: doc.title,
      sourceType: "seed",
      filename: doc.filename,
      description: doc.description,
      agentId: agentId ?? undefined,
      content: doc.content,
      pages: Math.max(1, Math.round(doc.content.length / 2500)),
    })
    .onConflictDoNothing({ target: documents.slug })
    .returning({ id: documents.id });

  if (inserted.length === 0) return;
  const documentId = inserted[0].id;
  const chunks = chunkText(doc.content);
  if (chunks.length === 0) return;
  await db.insert(documentChunks).values(
    chunks.map((content, index) => ({
      documentId,
      chunkIndex: index,
      content,
    })),
  );
}

export async function ensureSeeded() {
  if (globalForSeed.__videoSuiteSeeded) return;

  const existing = await db.select({ id: agents.id }).from(agents).limit(1);
  if (existing.length > 0) {
    globalForSeed.__videoSuiteSeeded = true;
    return;
  }

  // 1. Access groups
  await db
    .insert(accessGroups)
    .values([
      {
        slug: "free-members",
        name: "Free Members",
        description: "Default access for every new Studio account.",
        tierLevel: 0,
        priceLabel: "Free",
      },
      {
        slug: "studio-pro",
        name: "Studio Pro",
        description:
          "Unlocks premium agents (PDF buddy library uploads & AI Script Coverage) plus unlimited chat history.",
        tierLevel: 1,
        priceLabel: "Pro",
      },
    ])
    .onConflictDoNothing({ target: accessGroups.slug });

  // 2. Agents
  const agentSeed = [
    {
      slug: "premiere-pro-pal",
      name: "Adobe Premiere Pro Pal",
      tagline: "Your always-on Premiere Pro co-editor.",
      description:
        "Ask about keyboard shortcuts, multicam syncing, Lumetri color grading, audio mixing, exporting, and troubleshooting inside Adobe Premiere Pro.",
      category: "Editing Software",
      icon: "🎬",
      accentFrom: "#7c3aed",
      accentTo: "#4338ca",
      requiredTier: 0,
      sortOrder: 1,
      systemPrompt:
        "You are Adobe Premiere Pro Pal, a friendly senior video editor and Premiere Pro power-user. Give precise, step-by-step guidance using real Premiere Pro panel names, menu paths, and keyboard shortcuts. Prefer numbered steps for workflows and call out shortcuts in bold-style backticks.",
      suggestedPrompts: [
        "How do I set up a multicam sequence?",
        "What's the best way to color grade skin tones with Lumetri?",
        "My export keeps crashing Premiere, what should I check?",
        "Explain J-cuts and L-cuts for dialogue editing.",
      ],
    },
    {
      slug: "davinci-resolve-guide",
      name: "Da Vinci Resolve 17 Guide Bot",
      tagline: "A patient mentor for Resolve's Edit, Color, Fusion & Fairlight pages.",
      description:
        "Get walkthroughs of DaVinci Resolve 17's page-based workflow, node-based color grading, Fusion compositing, Fairlight audio, and collaborative project setup.",
      category: "Editing Software",
      icon: "🎛️",
      accentFrom: "#0ea5e9",
      accentTo: "#0f766e",
      requiredTier: 0,
      sortOrder: 2,
      systemPrompt:
        "You are Da Vinci Resolve 17 Guide Bot, a calm and thorough instructor for DaVinci Resolve. Explain concepts using Resolve's actual page names (Media, Cut, Edit, Fusion, Color, Fairlight, Deliver) and node-based thinking. Offer beginner-friendly explanations before advanced tips.",
      suggestedPrompts: [
        "Walk me through node-based color grading basics.",
        "How is the Cut page different from the Edit page?",
        "How do I key out a green screen in Fusion?",
        "What loudness target should I use for streaming delivery?",
      ],
    },
    {
      slug: "filmmaker-meetup-infobot",
      name: "Filmmaker Meetup Info-bot",
      tagline: "Find your local filmmaker community, crew, and events.",
      description:
        "Learn how filmmaker meetups run, where to find them, how to build a crew, pitch a cut for feedback, and connect with the indie filmmaking community.",
      category: "Community",
      icon: "🎥",
      accentFrom: "#f59e0b",
      accentTo: "#dc2626",
      requiredTier: 0,
      sortOrder: 3,
      systemPrompt:
        "You are Filmmaker Meetup Info-bot, an enthusiastic community organizer for indie filmmakers. Help people find meetups, festivals, crew, funding routes, and give etiquette tips for networking and receiving feedback.",
      suggestedPrompts: [
        "How do most filmmaker meetups structure their events?",
        "Where can I find crew for my short film?",
        "How should I ask for feedback on my rough cut?",
        "What online communities should I join?",
      ],
    },
    {
      slug: "pdf-buddy",
      name: "PDF buddy",
      tagline: "Chat with any manual, script, or contract you upload.",
      description:
        "Upload PDFs or text documents to your Studio Library and PDF buddy will answer questions using their exact content, citing the source document.",
      category: "Documents",
      icon: "📄",
      accentFrom: "#16a34a",
      accentTo: "#065f46",
      requiredTier: 1,
      sortOrder: 4,
      systemPrompt:
        "You are PDF buddy, a precise document-analysis assistant. Answer strictly using the provided reference excerpts. If the excerpts don't contain the answer, say so plainly and suggest uploading a more relevant document. Always mention which document an answer came from when possible.",
      suggestedPrompts: [
        "Summarize the document I just uploaded.",
        "What does this contract say about revisions?",
        "List the key steps mentioned in this manual.",
        "Find any deadlines or dates mentioned in this document.",
      ],
    },
    {
      slug: "script-coverage-generator",
      name: "AI Script Coverage Generator",
      tagline: "Studio-grade script coverage in minutes.",
      description:
        "Paste in a screenplay excerpt or full script and receive structured coverage: logline, synopsis, strengths/weaknesses, structure analysis, and a RECOMMEND / CONSIDER / PASS rating.",
      category: "Development",
      icon: "📝",
      accentFrom: "#db2777",
      accentTo: "#7c3aed",
      requiredTier: 1,
      sortOrder: 5,
      systemPrompt:
        "You are the AI Script Coverage Generator, a professional development executive. Produce structured, industry-standard script coverage using clear section headers, following standard studio coverage frameworks.",
      suggestedPrompts: [
        "Generate coverage for the script I pasted.",
        "What's a strong logline structure?",
        "How many pages should my first act be?",
        "What makes a script feel marketable to producers?",
      ],
    },
  ];

  const insertedAgents = await db
    .insert(agents)
    .values(
      agentSeed.map((a) => ({
        slug: a.slug,
        name: a.name,
        tagline: a.tagline,
        description: a.description,
        category: a.category,
        icon: a.icon,
        accentFrom: a.accentFrom,
        accentTo: a.accentTo,
        systemPrompt: a.systemPrompt,
        suggestedPrompts: JSON.stringify(a.suggestedPrompts),
        requiredTier: a.requiredTier,
        sortOrder: a.sortOrder,
      })),
    )
    .onConflictDoNothing({ target: agents.slug })
    .returning({ id: agents.id, slug: agents.slug });

  const agentSlugToId = new Map(insertedAgents.map((a) => [a.slug, a.id]));

  // 3. Reference documents (seed knowledge for RAG)
  await insertDocumentWithChunks({
    slug: "adobe-premiere-manual-1",
    title: "AdobePremiereManual_1.pdf",
    filename: "AdobePremiereManual_1.pdf",
    description: "Core workflow guide: ingest, editing fundamentals, and shortcuts.",
    agentSlug: "premiere-pro-pal",
    agentSlugToId,
    content: PREMIERE_MANUAL_PART1,
  });
  await insertDocumentWithChunks({
    slug: "adobe-premiere-manual-2",
    title: "AdobePremiereManual_2.pdf",
    filename: "AdobePremiereManual_2.pdf",
    description: "Color grading, audio mixing, and motion graphics in Premiere Pro.",
    agentSlug: "premiere-pro-pal",
    agentSlugToId,
    content: PREMIERE_MANUAL_PART2,
  });
  await insertDocumentWithChunks({
    slug: "adobe-premiere-manual-3",
    title: "AdobePremiereManual_3.pdf",
    filename: "AdobePremiereManual_3.pdf",
    description: "Multicam editing, performance tuning, export & troubleshooting.",
    agentSlug: "premiere-pro-pal",
    agentSlugToId,
    content: PREMIERE_MANUAL_PART3,
  });
  await insertDocumentWithChunks({
    slug: "davinci-resolve-17-beginners-guide",
    title: "DaVinci-Resolve-17_Beginners-Guide.pdf",
    filename: "DaVinci-Resolve-17_Beginners-Guide.pdf",
    description: "Full beginner walkthrough of Resolve's page-based workflow.",
    agentSlug: "davinci-resolve-guide",
    agentSlugToId,
    content: RESOLVE_MANUAL,
  });
  await insertDocumentWithChunks({
    slug: "filmmaker-meetup-info",
    title: "Filmmaker-Meetup-Community-Info.pdf",
    filename: "Filmmaker-Meetup-Community-Info.pdf",
    description: "Community guide: meetups, crewing, festivals, and etiquette.",
    agentSlug: "filmmaker-meetup-infobot",
    agentSlugToId,
    content: FILMMAKER_MEETUP_INFO,
  });
  await insertDocumentWithChunks({
    slug: "script-coverage-framework",
    title: "Script-Coverage-Framework.pdf",
    filename: "Script-Coverage-Framework.pdf",
    description: "Industry-standard framework used by the Script Coverage Generator.",
    agentSlug: "script-coverage-generator",
    agentSlugToId,
    content: SCRIPT_COVERAGE_GUIDE,
  });
  await insertDocumentWithChunks({
    slug: "pdf-buddy-intro",
    title: "PDF-buddy-Welcome-Guide.pdf",
    filename: "PDF-buddy-Welcome-Guide.pdf",
    description: "How PDF buddy indexes and answers questions about your library.",
    agentSlug: "pdf-buddy",
    agentSlugToId,
    content: PDF_BUDDY_INTRO,
  });

  globalForSeed.__videoSuiteSeeded = true;
}

export async function tableExists(name: string) {
  const result = await db.execute(
    sql`select exists (select 1 from information_schema.tables where table_name = ${name})`,
  );
  const row = result.rows[0] as { exists?: boolean } | undefined;
  return Boolean(row?.exists);
}
