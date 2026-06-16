import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
let genAI: GoogleGenerativeAI | null = null;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

// Generate an embedding vector for a text chunk
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!genAI) {
    // Return a dummy vector if API key is not configured
    const dummyVector = [];
    for (let i = 0; i < 768; i++) {
      dummyVector.push(Math.random() * 2 - 1);
    }
    return dummyVector;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (e) {
    console.error("Gemini embedding error, falling back...", e);
    const dummyVector = [];
    for (let i = 0; i < 768; i++) {
      dummyVector.push(Math.random() * 2 - 1);
    }
    return dummyVector;
  }
}

// Generate Chat Response (RAG)
export async function generateChatResponse(
  query: string,
  contextChunks: Array<{ page: number; content: string; docTitle: string }>
): Promise<{ content: string; citations: Array<{ docTitle: string; page: number; snippet: string }> }> {
  const citations = contextChunks.map((c) => ({
    docTitle: c.docTitle,
    page: c.page,
    snippet: c.content.substring(0, 160) + (c.content.length > 160 ? "..." : ""),
  }));

  if (!genAI) {
    // Smart mock response
    const mockReply = `[Offline Mode] Here is a simulated response based on the query: "${query}".\n\n` +
      `Since no GEMINI_API_KEY environment variable is configured, I am running in local mode. ` +
      `Normally, I would retrieve matches from your uploaded document (${contextChunks[0]?.docTitle || "No Document"}) and construct a grounded response. ` +
      `Here is a snippet from page ${contextChunks[0]?.page || 1} of your document:\n\n` +
      `*"${contextChunks[0]?.content?.substring(0, 200) || "No content uploaded yet."}..."*`;
    return {
      content: mockReply,
      citations,
    };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const contextText = contextChunks
      .map((c, i) => `[Source ${i + 1}] (Page ${c.page}): ${c.content}`)
      .join("\n\n");

    const prompt = `
You are LearnSphere AI, an intelligent study assistant. Your goal is to answer the user's question by grounding your answer ONLY in the provided sources. 

Provided Sources:
${contextText}

User Question:
${query}

Instructions:
1. Base your answer strictly on the provided sources.
2. If the sources do not contain enough information to answer, state that clearly, but try to provide any relevant insights from the text.
3. Be professional, structured, and helpful. Format equations or lists nicely in markdown. Do not include references to the [Source X] tokens in your final text. Instead, write a natural explanation, and we will attach the sources dynamically as metadata.
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return {
      content: text,
      citations,
    };
  } catch (e) {
    console.error("Gemini chat error, falling back...", e);
    return {
      content: `I encountered an error connecting to the Gemini AI: ${(e as Error).message}. Please ensure your GEMINI_API_KEY is correct.`,
      citations: [],
    };
  }
}

// Generate Summaries
export async function generateSummary(
  documentText: string,
  level: "chapter" | "concept" | "document"
): Promise<string> {
  if (!genAI) {
    return `[Offline Mode] This is a simulated summary for the selected level: **${level}**.\n\n` +
      `• **Key Idea 1:** Standard notes and uploaded documents are successfully saved in the local datastore.\n` +
      `• **Key Idea 2:** The client connects to the backend API endpoint to receive dynamic responses.\n` +
      `• **Key Idea 3:** Once a GEMINI_API_KEY is supplied, Gemini will analyze the full document content (${documentText.length} characters) to extract exact concepts.`;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    let stylePrompt = "Provide a comprehensive topic-wise study summary.";
    if (level === "chapter") {
      stylePrompt = "Provide a highly structured chapter-by-chapter outline with key terms.";
    } else if (level === "concept") {
      stylePrompt = "Identify and explain the core mathematical, scientific, or logical concepts present in the text in simple terms.";
    }

    const prompt = `
You are an AI learning tutor. Summarize the following educational text.

Summarization Style: ${stylePrompt}

Document Text:
${documentText.substring(0, 40000)} // Safety truncate to fit model input boundaries

Response Instructions:
- Format the response beautifully using Markdown.
- Use bold text for key terms.
- Organize sections using clear headers.
`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (e) {
    console.error("Gemini summary error...", e);
    return `Failed to generate summary: ${(e as Error).message}`;
  }
}

// Generate Quizzes
export async function generateQuiz(
  documentText: string,
  title: string
): Promise<any[]> {
  if (!genAI) {
    return [
      {
        id: "q-1",
        type: "mcq",
        question: `How many characters did LearnSphere parse for "${title}"?`,
        options: [`${documentText.length} chars`, "100 chars", "0 chars", "Over 1 million"],
        answerIndex: 0,
        explanation: `We successfully read the text length of ${documentText.length} from the database.`,
      },
      {
        id: "q-2",
        type: "truefalse",
        question: "LearnSphere AI uses API endpoints to run queries dynamically.",
        options: ["True", "False"],
        answerIndex: 0,
        explanation: "Yes, we successfully integrated Next.js API Routes.",
      },
    ];
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `
You are a teacher preparing a quiz for a student based on the following material.

Title: ${title}
Material:
${documentText.substring(0, 30000)}

Instructions:
Generate a quiz consisting of 4 questions from the material.
The quiz MUST contain a mix of multiple choice (mcq), true/false (truefalse), and short answer (short) questions.

Format the output strictly as a JSON array of objects matching this TypeScript schema:
interface QuizQuestion {
  id: string; // unique short ID (e.g. q1, q2)
  type: "mcq" | "truefalse" | "short";
  question: string;
  options?: string[]; // ONLY for mcq and truefalse. For truefalse, options must be exactly ["True", "False"].
  answerIndex?: number; // 0-based index of correct option (ONLY for mcq and truefalse).
  answer?: string; // correct text string answer (ONLY for short).
  explanation: string; // helpful rationale explaining why it's correct
}
`;

    const result = await model.generateContent(prompt);
    const jsonText = result.response.text();
    return JSON.parse(jsonText);
  } catch (e) {
    console.error("Gemini quiz generation error...", e);
    // Return standard mock quiz as fallback
    return [
      {
        id: "qe-1",
        type: "mcq",
        question: `Failed to connect to Gemini: ${(e as Error).message}. What is the fallback solution?`,
        options: ["Check API Key", "Re-run server", "Use local database", "All of the above"],
        answerIndex: 3,
        explanation: "Verify your API keys, inspect console logs, and review documentation.",
      },
    ];
  }
}
