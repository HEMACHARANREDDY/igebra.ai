/**
 * Mock data powering the LearnSphere AI frontend demo.
 * Replace with real API calls (RAG, quiz-gen, etc.) when wiring the backend.
 */

export type DocStatus = "ready" | "processing" | "failed";

export interface StudyDoc {
  id: string;
  title: string;
  subject: string;
  type: "PDF" | "PPTX" | "DOCX" | "Notes";
  pages: number;
  sizeMB: number;
  uploadedAt: string;
  status: DocStatus;
  progress: number; // 0-100 read progress
  color: string; // soft bg token name
}

export const documents: StudyDoc[] = [
  {
    id: "d1",
    title: "Operating Systems — Process Scheduling",
    subject: "Computer Science",
    type: "PDF",
    pages: 48,
    sizeMB: 3.2,
    uploadedAt: "2 hours ago",
    status: "ready",
    progress: 72,
    color: "primary",
  },
  {
    id: "d2",
    title: "Organic Chemistry — Reaction Mechanisms",
    subject: "Chemistry",
    type: "PDF",
    pages: 64,
    sizeMB: 5.1,
    uploadedAt: "Yesterday",
    status: "ready",
    progress: 40,
    color: "accent",
  },
  {
    id: "d3",
    title: "Macroeconomics Lecture Slides — Week 6",
    subject: "Economics",
    type: "PPTX",
    pages: 32,
    sizeMB: 8.4,
    uploadedAt: "2 days ago",
    status: "ready",
    progress: 100,
    color: "amber",
  },
  {
    id: "d4",
    title: "Data Structures — Trees & Graphs",
    subject: "Computer Science",
    type: "PDF",
    pages: 56,
    sizeMB: 4.0,
    uploadedAt: "3 days ago",
    status: "processing",
    progress: 0,
    color: "sky",
  },
  {
    id: "d5",
    title: "World History — The Industrial Revolution",
    subject: "History",
    type: "DOCX",
    pages: 24,
    sizeMB: 1.1,
    uploadedAt: "Last week",
    status: "ready",
    progress: 18,
    color: "rose",
  },
  {
    id: "d6",
    title: "Calculus II — Integration Techniques",
    subject: "Mathematics",
    type: "Notes",
    pages: 40,
    sizeMB: 2.3,
    uploadedAt: "Last week",
    status: "ready",
    progress: 88,
    color: "primary",
  },
];

export interface Citation {
  docTitle: string;
  page: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
}

export const sampleConversation: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "Explain the difference between preemptive and non-preemptive scheduling.",
  },
  {
    id: "m2",
    role: "assistant",
    content:
      "Great question! The key difference is **when the CPU can be taken away** from a running process:\n\n• **Preemptive scheduling** — the OS can interrupt a running process and move it to the ready queue, e.g. when a higher-priority process arrives or a time slice expires. Used by Round Robin and Priority (preemptive).\n\n• **Non-preemptive scheduling** — once a process holds the CPU, it keeps it until it finishes or voluntarily yields (e.g. for I/O). Used by FCFS and SJF (non-preemptive).\n\nPreemptive systems give better responsiveness for interactive tasks but add context-switch overhead.",
    citations: [
      {
        docTitle: "Operating Systems — Process Scheduling",
        page: 12,
        snippet:
          "In preemptive scheduling, the CPU is allocated to a process for a limited time, after which it may be reclaimed by the scheduler...",
      },
      {
        docTitle: "Operating Systems — Process Scheduling",
        page: 15,
        snippet:
          "Non-preemptive scheduling ensures a process runs to completion, reducing context-switch overhead but risking convoy effects.",
      },
    ],
  },
];

export const suggestedPrompts = [
  "Summarize chapter 3 in 5 bullet points",
  "Create a 10-question quiz from this document",
  "Explain this concept like I'm 12",
  "What topics should I revise before the exam?",
];

export interface QuizQuestion {
  id: string;
  type: "mcq" | "truefalse" | "short";
  question: string;
  options?: string[];
  answerIndex?: number;
  answer?: string;
  explanation: string;
}

export const sampleQuiz: QuizQuestion[] = [
  {
    id: "q1",
    type: "mcq",
    question: "Which scheduling algorithm is inherently non-preemptive?",
    options: ["Round Robin", "First Come First Serve (FCFS)", "Priority (preemptive)", "Multilevel Queue"],
    answerIndex: 1,
    explanation:
      "FCFS runs each process to completion in arrival order without interrupting it, making it non-preemptive.",
  },
  {
    id: "q2",
    type: "truefalse",
    question: "Preemptive scheduling can lead to higher context-switch overhead than non-preemptive scheduling.",
    options: ["True", "False"],
    answerIndex: 0,
    explanation:
      "Because the scheduler interrupts processes frequently, preemptive scheduling incurs more context switches.",
  },
  {
    id: "q3",
    type: "mcq",
    question: "What problem does the Shortest Job First (SJF) algorithm aim to minimize?",
    options: ["CPU utilization", "Average waiting time", "Memory fragmentation", "Disk seek time"],
    answerIndex: 1,
    explanation: "SJF is provably optimal for minimizing average waiting time among ready processes.",
  },
  {
    id: "q4",
    type: "short",
    question: "Name the phenomenon where short processes wait for one long process in FCFS.",
    answer: "Convoy effect",
    explanation:
      "The convoy effect occurs when several short processes queue behind one long CPU-bound process under FCFS.",
  },
];

export interface QuizResult {
  id: string;
  title: string;
  subject: string;
  score: number; // percent
  total: number;
  date: string;
}

export const quizHistory: QuizResult[] = [
  { id: "r1", title: "Process Scheduling Basics", subject: "Computer Science", score: 90, total: 10, date: "Today" },
  { id: "r2", title: "Reaction Mechanisms", subject: "Chemistry", score: 65, total: 12, date: "Yesterday" },
  { id: "r3", title: "Supply & Demand", subject: "Economics", score: 80, total: 8, date: "2 days ago" },
  { id: "r4", title: "Tree Traversals", subject: "Computer Science", score: 72, total: 15, date: "4 days ago" },
];

export interface Recommendation {
  id: string;
  topic: string;
  subject: string;
  reason: string;
  priority: "high" | "medium" | "low";
  type: "revise" | "practice" | "read";
}

export const recommendations: Recommendation[] = [
  {
    id: "rec1",
    topic: "Reaction Mechanisms — SN1 vs SN2",
    subject: "Chemistry",
    reason: "Your last quiz score here was 65%. Reviewing this will close the biggest gap.",
    priority: "high",
    type: "revise",
  },
  {
    id: "rec2",
    topic: "Tree Traversals (in/pre/post-order)",
    subject: "Computer Science",
    reason: "You missed 4 traversal questions. A short practice set is recommended.",
    priority: "high",
    type: "practice",
  },
  {
    id: "rec3",
    topic: "Convoy Effect & Starvation",
    subject: "Computer Science",
    reason: "Closely related to topics you scored well on — a quick read solidifies mastery.",
    priority: "medium",
    type: "read",
  },
  {
    id: "rec4",
    topic: "Elasticity of Demand",
    subject: "Economics",
    reason: "You haven't revisited this since last week. Spaced repetition is due.",
    priority: "medium",
    type: "revise",
  },
];

export interface ActivityPoint {
  day: string;
  minutes: number;
}

export const weeklyActivity: ActivityPoint[] = [
  { day: "Mon", minutes: 45 },
  { day: "Tue", minutes: 70 },
  { day: "Wed", minutes: 30 },
  { day: "Thu", minutes: 95 },
  { day: "Fri", minutes: 60 },
  { day: "Sat", minutes: 110 },
  { day: "Sun", minutes: 80 },
];

export interface SubjectMastery {
  subject: string;
  mastery: number; // percent
  color: string;
}

export const subjectMastery: SubjectMastery[] = [
  { subject: "Computer Science", mastery: 82, color: "primary" },
  { subject: "Chemistry", mastery: 58, color: "accent" },
  { subject: "Economics", mastery: 74, color: "amber" },
  { subject: "Mathematics", mastery: 88, color: "sky" },
  { subject: "History", mastery: 46, color: "rose" },
];

export interface SearchResult {
  id: string;
  docTitle: string;
  page: number;
  snippet: string;
  relevance: number; // 0-1
  subject: string;
}

export const searchResults: SearchResult[] = [
  {
    id: "s1",
    docTitle: "Operating Systems — Process Scheduling",
    page: 12,
    snippet:
      "Preemptive scheduling allows the operating system to forcibly remove a process from the CPU, enabling time-sharing and improving responsiveness for interactive workloads.",
    relevance: 0.96,
    subject: "Computer Science",
  },
  {
    id: "s2",
    docTitle: "Operating Systems — Process Scheduling",
    page: 18,
    snippet:
      "Round Robin assigns a fixed time quantum to each process in a cyclic order, making it a fair, preemptive algorithm well-suited to interactive systems.",
    relevance: 0.88,
    subject: "Computer Science",
  },
  {
    id: "s3",
    docTitle: "Data Structures — Trees & Graphs",
    page: 5,
    snippet:
      "A priority queue, often implemented as a binary heap, is the backbone of scheduling algorithms that must repeatedly extract the highest-priority element.",
    relevance: 0.71,
    subject: "Computer Science",
  },
];

export interface Milestone {
  id: string;
  label: string;
  done: boolean;
}

export const milestones: Milestone[] = [
  { id: "ms1", label: "Uploaded first document", done: true },
  { id: "ms2", label: "Completed 5 AI chat sessions", done: true },
  { id: "ms3", label: "Scored 80%+ on a quiz", done: true },
  { id: "ms4", label: "7-day learning streak", done: false },
  { id: "ms5", label: "Mastered a full subject", done: false },
];

export const stats = {
  documents: documents.length,
  studyMinutes: 490,
  quizzesTaken: quizHistory.length,
  avgScore: Math.round(quizHistory.reduce((a, q) => a + q.score, 0) / quizHistory.length),
  streak: 4,
};

export const subjectColors: Record<string, { soft: string; fg: string }> = {
  "Computer Science": { soft: "bg-primary-soft", fg: "text-primary" },
  Chemistry: { soft: "bg-accent-soft", fg: "text-accent" },
  Economics: { soft: "bg-amber-soft", fg: "text-amber" },
  Mathematics: { soft: "bg-sky-soft", fg: "text-sky" },
  History: { soft: "bg-rose-soft", fg: "text-rose" },
};
