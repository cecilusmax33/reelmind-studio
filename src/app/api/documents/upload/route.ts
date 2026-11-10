import { eq } from "drizzle-orm";
import { db } from "@/db";
import { agents, documentChunks, documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { chunkText } from "@/lib/knowledge";

export const dynamic = "force-dynamic";

function slugify(input: string) {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 100) || `document-${Date.now()}`
  );
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text || "";
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  if (user.maxTier < 1) {
    return Response.json(
      { error: "Uploading to the Studio Library requires Studio Pro access." },
      { status: 403 },
    );
  }

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Invalid form submission." }, { status: 400 });

  const file = form.get("file");
  const description = typeof form.get("description") === "string" ? String(form.get("description")) : "";

  if (!(file instanceof File)) {
    return Response.json({ error: "A file is required." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  let content = "";
  if (isPdf) {
    content = await extractPdfText(buffer);
    if (!content.trim()) {
      return Response.json(
        { error: "Couldn't extract text from that PDF. Try a text-based (non-scanned) PDF or a .txt file." },
        { status: 422 },
      );
    }
  } else {
    content = buffer.toString("utf-8");
  }

  if (!content.trim()) {
    return Response.json({ error: "The uploaded file appears to be empty." }, { status: 422 });
  }

  const baseSlug = slugify(file.name.replace(/\.[^.]+$/, ""));
  const slug = `${baseSlug}-${Date.now()}`;

  const pdfBuddyRows = await db.select().from(agents).where(eq(agents.slug, "pdf-buddy")).limit(1);
  const pdfBuddyAgentId = pdfBuddyRows[0]?.id;

  const [doc] = await db
    .insert(documents)
    .values({
      slug,
      title: file.name,
      sourceType: "upload",
      filename: file.name,
      description: description || "Uploaded to the Studio Library.",
      agentId: pdfBuddyAgentId,
      uploadedByUserId: user.id,
      content,
      pages: Math.max(1, Math.round(content.length / 2500)),
    })
    .returning();

  const chunks = chunkText(content);
  if (chunks.length > 0) {
    await db.insert(documentChunks).values(
      chunks.map((chunkContent, index) => ({
        documentId: doc.id,
        chunkIndex: index,
        content: chunkContent,
      })),
    );
  }

  return Response.json({ document: doc, chunkCount: chunks.length });
}
