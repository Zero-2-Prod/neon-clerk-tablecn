"use server";

import { eq, inArray } from "drizzle-orm";
import { updateTag } from "next/cache";
import { db } from "@/db/index";
import { type Document, documents } from "@/db/schema";

import { getErrorMessage } from "@/lib/handle-error";
import { generateEmbedding, extractTextFromContent } from "@/lib/embeddings";

import type { CreateDocumentSchema, UpdateDocumentSchema } from "./documents-validations";

export async function createDocument(input: CreateDocumentSchema) {
  try {
    // Convert string content to JSON structure for rich text editor
    const contentJson = typeof input.content === 'string' 
      ? { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: input.content }] }] }
      : input.content;

    // Generate embedding for search (gracefully handles API errors)
    const textContent = `${input.title} ${extractTextFromContent(contentJson)}`;
    const embedding = await generateEmbedding(textContent);

    await db.insert(documents).values({
      title: input.title,
      content: contentJson,
      createdBy: input.createdBy || "anonymous",
      visibility: input.visibility || "private",
      tags: input.tags || [],
      vector: embedding,
    });

    updateTag("documents");
    updateTag("document-visibility-counts");
    updateTag("document-creators");
    updateTag("document-tags");

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function updateDocument(input: UpdateDocumentSchema & { id: number }) {
  try {
    // Convert string content to JSON structure for rich text editor if needed
    const contentJson = input.content && typeof input.content === 'string' 
      ? { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: input.content }] }] }
      : input.content;

    // Generate new embedding if content or title changed
    let embedding: number[] | null = null;
    if (input.title || input.content) {
      // Get the current document to combine title if only content is being updated
      const currentDoc = await db.query.documents.findFirst({
        where: eq(documents.id, input.id),
      });
      
      const titleText = input.title || currentDoc?.title || "";
      const contentText = extractTextFromContent(contentJson || currentDoc?.content);
      const textContent = `${titleText} ${contentText}`;
      embedding = await generateEmbedding(textContent);
    }

    const updateData: any = {
      title: input.title,
      content: contentJson,
      visibility: input.visibility,
      tags: input.tags,
    };

    // Only update vector if we generated a new embedding
    if (embedding) {
      updateData.vector = embedding;
    }

    await db
      .update(documents)
      .set(updateData)
      .where(eq(documents.id, input.id));

    updateTag("documents");
    updateTag("document-visibility-counts");
    updateTag("document-creators");
    updateTag("document-tags");

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function updateDocuments(input: {
  ids: number[];
  visibility?: Document["visibility"];
  tags?: Document["tags"];
}) {
  try {
    await db
      .update(documents)
      .set({
        visibility: input.visibility,
        tags: input.tags,
      })
      .where(inArray(documents.id, input.ids));

    updateTag("documents");
    updateTag("document-visibility-counts");
    updateTag("document-tags");

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function deleteDocument(input: { id: number }) {
  try {
    await db.delete(documents).where(eq(documents.id, input.id));

    updateTag("documents");
    updateTag("document-visibility-counts");
    updateTag("document-creators");
    updateTag("document-tags");

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function deleteDocuments(input: { ids: number[] }) {
  try {
    await db.delete(documents).where(inArray(documents.id, input.ids));

    updateTag("documents");
    updateTag("document-visibility-counts");
    updateTag("document-creators");
    updateTag("document-tags");

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}