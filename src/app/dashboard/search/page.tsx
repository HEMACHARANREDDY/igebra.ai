"use client";

import { useState } from "react";
import { Search, FileText, Sparkles, ArrowUpRight, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type SearchResult } from "@/lib/mock-data";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const examples = [
  "preemptive scheduling",
  "convoy effect",
  "binary heap",
  "time quantum",
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function run(q: string) {
    const term = q.trim();
    if (!term) return;
    setQuery(term);
    setLoading(true);
    setResults(null);
    try {
      const data = await api.search(term);
      setResults(data.results || []);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Smart Search"
        subtitle="Semantic search across all your documents — find ideas, not just keywords."
      />

      <Card className="p-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(query);
          }}
          className="flex items-center gap-2"
        >
          <Search className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across your study materials…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            className="h-10 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
          >
            Search
          </button>
        </form>
      </Card>

      {/* Example chips */}
      {!results && !loading && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Try:</span>
          {examples.map((e) => (
            <button
              key={e}
              onClick={() => run(e)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-primary/50 hover:text-primary"
            >
              <Sparkles className="h-3 w-3" /> {e}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="mt-10 flex flex-col items-center justify-center text-center text-muted">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="mt-3 text-sm">Searching semantically across your documents…</p>
        </div>
      )}

      {results && (
        <div className="mt-6 animate-fade-up">
          <p className="mb-3 text-sm text-muted">
            <span className="font-semibold text-foreground">{results.length} passages</span> matched “{query}”
          </p>
          <div className="space-y-3">
            {results.map((r) => (
              <ResultCard key={r.id} result={r} query={query} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function ResultCard({ result, query }: { result: SearchResult; query: string }) {
  const pct = Math.round(result.relevance * 100);
  return (
    <Card className="group p-5 transition-all hover:shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">{result.docTitle}</p>
            <p className="text-xs text-muted-foreground">
              {result.subject} · Page {result.page}
            </p>
          </div>
        </div>
        <Badge tone={pct >= 90 ? "accent" : pct >= 75 ? "primary" : "neutral"}>{pct}% match</Badge>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted">{highlight(result.snippet, query)}</p>

      <div className="mt-3 flex items-center justify-between">
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        <button className="inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition group-hover:opacity-100">
          Open page <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}

function highlight(text: string, query: string) {
  const term = query.trim().split(/\s+/)[0];
  if (!term) return text;
  const parts = text.split(new RegExp(`(${term})`, "ig"));
  return parts.map((p, i) =>
    p.toLowerCase() === term.toLowerCase() ? (
      <mark key={i} className={cn("rounded bg-primary-soft px-0.5 text-primary")}>
        {p}
      </mark>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}
