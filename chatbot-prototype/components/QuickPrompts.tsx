// ============================================================
// components/QuickPrompts.tsx
// Horizontally scrollable row of quick-suggestion chips.
// Clicking a chip sends that question immediately.
// ============================================================

import React from "react";

interface QuickPromptsProps {
  prompts: string[];
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

const QuickPrompts: React.FC<QuickPromptsProps> = ({
  prompts,
  onSelect,
  disabled = false,
}) => {
  return (
    <div
      style={{
        padding: "8px 12px 4px",
        overflowX: "auto",
        display: "flex",
        gap: "6px",
        scrollbarWidth: "none", // Firefox
        msOverflowStyle: "none", // IE/Edge
        WebkitOverflowScrolling: "touch",
        flexWrap: "nowrap",
      }}
      // Hide webkit scrollbar via inline style isn't possible — handled in global or component style
    >
      {prompts.map((prompt, idx) => (
        <button
          key={idx}
          onClick={() => !disabled && onSelect(prompt)}
          disabled={disabled}
          title={prompt}
          style={{
            flexShrink: 0,
            backgroundColor: disabled ? "#e8edf3" : "#eef3fa",
            border: "1px solid",
            borderColor: disabled ? "#d0d8e4" : "#b8cde8",
            borderRadius: "20px",
            padding: "5px 12px",
            fontSize: "11.5px",
            color: disabled ? "#a0adb8" : "#1a3a5c",
            cursor: disabled ? "not-allowed" : "pointer",
            whiteSpace: "nowrap",
            fontWeight: 500,
            transition: "all 0.15s ease",
            lineHeight: "1.3",
            maxWidth: "200px",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          onMouseEnter={(e) => {
            if (!disabled) {
              e.currentTarget.style.backgroundColor = "#dbe8f7";
              e.currentTarget.style.borderColor = "#4a90d9";
              e.currentTarget.style.color = "#0f2744";
            }
          }}
          onMouseLeave={(e) => {
            if (!disabled) {
              e.currentTarget.style.backgroundColor = "#eef3fa";
              e.currentTarget.style.borderColor = "#b8cde8";
              e.currentTarget.style.color = "#1a3a5c";
            }
          }}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

export default QuickPrompts;
