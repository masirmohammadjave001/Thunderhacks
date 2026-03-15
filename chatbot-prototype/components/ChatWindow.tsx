// ============================================================
// components/ChatWindow.tsx
// Scrollable messages area + quick prompts + input.
// ============================================================

"use client";
import React, { useEffect, useRef, useState } from "react";
import { ChatMessage, DocumentState } from "../types/chatbot";
import MessageBubble from "./MessageBubble";
import QuickPrompts from "./QuickPrompts";

interface Props {
  messages: ChatMessage[];
  isLoading: boolean;
  isPersonalized: boolean;
  documentState: DocumentState;
  quickPrompts: string[];
  onSend: (text: string) => void;
}

export default function ChatWindow({
  messages,
  isLoading,
  isPersonalized: _isPersonalized,
  documentState,
  quickPrompts,
  onSend,
}: Props) {
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  function handleSend() {
    const text = inputText.trim();
    if (!text) return;
    setInputText("");
    onSend(text);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // Build loaded document chips
  const docChips: string[] = [];
  if (documentState.transcript) docChips.push("📄 Transcript");
  if (documentState.financialAid) docChips.push("💰 Financial Aid");

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Loaded documents strip */}
      {docChips.length > 0 && (
        <div
          style={{
            background: "#F0FDF4",
            borderBottom: "1px solid #BBF7D0",
            padding: "5px 12px",
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 10, color: "#065F46", fontWeight: 600, marginRight: 2 }}>LOADED:</span>
          {docChips.map((chip) => (
            <span
              key={chip}
              style={{
                background: "#DCFCE7",
                border: "1px solid #86EFAC",
                borderRadius: 20,
                padding: "1px 8px",
                fontSize: 10,
                color: "#166534",
                fontWeight: 500,
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 12px 0" }}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div style={{ display: "flex", gap: 4, padding: "8px 0", alignItems: "center" }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#9CA3AF",
                  animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <QuickPrompts prompts={quickPrompts} onSelect={(p) => { setInputText(""); onSend(p); }} />

      {/* Input */}
      <div
        style={{
          padding: "10px 12px",
          borderTop: "1px solid #E5E7EB",
          display: "flex",
          gap: 8,
          background: "#fff",
          flexShrink: 0,
        }}
      >
        <input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about scholarships, courses, transcript, advising..."
          style={{
            flex: 1,
            border: "1px solid #D1D5DB",
            borderRadius: 10,
            padding: "9px 12px",
            fontSize: 13,
            outline: "none",
            color: "#111827",
          }}
        />
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          style={{
            background: inputText.trim() ? "#1E40AF" : "#E5E7EB",
            color: inputText.trim() ? "#fff" : "#9CA3AF",
            border: "none",
            borderRadius: 10,
            padding: "9px 14px",
            cursor: inputText.trim() ? "pointer" : "default",
            fontWeight: 600,
            fontSize: 13,
            transition: "background 0.15s",
            flexShrink: 0,
          }}
        >
          Send
        </button>
      </div>

      {/* Bounce keyframes */}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
