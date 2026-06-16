import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  createQuiz,
  createQuizResult,
  createStudySession,
  getDocumentById,
  getDocumentChunks,
  getQuizResults,
  updateMilestone,
  initDatabase,
} from "@/lib/db";
import { generateQuiz } from "@/lib/ai";

export async function GET() {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const history = await getQuizResults(user.id);
    return NextResponse.json({ history });
  } catch (e) {
    console.error("Fetch quiz history error:", e);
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

    const body = await req.json();

    // Case 1: Logging a completed quiz attempt
    if (body.score !== undefined) {
      const { quizId, title, subject, score, total } = body;
      if (!title || !subject || score === undefined || !total) {
        return NextResponse.json({ error: "Missing score fields" }, { status: 400 });
      }

      const resultId = `r-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const formattedDate = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      const attempt = await createQuizResult({
        id: resultId,
        userId: user.id,
        quizId: quizId || "manual",
        title,
        subject,
        score,
        total,
        date: "Today",
      });

      // Award study minutes for completing a quiz (e.g., 10 minutes)
      const sessionDate = new Date().toLocaleDateString("en-US", { weekday: "short" }).slice(0, 3); // "Mon", "Tue"
      await createStudySession({
        id: `ss-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        userId: user.id,
        minutes: 10,
        date: sessionDate,
      });

      // Update milestone if score is 80%+
      if (score >= 80) {
        await updateMilestone(user.id, "Scored 80%+: on a quiz", true);
      }

      return NextResponse.json({ success: true, result: attempt });
    }

    // Case 2: Generating a new quiz
    const { documentId } = body;
    if (!documentId) {
      return NextResponse.json({ error: "documentId is required to generate quiz" }, { status: 400 });
    }

    const doc = await getDocumentById(documentId);
    if (!doc || doc.userId !== user.id) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const chunks = await getDocumentChunks(documentId);
    if (chunks.length === 0) {
      return NextResponse.json({ error: "Document has no content chunks" }, { status: 400 });
    }

    const fullText = chunks.map((c) => c.content).join("\n\n");
    const questions = await generateQuiz(fullText, doc.title);

    const quizId = `q-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const quiz = await createQuiz({
      id: quizId,
      userId: user.id,
      documentId,
      title: doc.title,
      subject: doc.subject,
      questions,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      id: quiz.id,
      title: quiz.title,
      subject: quiz.subject,
      questions: quiz.questions,
    });
  } catch (e) {
    console.error("Quiz route error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
