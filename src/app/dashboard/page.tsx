import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FileText,
  Clock,
  ListChecks,
  Target,
  Flame,
  ArrowUpRight,
  Sparkles,
  MessageSquareText,
  Upload,
  ArrowRight,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { getSessionUser } from "@/lib/session";
import {
  getDocuments,
  getQuizResults,
  getStudySessions,
  getMilestones,
  initDatabase,
} from "@/lib/db";
import { subjectColors } from "@/lib/mock-data";

export const metadata = { title: "Overview" };

const quickActions = [
  { label: "Upload material", href: "/dashboard/documents", icon: Upload, tone: "bg-primary-soft text-primary" },
  { label: "Start a chat", href: "/dashboard/chat", icon: MessageSquareText, tone: "bg-accent-soft text-accent" },
  { label: "Generate quiz", href: "/dashboard/quiz", icon: ListChecks, tone: "bg-amber-soft text-amber" },
];

export default async function OverviewPage() {
  await initDatabase();
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  // Fetch real data from DB fallback or postgres
  const userDocs = await getDocuments(user.id);
  const userResults = await getQuizResults(user.id);
  const userSessions = await getStudySessions(user.id);
  const userMilestones = await getMilestones(user.id);

  // 1. Documents Count
  const documentsCount = userDocs.length;

  // 2. Study time calculation
  const totalMinutes = userSessions.reduce((sum, s) => sum + s.minutes, 0);
  const studyHours = Math.floor(totalMinutes / 60);
  const studyMins = totalMinutes % 60;
  const studyTimeStr = `${studyHours}h ${studyMins}m`;

  // 3. Quizzes Taken
  const quizzesCount = userResults.length;

  // 4. Average Quiz Score
  let avgScore = 0;
  if (userResults.length > 0) {
    const sumScores = userResults.reduce((sum, r) => sum + (r.score / r.total) * 100, 0);
    avgScore = Math.round(sumScores / userResults.length);
  }

  // 5. Streak calculation (based on number of active days)
  const distinctDays = new Set(userSessions.map((s) => s.date));
  const streak = Math.max(1, distinctDays.size);

  const statCards = [
    { label: "Documents", value: documentsCount, icon: FileText, tone: "bg-primary-soft text-primary", delta: "+2 this week" },
    { label: "Study time", value: studyTimeStr, icon: Clock, tone: "bg-sky-soft text-sky", delta: "+1h today" },
    { label: "Quizzes taken", value: quizzesCount, icon: ListChecks, tone: "bg-amber-soft text-amber", delta: "+1 today" },
    { label: "Avg. score", value: `${avgScore}%`, icon: Target, tone: "bg-accent-soft text-accent", delta: "+5% vs last week" },
  ];

  // 6. Weekly activity data
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const activityMap = daysOfWeek.reduce((acc, day) => {
    acc[day] = 0;
    return acc;
  }, {} as Record<string, number>);

  for (const s of userSessions) {
    if (activityMap[s.date] !== undefined) {
      activityMap[s.date] += s.minutes;
    }
  }

  const weeklyActivityData = daysOfWeek.map((day) => ({
    day,
    minutes: activityMap[day] || 0,
  }));

  const maxMinutes = Math.max(1, ...weeklyActivityData.map((d) => d.minutes));

  // 7. Dynamic Subject Mastery
  const subjectsWithQuizzes = Array.from(new Set(userResults.map((r) => r.subject)));
  const dynamicSubjectMastery = subjectsWithQuizzes.map((sub) => {
    const subQuizzes = userResults.filter((r) => r.subject === sub);
    const avgSubScore = Math.round(subQuizzes.reduce((sum, r) => sum + (r.score / r.total) * 100, 0) / subQuizzes.length);
    let color = "primary";
    if (sub === "Chemistry") color = "accent";
    if (sub === "Economics") color = "amber";
    if (sub === "Mathematics") color = "sky";
    if (sub === "History") color = "rose";
    return {
      subject: sub,
      mastery: avgSubScore,
      color,
    };
  });

  // Fallbacks for subject mastery if empty
  if (dynamicSubjectMastery.length === 0) {
    dynamicSubjectMastery.push(
      { subject: "Computer Science", mastery: 0, color: "primary" },
      { subject: "Chemistry", mastery: 0, color: "accent" }
    );
  }

  // 8. Dynamic Focus Recommendation
  const focusRecommendation = { topic: "", reason: "" };
  if (userResults.length > 0) {
    const sortedQuizzes = [...userResults].sort((a, b) => a.score - b.score);
    const lowest = sortedQuizzes[0];
    focusRecommendation.topic = `Revise: ${lowest.title}`;
    focusRecommendation.reason = `${lowest.subject} is your biggest opportunity — your last quiz scored ${lowest.score}%. Prioritize revising this topic to close the gap.`;
  } else if (userDocs.length > 0) {
    const newest = userDocs[0];
    focusRecommendation.topic = `Read: ${newest.title}`;
    focusRecommendation.reason = `You recently added "${newest.title}" in ${newest.subject}. We recommend reading the summaries and taking a quiz soon.`;
  } else {
    focusRecommendation.topic = "Upload your first study resource";
    focusRecommendation.reason = "Get started by dragging a PDF, notes, or slides into the Documents tab.";
  }

  return (
    <>
      <PageHeader
        title={`Good afternoon, ${user.name} 👋`}
        subtitle="Here's what's happening in your learning workspace."
        action={
          <>
            <Badge tone="amber" className="h-9 px-3">
              <Flame className="h-4 w-4" /> {streak}-day streak
            </Badge>
            <ButtonLink href="/dashboard/documents" size="sm">
              <Upload className="h-4 w-4" /> Upload
            </ButtonLink>
          </>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-start justify-between">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${s.tone}`}>
                <s.icon className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-accent">
                <ArrowUpRight className="h-3.5 w-3.5" /> {s.delta}
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight">{s.value}</div>
            <div className="text-sm text-muted">{s.label}</div>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Activity chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Weekly study activity</h3>
              <p className="text-sm text-muted">Minutes studied each day</p>
            </div>
            <Badge tone="accent">+18% vs last week</Badge>
          </div>
          <div className="mt-8 flex h-44 items-end justify-between gap-3">
            {weeklyActivityData.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="group relative w-full rounded-t-lg bg-gradient-to-t from-primary/70 to-primary transition-all hover:from-primary hover:to-accent"
                    style={{ height: `${(d.minutes / maxMinutes) * 100}%` }}
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background opacity-0 transition-opacity group-hover:opacity-100">
                      {d.minutes}m
                    </span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{d.day}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick actions + milestones */}
        <div className="space-y-5">
          <Card className="p-6">
            <h3 className="text-base font-semibold">Quick actions</h3>
            <div className="mt-4 space-y-2.5">
              {quickActions.map((a) => (
                <Link
                  key={a.label}
                  href={a.href}
                  className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-surface-2"
                >
                  <span className={`grid h-9 w-9 place-items-center rounded-lg ${a.tone}`}>
                    <a.icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-sm font-medium">{a.label}</span>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-base font-semibold">Milestones</h3>
            <ul className="mt-4 space-y-3">
              {userMilestones.map((m) => (
                <li key={m.id} className="flex items-center gap-3 text-sm">
                  {m.done ? (
                    <CheckCircle2 className="h-5 w-5 text-accent" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                  <span className={m.done ? "text-foreground" : "text-muted"}>{m.label}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Recent documents */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Recent documents</h3>
            <Link href="/dashboard/documents" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {userDocs.length === 0 ? (
              <p className="text-sm text-muted py-2">No documents uploaded yet.</p>
            ) : (
              userDocs.slice(0, 4).map((d) => {
                const c = subjectColors[d.subject] ?? subjectColors["Computer Science"];
                return (
                  <Link
                    key={d.id}
                    href="/dashboard/chat"
                    className="flex items-center gap-4 rounded-xl border border-border p-3.5 transition-colors hover:bg-surface-2"
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${c.soft} ${c.fg}`}>
                      <FileText className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.subject} · {d.pages} pages · {d.uploadedAt}
                      </p>
                    </div>
                    <div className="hidden w-28 shrink-0 sm:block">
                      <ProgressBar value={d.progress} />
                      <p className="mt-1 text-right text-[11px] text-muted-foreground">{d.progress}%</p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </Card>

        {/* Subject mastery */}
        <Card className="p-6">
          <h3 className="text-base font-semibold">Subject mastery</h3>
          <div className="mt-5 space-y-4">
            {dynamicSubjectMastery.map((s) => (
              <div key={s.subject}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-muted-foreground">{s.mastery}%</span>
                </div>
                <ProgressBar
                  value={s.mastery}
                  color={s.color as "primary" | "accent" | "amber" | "rose" | "sky"}
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recommendation banner */}
      <Card className="mt-5 overflow-hidden border-0 bg-gradient-to-br from-primary to-accent p-6 text-white">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-lg font-semibold">{focusRecommendation.topic}</h3>
              <p className="mt-0.5 max-w-xl text-sm text-white/85">{focusRecommendation.reason}</p>
            </div>
          </div>
          <ButtonLink
            href="/dashboard/recommendations"
            size="sm"
            className="bg-white text-primary hover:bg-white/90"
          >
            See all tips <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </Card>
    </>
  );
}

