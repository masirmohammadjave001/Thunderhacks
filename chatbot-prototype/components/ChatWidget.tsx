// ============================================================
// components/ChatWidget.tsx
// Floating button + chat popup container.
// Accepts documentState from parent (demo page).
// Injects system messages when documents change.
// ============================================================

"use client";
import React, { useState, useEffect, useRef, useImperativeHandle } from "react";
import {
  ChatMessage,
  DocumentState,
  hasAnyDocument,
  getStudentName,
} from "../types/chatbot";
import {
  createUserMessage,
  createSystemMessage,
  getGreetingMessage,
  getQuickPrompts,
} from "../lib/chatbot";
import ChatHeader from "./ChatHeader";
import ChatWindow from "./ChatWindow";

interface Props {
  documentState: DocumentState;
  onDebugUpdate?: (payload: DebugEventPayload) => void;
}

export interface ChatWidgetHandle {
  sendExternalMessage: (text: string) => void;
  open: () => void;
}

export interface DebugEventPayload {
  question: string;
  mode: string;
  timestamp: Date;
}

const ChatWidget = React.forwardRef<ChatWidgetHandle, Props>(function ChatWidget(
  { documentState, onDebugUpdate: _onDebugUpdate },
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([getGreetingMessage()]);
  const [isLoading, setIsLoading] = useState(false);
  const prevDocsRef = useRef<DocumentState>({ transcript: null, financialAid: null });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [accountContext, setAccountContext] = useState<Record<string, any> | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const accountContextRef = useRef<Record<string, any> | null>(null);

  // Fetch account context once on mount (isolated per userId)
  useEffect(() => {
    const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
    if (!userId) return;
    fetch('/api/chat/context', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
      .then(r => r.json())
      .then(data => {
        if (data && !data.error) {
          setAccountContext(data);
          accountContextRef.current = data;
        }
      })
      .catch(() => null);
  }, []);

  // Inject system messages when documents change
  useEffect(() => {
    const prev = prevDocsRef.current;
    const sysMessages: ChatMessage[] = [];

    if (!prev.transcript && documentState.transcript) {
      sysMessages.push(
        createSystemMessage(
          `📄 Transcript loaded for ${documentState.transcript.studentName}. Personalized course and scholarship answers are now active.`
        )
      );
    }
    if (prev.transcript && !documentState.transcript) {
      sysMessages.push(createSystemMessage("📄 Transcript removed. Answers will use general Algoma guidance."));
    }
    if (!prev.financialAid && documentState.financialAid) {
      sysMessages.push(
        createSystemMessage(
          `💰 Financial Aid Profile loaded for ${documentState.financialAid.studentName}. Scholarship and bursary guidance can now be personalized.`
        )
      );
    }
    if (prev.financialAid && !documentState.financialAid) {
      sysMessages.push(createSystemMessage("💰 Financial Aid Profile removed. Aid answers will use general guidance."));
    }

    if (sysMessages.length > 0) {
      setMessages((prev) => [...prev, ...sysMessages]);
      setIsOpen(true); // open widget to show the notification
    }

    prevDocsRef.current = documentState;
  }, [documentState]);

  async function sendMessage(text: string) {
    if (!text.trim()) return;
    const userMsg = createUserMessage(text);
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    // Build conversation history for context (exclude system messages)
    const history = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          history,
          accountContext: accountContextRef.current ?? accountContext ?? undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const { content, mode } = await res.json();
      let msgId = 1;
      const reply: ChatMessage = {
        id: `msg-${Date.now()}-${msgId++}`,
        role: "assistant",
        content,
        timestamp: new Date(),
        mode: mode as "general" | "personalized",
      };
      setMessages((prev) => [...prev, reply]);
    } catch (error) {
      const errorMsg = createSystemMessage(
        `⚠ ${error instanceof Error ? error.message : "Could not reach the AI. Please try again."}`
      );
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }

  useImperativeHandle(ref, () => ({
    sendExternalMessage: (text: string) => {
      if (!text.trim()) return;
      setIsOpen(true);
      sendMessage(text);
    },
    open: () => setIsOpen(true),
  }));

  const isPersonalized = hasAnyDocument(documentState);
  const studentName = getStudentName(documentState);

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 1000 }}>
      {/* Chat popup */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            bottom: 72,
            right: 0,
            width: 380,
            height: 580,
            background: "#fff",
            borderRadius: 16,
            boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            border: "1px solid #E5E7EB",
          }}
        >
          <ChatHeader
            isPersonalized={isPersonalized}
            studentName={studentName}
            onClose={() => setIsOpen(false)}
          />
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            isPersonalized={isPersonalized}
            documentState={documentState}
            quickPrompts={getQuickPrompts()}
            onSend={sendMessage}
          />
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: isPersonalized
            ? "linear-gradient(135deg, #059669, #0D9488)"
            : "linear-gradient(135deg, #1E40AF, #3B82F6)",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 16px rgba(0,0,0,0.22)",
          transition: "transform 0.15s",
          fontSize: 24,
        }}
        title={isOpen ? "Close chat" : "Open Algoma Advisor"}
      >
        {isOpen ? "✕" : "🎓"}
      </button>
    </div>
  );
});

export default ChatWidget;
