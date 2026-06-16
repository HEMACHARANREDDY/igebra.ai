import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getQuizResults, getDocuments, initDatabase } from "@/lib/db";

export async function GET() {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const quizzes = await getQuizResults(user.id);
    const docs = await getDocuments(user.id);

    const recs = [];

    // Process quiz performance
    if (quizzes.length > 0) {
      // Find low scores (< 80)
      const lowScores = quizzes.filter((q) => q.score < 80);
      for (const q of lowScores) {
        recs.push({
          id: `rec-l-${q.id}`,
          topic: `${q.title} core concepts`,
          subject: q.subject,
          reason: `Your last quiz score here was ${q.score}%. Reviewing this will close the biggest gap.`,
          priority: q.score < 60 ? "high" : "medium" as "high" | "medium" | "low",
          type: "revise" as "revise" | "practice" | "read",
        });
      }

      // Find average scores (80-90)
      const midScores = quizzes.filter((q) => q.score >= 80 && q.score < 90);
      for (const q of midScores) {
        recs.push({
          id: `rec-m-${q.id}`,
          topic: `${q.title} practice set`,
          subject: q.subject,
          reason: `You scored ${q.score}% here. A short practice set is recommended to reach 100% mastery.`,
          priority: "medium" as "high" | "medium" | "low",
          type: "practice" as "revise" | "practice" | "read",
        });
      }
    }

    // Process documents without quizzes
    const docsWithQuizzes = new Set(quizzes.map((q) => q.title));
    const pendingDocs = docs.filter((d) => !docsWithQuizzes.has(d.title));

    for (const d of pendingDocs) {
      recs.push({
        id: `rec-d-${d.id}`,
        topic: d.title,
        subject: d.subject,
        reason: `You recently uploaded this resource. A quick read is recommended to establish your baseline.`,
        priority: "medium" as "high" | "medium" | "low",
        type: "read" as "revise" | "practice" | "read",
      });
    }

    // Baseline fallback defaults if user has no data yet
    if (recs.length === 0) {
      recs.push(
        {
          id: "rec-def-1",
          topic: "Upload your first study resource",
          subject: "General",
          reason: "Get started by dragging a PDF, notes, or slides into the Documents tab.",
          priority: "high" as "high" | "medium" | "low",
          type: "read" as "revise" | "practice" | "read",
        },
        {
          id: "rec-def-2",
          topic: "Take a baseline assessment",
          subject: "General",
          reason: "Once a document is ready, trigger a dynamic quiz to measure your retention.",
          priority: "medium" as "high" | "medium" | "low",
          type: "practice" as "revise" | "practice" | "read",
        }
      );
    }

    // Sort by priority (high first)
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    recs.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

    return NextResponse.json({ recommendations: recs });
  } catch (e) {
    console.error("Recommendations route error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
