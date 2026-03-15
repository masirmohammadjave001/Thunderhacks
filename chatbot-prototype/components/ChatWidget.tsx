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
  IntentResult,
  ChatMode,
  EvidenceResult,
} from "../types/chatbot";
import {
  processQuestionDetailed,
  createUserMessage,
  createSystemMessage,
  getGreetingMessage,
  getQuickPrompts,
  ProcessedQuestionResult,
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
  intentResult: IntentResult;
  pdfEvidence: EvidenceResult[];
  algomaEvidence: EvidenceResult[];
  mode: ChatMode;
  timestamp: Date;
}

const ChatWidget = React.forwardRef<ChatWidgetHandle, Props>(function ChatWidget(
  { documentState, onDebugUpdate },
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([getGreetingMessage()]);
  const [isLoading, setIsLoading] = useState(false);
  const prevDocsRef = useRef<DocumentState>({ transcript: null, financialAid: null });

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

  function handleProcessed(resultText: string, result: ProcessedQuestionResult) {
    onDebugUpdate?.({
      question: resultText,
      intentResult: result.intentResult,
      pdfEvidence: result.pdfEvidence,
      algomaEvidence: result.algomaEvidence,
      mode: result.mode,
      timestamp: new Date(),
    });
  }

  function sendMessage(text: string) {
    console.log("[ChatWidget:sendMessage]", text.substring(0, 50));
    if (!text.trim()) return;
    const userMsg = createUserMessage(text);
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setTimeout(() => {
      try {
        console.log("[ChatWidget:processing] Starting processQuestionDetailed");
        const result = processQuestionDetailed(text, documentState);
        console.log("[ChatWidget:processing] Got result, intent:", result.intentResult.intent);
        setMessages((prev) => [...prev, result.reply]);
        setIsLoading(false);
        handleProcessed(text, result);
      } catch (error) {
        console.error("Error processing question:", error);
        const errorMsg = createSystemMessage(
          `⚠ Error processing your question: ${error instanceof Error ? error.message : String(error)}`
        );
        setMessages((prev) => [...prev, errorMsg]);
        setIsLoading(false);
      }
    }, 600);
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
