import OpenAI from "openai";
import { env } from "@/env";

const openai = env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: env.OPENAI_API_KEY })
  : null;

export async function generateEmbedding(text: string): Promise<number[] | null> {
  console.log("🔍 generateEmbedding called with text:", text.substring(0, 100) + "...");
  
  if (!openai) {
    console.warn("⚠️ OpenAI API key not provided. Embeddings will be null.");
    return null;
  }

  if (!text || text.trim().length === 0) {
    console.warn("⚠️ Empty text provided for embedding generation");
    return null;
  }

  try {
    console.log("🚀 Calling OpenAI embeddings API...");
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
      encoding_format: "float",
    });

    const embedding = response.data?.[0]?.embedding;
    console.log("✅ Embedding generated successfully, length:", embedding?.length || 0);
    return embedding || null;
  } catch (error: any) {
    // Handle billing/quota errors gracefully
    if (error?.code === 'billing_not_active' || error?.status === 429) {
      console.warn("⚠️ OpenAI billing not active. Documents will be created without embeddings.");
      console.warn("💡 To enable embeddings, set up billing at: https://platform.openai.com/settings/organization/billing");
    } else {
      console.error("❌ Error generating embedding:", error);
    }
    return null;
  }
}

export function extractTextFromContent(content: any): string {
  if (!content) return "";
  
  // If it's already a string, return it
  if (typeof content === "string") return content;
  
  // If it's a JSON object (TipTap/Lexical format), extract text
  if (typeof content === "object") {
    return extractTextFromJSON(content);
  }
  
  return "";
}

function extractTextFromJSON(node: any): string {
  if (!node) return "";
  
  // If it's a text node
  if (node.type === "text" && node.text) {
    return node.text;
  }
  
  // If it has content array, recursively extract text
  if (node.content && Array.isArray(node.content)) {
    return node.content.map(extractTextFromJSON).join(" ");
  }
  
  // For other node types, try to find text in children
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromJSON).join(" ");
  }
  
  return "";
}