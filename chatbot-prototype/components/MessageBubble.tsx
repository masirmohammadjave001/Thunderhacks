// ============================================================
// components/MessageBubble.tsx
// Renders a single chat message.
// - "user" messages: right-aligned blue bubble
// - "assistant" messages: left-aligned, split into 4 colored cards
// - "system" messages: centered notification pill
// ============================================================

"use client";
import React from "react";
import { ChatMessage } from "../types/chatbot";

interface Props {
  message: ChatMessage;
}

const SECTION_COLORS: Record<string, { bg: string; border: string; label: string; labelColor: string }> = {
  ANSWER:   { bg: "#EFF6FF", border: "#3B82F6", label: "Answer",                     labelColor: "#1D4ED8" },
  DOCUMENT: { bg: "#FFF7ED", border: "#F97316", label: "Proof from your document",   labelColor: "#C2410C" },
  KNOWLEDGE:{ bg: "#F0FDF4", border: "#22C55E", label: "Proof from Algoma source",  labelColor: "#15803D" },
  NEXTSTEP: { bg: "#FFFBEB", border: "#F59E0B", label: "Next step",                 labelColor: "#B45309" },
};

function parseAssistantSections(content: string): { tag: string; text: string }[] {
  const tagPattern = /\[(ANSWER|KNOWLEDGE|DOCUMENT|NEXTSTEP)\]/g;
  const parts: { tag: string; text: string }[] = [];
  let lastIndex = 0;
  let lastTag = "";
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(content)) !== null) {
    if (lastTag && match.index > lastIndex) {
      parts.push({ tag: lastTag, text: content.slice(lastIndex, match.index).trim() });
    }
    lastTag = match[1];
    lastIndex = match.index + match[0].length;
  }
  if (lastTag) parts.push({ tag: lastTag, text: content.slice(lastIndex).trim() });
  if (parts.length === 0) parts.push({ tag: "ANSWER", text: content.trim() });
  return parts;
}

function isDocumentSectionPersonalized(text: string): boolean {
  return !text.startsWith("No personal transcript or financial aid profile");
}

export default function MessageBubble({ message }: Props) {
  const { role, content, mode } = message;

  // ── System pill ──────────────────────────────────────────
  if (role === "system") {
    return (
      <div style={{ display: "flex", justifyContent: "center", margin: "6px 0" }}>
        <div
          style={{
            background: "#F0FDF4",
            border: "1px solid #86EFAC",
            borderRadius: 20,
            padding: "4px 14px",
            fontSize: 12,
            color: "#15803D",
            fontWeight: 500,
            textAlign: "center",
            maxWidth: "90%",
          }}
        >
          {content}
        </div>
      </div>
    );
  }

  // ── User bubble ──────────────────────────────────────────
  if (role === "user") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <div
          style={{
            background: "#1E40AF",
            color: "#fff",
            padding: "10px 14px",
            borderRadius: "18px 18px 4px 18px",
            maxWidth: "78%",
            fontSize: 14,
            lineHeight: 1.5,
            wordBreak: "break-word",
          }}
        >
          {content}
        </div>
      </div>
    );
  }

  // ── Assistant cards ──────────────────────────────────────
  const sections = parseAssistantSections(content);
  const isPersonalized = mode === "personalized";

  return (
    <div style={{ marginBottom: 14 }}>
      {/* Mode indicator chip */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
        <div
          style={{
            background: isPersonalized ? "#D1FAE5" : "#DBEAFE",
            color: isPersonalized ? "#065F46" : "#1E3A8A",
            border: `1px solid ${isPersonalized ? "#6EE7B7" : "#93C5FD"}`,
            borderRadius: 20,
            padding: "1px 8px",
            fontSize: 10,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {isPersonalized ? "● Personalized" : "○ General"}
        </div>
        <span style={{ fontSize: 11, color: "#9CA3AF" }}>Algoma Advisor</span>
      </div>

      {/* Section cards */}
      {sections.map(({ tag, text }) => {
        const style = SECTION_COLORS[tag] ?? SECTION_COLORS.ANSWER;
        // For the DOCUMENT section use grey if general mode
        const docIsPersonalized = tag === "DOCUMENT" ? isDocumentSectionPersonalized(text) : true;
        const cardBg = tag === "DOCUMENT" && !docIsPersonalized ? "#F9FAFB" : style.bg;
        const cardBorder = tag === "DOCUMENT" && !docIsPersonalized ? "#D1D5DB" : style.border;
        const labelColor = tag === "DOCUMENT" && !docIsPersonalized ? "#6B7280" : style.labelColor;

        return (
          <div
            key={tag}
            style={{
              background: cardBg,
              borderLeft: `3px solid ${cardBorder}`,
              borderRadius: "0 8px 8px 0",
              padding: "8px 12px",
              marginBottom: 6,
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, color: labelColor, textTransform: "uppercase", marginBottom: 4, letterSpacing: "0.05em" }}>
              {style.label}
            </div>
            <div style={{ fontSize: 13, color: "#1F2937", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {text}
            </div>
          </div>
        );
      })}
    </div>
  );
}
