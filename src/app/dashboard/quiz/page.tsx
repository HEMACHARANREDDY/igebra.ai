"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ListChecks,
  Loader2,
  Wand2,
  Check,
  X,
  ChevronRight,
  RotateCcw,
  Trophy,
  History,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ring } from "@/components/ui/progress";
import { type QuizQuestion } from "@/lib/mock-data";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const types = ["Mixed", "Multiple choice", "True / False", "Short answer"];
const counts = [5, 10, 15];

type Phase = "setup" | "generating" | "quiz" | "results";

export default function QuizPage() {
  const [readyDocs, setReadyDocs] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [phase, setPhase] = useState<Phase>("setup");
  const [doc, setDoc] = useState("");
  const [type, setType] = useState(types[0]);
  const [count, setCount] = useState(counts[0]);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizId, setQuizId] = useState("");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    Promise.all([api.getDocuments(), api.getQuizHistory()])
      .then(([docsData, quizData]) => {
        const ready = (docsData.documents || []).filter((d: any) => d.status === "ready");
        setReadyDocs(ready);
        if (ready.length > 0) {
          setDoc(ready[0].id);
        }
        setHistory(quizData.history || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  async function start() {
    if (!doc) return;
    setPhase("generating");
    try {
      const data = await api.generateQuiz(doc);
      setQuizId(data.id);
      setQuestions(data.questions || []);
      setCurrent(0);
      setAnswers({});
      setRevealed(false);
      setPhase("quiz");
    } catch (err) {
      console.error(err);
      alert("Failed to generate quiz: " + (err as Error).message);
      setPhase("setup");
    }
  }

  function answer(val: number | string) {
    if (revealed) return;
    setAnswers((a) => ({ ...a, [q.id]: val }));
  }

  const q = questions[current];

  async function next() {
    if (!revealed) {
      setRevealed(true);
      return;
    }
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
      setRevealed(false);
    } else {
      // Calculate final score
      const finalScore = questions.reduce((acc, qq) => {
        const a = answers[qq.id];
        if (qq.type === "short") {
          return acc + (typeof a === "string" && a.trim().toLowerCase() === qq.answer?.toLowerCase() ? 1 : 0);
        }
        return acc + (a === qq.answerIndex ? 1 : 0);
      }, 0);

      const pct = Math.round((finalScore / questions.length) * 100);
      const activeDocItem = readyDocs.find((d) => d.id === doc);

      try {
        await api.submitQuizResult({
          quizId,
          title: activeDocItem?.title || "Document Quiz",
          subject: activeDocItem?.subject || "Computer Science",
          score: pct,
          total: questions.length,
        });

        // Reload history list
        const hData = await api.getQuizHistory();
        setHistory(hData.history || []);
      } catch (err) {
        console.error("Failed to submit score:", err);
      }

      setPhase("results");
    }
  }

  const score = questions.reduce((acc, qq) => {
    const a = answers[qq.id];
    if (qq.type === "short") {
      return acc + (typeof a === "string" && a.trim().toLowerCase() === qq.answer?.toLowerCase() ? 1 : 0);
    }
    return acc + (a === qq.answerIndex ? 1 : 0);
  }, 0);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-10rem)] items-center justify-center text-muted">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (readyDocs.length === 0) {
    return (
      <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-md flex-col items-center justify-center text-center">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          <ListChecks className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">No Documents Indexed</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You need at least one successfully processed document to generate a quiz.
        </p>
        <Link
          href="/dashboard/documents"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
        >
          Go to Documents
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Quizzes"
        subtitle="Generate self-assessments from your materials and track how you improve."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <Card className="min-h-[30rem] p-6 sm:p-8">
          {phase === "setup" && (
            <Setup
              readyDocs={readyDocs}
              doc={doc}
              setDoc={setDoc}
              type={type}
              setType={setType}
              count={count}
              setCount={setCount}
              onStart={start}
            />
          )}
          {phase === "generating" && <Generating count={count} />}
          {phase === "quiz" && q && (
            <QuizRunner
              q={q}
              index={current}
              total={questions.length}
              answer={answers[q.id]}
              revealed={revealed}
              onAnswer={answer}
              onNext={next}
            />
          )}
          {phase === "results" && (
            <Results
              score={score}
              total={questions.length}
              onRetry={() => setPhase("setup")}
            />
          )}
        </Card>

        {/* History */}
        <Card className="h-fit p-6">
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <History className="h-4 w-4 text-muted-foreground" /> Recent quizzes
          </h3>
          <div className="mt-4 space-y-3">
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No quizzes completed yet.</p>
            ) : (
              history.map((r) => (
                <div key={r.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{r.title}</p>
                    <Badge tone={r.score >= 80 ? "accent" : r.score >= 60 ? "amber" : "rose"}>{r.score}%</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {r.subject} · {r.total} Qs · {r.date}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </>
  );
}

function Setup(props: {
  readyDocs: any[];
  doc: string;
  setDoc: (v: string) => void;
  type: string;
  setType: (v: string) => void;
  count: number;
  setCount: (v: number) => void;
  onStart: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-soft text-amber">
        <ListChecks className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-xl font-semibold">Create a quiz</h3>
      <p className="mt-1 text-sm text-muted">Tailor a self-assessment from one of your documents.</p>

      <label className="mt-6 mb-1.5 block text-sm font-medium">Document</label>
      <select
        value={props.doc}
        onChange={(e) => props.setDoc(e.target.value)}
        className="h-11 w-full rounded-xl border border-border bg-input/60 px-3 text-sm outline-none focus:border-primary focus:bg-surface"
      >
        {props.readyDocs.map((d) => (
          <option key={d.id} value={d.id}>
            {d.title}
          </option>
        ))}
      </select>

      <label className="mt-4 mb-1.5 block text-sm font-medium">Question type</label>
      <div className="flex flex-wrap gap-2">
        {types.map((t) => (
          <Chip key={t} active={props.type === t} onClick={() => props.setType(t)}>
            {t}
          </Chip>
        ))}
      </div>

      <label className="mt-4 mb-1.5 block text-sm font-medium">Number of questions</label>
      <div className="flex gap-2">
        {counts.map((c) => (
          <Chip key={c} active={props.count === c} onClick={() => props.setCount(c)}>
            {c} questions
          </Chip>
        ))}
      </div>

      <Button onClick={props.onStart} size="lg" className="mt-7 w-full">
        <Wand2 className="h-4 w-4" /> Generate quiz
      </Button>
    </div>
  );
}

function Generating({ count }: { count: number }) {
  return (
    <div className="flex h-full min-h-[24rem] flex-col items-center justify-center text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-amber-soft text-amber">
        <Loader2 className="h-8 w-8 animate-spin" />
      </span>
      <p className="mt-4 text-lg font-semibold">Generating {count} questions…</p>
      <p className="mt-1 text-sm text-muted">Analysing your document and writing questions.</p>
    </div>
  );
}

function QuizRunner({
  q,
  index,
  total,
  answer,
  revealed,
  onAnswer,
  onNext,
}: {
  q: QuizQuestion;
  index: number;
  total: number;
  answer: number | string | undefined;
  revealed: boolean;
  onAnswer: (v: number | string) => void;
  onNext: () => void;
}) {
  const answered = answer !== undefined && answer !== "";
  const correct =
    q.type === "short"
      ? typeof answer === "string" && answer.trim().toLowerCase() === q.answer?.toLowerCase()
      : answer === q.answerIndex;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-muted">
          Question {index + 1} of {total}
        </span>
        <Badge tone="amber">
          {q.type === "mcq" ? "Multiple choice" : q.type === "truefalse" ? "True / False" : "Short answer"}
        </Badge>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <h3 className="mt-6 text-lg font-semibold leading-snug">{q.question}</h3>

      <div className="mt-5 flex-1 space-y-2.5">
        {q.type === "short" ? (
          <input
            value={(answer as string) ?? ""}
            onChange={(e) => onAnswer(e.target.value)}
            disabled={revealed}
            placeholder="Type your answer…"
            className={cn(
              "h-12 w-full rounded-xl border bg-input/60 px-4 text-sm outline-none focus:bg-surface",
              revealed
                ? correct
                  ? "border-accent bg-accent-soft/40"
                  : "border-rose bg-rose-soft/40"
                : "border-border focus:border-primary"
            )}
          />
        ) : (
          q.options?.map((opt, i) => {
            const chosen = answer === i;
            const isAnswer = i === q.answerIndex;
            return (
              <button
                key={i}
                onClick={() => onAnswer(i)}
                disabled={revealed}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors",
                  revealed && isAnswer && "border-accent bg-accent-soft/50",
                  revealed && chosen && !isAnswer && "border-rose bg-rose-soft/50",
                  !revealed && chosen && "border-primary bg-primary-soft/50",
                  !revealed && !chosen && "border-border hover:bg-surface-2",
                  revealed && !isAnswer && !chosen && "border-border opacity-60"
                )}
              >
                <span
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                    revealed && isAnswer
                      ? "border-accent bg-accent text-white"
                      : revealed && chosen
                        ? "border-rose bg-rose text-white"
                        : chosen
                          ? "border-primary bg-primary text-white"
                          : "border-border text-muted-foreground"
                  )}
                >
                  {revealed && isAnswer ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : revealed && chosen ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </span>
                {opt}
              </button>
            );
          })
        )}
      </div>

      {revealed && (
        <div className="mt-4 animate-fade-up rounded-xl border border-border bg-surface-2/50 p-4">
          <p className={cn("flex items-center gap-2 text-sm font-semibold", correct ? "text-accent" : "text-rose")}>
            {correct ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            {correct ? "Correct!" : "Not quite"}
            {q.type === "short" && !correct && (
              <span className="font-normal text-muted">· Answer: {q.answer}</span>
            )}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{q.explanation}</p>
        </div>
      )}

      <Button onClick={onNext} disabled={!answered} className="mt-5 w-full">
        {!revealed ? (
          <>
            Check answer <ChevronRight className="h-4 w-4" />
          </>
        ) : index < total - 1 ? (
          <>
            Next question <ChevronRight className="h-4 w-4" />
          </>
        ) : (
          <>
            See results <Trophy className="h-4 w-4" />
          </>
        )}
      </Button>
    </div>
  );
}

function Results({ score, total, onRetry }: { score: number; total: number; onRetry: () => void }) {
  const pct = Math.round((score / total) * 100);
  const good = pct >= 80;
  return (
    <div className="flex h-full min-h-[24rem] flex-col items-center justify-center text-center animate-fade-up">
      <Ring value={pct} size={132} stroke={11} color={good ? "var(--accent)" : pct >= 60 ? "var(--amber)" : "var(--rose)"} label={<span className="text-2xl font-bold">{pct}%</span>} />
      <h3 className="mt-5 text-2xl font-bold">
        {good ? "Excellent work! 🎉" : pct >= 60 ? "Good effort!" : "Keep practising!"}
      </h3>
      <p className="mt-1 text-sm text-muted">
        You scored <span className="font-semibold text-foreground">{score}</span> out of {total} questions correct.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={onRetry}>
          <RotateCcw className="h-4 w-4" /> New quiz
        </Button>
        <Link
          href="/dashboard/recommendations"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          <Sparkles className="h-4 w-4" /> Review recommendations
        </Link>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary-soft text-primary" : "border-border text-muted hover:bg-surface-2"
      )}
    >
      {children}
    </button>
  );
}
