import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getDocumentById, getDocumentChunks, initDatabase } from "@/lib/db";
import { generateSummary } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { documentId, level } = await req.json();
    if (!documentId || !level) {
      return NextResponse.json({ error: "documentId and level are required" }, { status: 400 });
    }

    const doc = await getDocumentById(documentId);
    if (!doc || doc.userId !== user.id) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const chunks = await getDocumentChunks(documentId);
    if (chunks.length === 0) {
      return NextResponse.json({ error: "Document has no indexed text content" }, { status: 400 });
    }

    const fullText = chunks.map((c) => c.content).join("\n\n");
    const summary = await generateSummary(fullText, level);

    return NextResponse.json({ summary });
  } catch (e) {
    console.error("Summary route error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
