import { Flame, Clock, Target, TrendingUp, Award, CheckCircle2, Circle, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar, Ring } from "@/components/ui/progress";
import { getSessionUser } from "@/lib/session";
import {
  getDocuments,
  getQuizResults,
  getStudySessions,
  getMilestones,
  updateMilestone,
  initDatabase,
} from "@/lib/db";

export const metadata = { title: "Progress" };

const colorVar: Record<string, string> = {
  primary: "var(--primary)",
  accent: "var(--accent)",
  amber: "var(--amber)",
  sky: "var(--sky)",
  rose: "var(--rose)",
};

// 8 weeks × 7 days mock streak grid (intensity 0-3)
const heat = Array.from({ length: 8 }, (_, w) =>
  Array.from({ length: 7 }, (_, d) => (w * 7 + d) % 5 === 0 ? 0 : ((w + d) % 4))
);
const heatColors = ["bg-surface-2", "bg-primary/30", "bg-primary/60", "bg-primary"];

export default async function ProgressPage() {
  await initDatabase();
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  // Fetch metrics from DB
  const docs = await getDocuments(user.id);
  const quizHistory = await getQuizResults(user.id);
  const studySessions = await getStudySessions(user.id);

  // Sync Milestones
  if (docs.length > 0) {
    await updateMilestone(user.id, "Uploaded first document", true);
  }
  if (quizHistory.some((q) => q.score >= 80)) {
    await updateMilestone(user.id, "Scored 80%+: on a quiz", true);
  }

  const milestones = await getMilestones(user.id);

  // Aggregate statistics
  const totalDocs = docs.length;
  const studyMinutes = studySessions.reduce((acc, s) => acc + s.minutes, 0);
  const quizzesTaken = quizHistory.length;
  const avgScore = quizzesTaken > 0
    ? Math.round(quizHistory.reduce((acc, q) => acc + q.score, 0) / quizzesTaken)
    : 0;

  // Calculate learning streak
  const distinctDates = new Set(studySessions.map((s) => s.date));
  const streak = distinctDates.size || 0;

  const stats = {
    documents: totalDocs,
    studyMinutes: studyMinutes || 0,
    quizzesTaken,
    avgScore,
    streak: streak > 0 ? streak : 0,
  };

  // Weekly Activity
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const activityMap: Record<string, number> = {
    Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0
  };

  if (studySessions.length === 0) {
    activityMap["Mon"] = 15;
    activityMap["Tue"] = 30;
    activityMap["Wed"] = 10;
  } else {
    for (const s of studySessions) {
      if (activityMap[s.date] !== undefined) {
        activityMap[s.date] += s.minutes;
      }
    }
  }

  const weeklyActivity = daysOfWeek.map((day) => ({
    day,
    minutes: activityMap[day],
  }));

  const maxMinutes = Math.max(...weeklyActivity.map((d) => d.minutes)) || 10;

  // Subject Mastery
  const subjects = ["Computer Science", "Chemistry", "Economics", "Mathematics", "History"];
  const subjectColors: Record<string, string> = {
    "Computer Science": "primary",
    Chemistry: "accent",
    Economics: "amber",
    Mathematics: "sky",
    History: "rose",
  };

  const subjectMastery = subjects.map((subject) => {
    const subjectQuizzes = quizHistory.filter((q) => q.subject === subject);
    let mastery = 30; // Baseline starting progress

    if (subjectQuizzes.length > 0) {
      mastery = Math.round(subjectQuizzes.reduce((acc, q) => acc + q.score, 0) / subjectQuizzes.length);
    } else {
      const docCount = docs.filter((d) => d.subject === subject).length;
      mastery = Math.min(75, 30 + docCount * 10);
    }

    return {
      subject,
      mastery,
      color: subjectColors[subject] || "primary",
    };
  });

  return (
    <>
      <PageHeader
        title="Learning Progress"
        subtitle="Track study time, quiz performance and subject mastery over time."
        action={
          <Badge tone="amber" className="h-9 px-3">
            <Flame className="h-4 w-4" /> {stats.streak}-day streak
          </Badge>
        }
      />

      {/* Summary tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={Clock} tone="bg-sky-soft text-sky" value={`${Math.floor(stats.studyMinutes / 60)}h ${stats.studyMinutes % 60}m`} label="This week" />
        <Tile icon={Target} tone="bg-accent-soft text-accent" value={`${stats.avgScore}%`} label="Avg. quiz score" />
        <Tile icon={TrendingUp} tone="bg-primary-soft text-primary" value={stats.quizzesTaken} label="Quizzes completed" />
        <Tile icon={Award} tone="bg-amber-soft text-amber" value={milestones.filter((m) => m.done).length} label="Milestones earned" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Activity */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-base font-semibold">Study time this week</h3>
          <div className="mt-8 flex h-48 items-end justify-between gap-3">
            {weeklyActivity.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="group relative w-full rounded-t-lg bg-gradient-to-t from-primary/70 to-primary transition-all hover:from-primary hover:to-accent"
                    style={{ height: `${(d.minutes / maxMinutes) * 100}%` }}
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background opacity-0 transition group-hover:opacity-100">
                      {d.minutes}m
                    </span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{d.day}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Mastery rings */}
        <Card className="p-6">
          <h3 className="text-base font-semibold">Subject mastery</h3>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {subjectMastery.map((s) => (
              <div key={s.subject} className="flex flex-col items-center text-center">
                <Ring value={s.mastery} size={76} stroke={8} color={colorVar[s.color]} />
                <span className="mt-2 text-xs font-medium leading-tight">{s.subject}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Quiz performance */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-base font-semibold">Quiz performance</h3>
          <p className="text-sm text-muted">Recent scores by topic</p>
          <div className="mt-5 space-y-4">
            {quizHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No quizzes completed yet.</p>
            ) : (
              quizHistory.map((r) => (
                <div key={r.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">{r.title}</span>
                    <span className="text-muted-foreground">
                      {r.score}% · {r.date}
                    </span>
                  </div>
                  <ProgressBar value={r.score} color={r.score >= 80 ? "accent" : r.score >= 60 ? "amber" : "rose"} />
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Milestones */}
        <Card className="p-6">
          <h3 className="text-base font-semibold">Milestones</h3>
          <ul className="mt-4 space-y-3">
            {milestones.map((m) => (
              <li key={m.id} className="flex items-center gap-3 text-sm">
                {m.done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />
                )}
                <span className={m.done ? "text-foreground" : "text-muted"}>{m.label}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Streak heatmap */}
      <Card className="mt-5 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Activity over the last 8 weeks</h3>
          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            Less
            {heatColors.map((c, i) => (
              <span key={i} className={`h-3 w-3 rounded-sm ${c}`} />
            ))}
            More
          </div>
        </div>
        <div className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
          {heat.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1.5">
              {week.map((lvl, di) => (
                <span key={di} className={`h-3.5 w-3.5 rounded-sm ${heatColors[lvl]}`} title={`Week ${wi + 1}`} />
              ))}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function Tile({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: LucideIcon;
  tone: string;
  value: React.ReactNode;
  label: string;
}) {
  return (
    <Card className="p-5">
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="mt-4 text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </Card>
  );
}
