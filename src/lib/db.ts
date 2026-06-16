import { Pool } from "pg";
import fs from "fs";
import path from "path";

// Define Types
export interface UserDb {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
}

export interface DocumentDb {
  id: string;
  userId: string;
  title: string;
  subject: string;
  type: string;
  pages: number;
  sizeMB: number;
  uploadedAt: string;
  status: string;
  progress: number;
  color: string;
}

export interface ChunkDb {
  id: string;
  documentId: string;
  page: number;
  content: string;
  embedding: number[];
}

export interface ChatMessageDb {
  id: string;
  userId: string;
  documentId: string | null;
  role: "user" | "assistant";
  content: string;
  citations: any[] | null;
  createdAt: string;
}

export interface QuizDb {
  id: string;
  userId: string;
  documentId: string;
  title: string;
  subject: string;
  questions: any[];
  createdAt: string;
}

export interface QuizResultDb {
  id: string;
  userId: string;
  quizId: string;
  title: string;
  subject: string;
  score: number;
  total: number;
  date: string;
}

export interface StudySessionDb {
  id: string;
  userId: string;
  minutes: number;
  date: string;
}

export interface MilestoneDb {
  id: string;
  userId: string;
  label: string;
  done: boolean;
}

// Database Connection & Mode Configuration
const isPostgres = !!process.env.DATABASE_URL;
let pool: Pool | null = null;
const JSON_DB_PATH = path.join(process.cwd(), "db.json");

if (isPostgres) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes("supabase") || process.env.DATABASE_URL?.includes("neon")
      ? { rejectUnauthorized: false }
      : false,
  });
}

// Ensure the local JSON DB structure exists
function initJsonDb() {
  if (!fs.existsSync(JSON_DB_PATH)) {
    const initialData = {
      users: [],
      documents: [],
      document_chunks: [],
      chat_messages: [],
      quizzes: [],
      quiz_results: [],
      study_sessions: [],
      milestones: [],
    };
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initialData, null, 2), "utf8");
  }
}

function readJsonDb(): any {
  initJsonDb();
  try {
    const raw = fs.readFileSync(JSON_DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to read JSON DB, resetting...", e);
    const initialData = {
      users: [],
      documents: [],
      document_chunks: [],
      chat_messages: [],
      quizzes: [],
      quiz_results: [],
      study_sessions: [],
      milestones: [],
    };
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
}

function writeJsonDb(data: any) {
  fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

// Initialize tables if using Postgres
export async function initDatabase() {
  if (isPostgres && pool) {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS documents (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          title TEXT NOT NULL,
          subject TEXT NOT NULL,
          type TEXT NOT NULL,
          pages INTEGER NOT NULL,
          size_mb DOUBLE PRECISION NOT NULL,
          uploaded_at TEXT NOT NULL,
          status TEXT NOT NULL,
          progress INTEGER NOT NULL DEFAULT 0,
          color TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS document_chunks (
          id TEXT PRIMARY KEY,
          document_id TEXT NOT NULL,
          page INTEGER NOT NULL,
          content TEXT NOT NULL,
          embedding TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS chat_messages (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          document_id TEXT,
          role TEXT NOT NULL,
          content TEXT NOT NULL,
          citations TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS quizzes (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          document_id TEXT NOT NULL,
          title TEXT NOT NULL,
          subject TEXT NOT NULL,
          questions TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS quiz_results (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          quiz_id TEXT NOT NULL,
          title TEXT NOT NULL,
          subject TEXT NOT NULL,
          score INTEGER NOT NULL,
          total INTEGER NOT NULL,
          date TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS study_sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          minutes INTEGER NOT NULL,
          date TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS milestones (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          label TEXT NOT NULL,
          done BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } finally {
      client.release();
    }
  } else {
    initJsonDb();
  }
}

// Cosine similarity in JS
export function calculateCosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// User Methods
export async function getUserByEmail(email: string): Promise<UserDb | null> {
  const normalizedEmail = email.toLowerCase().trim();
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM users WHERE email = $1", [normalizedEmail]);
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      email: r.email,
      passwordHash: r.password_hash,
      name: r.name,
      createdAt: r.created_at,
    };
  } else {
    const db = readJsonDb();
    const user = db.users.find((u: any) => u.email === normalizedEmail);
    return user || null;
  }
}

export async function getUserById(id: string): Promise<UserDb | null> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      email: r.email,
      passwordHash: r.password_hash,
      name: r.name,
      createdAt: r.created_at,
    };
  } else {
    const db = readJsonDb();
    const user = db.users.find((u: any) => u.id === id);
    return user || null;
  }
}

export async function createUser(user: UserDb): Promise<UserDb> {
  if (isPostgres && pool) {
    await pool.query(
      "INSERT INTO users (id, email, password_hash, name) VALUES ($1, $2, $3, $4)",
      [user.id, user.email.toLowerCase().trim(), user.passwordHash, user.name]
    );
    return user;
  } else {
    const db = readJsonDb();
    db.users.push(user);
    writeJsonDb(db);
    return user;
  }
}

// Document Methods
export async function getDocuments(userId: string): Promise<DocumentDb[]> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM documents WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      subject: r.subject,
      type: r.type,
      pages: r.pages,
      sizeMB: r.size_mb,
      uploadedAt: r.uploaded_at,
      status: r.status,
      progress: r.progress,
      color: r.color,
    }));
  } else {
    const db = readJsonDb();
    return db.documents.filter((d: any) => d.userId === userId);
  }
}

export async function getDocumentById(id: string): Promise<DocumentDb | null> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM documents WHERE id = $1", [id]);
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      title: r.title,
      subject: r.subject,
      type: r.type,
      pages: r.pages,
      sizeMB: r.size_mb,
      uploadedAt: r.uploaded_at,
      status: r.status,
      progress: r.progress,
      color: r.color,
    };
  } else {
    const db = readJsonDb();
    const doc = db.documents.find((d: any) => d.id === id);
    return doc || null;
  }
}

export async function createDocument(doc: DocumentDb): Promise<DocumentDb> {
  if (isPostgres && pool) {
    await pool.query(
      `INSERT INTO documents (id, user_id, title, subject, type, pages, size_mb, uploaded_at, status, progress, color) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [doc.id, doc.userId, doc.title, doc.subject, doc.type, doc.pages, doc.sizeMB, doc.uploadedAt, doc.status, doc.progress, doc.color]
    );
    return doc;
  } else {
    const db = readJsonDb();
    db.documents.push(doc);
    writeJsonDb(db);
    return doc;
  }
}

export async function updateDocumentStatus(id: string, status: string, progress?: number): Promise<void> {
  if (isPostgres && pool) {
    if (progress !== undefined) {
      await pool.query("UPDATE documents SET status = $1, progress = $2 WHERE id = $3", [status, progress, id]);
    } else {
      await pool.query("UPDATE documents SET status = $1 WHERE id = $2", [status, id]);
    }
  } else {
    const db = readJsonDb();
    const doc = db.documents.find((d: any) => d.id === id);
    if (doc) {
      doc.status = status;
      if (progress !== undefined) doc.progress = progress;
      writeJsonDb(db);
    }
  }
}

export async function deleteDocument(id: string): Promise<void> {
  if (isPostgres && pool) {
    await pool.query("DELETE FROM documents WHERE id = $1", [id]);
    await pool.query("DELETE FROM document_chunks WHERE document_id = $1", [id]);
  } else {
    const db = readJsonDb();
    db.documents = db.documents.filter((d: any) => d.id !== id);
    db.document_chunks = db.document_chunks.filter((c: any) => c.documentId !== id);
    writeJsonDb(db);
  }
}

// Document Chunk Methods (for vector retrieval)
export async function createDocumentChunks(chunks: ChunkDb[]): Promise<void> {
  if (isPostgres && pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const c of chunks) {
        await client.query(
          "INSERT INTO document_chunks (id, document_id, page, content, embedding) VALUES ($1, $2, $3, $4, $5)",
          [c.id, c.documentId, c.page, c.content, JSON.stringify(c.embedding)]
        );
      }
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  } else {
    const db = readJsonDb();
    db.document_chunks.push(...chunks);
    writeJsonDb(db);
  }
}

export async function searchDocumentChunks(
  documentId: string | null,
  queryEmbedding: number[],
  limit: number = 3,
  userId?: string
): Promise<Array<ChunkDb & { similarity: number; docTitle: string; docSubject: string }>> {
  let allChunks: Array<{ id: string; documentId: string; page: number; content: string; embedding: number[]; docTitle: string; docSubject: string }> = [];

  if (isPostgres && pool) {
    let query = `
      SELECT c.*, d.title as doc_title, d.subject as doc_subject, d.user_id 
      FROM document_chunks c 
      JOIN documents d ON c.document_id = d.id
    `;
    const params: any[] = [];
    if (documentId) {
      query += " WHERE c.document_id = $1";
      params.push(documentId);
      if (userId) {
        query += " AND d.user_id = $2";
        params.push(userId);
      }
    } else if (userId) {
      query += " WHERE d.user_id = $1";
      params.push(userId);
    }
    const res = await pool.query(query, params);
    allChunks = res.rows.map((r) => ({
      id: r.id,
      documentId: r.document_id,
      page: r.page,
      content: r.content,
      embedding: JSON.parse(r.embedding),
      docTitle: r.doc_title,
      docSubject: r.doc_subject,
    })) as any;
  } else {
    const db = readJsonDb();
    const docs = db.documents;
    const filterDocs = userId ? docs.filter((d: any) => d.userId === userId) : docs;
    const allowedDocIds = new Set(filterDocs.map((d: any) => d.id));

    allChunks = db.document_chunks
      .filter((c: any) => allowedDocIds.has(c.documentId))
      .map((c: any) => {
        const d = docs.find((x: any) => x.id === c.documentId);
        return {
          ...c,
          docTitle: d?.title || "Document",
          docSubject: d?.subject || "Computer Science",
        };
      }) as any;

    if (documentId) {
      allChunks = allChunks.filter((c: any) => c.documentId === documentId);
    }
  }

  // Calculate similarity in JS for robust portability
  const scored = allChunks.map((chunk: any) => {
    const similarity = calculateCosineSimilarity(queryEmbedding, chunk.embedding);
    return {
      id: chunk.id,
      documentId: chunk.documentId,
      page: chunk.page,
      content: chunk.content,
      embedding: chunk.embedding,
      similarity,
      docTitle: chunk.docTitle,
      docSubject: chunk.docSubject,
    };
  });

  return scored
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

// Chat Message Methods
export async function getChatMessages(userId: string, documentId: string | null): Promise<ChatMessageDb[]> {
  if (isPostgres && pool) {
    let query = "SELECT * FROM chat_messages WHERE user_id = $1";
    const params: any[] = [userId];
    if (documentId) {
      query += " AND document_id = $2";
      params.push(documentId);
    } else {
      query += " AND document_id IS NULL";
    }
    query += " ORDER BY created_at ASC";
    const res = await pool.query(query, params);
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      documentId: r.document_id,
      role: r.role,
      content: r.content,
      citations: r.citations ? JSON.parse(r.citations) : null,
      createdAt: r.created_at,
    }));
  } else {
    const db = readJsonDb();
    return db.chat_messages.filter(
      (m: any) => m.userId === userId && m.documentId === documentId
    );
  }
}

export async function createChatMessage(msg: ChatMessageDb): Promise<ChatMessageDb> {
  if (isPostgres && pool) {
    await pool.query(
      `INSERT INTO chat_messages (id, user_id, document_id, role, content, citations) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [msg.id, msg.userId, msg.documentId, msg.role, msg.content, msg.citations ? JSON.stringify(msg.citations) : null]
    );
    return msg;
  } else {
    const db = readJsonDb();
    db.chat_messages.push(msg);
    writeJsonDb(db);
    return msg;
  }
}

// Quiz Methods
export async function getQuizzes(userId: string): Promise<QuizDb[]> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM quizzes WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      documentId: r.document_id,
      title: r.title,
      subject: r.subject,
      questions: JSON.parse(r.questions),
      createdAt: r.created_at,
    }));
  } else {
    const db = readJsonDb();
    return db.quizzes.filter((q: any) => q.userId === userId);
  }
}

export async function getQuizById(id: string): Promise<QuizDb | null> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM quizzes WHERE id = $1", [id]);
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      documentId: r.document_id,
      title: r.title,
      subject: r.subject,
      questions: JSON.parse(r.questions),
      createdAt: r.created_at,
    };
  } else {
    const db = readJsonDb();
    const quiz = db.quizzes.find((q: any) => q.id === id);
    return quiz || null;
  }
}

export async function createQuiz(quiz: QuizDb): Promise<QuizDb> {
  if (isPostgres && pool) {
    await pool.query(
      "INSERT INTO quizzes (id, user_id, document_id, title, subject, questions) VALUES ($1, $2, $3, $4, $5, $6)",
      [quiz.id, quiz.userId, quiz.documentId, quiz.title, quiz.subject, JSON.stringify(quiz.questions)]
    );
    return quiz;
  } else {
    const db = readJsonDb();
    db.quizzes.push(quiz);
    writeJsonDb(db);
    return quiz;
  }
}

export async function getQuizResults(userId: string): Promise<QuizResultDb[]> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM quiz_results WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      quizId: r.quiz_id,
      title: r.title,
      subject: r.subject,
      score: r.score,
      total: r.total,
      date: r.date,
    }));
  } else {
    const db = readJsonDb();
    return db.quiz_results.filter((qr: any) => qr.userId === userId);
  }
}

export async function createQuizResult(res: QuizResultDb): Promise<QuizResultDb> {
  if (isPostgres && pool) {
    await pool.query(
      "INSERT INTO quiz_results (id, user_id, quiz_id, title, subject, score, total, date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
      [res.id, res.userId, res.quizId, res.title, res.subject, res.score, res.total, res.date]
    );
    return res;
  } else {
    const db = readJsonDb();
    db.quiz_results.push(res);
    writeJsonDb(db);
    return res;
  }
}

// Progress Trackers & Milestones
export async function getStudySessions(userId: string): Promise<StudySessionDb[]> {
  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM study_sessions WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      minutes: r.minutes,
      date: r.date,
    }));
  } else {
    const db = readJsonDb();
    return db.study_sessions.filter((ss: any) => ss.userId === userId);
  }
}

export async function createStudySession(ss: StudySessionDb): Promise<StudySessionDb> {
  if (isPostgres && pool) {
    await pool.query(
      "INSERT INTO study_sessions (id, user_id, minutes, date) VALUES ($1, $2, $3, $4)",
      [ss.id, ss.userId, ss.minutes, ss.date]
    );
    return ss;
  } else {
    const db = readJsonDb();
    db.study_sessions.push(ss);
    writeJsonDb(db);
    return ss;
  }
}

export async function getMilestones(userId: string): Promise<MilestoneDb[]> {
  const defaultMilestones = [
    { id: "ms1", label: "Uploaded first document", done: false },
    { id: "ms2", label: "Completed 5 AI chat sessions", done: false },
    { id: "ms3", label: "Scored 80%+ on a quiz", done: false },
    { id: "ms4", label: "7-day learning streak", done: false },
    { id: "ms5", label: "Mastered a full subject", done: false },
  ];

  if (isPostgres && pool) {
    const res = await pool.query("SELECT * FROM milestones WHERE user_id = $1", [userId]);
    if (res.rows.length === 0) {
      // Seed default milestones
      for (const m of defaultMilestones) {
        await pool.query("INSERT INTO milestones (id, user_id, label, done) VALUES ($1, $2, $3, $4)", [
          `${m.id}-${userId}`,
          userId,
          m.label,
          m.done,
        ]);
      }
      return defaultMilestones.map((m) => ({ ...m, id: `${m.id}-${userId}`, userId }));
    }
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      label: r.label,
      done: r.done,
    }));
  } else {
    const db = readJsonDb();
    const list = db.milestones.filter((m: any) => m.userId === userId);
    if (list.length === 0) {
      const seeded = defaultMilestones.map((m) => ({
        id: `${m.id}-${userId}`,
        userId,
        label: m.label,
        done: m.done,
      }));
      db.milestones.push(...seeded);
      writeJsonDb(db);
      return seeded;
    }
    return list;
  }
}

export async function updateMilestone(userId: string, label: string, done: boolean): Promise<void> {
  if (isPostgres && pool) {
    await pool.query("UPDATE milestones SET done = $1 WHERE user_id = $2 AND label = $3", [done, userId, label]);
  } else {
    const db = readJsonDb();
    const milestone = db.milestones.find((m: any) => m.userId === userId && m.label === label);
    if (milestone) {
      milestone.done = done;
      writeJsonDb(db);
    }
  }
}

export async function getDocumentChunks(documentId: string): Promise<ChunkDb[]> {
  if (isPostgres && pool) {
    const res = await pool.query(
      "SELECT * FROM document_chunks WHERE document_id = $1 ORDER BY page ASC, id ASC",
      [documentId]
    );
    return res.rows.map((r) => ({
      id: r.id,
      documentId: r.document_id,
      page: r.page,
      content: r.content,
      embedding: JSON.parse(r.embedding),
    }));
  } else {
    const db = readJsonDb();
    return db.document_chunks
      .filter((c: any) => c.documentId === documentId)
      .sort((a: any, b: any) => a.page - b.page);
  }
}


