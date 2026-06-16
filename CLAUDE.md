@AGENTS.md

# LearnSphere AI

An AI-powered personalized learning platform. Students upload study materials
(PDFs, slides, notes) and interact with them through natural language: chat,
summaries, quizzes, semantic search, progress tracking and recommendations.

> **Theme:** Personalized Education — AI-Powered Learning and Teaching.

## Current status

**Frontend only.** Every screen is fully built and interactive, but all data is
**mocked** in `src/lib/mock-data.ts` (the "mock server"). There is **no real
backend, database, auth or LLM wired up yet**. When asked to add backend
behaviour, keep it mocked here unless explicitly told to build real APIs.

## Problem & purpose

Traditional study materials are slow to navigate and impersonal. LearnSphere
turns them into an interactive AI tutor so students learn faster, retain more
and stay engaged. Audience: school/college students, competitive-exam
aspirants, self-learners, teachers and institutions.

## Features (all present in the UI)

1. **AI Chat with materials** — ask questions answered from uploaded content.
2. **Intelligent summarization** — document / chapter / key-concept summaries.
3. **Quiz generator** — MCQ, true/false and short-answer assessments.
4. **Personalized learning assistant** — adaptive explanations.
5. **Smart search** — semantic search across documents.
6. **Progress tracker** — study time, quiz scores, milestones, streaks.
7. **Study recommendations** — revision plans from quiz performance.
8. **Citation-based responses** — answers link back to source pages.
9. **Responsive UI** — desktop, tablet and mobile.
10. **Secure authentication** — login / signup screens (UI only for now).

### Mandatory AI features (represented in UI, to be wired later)
AI Q&A · Retrieval-Augmented Generation (RAG) · Quiz generation · Content
summarization · Personalized recommendations.

## Tech stack

- **Framework:** Next.js 16 (App Router) — ⚠️ see `AGENTS.md`, APIs differ from
  older versions. `params`/`searchParams` are async.
- **Language:** TypeScript · **UI:** React 19
- **Styling:** Tailwind CSS v4 (CSS-first config in `globals.css` via `@theme`;
  there is no `tailwind.config.js`).
- **Icons:** `lucide-react` · **Class utils:** `clsx` + `tailwind-merge` (`cn`).
- **Deployment target:** Vercel.

### Planned backend (not built yet)
Next.js API routes · Vercel AI SDK with Gemini/Groq · Postgres/Supabase ·
pgvector for embeddings · NextAuth.js for auth.

## Project structure

```
src/
  app/
    layout.tsx                 Root layout (fonts, metadata, theme script)
    globals.css                Design system: tokens, dark mode, animations
    page.tsx                   Marketing landing page
    login/ · signup/           Auth screens
    dashboard/
      layout.tsx               Sidebar + topbar shell
      page.tsx                 Overview (stats, activity, recents)
      documents/               Upload + document library
      chat/                    AI chat with citations
      summaries/               Summary generator
      quiz/                    Quiz generator + runner + results
      search/                  Semantic search
      progress/                Progress tracker
      recommendations/         Study recommendations + plan
  components/
    ui/                        Primitives: button, card, badge, input,
                               progress, logo, theme-toggle
    marketing/                 Landing nav + footer
    auth/                      Auth shell + form
    dashboard/                 Sidebar, topbar, page-header
  lib/
    utils.ts                   cn() + helpers
    nav.ts                     Dashboard navigation config
    mock-data.ts               ← MOCK SERVER: all demo data lives here
```

## Design system & conventions

- **Colors** are CSS variables in `globals.css` mapped to Tailwind via `@theme`:
  `primary` (indigo/violet), `accent` (emerald), plus `amber`, `rose`, `sky`,
  each with a `-soft` background variant. Surfaces: `background`, `surface`,
  `surface-2`. Use these tokens — avoid hard-coded hex.
- **Dark mode** is class-based (`.dark` on `<html>`), toggled by
  `components/ui/theme-toggle.tsx`. An inline `themeScript` in the root layout
  sets the theme before paint to avoid flash. Don't switch to `prefers-color-scheme`.
- **Tailwind v4 caveat:** never build class names by string interpolation
  (e.g. `` `bg-${tone}-soft` ``) — the scanner only sees literal strings. Put
  full class strings in data (see `iconClass` / `subjectColors`).
- Reuse the `.card`, `.gradient-text`, `.grid-bg` component classes and the UI
  primitives instead of re-styling from scratch.
- Interactive screens are Client Components (`"use client"`); static ones stay
  Server Components and export `metadata`.

## Commands

```bash
npm run dev      # local dev server (http://localhost:3000)
npm run build    # production build
npm run lint     # eslint
npm start        # serve production build
```

## Routes

`/` landing · `/login` · `/signup` · `/dashboard` (overview) ·
`/dashboard/{documents,chat,summaries,quiz,search,progress,recommendations}`

## Wiring the backend later (pointers)

- Replace reads from `src/lib/mock-data.ts` with API/route-handler calls.
- Chat: stream from Vercel AI SDK; keep the `Citation` shape for sources.
- Quizzes/summaries: swap the `setTimeout` simulations for real generation.
- Auth: `AuthForm` currently routes to `/dashboard` on submit — replace with
  NextAuth sign-in.
