import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { initDatabase, searchDocumentChunks } from "@/lib/db";
import { generateEmbedding } from "@/lib/ai";

export async function GET(req: Request) {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";

    if (!q.trim()) {
      return NextResponse.json({ results: [] });
    }

    // Generate query embedding
    const queryEmbedding = await generateEmbedding(q);

    // Search document chunks globally for this user (documentId = null)
    const matches = await searchDocumentChunks(null, queryEmbedding, 10, user.id);

    // Map to SearchResult schema
    const results = matches.map((m) => ({
      id: m.id,
      docTitle: m.docTitle,
      page: m.page,
      snippet: m.content,
      relevance: Math.round(m.similarity * 100) / 100, // round to 2 decimals
      subject: m.docSubject,
    }));

    return NextResponse.json({ results });
  } catch (e) {
    console.error("Search error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
