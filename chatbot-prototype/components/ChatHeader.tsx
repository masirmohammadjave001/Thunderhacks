// ============================================================
// components/ChatHeader.tsx
// Popup header with mode badge and close button.
// ============================================================

"use client";
import React from "react";

interface Props {
  isPersonalized: boolean;
  studentName: string | null;
  onClose: () => void;
}

export default function ChatHeader({ isPersonalized, studentName, onClose }: Props) {
  return (
    <div
      style={{
        background: isPersonalized
          ? "linear-gradient(135deg, #059669, #0D9488)"
          : "linear-gradient(135deg, #1E40AF, #3B82F6)",
        padding: "14px 16px 10px",
        color: "#fff",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Algoma Advisor</div>
          <div style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
            {isPersonalized
              ? `Personalized mode · ${studentName ?? "Student"}`
              : "General mode · Algoma knowledge only"}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: "rgba(255,255,255,0.2)",
            border: "none",
            borderRadius: 8,
            color: "#fff",
            cursor: "pointer",
            fontSize: 14,
            padding: "4px 8px",
          }}
        >
          ✕
        </button>
      </div>

      {/* Mode badge */}
      <div style={{ marginTop: 8 }}>
        <span
          style={{
            background: isPersonalized ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.2)",
            border: "1px solid rgba(255,255,255,0.4)",
            borderRadius: 20,
            padding: "2px 10px",
            fontSize: 10,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {isPersonalized ? "● Personalized Mode" : "○ General Mode"}
        </span>
        <div style={{ fontSize: 10, opacity: 0.75, marginTop: 4 }}>
          {isPersonalized
            ? "Using Algoma knowledge + your loaded student documents"
            : "Answering from Algoma support knowledge only"}
        </div>
      </div>
    </div>
  );
}
