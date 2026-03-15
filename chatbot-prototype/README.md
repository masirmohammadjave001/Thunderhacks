# Algoma Student Advisor — Chatbot Prototype

**Layer 2 · Unified Student Intelligence Platform · Hackathon Prototype**

> ⚠️ This is a fully isolated prototype. It does **not** modify, integrate with, or depend on the main project. All data is mock/simulated only.

---

## What This Is

A floating AI-style chatbot widget that acts as an evidence-backed Algoma University student advisor. It answers student support questions using:

- A mock Algoma University knowledge base
- Optional mock student transcript/profile context for personalized responses

---

## Folder Structure

```
chatbot-prototype/
├── types/
│   └── chatbot.ts              # All TypeScript type definitions
├── data/
│   ├── algomaKnowledge.ts      # Mock Algoma knowledge base (17 entries)
│   ├── sampleTranscript.ts     # Mock student transcript (Alex Rivera)
│   └── sampleStudentProfile.ts # Mock student profile derived from transcript
├── lib/
│   ├── intentClassifier.ts     # Keyword-based intent detection
│   ├── knowledgeBaseSearch.ts  # Relevance search over knowledge base
│   ├── responseBuilder.ts      # Grounded, structured answer assembly
│   └── chatbot.ts              # Main orchestration layer
├── components/
│   ├── ChatWidget.tsx          # Top-level floating button + popup (embed this)
│   ├── ChatWindow.tsx          # Full popup window with messages + input
│   ├── ChatHeader.tsx          # Popup header bar
│   ├── MessageBubble.tsx       # Individual chat message bubble
│   └── QuickPrompts.tsx        # Quick-select prompt chips
└── demo/
    └── ChatbotDemoPage.tsx     # Standalone demo page with mode toggle
```

---

## How to Run (Next.js — Recommended)

This prototype is written in React + TypeScript and is designed to drop into a Next.js project without modifying existing code.

### Step 1 — Copy the folder

The `chatbot-prototype/` folder is already in the repo root. No changes needed.

### Step 2 — Add a demo route (isolated, does not affect other pages)

Create a new file at:

```
app/chatbot-demo/page.tsx
```

With this content:

```tsx
"use client";
import ChatbotDemoPage from "../../chatbot-prototype/demo/ChatbotDemoPage";
export default ChatbotDemoPage;
```

### Step 3 — Run the dev server

```bash
npm run dev
```

Then open: **http://localhost:3000/chatbot-demo**

> No other pages are touched. The main app continues working exactly as before.

---

## How to Run (Standalone React)

If you want to test it completely outside of the main project:

```bash
# Create a fresh CRA or Vite project elsewhere
npx create-next-app@latest algoma-chatbot-test --typescript
cd algoma-chatbot-test

# Copy the prototype folder in
cp -r /path/to/chatbot-prototype ./chatbot-prototype

# Add a page
# app/page.tsx → import ChatbotDemoPage from "../chatbot-prototype/demo/ChatbotDemoPage"; export default ChatbotDemoPage;

npm run dev
```

---

## How the Chatbot Works

### Response Modes

| Mode | Condition | Source |
|------|-----------|--------|
| **General** | No profile loaded | Algoma knowledge base only |
| **Personalized** | Student profile loaded | Knowledge base + student context |

### Response Format (every answer)

```
Answer:
[Main answer, personalized if profile loaded]

Based on Algoma info:
[Matched knowledge base entries with source labels]

Based on your document:
[Student profile context, or "no document loaded" message]

Next step:
[Actionable guidance]
```

### Intent Categories

| Intent | Examples |
|--------|---------|
| `scholarship` | "What awards am I eligible for?" |
| `financial_aid` | "How do I apply for OSAP?" |
| `courses` | "What courses should I take next?" |
| `prerequisites` | "Do I need anything before COSC 3000?" |
| `registrar` | "How do I get my transcript?" |
| `advising` | "How do I book an advising appointment?" |
| `documents` | "How do I upload my document?" |
| `unknown` | Out-of-scope questions (politely refused) |

---

## Demo Modes

The demo page has two toggle buttons:

- **🌐 General Mode** — No profile, answers from knowledge base only
- **👤 Personalized Mode** — Loads mock profile for Alex Rivera (Year 2 CS, GPA 3.6, financial need flag)

Try switching modes and asking the same question to see the difference.

---

## Suggested Demo Questions

**General mode:**
- "What scholarships are available at Algoma?"
- "How do I apply for OSAP?"
- "What is a continuing scholarship?"

**Personalized mode (Alex Rivera):**
- "What scholarships might I qualify for based on my GPA?"
- "Based on my transcript, what courses could I take next?"
- "Do I appear eligible for financial aid?"
- "Am I eligible for a continuing scholarship?"

---

## What's Mock / What's Real

| Component | Status |
|-----------|--------|
| Knowledge base | ✅ Mock structured data |
| Student transcript | ✅ Mock data (Alex Rivera) |
| Intent classification | ✅ Keyword-based (real logic) |
| Response generation | ✅ Rule-based grounded answers |
| AI/LLM | ❌ Not connected (swap-ready) |
| Database | ❌ Not connected |
| Web scraping | ❌ Not implemented |
| Real OCR/upload | ❌ Not implemented |
| Authentication | ❌ Not included |

---

## Integration Notes (For Later)

When ready to integrate into the main project:

1. Move `chatbot-prototype/` into the shared components or features directory
2. Replace `lib/chatbot.ts` `processQuestion()` with a real API call or LLM integration
3. Replace `data/algomaKnowledge.ts` entries with real scraped/curated content
4. Replace `data/sampleStudentProfile.ts` with real student data from auth session
5. Swap `ChatWidget` into the main layout at `app/layout.tsx`

---

*Prototype built for Thunderhacks hackathon. Not official Algoma University advice.*
