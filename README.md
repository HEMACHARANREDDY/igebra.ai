# LearnSphere AI 🎓

LearnSphere AI is an interactive, AI-powered study assistant that transforms static learning resources (PDFs, presentations, notes) into dynamic conversation partners. Built for school and college students, exam aspirants, and lifelong learners, it leverages Large Language Models (LLMs) and Retrieval-Augmented Generation (RAG) to help students learn faster, retain knowledge better, and stay engaged.

---

## 🎯 Problem Statement & Purpose

Traditional study materials are passive, linear, and time-consuming. Students spend hours scanning pages to extract relevant information, creating quizzes, or drafting summaries. 
LearnSphere AI turns these resources into an active dialogue by:
- Answering queries grounded exclusively in uploaded materials.
- Automatically generating concise study outlines, concept summaries, and chapter guides.
- Constructing customized mock tests (MCQs, True/False, and short answers) to test comprehension.
- Tracking learning streaks, hours studied, and milestone progress.
- Suggesting focus areas dynamically based on quiz results.

---

## 🏗️ Technical Architecture & Diagram

LearnSphere AI is built using a modern full-stack TypeScript stack, with a database client that works locally (JSON-based) and scales to production (PostgreSQL/Supabase).

### System Architecture Diagram
```mermaid
graph TD
    User([User Client]) <--> NextFS[Next.js App Router Frontend]
    NextFS <--> API[Next.js API Routes /src/app/api]
    
    subgraph Data Layer
        API <--> DB_Client[Database Interface /src/lib/db.ts]
        DB_Client <-->|pg-pool| PG[(PostgreSQL / Supabase)]
        DB_Client <-->|fs-fallback| JSON_DB[(Local db.json)]
    end

    subgraph AI Layer
        API <--> Gemini[Google Gemini API]
        Gemini -->|gemini-embedding-001| Embed[Vector Embeddings]
        Gemini -->|gemini-2.5-flash| GenAI[Q&A, Summaries & Quizzes]
    end
    
    subgraph File Processing
        API --> PDFParse[pdf-parse / globalThis DOMMatrix]
    end
```

---

## 🧠 AI / RAG Workflow

LearnSphere AI implements a clean Retrieval-Augmented Generation (RAG) pipeline to keep responses grounded and free from hallucinations:

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant API as Next.js API (/api/chat)
    participant Embed as Gemini Embedding Model
    participant DB as Database (Vector Chunks)
    participant Gemini as Gemini 2.5 Flash

    Student->>API: Submits study question "What is concept X?"
    API->>Embed: Generates embedding for query text
    Embed-->>API: Returns 3072-dimension query vector
    API->>DB: Queries document chunks (Cosine similarity calculation)
    DB-->>API: Returns Top 3 most relevant context chunks
    API->>Gemini: Prompts Gemini 2.5 Flash with prompt template + context chunks + query
    Gemini-->>API: Returns grounded answer
    API-->>Student: Renders AI answer with clickable page/file source citations
```

---

## 🌟 Key Features

1. **AI Chat with Learning Materials:** Contextual questions and answers grounded strictly in your files.
2. **Intelligent Summaries:** Instant Topic, Chapter, and Concept-focused breakdowns.
3. **Interactive Quiz Generator:** Custom assessments with multiple-choice, true/false, and short answers.
4. **Learning Progress Tracker:** Analytics dashboard displaying weekly hours, completed quiz averages, and milestones.
5. **Study Recommendations:** Analyzes quiz outcomes to offer customized focus subjects.
6. **Smart Semantic Search:** Finds matching sections across all files instantly using vector distance.
7. **Autofill Demo Access:** One-click demo credentials for quick and hassle-free evaluation.

---

## 🚀 Getting Started (Local Setup)

Follow these steps to run the application locally on your machine:

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/))

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory and add the following configuration:
```env
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_jwt_signing_secret_here
# Optional: DATABASE_URL=postgresql://user:pass@host:port/db (defaults to db.json local database if not provided)
```

### 4. Running the App
Run the local dev server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Evaluation Login (Quick Demo)
For immediate testing without registering:
- Click the **"Autofill Demo Credentials"** button on the `/login` screen.
- Log in with the preloaded guest account:
  - **Email:** `demo@learnsphere.ai`
  - **Password:** `DemoPass123`
  - *This account contains preloaded PDF parsing and vector data to let you test AI Chat, Summaries, and Quiz generation immediately.*
