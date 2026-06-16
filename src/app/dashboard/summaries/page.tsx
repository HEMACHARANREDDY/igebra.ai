"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FileText, Sparkles, Loader2, Copy, Download, ListChecks, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { subjectColors } from "@/lib/mock-data";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const scopes = ["Whole document", "By chapter", "Key concepts only"];
const lengths = ["Concise", "Balanced", "Detailed"];

function getLevel(scope: string): "chapter" | "concept" | "document" {
  if (scope.includes("chapter")) return "chapter";
  if (scope.includes("concept")) return "concept";
  return "document";
}

export default function SummariesPage() {
  const [readyDocs, setReadyDocs] = useState<any[]>([]);
  const [doc, setDoc] = useState<any | null>(null);
  const [scope, setScope] = useState(scopes[0]);
  const [length, setLength] = useState(lengths[1]);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDocuments()
      .then((data) => {
        const ready = (data.documents || []).filter((d: any) => d.status === "ready");
        setReadyDocs(ready);
        if (ready.length > 0) {
          setDoc(ready[0]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Automatically trigger summary generation when document, scope, or length changes
  useEffect(() => {
    if (!doc) return;

    let active = true;
    setState("loading");
    setSummary("");

    const level = getLevel(scope);
    api.generateSummary(doc.id, level)
      .then((data) => {
        if (active) {
          setSummary(data.summary || "");
          setState("done");
        }
      })
      .catch((err) => {
        if (active) {
          console.error(err);
          setSummary(`Failed to generate summary: ${(err as Error).message}. Make sure your GEMINI_API_KEY is configured.`);
          setState("done");
        }
      });

    return () => {
      active = false;
    };
  }, [doc, scope, length]);

  async function generate() {
    if (!doc) return;
    setState("loading");
    setSummary("");
    try {
      const level = getLevel(scope);
      const data = await api.generateSummary(doc.id, level);
      setSummary(data.summary || "");
      setState("done");
    } catch (err) {
      console.error(err);
      setSummary(`Failed to generate summary: ${(err as Error).message}. Make sure your GEMINI_API_KEY is configured.`);
      setState("done");
    }
  }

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
          <FileText className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">No Documents Indexed</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You need at least one successfully processed document to generate a summary.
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
        title="Summaries"
        subtitle="Condense lengthy materials into focused notes for fast revision."
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        {/* Controls */}
        <Card className="h-fit p-6">
          <h3 className="text-base font-semibold">Generate a summary</h3>

          <label className="mt-5 mb-1.5 block text-sm font-medium">Document</label>
          <div className="space-y-1.5">
            {readyDocs.map((d) => {
              const c = subjectColors[d.subject] ?? subjectColors["Computer Science"];
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    setDoc(d);
                    setState("idle");
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left text-sm transition-colors",
                    d.id === doc?.id
                      ? "border-primary bg-primary-soft/50"
                      : "border-border hover:bg-surface-2"
                  )}
                >
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", c?.soft || "bg-primary-soft", c?.fg || "text-primary")}>
                    <FileText className="h-4 w-4" />
                  </span>
                  <span className="truncate">{d.title}</span>
                </button>
              );
            })}
          </div>

          <label className="mt-5 mb-1.5 block text-sm font-medium">Scope</label>
          <ChipRow options={scopes} value={scope} onChange={setScope} />

          <label className="mt-4 mb-1.5 block text-sm font-medium">Length</label>
          <ChipRow options={lengths} value={length} onChange={setLength} />

          <Button onClick={generate} className="mt-6 w-full" disabled={state === "loading"}>
            {state === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Wand2 className="h-4 w-4" /> Generate summary
              </>
            )}
          </Button>
        </Card>

        {/* Output */}
        <Card className="min-h-[28rem] p-6">
          {state === "idle" && <EmptyState doc={doc?.title || ""} />}
          {state === "loading" && <LoadingState />}
          {state === "done" && <SummaryResult title={doc?.title || ""} scope={scope} length={length} summary={summary} />}
        </Card>
      </div>
    </>
  );
}

function ChipRow({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
            value === o ? "border-primary bg-primary-soft text-primary" : "border-border text-muted hover:bg-surface-2"
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function EmptyState({ doc }: { doc: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary-soft text-primary">
        <Sparkles className="h-8 w-8" />
      </span>
      <p className="mt-4 font-semibold">Ready to summarize</p>
      <p className="mt-1 max-w-xs text-sm text-muted">
        Pick your options and generate a summary for <span className="font-medium text-foreground">{doc}</span>.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-primary">
        <Loader2 className="h-4 w-4 animate-spin" /> Reading your document & summarizing…
      </div>
      {[100, 92, 96, 80, 88, 70].map((w, i) => (
        <div
          key={i}
          className="h-3.5 rounded-full bg-surface-2"
          style={{ width: `${w}%`, animation: "fade-in 0.5s ease both", animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  );
}

function SummaryResult({
  title,
  scope,
  length,
  summary,
}: {
  title: string;
  scope: string;
  length: string;
  summary: string;
}) {
  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(summary);
      alert("Summary copied to clipboard!");
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="primary">{scope}</Badge>
            <Badge tone="accent">{length}</Badge>
            <Badge tone="neutral">AI-generated</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyToClipboard}>
            <Copy className="h-4 w-4" /> Copy
          </Button>
        </div>
      </div>

      <div className="mt-6 border-t border-border pt-4">
        {renderMarkdown(summary)}
      </div>
    </div>
  );
}

function renderMarkdown(text: string) {
  const lines = text.split("\n");
  let inList = false;
  const elements: React.ReactNode[] = [];
  let listItems: React.ReactNode[] = [];

  const flushList = (key: number) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${key}`} className="my-3 list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) {
      flushList(idx);
      elements.push(
        <h5 key={idx} className="mt-4 mb-2 text-sm font-bold text-foreground">
          {trimmed.slice(4)}
        </h5>
      );
    } else if (trimmed.startsWith("## ")) {
      flushList(idx);
      elements.push(
        <h4 key={idx} className="mt-5 mb-2.5 text-base font-bold text-foreground">
          {trimmed.slice(3)}
        </h4>
      );
    } else if (trimmed.startsWith("# ")) {
      flushList(idx);
      elements.push(
        <h3 key={idx} className="mt-6 mb-3 text-lg font-bold text-foreground">
          {trimmed.slice(2)}
        </h3>
      );
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      inList = true;
      const content = trimmed.slice(2);
      listItems.push(
        <li key={idx} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(content) }} />
      );
    } else if (trimmed === "") {
      flushList(idx);
    } else {
      flushList(idx);
      elements.push(
        <p key={idx} className="mt-2 text-sm leading-relaxed text-muted-foreground" dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(trimmed) }} />
      );
    }
  });

  flushList(lines.length);
  return elements;
}

function parseInlineMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code class='bg-surface-2 px-1 rounded text-primary font-mono text-xs'>$1</code>");
}
