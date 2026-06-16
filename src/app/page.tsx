import Image from "next/image";
import {
  MessageSquareText,
  FileText,
  ListChecks,
  Search,
  TrendingUp,
  Sparkles,
  Quote,
  Upload,
  Brain,
  ShieldCheck,
  ArrowRight,
  Check,
  Star,
  Play,
  Target,
} from "lucide-react";
import { MarketingNav } from "@/components/marketing/nav";
import { MarketingFooter } from "@/components/marketing/footer";
import { Tilt } from "@/components/marketing/tilt";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";

const features = [
  {
    icon: MessageSquareText,
    title: "Chat with your materials",
    desc: "Ask questions in plain language and get answers grounded in your own PDFs, notes and slides.",
    iconClass: "bg-primary-soft text-primary",
  },
  {
    icon: FileText,
    title: "Instant summaries",
    desc: "Generate chapter-, topic- or document-level summaries for fast, focused revision.",
    iconClass: "bg-accent-soft text-accent",
  },
  {
    icon: ListChecks,
    title: "Auto-generated quizzes",
    desc: "Turn any document into MCQs, true/false and short-answer questions to test yourself.",
    iconClass: "bg-amber-soft text-amber",
  },
  {
    icon: Search,
    title: "Smart semantic search",
    desc: "Find the exact passage you need across every uploaded document in milliseconds.",
    iconClass: "bg-sky-soft text-sky",
  },
  {
    icon: TrendingUp,
    title: "Progress tracking",
    desc: "See study time, quiz performance and subject mastery evolve over time.",
    iconClass: "bg-rose-soft text-rose",
  },
  {
    icon: Quote,
    title: "Cited, trustworthy answers",
    desc: "Every response links back to the source page, so you always know where it came from.",
    iconClass: "bg-primary-soft text-primary",
  },
];

const steps = [
  {
    icon: Upload,
    title: "Upload your materials",
    desc: "Drop in PDFs, slides, or notes. We index everything into a private knowledge base.",
    img: "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=900&q=80",
  },
  {
    icon: MessageSquareText,
    title: "Ask anything",
    desc: "Chat, summarize, or generate a quiz. Answers are grounded in your content with citations.",
    img: "https://images.unsplash.com/photo-1531545514256-b1400bc00f31?w=900&q=80",
  },
  {
    icon: Brain,
    title: "Learn & track",
    desc: "Get personalized recommendations and watch your mastery grow exam after exam.",
    img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&q=80",
  },
];

const testimonials = [
  {
    quote:
      "I uploaded a semester of lecture notes and it answered every question with the exact page. My revision time genuinely halved.",
    name: "Priya Nair",
    role: "Engineering undergrad",
    avatar: "https://i.pravatar.cc/100?img=45",
    rating: 5,
  },
  {
    quote:
      "The auto-generated quizzes caught the gaps I didn't know I had. Walked into my finals far more confident.",
    name: "Marcus Lee",
    role: "Pre-med student",
    avatar: "https://i.pravatar.cc/100?img=12",
    rating: 5,
  },
  {
    quote:
      "As a teacher I use it to turn my slides into practice sets in seconds. It's become part of my weekly prep.",
    name: "Sofia Alvarez",
    role: "High-school educator",
    avatar: "https://i.pravatar.cc/100?img=32",
    rating: 5,
  },
];

const logos = ["Stanford", "MIT", "Oxford", "IIT Bombay", "NUS", "ETH Zürich"];

const aiPoints = [
  "Retrieval-Augmented Generation over your own documents",
  "Citation-backed answers you can verify in one click",
  "Adaptive explanations tuned to your learning pace",
  "Personalized revision plans from your quiz history",
];

const bandPoints = [
  "Active recall built in — every quiz targets your weakest topics first",
  "Spaced-repetition reminders keep knowledge from fading",
  "One private workspace for every subject you study",
];

export default function LandingPage() {
  return (
    <>
      <MarketingNav />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-50" />
        <div className="pointer-events-none absolute -left-20 -top-32 h-[26rem] w-[26rem] rounded-full bg-primary/25 blur-[100px] animate-blob" />
        <div className="pointer-events-none absolute right-0 top-10 h-[24rem] w-[24rem] rounded-full bg-accent/20 blur-[100px] animate-blob [animation-delay:5s]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div className="animate-fade-up">
            <Badge tone="primary" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" /> AI-powered learning assistant
            </Badge>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.75rem]">
              Turn your notes into a <span className="gradient-text">personal AI tutor</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Upload your study materials and chat with them, generate summaries and quizzes, and get personalized
              recommendations — so you learn faster and retain more.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/signup" size="lg">
                Start learning free <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/dashboard" size="lg" variant="outline">
                <Play className="h-4 w-4" /> View live demo
              </ButtonLink>
            </div>

            {/* social proof */}
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex -space-x-3">
                {[68, 5, 32, 12, 45].map((n) => (
                  <Image
                    key={n}
                    src={`https://i.pravatar.cc/100?img=${n}`}
                    alt="Student"
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full border-2 border-background object-cover"
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  Loved by <span className="font-semibold text-foreground">12,000+</span> students & teachers
                </p>
              </div>
            </div>
          </div>

          {/* Hero image */}
          <HeroVisual />
        </div>

        {/* logo cloud */}
        <div className="relative border-y border-border bg-surface/60">
          <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Trusted by learners preparing for the world&apos;s toughest exams
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {logos.map((l) => (
                <span key={l} className="text-lg font-semibold tracking-tight text-muted-foreground/70">
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="accent" className="mb-4">
            Everything in one place
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">A complete AI study workspace</h2>
          <p className="mt-4 text-lg text-muted">
            Chat, summarize, quiz and track — all grounded in the materials you actually study from.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-100" />
              <div
                className={`relative grid h-12 w-12 place-items-center rounded-xl transition-transform group-hover:scale-110 ${f.iconClass}`}
              >
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="relative mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Image showcase band ──────────────────────────────── */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <Tilt className="order-2 lg:order-1" max={7}>
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-border shadow-lg">
                <Image
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80"
                  alt="Students studying together"
                  width={1200}
                  height={900}
                  className="h-full w-full object-cover"
                />
              </div>
              {/* floating chips at depth */}
              <div className="absolute -left-5 top-8 [transform:translateZ(70px)] rounded-2xl border border-border bg-surface p-3.5 shadow-lg">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent">
                    <Target className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold">92% avg. score</div>
                    <div className="text-xs text-muted">after 2 weeks</div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-5 right-6 [transform:translateZ(90px)] rounded-2xl border border-border bg-surface px-4 py-3 shadow-lg">
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" /> 5-day streak 🔥
                </div>
              </div>
            </div>
          </Tilt>

          <div className="order-1 lg:order-2">
            <Badge tone="primary" className="mb-4">
              Designed for real studying
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built for how students actually learn</h2>
            <p className="mt-4 text-lg text-muted">
              LearnSphere isn&apos;t just a chatbot bolted onto your files. It&apos;s a study system grounded in the
              science of how memory works.
            </p>
            <ul className="mt-7 space-y-4">
              {bandPoints.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[15px] leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/signup" className="mt-8">
              Try it on your notes <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="amber" className="mb-4">
            How it works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">From upload to mastery in three steps</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg"
            >
              <div className="relative h-40 overflow-hidden">
                <Image
                  src={s.img}
                  alt={s.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-xl bg-white/95 text-primary shadow">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="absolute bottom-3 left-4 text-xs font-semibold uppercase tracking-wider text-white/90">
                  Step {i + 1}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stats band ───────────────────────────────────────── */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-12 sm:px-8 md:grid-cols-4">
          {[
            ["3×", "faster revision"],
            ["10+", "AI study tools"],
            ["100%", "cited answers"],
            ["24/7", "always-on tutor"],
          ].map(([stat, label]) => (
            <div key={label} className="text-center">
              <div className="text-4xl font-bold gradient-text">{stat}</div>
              <div className="mt-1 text-sm text-muted">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="accent" className="mb-4">
            Loved by learners
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Students don&apos;t just like it — they rely on it</h2>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <div className="flex items-center gap-1 text-amber">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                <Image
                  src={t.avatar}
                  alt={t.name}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── AI section ───────────────────────────────────────── */}
      <section id="ai" className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div>
            <Badge tone="primary" className="mb-4">
              <Brain className="h-3.5 w-3.5" /> The AI behind it
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Grounded answers you can actually trust</h2>
            <p className="mt-4 text-lg text-muted">
              LearnSphere uses Retrieval-Augmented Generation to combine large language models with your own
              materials — so responses are accurate, relevant and always cited.
            </p>
            <ul className="mt-7 space-y-3.5">
              {aiPoints.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <Tilt max={8}>
            <div className="relative rounded-3xl border border-border bg-background p-7 shadow-lg">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
              <div className="flex items-center gap-2 text-sm font-medium text-muted">
                <ShieldCheck className="h-4 w-4 text-accent" /> Cited response
              </div>
              <p className="mt-4 text-[15px] leading-relaxed">
                Round Robin assigns each process a fixed time quantum and cycles through the ready queue, making it a
                fair <span className="rounded bg-primary-soft px-1 text-primary">preemptive</span> algorithm.
              </p>
              <div className="mt-5 space-y-2.5 [transform:translateZ(40px)]">
                {[
                  ["Operating Systems — Scheduling", "p. 18"],
                  ["Operating Systems — Scheduling", "p. 21"],
                ].map(([doc, pg], i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-2.5 text-sm shadow-sm"
                  >
                    <span className="flex items-center gap-2 text-muted">
                      <FileText className="h-4 w-4 text-primary" /> {doc}
                    </span>
                    <span className="font-medium text-primary">{pg}</span>
                  </div>
                ))}
              </div>
            </div>
          </Tilt>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-accent px-8 py-16 text-center text-white shadow-lg">
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-20" />
          <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Ready to study smarter, not harder?</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/85">
            Join thousands of students turning their notes into an always-available AI tutor.
          </p>
          <div className="relative mt-8 flex justify-center">
            <ButtonLink href="/signup" size="lg" className="bg-white text-primary hover:bg-white/90 shadow-lg">
              Get started for free <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </>
  );
}

function HeroVisual() {
  return (
    <Tilt className="relative animate-fade-up [animation-delay:120ms]" max={8}>
      <div className="relative overflow-hidden rounded-3xl border border-border shadow-lg [transform:translateZ(30px)]">
        <Image
          src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1200&q=80"
          alt="Students learning together"
          width={1200}
          height={920}
          priority
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/25 via-transparent to-transparent" />
      </div>

      {/* floating cited-answer chip */}
      <div className="absolute -right-4 -top-6 hidden rounded-2xl border border-border bg-surface/95 p-3.5 shadow-lg backdrop-blur sm:block [transform:translateZ(80px)]">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-primary">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-semibold">Cited answer</div>
            <div className="text-xs text-muted">Scheduling.pdf · p.12</div>
          </div>
        </div>
      </div>

      {/* floating quiz chip */}
      <div className="absolute -bottom-6 -left-5 hidden rounded-2xl border border-border bg-surface/95 p-3.5 shadow-lg backdrop-blur sm:block [transform:translateZ(100px)]">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent">
            <ListChecks className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-semibold">Quiz ready</div>
            <div className="text-xs text-muted">10 questions generated</div>
          </div>
        </div>
      </div>

      {/* floating summary pill */}
      <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 rounded-2xl border border-border bg-surface/95 px-3 py-2 shadow-lg backdrop-blur md:flex [transform:translateZ(60px)]">
        <span className="flex items-center gap-2 text-xs font-medium">
          <Sparkles className="h-4 w-4 text-amber" /> 5 key points
        </span>
      </div>
    </Tilt>
  );
}
