import { db } from "@/db/index";
import { documents } from "@/db/schema";
import { sql, eq, and } from "drizzle-orm";
import { generateEmbedding } from "./embeddings";

export interface SearchResult {
  id: number;
  title: string;
  content: any;
  similarity: number;
  createdBy: string;
  visibility: string | null;
  createdAt: Date | null;
}

export async function searchDocuments(
  query: string,
  userId?: string,
  limit: number = 5,
  threshold: number = 0.5
): Promise<SearchResult[]> {
  // Generate embedding for the search query
  const queryEmbedding = await generateEmbedding(query);
  
  if (!queryEmbedding) {
    console.warn("Could not generate embedding for search query");
    return [];
  }

  try {
    // Build visibility filter based on user authentication
    let visibilityFilter;
    if (userId) {
      // Logged in: can see public documents OR their own private documents
      visibilityFilter = sql`(${documents.visibility} = 'public' OR (${documents.visibility} = 'private' AND ${documents.createdBy} = ${userId}))`;
    } else {
      // Not logged in: only public documents
      visibilityFilter = eq(documents.visibility, 'public');
    }

    // Use pgvector cosine similarity search
    const results = await db
      .select({
        id: documents.id,
        title: documents.title,
        content: documents.content,
        createdBy: documents.createdBy,
        visibility: documents.visibility,
        createdAt: documents.createdAt,
        similarity: sql<number>`1 - (${documents.vector} <=> ${JSON.stringify(queryEmbedding)}::vector)`,
      })
      .from(documents)
      .where(
        and(
          sql`${documents.vector} IS NOT NULL`,
          visibilityFilter
        )
      )
      .orderBy(sql`${documents.vector} <=> ${JSON.stringify(queryEmbedding)}::vector`)
      .limit(limit);

    // Filter by similarity threshold
    return results.filter(result => result.similarity >= threshold);
  } catch (error) {
    console.error("Error searching documents:", error);
    return [];
  }
}

export async function generateAIResponse(
  query: string,
  context: SearchResult[]
): Promise<string> {
  const { env } = await import("@/env");
  
  if (!env.OPENAI_API_KEY) {
    return "AI responses are not available. Please configure OpenAI API key.";
  }

  try {
    const { default: OpenAI } = await import("openai");
    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

    // Create context from search results
    const contextText = context
      .map(doc => `Title: ${doc.title}\nContent: ${extractTextFromDocument(doc.content)}`)
      .join("\n\n---\n\n");

    const systemPrompt = `You are a helpful AI assistant that answers questions based on the provided documentation. 
Use only the information from the context provided below. If the answer cannot be found in the context, say so clearly.
Be concise but thorough, and cite which documents you're referencing when possible.

Context:
${contextText}`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query }
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    return response.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Error generating AI response:", error);
    return "Sorry, there was an error generating the AI response.";
  }
}

function extractTextFromDocument(content: any): string {
  if (!content) return "";
  
  if (typeof content === "string") return content;
  
  // Extract text from JSON structure
  if (typeof content === "object" && content.content) {
    return extractTextFromJSON(content);
  }
  
  return JSON.stringify(content);
}

function extractTextFromJSON(node: any): string {
  if (!node) return "";
  
  if (node.type === "text" && node.text) {
    return node.text;
  }
  
  if (node.content && Array.isArray(node.content)) {
    return node.content.map(extractTextFromJSON).join(" ");
  }
  
  return "";
}