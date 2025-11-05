"use client";

import { useState, useTransition, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Search, 
  Sparkles, 
  X, 
  Loader,
  Send,
  Lock,
  Globe
} from "lucide-react";
import { toast } from "sonner";
import { performAISearch } from "@/lib/ai-search-actions";
import { motion, AnimatePresence } from "motion/react";
import { useUser } from "@clerk/nextjs";

interface ChatMessage {
  type: "user" | "ai";
  content: string;
  sources?: Array<{
    id: number;
    title: string;
    similarity: number;
    createdBy: string;
    visibility?: string | null;
  }>;
  timestamp: Date;
}

export function FloatingAIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPending, startTransition] = useTransition();
  const [guestQuestionCount, setGuestQuestionCount] = useState(0);
  const { user, isLoaded } = useUser();

  // Load guest question count from localStorage
  useEffect(() => {
    if (!user && isLoaded) {
      const saved = localStorage.getItem('aiChatGuestQuestions');
      if (saved) {
        setGuestQuestionCount(parseInt(saved, 10) || 0);
      }
    }
  }, [user, isLoaded]);

  const handleSearch = () => {
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      type: "user",
      content: query,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentQuery = query;
    setQuery("");

    startTransition(async () => {
      const { data, error } = await performAISearch(currentQuery, guestQuestionCount);

      if (error) {
        toast.error(error);
        return;
      }

      if (data) {
        const aiMessage: ChatMessage = {
          type: "ai",
          content: data.answer,
          sources: data.sources,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, aiMessage]);

        // Update guest question count
        if (!user && !data.limitReached) {
          const newCount = guestQuestionCount + 1;
          setGuestQuestionCount(newCount);
          localStorage.setItem('aiChatGuestQuestions', newCount.toString());
        }
      }
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  const canAskQuestion = user || guestQuestionCount < 5;

  return (
    <>
      {/* Floating Action Button */}
      <motion.div 
        className="fixed bottom-6 right-6 z-50"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
        >
          <Sparkles className="h-6 w-6" />
        </Button>
      </motion.div>

      {/* Chat Dialog */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Chat Window */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="fixed bottom-6 right-6 w-96 h-[500px] z-50"
            >
              <Card className="h-full flex flex-col shadow-2xl">
                <CardHeader className="flex-none pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Sparkles className="w-5 h-5" />
                      AI Assistant
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {user ? (
                      <>
                        <Lock className="w-3 h-3" />
                        Access to all your documents
                      </>
                    ) : (
                      <>
                        <Globe className="w-3 h-3" />
                        {guestQuestionCount}/5 guest questions • Public docs only
                      </>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="flex-1 flex flex-col p-3 gap-3 min-h-0">
                  {/* Messages */}
                  <div className="flex-1 space-y-3 overflow-y-auto">
                    {messages.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Ask me about your documents!</p>
                        <p className="text-xs">I'll search and provide relevant answers.</p>
                      </div>
                    ) : (
                      messages.map((message, index) => (
                        <div
                          key={index}
                          className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-lg p-3 text-sm ${
                              message.type === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{message.content}</p>
                            {message.sources && message.sources.length > 0 && (
                              <div className="mt-2 pt-2 border-t border-border/50">
                                <p className="text-xs font-medium mb-1">Sources:</p>
                                <div className="flex flex-wrap gap-1">
                                  {message.sources.map((source) => (
                                    <Badge 
                                      key={source.id} 
                                      variant="secondary" 
                                      className="text-xs flex items-center gap-1"
                                    >
                                      {source.visibility === 'private' && <Lock className="w-2 h-2" />}
                                      {source.visibility === 'public' && <Globe className="w-2 h-2" />}
                                      {source.title} ({source.similarity}%)
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            <p className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                    {isPending && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-lg p-3 flex items-center gap-2 text-sm">
                          <Loader className="w-4 h-4 animate-spin" />
                          <span>Searching documents...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input */}
                  <div className="flex-none">
                    {canAskQuestion ? (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Ask about your documents..."
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          onKeyPress={handleKeyPress}
                          disabled={isPending}
                          className="flex-1 text-sm"
                        />
                        <Button 
                          onClick={handleSearch} 
                          disabled={isPending || !query.trim()}
                          size="sm"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center p-3 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">
                          Guest limit reached. Sign in to continue asking questions.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}