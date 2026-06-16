"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  FileText,
  Sparkles,
  ChevronDown,
  Quote,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type ChatMessage, type Citation, suggestedPrompts } from "@/lib/mock-data";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export default function ChatPage() {
  const [readyDocs, setReadyDocs] = useState<any[]>([]);
  const [activeDoc, setActiveDoc] = useState<any | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [docMenu, setDocMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. Fetch documents list
  useEffect(() => {
    api.getDocuments()
      .then((data) => {
        const ready = (data.documents || []).filter((d: any) => d.status === "ready");
        setReadyDocs(ready);
        if (ready.length > 0) {
          setActiveDoc(ready[0]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // 2. Load message history when active document changes
  useEffect(() => {
    if (!activeDoc) return;
    api.getChatHistory(activeDoc.id)
      .then((data) => {
        setMessages(data.messages || []);
      })
      .catch((err) => {
        console.error(err);
      });
  }, [activeDoc]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || !activeDoc) return;

    // Add user message optimistically
    const tempUserMsg = { id: `temp-u-${Date.now()}`, role: "user" as const, content: q };
    setMessages((m) => [...m, tempUserMsg]);
    setInput("");
    setTyping(true);

    try {
      const data = await api.sendChatMessage(q, activeDoc.id);
      // Replace temp message and append AI response
      setMessages((m) =>
        m.filter((x) => x.id !== tempUserMsg.id).concat(data.userMessage, data.assistantMessage)
      );
    } catch (err) {
      console.error(err);
      setMessages((m) => [
        ...m,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: `Sorry, I failed to generate a response: ${(err as Error).message}. Please ensure your GEMINI_API_KEY is configured.`,
        },
      ]);
    } finally {
      setTyping(false);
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
          You need at least one successfully processed document to chat with the AI.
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
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-4xl flex-col">
      {/* Header with doc selector */}
      <div className="flex items-center justify-between gap-3 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Chat</h1>
          <p className="text-sm text-muted">Ask questions grounded in your study materials.</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setDocMenu((o) => !o)}
            className="flex max-w-[14rem] items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm transition-colors hover:bg-surface-2"
          >
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate font-medium">{activeDoc?.title || "Select Doc"}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          {docMenu && (
            <div className="absolute right-0 z-20 mt-2 w-72 animate-pop rounded-xl border border-border bg-surface p-1.5 shadow-lg">
              {readyDocs.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setActiveDoc(d);
                    setDocMenu(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-surface-2",
                    d.id === activeDoc?.id && "bg-primary-soft text-primary"
                  )}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{d.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="card flex-1 space-y-6 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
            <Sparkles className="h-8 w-8 text-primary/60 mb-2" />
            <p className="text-sm font-medium">Start the conversation! Ask any question about your document.</p>
          </div>
        ) : (
          messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))
        )}
        {typing && <TypingIndicator />}
      </div>

      {/* Suggested prompts */}
      {messages.length <= 2 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestedPrompts.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-primary/50 hover:text-primary"
            >
              <Sparkles className="h-3 w-3" /> {p}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-3 flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          placeholder={`Ask about "${activeDoc?.title}"…`}
          className="max-h-32 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition hover:bg-primary-hover disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Answers are generated from your documents and may need verification.
      </p>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
          {message.content}
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-white">
        <Sparkles className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-border bg-surface-2/50 px-4 py-3 text-sm leading-relaxed">
          {message.content.split("\n").map((line, i) =>
            line.trim() === "" ? (
              <div key={i} className="h-2" />
            ) : (
              <p key={i} dangerouslySetInnerHTML={{ __html: renderInline(line) }} />
            )
          )}
        </div>
        {message.citations && message.citations.length > 0 && <Citations items={message.citations} />}
        <div className="mt-2 flex items-center gap-1 text-muted-foreground">
          <IconBtn icon={Copy} label="Copy" />
          <IconBtn icon={ThumbsUp} label="Good" />
          <IconBtn icon={ThumbsDown} label="Bad" />
          <IconBtn icon={RotateCcw} label="Regenerate" />
        </div>
      </div>
    </div>
  );
}

function Citations({ items }: { items: Citation[] }) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
        <Quote className="h-3.5 w-3.5" /> Sources
      </p>
      <div className="space-y-1.5">
        {items.map((c, i) => (
          <details key={i} className="group rounded-xl border border-border bg-surface">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded bg-primary-soft text-[10px] font-bold text-primary">
                {i + 1}
              </span>
              <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate font-medium">{c.docTitle}</span>
              <Badge tone="primary" className="ml-auto shrink-0 px-2 py-0.5">
                p.{c.page}
              </Badge>
            </summary>
            <p className="border-t border-border px-3 py-2.5 text-xs italic leading-relaxed text-muted">
              “{c.snippet}”
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-white">
        <Sparkles className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-border bg-surface-2/50 px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-muted-foreground"
            style={{ animation: "typing-dot 1.2s infinite", animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </div>
    </div>
  );
}

function IconBtn({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <button
      aria-label={label}
      className="grid h-7 w-7 place-items-center rounded-lg transition-colors hover:bg-surface-2 hover:text-foreground"
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

/** Tiny inline markdown: **bold** and •/- bullets. */
function renderInline(text: string) {
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}
