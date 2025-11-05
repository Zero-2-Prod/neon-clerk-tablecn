"use server";

import { searchDocuments, generateAIResponse } from "./ai-search";
import { getErrorMessage } from "./handle-error";
import { currentUser } from "@clerk/nextjs/server";

export async function performAISearch(query: string, guestQuestionCount: number = 0) {
  try {
    if (!query.trim()) {
      return {
        data: null,
        error: "Please provide a search query",
      };
    }

    // Get current user
    const user = await currentUser();
    const userId = user?.emailAddresses?.[0]?.emailAddress || user?.username || undefined;

    // Check guest question limit
    if (!user && guestQuestionCount >= 5) {
      return {
        data: {
          answer: "You've reached the limit of 5 questions as a guest. Please sign in to continue asking questions and access private documents.",
          sources: [],
          limitReached: true,
        },
        error: null,
      };
    }

    // Search for relevant documents with proper access control
    const searchResults = await searchDocuments(query, userId, 5, 0.5);
    
    if (searchResults.length === 0) {
      const noResultsMessage = user 
        ? "I couldn't find any relevant documents to answer your question. Try rephrasing your query or adding more documents to search through."
        : "I couldn't find any relevant public documents to answer your question. Try rephrasing your query, or sign in to access private documents.";
      
      return {
        data: {
          answer: noResultsMessage,
          sources: [],
          limitReached: false,
        },
        error: null,
      };
    }

    // Generate AI response based on found documents
    const answer = await generateAIResponse(query, searchResults);
    
    return {
      data: {
        answer,
        sources: searchResults.map(result => ({
          id: result.id,
          title: result.title,
          similarity: Math.round(result.similarity * 100),
          createdBy: result.createdBy,
          visibility: result.visibility,
        })),
        limitReached: false,
      },
      error: null,
    };
  } catch (error) {
    console.error("AI search error:", error);
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}