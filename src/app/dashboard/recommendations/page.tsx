import Link from "next/link";
import {
  Sparkles,
  RotateCcw,
  Dumbbell,
  BookOpen,
  ArrowRight,
  Calendar,
  Lightbulb,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { subjectColors, type Recommendation } from "@/lib/mock-data";
import { getSessionUser } from "@/lib/session";
import { getQuizResults, getDocuments, initDatabase } from "@/lib/db";
import { cn } from "@/lib/utils";

export const metadata = { title: "Recommendations" };

const typeMeta = {
  revise: { icon: RotateCcw, label: "Revise", tone: "bg-primary-soft text-primary" },
  practice: { icon: Dumbbell, label: "Practice", tone: "bg-amber-soft text-amber" },
  read: { icon: BookOpen, label: "Read", tone: "bg-sky-soft text-sky" },
} as const;

const priorityTone = { high: "rose", medium: "amber", low: "neutral" } as const;

export default async function RecommendationsPage() {
  await initDatabase();
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const quizzes = await getQuizResults(user.id);
  const docs = await getDocuments(user.id);

  const recs: Recommendation[] = [];

  // Process quiz performance
  if (quizzes.length > 0) {
    const lowScores = quizzes.filter((q) => q.score < 80);
    for (const q of lowScores) {
      recs.push({
        id: `rec-l-${q.id}`,
        topic: `${q.title} core concepts`,
        subject: q.subject,
        reason: `Your last quiz score here was ${q.score}%. Reviewing this will close the biggest gap.`,
        priority: q.score < 60 ? "high" : "medium",
        type: "revise",
      });
    }

    const midScores = quizzes.filter((q) => q.score >= 80 && q.score < 90);
    for (const q of midScores) {
      recs.push({
        id: `rec-m-${q.id}`,
        topic: `${q.title} practice set`,
        subject: q.subject,
        reason: `You scored ${q.score}% here. A short practice set is recommended to reach 100% mastery.`,
        priority: "medium",
        type: "practice",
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
      priority: "medium",
      type: "read",
    });
  }

  // Baseline defaults if user has no data yet
  if (recs.length === 0) {
    recs.push(
      {
        id: "rec-def-1",
        topic: "Upload your first study resource",
        subject: "General",
        reason: "Get started by dragging a PDF, notes, or slides into the Documents tab.",
        priority: "high",
        type: "read",
      },
      {
        id: "rec-def-2",
        topic: "Take a baseline assessment",
        subject: "General",
        reason: "Once a document is ready, trigger a dynamic quiz to measure your retention.",
        priority: "medium",
        type: "practice",
      }
    );
  }

  // Sort by priority
  const priorityWeight = { high: 3, medium: 2, low: 1 };
  recs.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

  // Generate dynamic study plan
  const days = ["Today", "Tomorrow", "Wed", "Thu"];
  const studyPlan = days.map((day, idx) => {
    const rec = recs[idx];
    if (rec) {
      let taskLabel = `Read: ${rec.topic}`;
      if (rec.type === "revise") taskLabel = `Revise ${rec.topic}`;
      if (rec.type === "practice") taskLabel = `Practice ${rec.topic}`;
      return {
        day,
        task: taskLabel,
        subject: rec.subject,
      };
    } else {
      return {
        day,
        task: "Explore more subjects & take assessments",
        subject: "General",
      };
    }
  });

  // Dynamic Focus Text
  let focusSubject = "General Learning";
  let focusReason = "Start by uploading course notes or lecture slides. LearnSphere will prepare active learning sessions for you.";
  
  if (quizzes.length > 0) {
    const sortedQuizzes = [...quizzes].sort((a, b) => a.score - b.score);
    const lowest = sortedQuizzes[0];
    focusSubject = lowest.subject;
    focusReason = `${lowest.subject} is your biggest opportunity — your last quiz scored ${lowest.score}%. Prioritize revising "${lowest.title}".`;
  } else if (docs.length > 0) {
    const newest = docs[0];
    focusSubject = newest.subject;
    focusReason = `You recently added "${newest.title}" in ${newest.subject}. We recommend reading the summaries and taking a quiz soon.`;
  }

  return (
    <>
      <PageHeader
        title="Study Recommendations"
        subtitle="Personalized next steps based on your quiz performance and activity."
        action={
          <ButtonLink href="/dashboard/quiz" size="sm">
            <Sparkles className="h-4 w-4" /> Take a quiz
          </ButtonLink>
        }
      />

      {/* AI insight banner */}
      <Card className="overflow-hidden border-0 bg-gradient-to-br from-primary to-accent p-6 text-white animate-fade-up">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15">
            <Lightbulb className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-lg font-semibold">Your personalized focus this week: {focusSubject}</h3>
            <p className="mt-1 max-w-2xl text-sm text-white/85">
              {focusReason}
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px] animate-fade-up">
        {/* Recommendation cards */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold">Recommended for you</h3>
          {recs.map((r) => (
            <RecCard key={r.id} rec={r} />
          ))}
        </div>

        {/* Study plan */}
        <Card className="h-fit p-6">
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Calendar className="h-4 w-4 text-muted-foreground" /> Suggested study plan
          </h3>
          <div className="mt-4 space-y-3">
            {studyPlan.map((s, i) => {
              const c = subjectColors[s.subject] ?? subjectColors["Computer Science"];
              return (
                <div key={i} className="flex items-start gap-3 rounded-xl border border-border p-3">
                  <span className="grid h-8 w-12 shrink-0 place-items-center rounded-lg bg-surface-2 text-[11px] font-semibold text-muted">
                    {s.day}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-snug truncate">{s.task}</p>
                    <span className={cn("mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium", c?.soft || "bg-primary-soft", c?.fg || "text-primary")}>
                      {s.subject}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <ButtonLink href="/dashboard/quiz" variant="soft" size="sm" className="mt-4 w-full">
            Start today&apos;s task <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </Card>
      </div>
    </>
  );
}

function RecCard({ rec }: { rec: Recommendation }) {
  const meta = typeMeta[rec.type];
  const c = subjectColors[rec.subject] ?? subjectColors["Computer Science"];
  return (
    <Card className="group flex items-start gap-4 p-5 transition-all hover:shadow">
      <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", meta.tone)}>
        <meta.icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold">{rec.topic}</h4>
          <Badge tone={priorityTone[rec.priority]}>{rec.priority} priority</Badge>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{rec.reason}</p>
        <div className="mt-3 flex items-center gap-3">
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", c?.soft || "bg-primary-soft", c?.fg || "text-primary")}>{rec.subject}</span>
          <Link
            href={rec.type === "read" ? "/dashboard/summaries" : "/dashboard/quiz"}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {meta.label} now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
