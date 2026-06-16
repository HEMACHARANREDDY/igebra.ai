import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  createDocument,
  getDocuments,
  deleteDocument,
  createDocumentChunks,
  initDatabase,
} from "@/lib/db";
import { generateEmbedding } from "@/lib/ai";

// Guess subject based on filename
function guessSubject(filename: string): string {
  const name = filename.toLowerCase();
  if (name.includes("chem") || name.includes("organ") || name.includes("reaction")) return "Chemistry";
  if (name.includes("econ") || name.includes("finance") || name.includes("market")) return "Economics";
  if (name.includes("math") || name.includes("calc") || name.includes("algebra") || name.includes("integr")) return "Mathematics";
  if (name.includes("hist") || name.includes("war") || name.includes("revolut")) return "History";
  return "Computer Science";
}

// Map subject to theme color token
function getColor(subject: string): string {
  if (subject === "Chemistry") return "accent";
  if (subject === "Economics") return "amber";
  if (subject === "Mathematics") return "sky";
  if (subject === "History") return "rose";
  return "primary";
}

// Get document type from extension
function getType(filename: string): "PDF" | "PPTX" | "DOCX" | "Notes" {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "PDF";
  if (ext === "pptx") return "PPTX";
  if (ext === "docx") return "DOCX";
  return "Notes";
}

// Split text into overlapping chunks
function chunkText(text: string, chunkSize: number = 800, overlap: number = 200): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + chunkSize));
    i += chunkSize - overlap;
  }
  return chunks;
}

export async function GET() {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const docs = await getDocuments(user.id);
    return NextResponse.json({ documents: docs });
  } catch (e) {
    console.error("Fetch documents error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    let extractedText = "";
    let pageCount = 1;

    const fileType = getType(file.name);

    if (fileType === "PDF") {
      try {
        // Polyfill DOMMatrix for Node.js environment to prevent pdfjs/pdf-parse from crashing
        if (typeof (globalThis as any).DOMMatrix === "undefined") {
          (globalThis as any).DOMMatrix = class DOMMatrix {
            a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
            static fromMatrix() { return new DOMMatrix(); }
            static fromFloat32Array() { return new DOMMatrix(); }
            static fromFloat64Array() { return new DOMMatrix(); }
            translate() { return this; }
            scale() { return this; }
            multiply() { return this; }
            inverse() { return this; }
            transformPoint(p: any) { return p; }
          };
        }

        const pdf = require("pdf-parse");
        const pdfData = await pdf(buffer);
        extractedText = pdfData.text || "";
        pageCount = pdfData.numpages || 1;
      } catch (pdfErr) {
        console.error("PDF parse error, using text fallback:", pdfErr);
        extractedText = buffer.toString("utf8");
        pageCount = Math.max(1, Math.ceil(extractedText.length / 2500));
      }
    } else {
      // TXT/DOCX/PPTX fallback
      extractedText = buffer.toString("utf8");
      pageCount = Math.max(1, Math.ceil(extractedText.length / 2500));
    }

    if (!extractedText.trim()) {
      extractedText = `No readable text content extracted from document "${file.name}".`;
    }

    const subject = guessSubject(file.name);
    const docId = `d-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const sizeMB = Math.round((file.size / (1024 * 1024)) * 10) / 10 || 0.1;

    // Create document record
    const doc = await createDocument({
      id: docId,
      userId: user.id,
      title: file.name.replace(/\.[^.]+$/, ""),
      subject,
      type: fileType,
      pages: pageCount,
      sizeMB,
      uploadedAt: "Just now",
      status: "ready",
      progress: 0,
      color: getColor(subject),
    });

    // Chunk text and compute embeddings
    const textChunks = chunkText(extractedText);
    const chunkRecords = await Promise.all(
      textChunks.map(async (chunkTextContent, idx) => {
        const embedding = await generateEmbedding(chunkTextContent);
        const estimatedPage = Math.min(pageCount, Math.max(1, Math.ceil(((idx + 1) / textChunks.length) * pageCount)));
        return {
          id: `c-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 9)}`,
          documentId: docId,
          page: estimatedPage,
          content: chunkTextContent,
          embedding,
        };
      })
    );

    // Save chunks to database
    if (chunkRecords.length > 0) {
      await createDocumentChunks(chunkRecords);
    }

    return NextResponse.json({ success: true, document: doc });
  } catch (e) {
    console.error("Upload document error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await initDatabase();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing document ID" }, { status: 400 });
    }

    await deleteDocument(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Delete document error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
