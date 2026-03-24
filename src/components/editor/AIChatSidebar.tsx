import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { extractInsertBlocks } from "../../lib/utils";
import LoadingSpinner from "../shared/LoadingSpinner";

interface AIChatSidebarProps {
  documentId: Id<"documents">;
  onInsertText: (text: string) => void;
}

export default function AIChatSidebar({
  documentId,
  onInsertText,
}: AIChatSidebarProps) {
  const messages = useQuery(api.chat.listByDocument, { documentId });
  const document = useQuery(api.documents.get, { documentId });
  const knowledge = useQuery(api.knowledge.listByDocument, { documentId });
  const sendMessage = useMutation(api.chat.sendMessage);
  const clearChat = useMutation(api.chat.clearChat);
  const generateResponse = useAction(api.aiActions.generateResponse);

  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isGenerating) return;

    setInput("");
    setIsGenerating(true);

    try {
      await sendMessage({ documentId, content: text });

      const knowledgeContext =
        knowledge
          ?.map((k) => `### ${k.title}\n${k.content}`)
          .join("\n\n") ?? "";

      const chatHistory =
        messages?.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })) ?? [];

      await generateResponse({
        documentId,
        userMessage: text,
        documentContent: document?.content ?? "",
        knowledgeContext,
        chatHistory,
      });
    } catch (error) {
      console.error("AI generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <h2 className="text-sm font-semibold text-slate-700">AI Assistant</h2>
        {messages && messages.length > 0 && (
          <button
            onClick={() => clearChat({ documentId })}
            className="text-xs text-slate-400 hover:text-slate-600 transition"
          >
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages === undefined ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size="sm" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10">
            <svg
              className="h-10 w-10 text-slate-300 mx-auto mb-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
              />
            </svg>
            <p className="text-sm text-slate-500 mb-1">AI Assistant</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ask me to write, edit, or improve your document. I'll use your
              added knowledge as context.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg._id}
              role={msg.role}
              content={msg.content}
              isStreaming={msg.isStreaming}
              onInsertText={onInsertText}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-100 p-4 bg-white">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the AI to write or edit..."
            rows={2}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 focus:outline-none resize-none"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            className="shrink-0 rounded-lg bg-primary-600 p-2.5 text-white transition hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <LoadingSpinner size="sm" />
            ) : (
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatMessage({
  role,
  content,
  isStreaming,
  onInsertText,
}: {
  role: "user" | "assistant";
  content: string;
  isStreaming: boolean;
  onInsertText: (text: string) => void;
}) {
  const insertBlocks = role === "assistant" ? extractInsertBlocks(content) : [];
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-primary-600 text-white rounded-br-md"
            : "bg-white border border-slate-200 text-slate-700 rounded-bl-md shadow-sm"
        }`}
      >
        {isStreaming && !content ? (
          <div className="flex items-center gap-1.5 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        ) : (
          <>
            <div className="whitespace-pre-wrap">{renderContent(content)}</div>
            {isStreaming && (
              <span className="inline-block w-1.5 h-4 bg-slate-400 animate-pulse ml-0.5 align-text-bottom" />
            )}
          </>
        )}

        {/* Insert buttons for AI responses with insert blocks */}
        {!isUser && insertBlocks.length > 0 && !isStreaming && (
          <div className="mt-2 pt-2 border-t border-slate-100 space-y-1.5">
            {insertBlocks.map((block, i) => (
              <button
                key={i}
                onClick={() => onInsertText(block)}
                className="flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 font-medium transition"
              >
                <svg
                  className="h-3 w-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Insert into document{insertBlocks.length > 1 ? ` (${i + 1})` : ""}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function renderContent(content: string): React.ReactNode {
  const parts = content.split(/(```insert\n[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```insert\n")) {
      const code = part.replace(/```insert\n/, "").replace(/```$/, "");
      return (
        <div key={i} className="my-2 rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs font-mono whitespace-pre-wrap text-slate-700">
          {code}
        </div>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
