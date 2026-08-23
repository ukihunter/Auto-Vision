"use client";

import type { FormEvent, KeyboardEvent, ReactNode } from "react";

import { useEffect, useRef, useState } from "react";

import {
  ArrowRight,
  Bot,
  CarFront,
  CircleHelp,
  Gauge,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "../layout/footer";

/* ============================================================
   TYPES
============================================================ */

type MessageRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
};

type ApiMessage = {
  role: MessageRole;
  content: string;
};

type ApiResponse = {
  conversationId?: unknown;
  message?: unknown;
  category?: unknown;
  responseTime?: unknown;
  error?: unknown;
};

/* ============================================================
   CONSTANTS
============================================================ */

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 10;

/* ============================================================
   HELPERS
============================================================ */

function createMessageId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/* ============================================================
   INITIAL MESSAGE
============================================================ */

const initialMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Hello. I'm Auto-Vision AI. I can help you understand vehicles, compare models, estimate ownership considerations, explain inspection results, and answer questions about vehicle pricing.",
  },
];

/* ============================================================
   SUGGESTIONS
============================================================ */

const suggestions = [
  {
    icon: CarFront,
    title: "Find a suitable vehicle",
    prompt:
      "What type of vehicle would you recommend for a daily commute and occasional long-distance travel?",
  },
  {
    icon: TrendingUp,
    title: "Understand pricing",
    prompt:
      "What factors have the biggest impact on a used vehicle's market value?",
  },
  {
    icon: Wrench,
    title: "Vehicle maintenance",
    prompt: "What should I check before buying a used vehicle?",
  },
  {
    icon: ShieldCheck,
    title: "Buying advice",
    prompt:
      "What are the most important things to verify before purchasing a used car?",
  },
];

/* ============================================================
   PAGE
============================================================ */

export function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  const trimmedInput = input.trim();

  const canSend =
    trimmedInput.length > 0 &&
    trimmedInput.length <= MAX_MESSAGE_LENGTH &&
    !isThinking;

  /* ==========================================================
     AUTO SCROLL CHAT
  ========================================================== */

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container) {
      return;
    }

    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    });
  }, [messages, isThinking]);

  /* ==========================================================
     SEND MESSAGE
  ========================================================== */

  async function handleSend(event?: FormEvent<HTMLFormElement>): Promise<void> {
    event?.preventDefault();

    const message = input.trim();

    if (!message || isThinking) {
      return;
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return;
    }

    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: "user",
      content: message,
    };

    /*
     * Include the current user message in the API history.
     *
     * Only send the latest messages to avoid unnecessarily
     * large requests.
     */
    const conversation: ApiMessage[] = [...messages, userMessage]
      .slice(-MAX_HISTORY_MESSAGES)
      .map((item) => ({
        role: item.role,
        content: item.content,
      }));

    /*
     * Immediately display the user's message.
     */
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsThinking(true);

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          conversationId,
          messages: conversation,
        }),
      });

      let data: ApiResponse;

      try {
        data = await response.json();
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        const serverError =
          typeof data.error === "string"
            ? data.error
            : "Failed to get AI response.";

        throw new Error(serverError);
      }

      if (
        typeof data.message !== "string" ||
        data.message.trim().length === 0
      ) {
        throw new Error("Invalid AI response.");
      }

      /*
       * Store the conversation ID returned by the API.
       */
      if (
        typeof data.conversationId === "string" &&
        data.conversationId.length > 0
      ) {
        setConversationId(data.conversationId);
      }

      const assistantMessage: ChatMessage = {
        id: createMessageId(),
        role: "assistant",
        content: data.message.trim(),
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (error) {
      console.error("AI assistant error:", error);

      const errorMessage: ChatMessage = {
        id: createMessageId(),
        role: "assistant",
        content:
          error instanceof Error
            ? `I couldn't process your question right now. ${error.message}`
            : "I couldn't process your question right now. Please try again.",
      };

      setMessages((current) => [...current, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  }

  /* ==========================================================
     SUGGESTION
  ========================================================== */

  function handleSuggestion(prompt: string): void {
    if (isThinking) {
      return;
    }

    setInput(prompt);
  }

  /* ==========================================================
     RESET
  ========================================================== */

  function handleReset(): void {
    if (isThinking) {
      return;
    }

    setMessages(initialMessages);
    setInput("");
    setConversationId(null);
  }

  /* ==========================================================
     ENTER KEY
  ========================================================== */

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    /*
     * Enter sends.
     *
     * Shift + Enter creates a new line.
     */
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    event.preventDefault();

    if (canSend) {
      void handleSend();
    }
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background glow */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />

        <div className="absolute right-[-250px] top-[35%] h-[500px] w-[500px] rounded-full bg-red-950/10 blur-[140px]" />
      </div>

      {/* Navigation */}

      <header className="relative z-20 border-b border-white/10">
        <Navbar />
      </header>

      {/* Page Header */}

      <section className="relative mx-auto max-w-7xl px-6 pb-12 pt-20 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-red-500" />

            <span className="text-xs uppercase tracking-[0.3em] text-red-400">
              Vehicle Intelligence
            </span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
            Your intelligent
            <br />
            <span className="text-white/35">vehicle companion.</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-white/50 md:text-base">
            Ask questions about vehicles, pricing, maintenance, inspections and
            buying decisions. Auto-Vision AI helps turn vehicle data into useful
            answers.
          </p>
        </div>
      </section>

      {/* Main */}

      <section className="relative mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          {/* ==================================================
              CHAT
          ================================================== */}

          <Card className="flex h-[720px] min-h-0 flex-col overflow-hidden border-white/10 bg-white/[0.035] shadow-2xl backdrop-blur-xl">
            {/* Chat Header */}

            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
                  <Bot className="h-5 w-5 text-red-400" />

                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#080808] bg-red-500" />
                </div>

                <div>
                  <p className="text-xl font-medium text-white">
                    Auto-Vision AI
                  </p>

                  <div className="mt-1 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" />

                    <span className="text-xs text-white/35">
                      Vehicle intelligence assistant
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleReset}
                disabled={isThinking}
                aria-label="Reset conversation"
                className="text-white/40 hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            {/* ==================================================
                MESSAGES

                ONLY FIX:
                Fixed chat message area + internal scrollbar.
            ================================================== */}

            <div
              ref={messagesContainerRef}
              className="
    min-h-0
    flex-1
    space-y-7
    overflow-y-auto
    overscroll-contain
    scroll-smooth
    p-5
    sm:p-6
    [&::-webkit-scrollbar]:w-2
    [&::-webkit-scrollbar-track]:bg-white/[0.02]
    [&::-webkit-scrollbar-thumb]:rounded-full
    [&::-webkit-scrollbar-thumb]:bg-white/20
    hover:[&::-webkit-scrollbar-thumb]:bg-white/30
    [scrollbar-color:rgba(255,255,255,0.2)_rgba(255,255,255,0.02)]
    [scrollbar-width:thin]
  "
              aria-live="polite"
              aria-label="AI conversation"
            >
              {messages.map((message) => (
                <ChatMessageItem key={message.id} message={message} />
              ))}

              {isThinking && <ThinkingMessage />}
            </div>

            {/* ==================================================
                COMPOSER
            ================================================== */}

            <div className="border-t border-white/10 p-4 sm:p-5">
              <form onSubmit={handleSend}>
                <div className="rounded-xl border border-white/10 bg-black/40 p-2 transition focus-within:border-red-500/50 focus-within:ring-1 focus-within:ring-red-500/30">
                  <Textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything about vehicles..."
                    maxLength={MAX_MESSAGE_LENGTH}
                    autoComplete="off"
                    spellCheck
                    disabled={isThinking}
                    aria-label="Ask Auto-Vision AI a question"
                    className="min-h-[90px] resize-none border-0 bg-transparent text-white shadow-none placeholder:text-white/25 focus-visible:ring-0"
                  />

                  <div className="flex items-center justify-between gap-4 px-2 pb-1 pt-2">
                    <div className="flex min-w-0 flex-col">
                      <p className="text-[11px] text-white/25">
                        Press Enter to send · Shift + Enter for a new line
                      </p>

                      {input.length > 0 && (
                        <p
                          className={`mt-1 text-[10px] ${
                            input.length > MAX_MESSAGE_LENGTH
                              ? "text-red-400"
                              : "text-white/20"
                          }`}
                        >
                          {input.length}/{MAX_MESSAGE_LENGTH}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      size="sm"
                      disabled={!canSend}
                      aria-label="Send message"
                      className="shrink-0 gap-2 bg-white text-black hover:bg-red-500 hover:text-white"
                    >
                      Send
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </Card>

          {/* ==================================================
              SIDEBAR
          ================================================== */}

          <aside className="space-y-5">
            {/* Suggestions */}

            <Card className="border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                  <MessageSquare className="h-4 w-4 text-red-400" />
                </div>

                <div>
                  <p className="text-sm font-medium text-white">Try asking</p>

                  <p className="text-xs text-white/35">
                    Start with a suggested question.
                  </p>
                </div>
              </div>

              <Separator className="my-5 bg-white/10" />

              <div className="space-y-2">
                {suggestions.map((suggestion) => {
                  const Icon = suggestion.icon;

                  return (
                    <button
                      key={suggestion.title}
                      type="button"
                      onClick={() => handleSuggestion(suggestion.prompt)}
                      disabled={isThinking}
                      className="group w-full rounded-lg border border-white/10 bg-white/[0.02] p-3 text-left text-white transition hover:border-red-500/30 hover:bg-red-500/[0.05] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-black/30 transition group-hover:border-red-500/20 group-hover:bg-red-500/10">
                          <Icon className="h-3.5 w-3.5 text-white/50 transition group-hover:text-red-400" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-medium">
                            {suggestion.title}
                          </p>

                          <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-white/35">
                            {suggestion.prompt}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Capabilities */}

            <Card className="border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                  <Sparkles className="h-4 w-4 text-red-400" />
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    What I can help with
                  </p>

                  <p className="text-xs text-white/35">
                    Vehicle-focused assistance.
                  </p>
                </div>
              </div>

              <Separator className="my-5 bg-white/10" />

              <div className="space-y-5">
                <Capability
                  icon={<CarFront className="h-4 w-4" />}
                  title="Vehicle selection"
                  description="Compare vehicles and find suitable options."
                />

                <Capability
                  icon={<Gauge className="h-4 w-4" />}
                  title="Price analysis"
                  description="Understand pricing and market value."
                />

                <Capability
                  icon={<Wrench className="h-4 w-4" />}
                  title="Maintenance"
                  description="Learn about servicing and common issues."
                />

                <Capability
                  icon={<ShieldCheck className="h-4 w-4" />}
                  title="Buying guidance"
                  description="Identify important checks before buying."
                />
              </div>
            </Card>

            {/* Information */}

            <div className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-4">
              <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-white/35" />

              <div>
                <p className="text-sm font-medium">AI-generated information</p>

                <p className="mt-1 text-xs leading-5 text-white/35">
                  AI responses are intended as guidance and should be verified
                  against reliable vehicle information before making purchasing
                  or maintenance decisions.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ======================================================
          HOW IT WORKS
      ====================================================== */}

      <section className="relative border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-red-500" />

              <span className="text-[10px] uppercase tracking-[0.3em] text-red-400">
                AI Assistant
              </span>
            </div>

            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Ask. Analyse. <span className="text-white/35">Understand.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-6 text-white/40">
              Use Auto-Vision intelligence to understand vehicle information and
              make more informed decisions.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <ProcessCard
              number="01"
              icon={<MessageSquare className="h-5 w-5" />}
              title="Ask your question"
              description="Describe the vehicle, problem or buying decision you want help with."
            />

            <ProcessCard
              number="02"
              icon={<Sparkles className="h-5 w-5" />}
              title="AI analysis"
              description="Auto-Vision processes your question and uses available vehicle intelligence to formulate an answer."
            />

            <ProcessCard
              number="03"
              icon={<ArrowRight className="h-5 w-5" />}
              title="Get an answer"
              description="Receive a concise, vehicle-focused response that helps you make a better decision."
            />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

/* ============================================================
   CHAT MESSAGE
============================================================ */

function ChatMessageItem({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
          <Bot className="h-4 w-4 text-red-400" />
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-[75%] ${isUser ? "order-first" : ""}`}
      >
        <div
          className={
            isUser
              ? "rounded-2xl rounded-tr-md bg-red-500 px-4 py-3 text-sm leading-6 text-white shadow-lg shadow-red-950/20"
              : "rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.045] px-4 py-3 text-sm leading-6 text-white/80"
          }
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>

        <div
          className={`mt-1.5 flex items-center gap-1.5 text-[10px] text-white/25 ${
            isUser ? "justify-end" : "justify-start"
          }`}
        >
          {isUser ? (
            <>
              You
              <User className="h-3 w-3" />
            </>
          ) : (
            <>
              <Bot className="h-3 w-3 text-red-400" />
              Auto-Vision AI
            </>
          )}
        </div>
      </div>

      {isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05]">
          <User className="h-4 w-4 text-white/60" />
        </div>
      )}
    </div>
  );
}

/* ============================================================
   THINKING MESSAGE
============================================================ */

function ThinkingMessage() {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
        <Bot className="h-4 w-4 text-red-400" />
      </div>

      <div>
        <div className="rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.045] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />

            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500 [animation-delay:150ms]" />

            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500 [animation-delay:300ms]" />
          </div>
        </div>

        <p className="mt-1.5 text-[10px] text-white/25">
          Auto-Vision AI is thinking...
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   CAPABILITY
============================================================ */

function Capability({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-white/50 transition group-hover:border-red-500/20 group-hover:bg-red-500/10 group-hover:text-red-400">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium">{title}</p>

        <p className="mt-1 text-[11px] leading-5 text-white/35">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   PROCESS CARD
============================================================ */

type ProcessCardProps = {
  number: string;
  icon: ReactNode;
  title: string;
  description: string;
};

function ProcessCard({ number, icon, title, description }: ProcessCardProps) {
  return (
    <Card className="group border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-red-500/30 hover:bg-white/[0.05]">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 transition group-hover:bg-red-500/15">
          {icon}
        </div>

        <span className="text-xs font-medium tracking-[0.2em] text-white/25">
          {number}
        </span>
      </div>

      <h3 className="mt-6 text-lg font-semibold text-white">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-white/40">{description}</p>
    </Card>
  );
}
