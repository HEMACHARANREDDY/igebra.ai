"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  UploadCloud,
  FileText,
  Trash2,
  MessageSquareText,
  FileStack,
  ListChecks,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Search,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { subjectColors, type StudyDoc } from "@/lib/mock-data";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export default function DocumentsPage() {
  const [docs, setDocs] = useState<StudyDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [dragging, setDragging] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getDocuments()
      .then((data) => {
        setDocs(data.documents || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const subjects = ["All", ...Array.from(new Set(docs.map((d) => d.subject)))];

  const filteredDocs = filter === "All" ? docs : docs.filter((d) => d.subject === filter);
  const visible = searchTerm.trim() === ""
    ? filteredDocs
    : filteredDocs.filter((d) => d.title.toLowerCase().includes(searchTerm.toLowerCase()));

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const fileList = Array.from(files);

    const tempDocs = fileList.map((f, i) => ({
      id: `temp-${Date.now()}-${i}`,
      title: f.name.replace(/\.[^.]+$/, ""),
      subject: "Processing...",
      type: "PDF" as any,
      pages: 0,
      sizeMB: Math.round((f.size / (1024 * 1024)) * 10) / 10,
      uploadedAt: "Just now",
      status: "processing" as any,
      progress: 0,
      color: "primary",
    }));

    setDocs((prev) => [...tempDocs, ...prev]);

    for (let idx = 0; idx < fileList.length; idx++) {
      const file = fileList[idx];
      try {
        const res = await api.uploadDocument(file);
        setDocs((prev) =>
          prev.map((d) => (d.id === tempDocs[idx].id ? res.document : d))
        );
      } catch (err) {
        console.error("Upload error:", err);
        setDocs((prev) =>
          prev.map((d) =>
            d.id === tempDocs[idx].id ? { ...d, status: "failed" as any } : d
          )
        );
      }
    }
  }

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this document and all its indexed contents?")) {
      try {
        await api.deleteDocument(id);
        setDocs((prev) => prev.filter((d) => d.id !== id));
      } catch (err) {
        alert("Failed to delete document: " + (err as Error).message);
      }
    }
  }

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle="Upload and manage your study materials. We index them for AI chat, search and quizzes."
      />

      {/* Dropzone */}
      <Card
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center border-2 border-dashed p-10 text-center transition-colors",
          dragging ? "border-primary bg-primary-soft/50" : "border-border hover:border-primary/50 hover:bg-surface-2/50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.pptx,.docx,.txt"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
          <UploadCloud className="h-7 w-7" />
        </span>
        <p className="mt-4 text-base font-semibold">Drop files here or click to upload</p>
        <p className="mt-1 text-sm text-muted">PDF, PPTX, DOCX or TXT — up to 50 MB each</p>
      </Card>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {subjects.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              filter === s
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted hover:bg-surface-2 hover:text-foreground"
            )}
          >
            {s}
          </button>
        ))}
        <div className="relative ml-auto hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Filter documents…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-56 rounded-xl border border-border bg-input/60 pl-9 pr-3 text-sm outline-none focus:border-primary focus:bg-surface"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-12 flex flex-col items-center justify-center gap-2 text-muted">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Loading documents...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-12 text-center text-sm text-muted-foreground">
          No documents found. Drag and drop files above to start learning!
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((d) => (
            <DocCard key={d.id} doc={d} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </>
  );
}

function DocCard({ doc, onDelete }: { doc: StudyDoc; onDelete: (id: string) => void }) {
  const c = subjectColors[doc.subject] ?? subjectColors["Computer Science"];
  const processing = doc.status === "processing";
  const failed = doc.status === "failed";

  return (
    <Card className="group flex flex-col p-5 transition-all hover:shadow">
      <div className="flex items-start justify-between">
        <span className={cn("grid h-11 w-11 place-items-center rounded-xl", c?.soft || "bg-primary-soft", c?.fg || "text-primary")}>
          <FileText className="h-5 w-5" />
        </span>
        <button
          onClick={() => onDelete(doc.id)}
          aria-label="Delete document"
          className="grid h-8 w-8 place-items-center rounded-lg text-rose opacity-0 transition hover:bg-rose-soft group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <h3 className="mt-4 line-clamp-2 font-semibold leading-snug">{doc.title}</h3>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{doc.type}</Badge>
        <span className="text-xs text-muted-foreground">
          {doc.pages > 0 ? `${doc.pages} pages · ` : ""}{doc.sizeMB} MB
        </span>
      </div>

      <div className="mt-4 flex-1">
        {processing ? (
          <div className="flex items-center gap-2 rounded-lg bg-amber-soft px-3 py-2 text-xs font-medium text-amber">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Indexing for AI…
          </div>
        ) : failed ? (
          <div className="flex items-center gap-2 rounded-lg bg-rose-soft px-3 py-2 text-xs font-medium text-rose">
            <AlertTriangle className="h-3.5 w-3.5" /> Text extraction failed
          </div>
        ) : (
          <>
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 text-accent">
                <CheckCircle2 className="h-3.5 w-3.5" /> Ready
              </span>
              <span>{doc.progress}% read</span>
            </div>
            <ProgressBar value={doc.progress} />
          </>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
        <DocAction href="/dashboard/chat" icon={MessageSquareText} label="Chat" disabled={processing || failed} />
        <DocAction href="/dashboard/summaries" icon={FileStack} label="Summarize" disabled={processing || failed} />
        <DocAction href="/dashboard/quiz" icon={ListChecks} label="Quiz" disabled={processing || failed} />
      </div>
    </Card>
  );
}

function DocAction({
  href,
  icon: Icon,
  label,
  disabled,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <span className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-muted-foreground opacity-50">
        <Icon className="h-4 w-4" /> {label}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-primary"
    >
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );
}
