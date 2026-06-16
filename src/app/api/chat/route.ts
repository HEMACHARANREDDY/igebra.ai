import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  createChatMessage,
  getChatMessages,
  searchDocumentChunks,
  updateMilestone,
  initDatabase,
} from "@/lib/db";
import { generateEmbedding, generateChatResponse } from "@/lib/ai";

export async function GET(req: Request) {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId");

    if (!documentId) {
      return NextResponse.json({ error: "Missing documentId" }, { status: 400 });
    }

    const messages = await getChatMessages(user.id, documentId);
    return NextResponse.json({ messages });
  } catch (e) {
    console.error("Fetch chat history error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { content, documentId } = await req.json();
    if (!content || !documentId) {
      return NextResponse.json({ error: "Content and documentId are required" }, { status: 400 });
    }

    // 1. Save user's message
    const userMsgId = `m-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const userMsg = await createChatMessage({
      id: userMsgId,
      userId: user.id,
      documentId,
      role: "user",
      content: content.trim(),
      citations: null,
      createdAt: new Date().toISOString(),
    });

    // 2. Fetch context chunks using embedding search
    const queryEmbedding = await generateEmbedding(content);
    const matches = await searchDocumentChunks(documentId, queryEmbedding, 3, user.id);

    // 3. Generate grounded answer via Gemini
    const aiResponse = await generateChatResponse(content, matches);

    // 4. Save assistant's message
    const assistantMsgId = `m-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const assistantMsg = await createChatMessage({
      id: assistantMsgId,
      userId: user.id,
      documentId,
      role: "assistant",
      content: aiResponse.content,
      citations: aiResponse.citations,
      createdAt: new Date().toISOString(),
    });

    // 5. Update milestone progress if user completed 5 chat sessions
    const allHistory = await getChatMessages(user.id, documentId);
    const userChatCount = allHistory.filter((m) => m.role === "user").length;
    if (userChatCount >= 5) {
      await updateMilestone(user.id, "Completed 5 AI chat sessions", true);
    }

    return NextResponse.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
    });
  } catch (e) {
    console.error("Chat processor error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
