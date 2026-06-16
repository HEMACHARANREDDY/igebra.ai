/**
 * Central client helper for all LearnSphere AI API endpoints.
 */

async function fetchJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });

  if (!res.ok) {
    let errMsg = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      errMsg = body.error || errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Authentication
  async getSession(): Promise<any> {
    return fetchJson("/api/auth/session");
  },

  async login(email: string, password: string): Promise<any> {
    return fetchJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async signup(name: string, email: string, password: string): Promise<any> {
    return fetchJson("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  async logout(): Promise<any> {
    return fetchJson("/api/auth/logout", {
      method: "POST",
    });
  },

  // Documents
  async getDocuments(): Promise<any> {
    return fetchJson("/api/documents");
  },

  async uploadDocument(file: File): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/documents", {
      method: "POST",
      body: formData, // fetch sets content-type multipart/form-data dynamically
    });

    if (!res.ok) {
      let errMsg = `Upload failed with status ${res.status}`;
      try {
        const body = await res.json();
        errMsg = body.error || errMsg;
      } catch {}
      throw new Error(errMsg);
    }

    return res.json();
  },

  async deleteDocument(id: string): Promise<any> {
    return fetchJson(`/api/documents?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  // Chat
  async getChatHistory(documentId: string): Promise<any> {
    return fetchJson(`/api/chat?documentId=${encodeURIComponent(documentId)}`);
  },

  async sendChatMessage(content: string, documentId: string): Promise<any> {
    return fetchJson("/api/chat", {
      method: "POST",
      body: JSON.stringify({ content, documentId }),
    });
  },

  // Summaries
  async generateSummary(documentId: string, level: "chapter" | "concept" | "document"): Promise<any> {
    return fetchJson("/api/summaries", {
      method: "POST",
      body: JSON.stringify({ documentId, level }),
    });
  },

  // Quizzes
  async getQuizHistory(): Promise<any> {
    return fetchJson("/api/quiz");
  },

  async generateQuiz(documentId: string): Promise<any> {
    return fetchJson("/api/quiz", {
      method: "POST",
      body: JSON.stringify({ documentId }),
    });
  },

  async submitQuizResult(body: {
    quizId: string;
    title: string;
    subject: string;
    score: number;
    total: number;
  }): Promise<any> {
    return fetchJson("/api/quiz", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  // Search
  async search(q: string): Promise<any> {
    return fetchJson(`/api/search?q=${encodeURIComponent(q)}`);
  },

  // Progress
  async getProgress(): Promise<any> {
    return fetchJson("/api/progress");
  },

  // Recommendations
  async getRecommendations(): Promise<any> {
    return fetchJson("/api/recommendations");
  },
};
