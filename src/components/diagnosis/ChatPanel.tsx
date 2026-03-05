"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Send, Loader2, ImagePlus, X, Microscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "@/types/diagnosis";

interface ChatPanelProps {
  protocolText: string;
  experimentSummary: string;
  diagnosisSummary: string;
  initialQuestions: string[];
  skillText?: string;
}

export function ChatPanel({
  protocolText,
  experimentSummary,
  diagnosisSummary,
  initialQuestions,
  skillText,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Seed the chat with follow-up questions from the diagnosis
  useEffect(() => {
    if (initialQuestions.length > 0 && messages.length === 0) {
      const questionsText = initialQuestions
        .map((q, i) => `${i + 1}. ${q}`)
        .join("\n");
      setMessages([
        {
          role: "assistant",
          content: `I've reviewed your protocol and data. Here are some things I'd like to know to help narrow down the problem:\n\n${questionsText}\n\nFeel free to answer any of these, share more data (photos welcome!), or ask me anything about your results.`,
        },
      ]);
    }
  }, [initialQuestions, messages.length]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPendingImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset input so the same file can be selected again
    e.target.value = "";
  }, []);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text && pendingImages.length === 0) return;
    if (streaming) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: text,
      images: pendingImages.length > 0 ? [...pendingImages] : undefined,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setPendingImages([]);
    setStreaming(true);

    try {
      const res = await fetch("/api/how-did-it-go/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolText,
          experimentSummary,
          diagnosisSummary,
          messages: newMessages,
          skillText: skillText || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Chat failed" }));
        throw new Error(err.error || "Chat failed");
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      // Add placeholder assistant message
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: assistantText };
          return updated;
        });
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Sorry, something went wrong: ${err instanceof Error ? err.message : "Unknown error"}. Please try again.`,
        },
      ]);
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200 bg-white">
        <Microscope className="w-4 h-4 text-amber-600" />
        <h3 className="text-sm font-semibold text-slate-800">Debugging Chat</h3>
        <span className="text-xs text-slate-400 ml-auto">Share images, ask questions</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              {/* Show attached images */}
              {msg.images?.map((img, j) => (
                <img
                  key={j}
                  src={img}
                  alt="Attached"
                  className="max-w-full max-h-48 rounded-lg mb-2"
                />
              ))}
              {msg.role === "assistant" ? (
                <div className="prose prose-sm max-w-none prose-slate">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content || "..."}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              )}
            </div>
          </div>
        ))}
        {streaming && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-2xl px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            </div>
          </div>
        )}
      </div>

      {/* Pending image previews */}
      {pendingImages.length > 0 && (
        <div className="px-4 py-2 border-t border-slate-100 flex gap-2 overflow-x-auto">
          {pendingImages.map((img, i) => (
            <div key={i} className="relative flex-shrink-0">
              <img src={img} alt="" className="h-16 rounded-lg" />
              <button
                onClick={() => setPendingImages((prev) => prev.filter((_, j) => j !== i))}
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white">
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleImageUpload}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Attach image (gel, blot, plate, etc.)"
          >
            <ImagePlus className="w-5 h-5" />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Describe what happened, share a gel photo, ask a question..."
            rows={1}
            className="flex-1 resize-none border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            style={{ minHeight: "40px", maxHeight: "120px" }}
          />
          <Button
            size="sm"
            onClick={sendMessage}
            disabled={streaming || (!input.trim() && pendingImages.length === 0)}
          >
            {streaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
