// ============================================================
// demo/ChatbotDemoPage.tsx
// Standalone demo page. Never integrated into the main app.
// Left panel: document upload simulator.
// Right side: chat widget (floating).
// ============================================================

"use client";
import React, { useMemo, useRef, useState } from "react";
import { DocumentState, EvidenceResult, hasAnyDocument } from "../types/chatbot";
import { sampleStudentProfile } from "../data/sampleStudentProfile";
import { sampleFinancialAidProfile } from "../data/sampleFinancialAidProfile";
import { sampleTranscript } from "../data/sampleTranscript";
import ChatWidget, { ChatWidgetHandle, DebugEventPayload } from "../components/ChatWidget";
import { getQuickPrompts } from "../lib/chatbot";

const EMPTY_DOCS: DocumentState = { transcript: null, financialAid: null };

type DebugPanelState = {
  lastQuestion: string;
  intentLabel: string;
  confidence: string;
  matchedKeywords: string[];
  pdfEvidence: EvidenceResult[];
  algomaEvidence: EvidenceResult[];
  mode: "general" | "personalized";
  timestamp: Date | null;
};

const QUICK_TESTS: string[] = [
  "Which scholarships do I qualify for?",
  "What courses can I take next semester?",
  "How do I request an official transcript?",
  "Does my OSAP cover tuition this term?",
  "Am I eligible for a continuing award?",
  ...getQuickPrompts(),
];

export default function ChatbotDemoPage() {
  const [docs, setDocs] = useState<DocumentState>(EMPTY_DOCS);
  const [debug, setDebug] = useState<DebugPanelState>({
    lastQuestion: "",
    intentLabel: "unknown",
    confidence: "—",
    matchedKeywords: [],
    pdfEvidence: [],
    algomaEvidence: [],
    mode: "general",
    timestamp: null,
  });

  const widgetRef = useRef<ChatWidgetHandle>(null);
  const anyLoaded = hasAnyDocument(docs);

  function loadTranscript() {
    setDocs((d) => ({ ...d, transcript: sampleStudentProfile }));
  }
  function loadFinancialAid() {
    setDocs((d) => ({ ...d, financialAid: sampleFinancialAidProfile }));
  }
  function clearAll() {
    setDocs(EMPTY_DOCS);
  }

  function setGeneralMode() {
    clearAll();
    widgetRef.current?.open();
  }

  function handleDebugUpdate(payload: DebugEventPayload) {
    setDebug({
      lastQuestion: payload.question,
      intentLabel: payload.intentResult.intent,
      confidence: payload.intentResult.confidence,
      matchedKeywords: payload.intentResult.matchedKeywords,
      pdfEvidence: payload.pdfEvidence,
      algomaEvidence: payload.algomaEvidence,
      mode: payload.mode,
      timestamp: payload.timestamp,
    });
  }

  function sendPrompt(prompt: string) {
    widgetRef.current?.sendExternalMessage(prompt);
  }

  const transcriptCourses = useMemo(() => sampleTranscript.courses.slice(0, 4), []);

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", fontFamily: "Inter, system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "28px 22px 160px", position: "relative" }}>
        <header
          style={{
            background: "linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 45%, #06b6d4 100%)",
            borderRadius: 18,
            padding: "22px 24px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
            display: "grid",
            gridTemplateColumns: "1.4fr 1fr",
            gap: 16,
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 24 }}>🎓</span>
              <span style={{ fontWeight: 800, letterSpacing: 0.3, fontSize: 17 }}>Algoma Student Advisor · Prototype Lab</span>
            </div>
            <p style={{ margin: 0, opacity: 0.9, lineHeight: 1.6, fontSize: 14 }}>
              A sandbox to demo the floating chatbot widget <b>and</b> a live testing console. Toggle between
              <span style={{ fontWeight: 700 }}> General Mode</span> (no documents) and
              <span style={{ fontWeight: 700 }}> Personalized Mode</span> (sample transcript / financial aid) without touching the main app.
            </p>
          </div>
          <div
            style={{
              justifySelf: "end",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(15,23,42,0.25)",
              border: "1px solid rgba(255,255,255,0.25)",
              padding: "10px 14px",
              borderRadius: 12,
              backdropFilter: "blur(6px)",
            }}
          >
            <ModeBadge label="General Mode" active={!anyLoaded} color="#cbd5f5" />
            <ModeBadge label="Personalized Mode" active={anyLoaded} color="#bbf7d0" />
          </div>
        </header>

        <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 18, alignItems: "start" }}>
          <section style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <div>
                <h2 style={{ margin: 0, color: "#0f172a", fontSize: 18 }}>Widget playground</h2>
                <p style={{ margin: "4px 0 0", color: "#475569", fontSize: 13 }}>
                  Load demo data, then click the floating 🎓 button (bottom-right) to chat. The widget stays floating just like it would on a real site.
                </p>
              </div>
              <span style={{ fontSize: 12, color: "#0ea5e9", fontWeight: 700 }}>Standalone prototype only</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
              <ActionButton label="General Mode" sub="Clear all context" color="#0f172a" onClick={setGeneralMode} />
              <ActionButton label="Load Transcript" sub="Sample academic record" color="#2563eb" onClick={loadTranscript} />
              <ActionButton label="Load Financial Aid" sub="Sample OSAP profile" color="#0ea5e9" onClick={loadFinancialAid} />
              <ActionButton label="Clear Context" sub="Reset documents" color="#dc2626" onClick={clearAll} />
            </div>

            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <StatusCard title="Loaded transcript" active={!!docs.transcript} detail={docs.transcript?.studentName ?? "Not loaded"} />
              <StatusCard title="Financial aid profile" active={!!docs.financialAid} detail={docs.financialAid?.osapApplicationStatus ? `OSAP: ${docs.financialAid.osapApplicationStatus}` : "Not loaded"} />
            </div>

            <div style={{ marginTop: 16, background: "#0f172a", color: "#cbd5e1", borderRadius: 12, padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <div style={{ fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>Mode explainer</div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                  General Mode answers use Algoma knowledge only. Personalized Mode activates as soon as a transcript or financial aid profile is loaded, injecting GPA, enrollment, and need status into responses.
                </p>
              </div>
              <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: 10 }}>
                <div style={{ fontWeight: 700, marginBottom: 6, color: "#bbf7d0" }}>Sample transcript snapshot</div>
                <div style={{ fontSize: 12.5, lineHeight: 1.6 }}>
                  <div>{sampleStudentProfile.studentName} · {sampleStudentProfile.program}</div>
                  <div>GPA {sampleStudentProfile.gpa} · Year {sampleStudentProfile.year} · {sampleStudentProfile.enrollmentStatus}</div>
                  <div style={{ marginTop: 6, color: "#cbd5f5" }}>Recent courses:</div>
                  {transcriptCourses.map((c) => (
                    <div key={c.code} style={{ color: "#e2e8f0" }}>• {c.code} — {c.title ?? c.name ?? "Course"}</div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section style={{ ...cardStyle, border: "1px solid #e2e8f0", boxShadow: "0 10px 40px rgba(15,23,42,0.12)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <h2 style={{ margin: 0, color: "#0f172a", fontSize: 18 }}>Testing console</h2>
              <span style={{ fontSize: 12, color: anyLoaded ? "#16a34a" : "#1d4ed8", fontWeight: 800 }}>
                {anyLoaded ? "Personalized Mode" : "General Mode"}
              </span>
            </div>

            <div style={{ marginTop: 10 }}>
              <LabelRow label="Current mode" value={anyLoaded ? "Personalized" : "General"} tone={anyLoaded ? "green" : "blue"} />
              <LabelRow label="Loaded transcript" value={docs.transcript ? `${docs.transcript.studentName} (${docs.transcript.program})` : "Not loaded"} tone={docs.transcript ? "green" : "gray"} />
              <LabelRow label="Financial aid profile" value={docs.financialAid ? `${docs.financialAid.osapApplicationStatus} · ${docs.financialAid.estimatedNeedLevel} need` : "Not loaded"} tone={docs.financialAid ? "green" : "gray"} />
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={sectionLabel}>Quick test questions</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {QUICK_TESTS.map((q) => (
                  <button key={q} onClick={() => sendPrompt(q)} style={chipButtonStyle}>
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
              <div style={miniCardStyle}>
                <div style={miniTitle}>Recent detected intent</div>
                {debug.timestamp ? (
                  <div style={{ fontSize: 13, color: "#0f172a" }}>
                    <div><b>Intent:</b> {debug.intentLabel} ({debug.confidence})</div>
                    <div style={{ marginTop: 6 }}><b>Matched:</b> {debug.matchedKeywords.length ? debug.matchedKeywords.join(", ") : "—"}</div>
                    <div style={{ marginTop: 6, color: "#475569" }}><b>Last question:</b> {debug.lastQuestion}</div>
                  </div>
                ) : (
                  <Placeholder text="Ask something in the widget or click a quick test question." />
                )}
              </div>

              <EvidenceBlock title="Proof from your document" evidence={debug.pdfEvidence} emptyText="No uploaded document evidence used." />
              <EvidenceBlock title="Proof from Algoma source" evidence={debug.algomaEvidence} emptyText="No Algoma evidence matched yet." />
            </div>
          </section>
        </div>
      </div>

      {/* Floating chatbot stays anchored to page corner */}
      <ChatWidget ref={widgetRef} documentState={docs} onDebugUpdate={handleDebugUpdate} />
    </div>
  );
}

// ── Local UI helpers (demo-only, no project integration) ───────────

function ModeBadge({ label, active, color }: { label: string; active: boolean; color: string }) {
  return (
    <span
      style={{
        padding: "6px 10px",
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 700,
        background: active ? color : "rgba(255,255,255,0.15)",
        color: active ? "#0f172a" : "#e2e8f0",
        border: active ? "1px solid rgba(15,23,42,0.08)" : "1px solid rgba(255,255,255,0.2)",
      }}
    >
      {active ? "● " : "○ "}
      {label}
    </span>
  );
}

function ActionButton({ label, sub, color, onClick }: { label: string; sub: string; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: "left",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        padding: 12,
        background: "#fff",
        cursor: "pointer",
        boxShadow: "0 8px 28px rgba(15,23,42,0.08)",
        transition: "transform 0.08s ease, box-shadow 0.08s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      <div style={{ fontWeight: 800, color: color, fontSize: 14 }}>{label}</div>
      <div style={{ fontSize: 12.5, color: "#475569", marginTop: 4 }}>{sub}</div>
    </button>
  );
}

function StatusCard({ title, active, detail }: { title: string; active: boolean; detail: string }) {
  return (
    <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 12, background: "#fff" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontWeight: 700, color: "#0f172a" }}>{title}</div>
        <span style={{ fontSize: 11, color: active ? "#16a34a" : "#94a3b8", fontWeight: 800 }}>{active ? "● Loaded" : "○ Not loaded"}</span>
      </div>
      <div style={{ marginTop: 6, color: "#475569", fontSize: 12.5 }}>{detail}</div>
    </div>
  );
}

function LabelRow({ label, value, tone }: { label: string; value: string; tone: "green" | "blue" | "gray" }) {
  const colorMap = {
    green: { text: "#15803d", bg: "#ecfdf3" },
    blue: { text: "#1d4ed8", bg: "#eff6ff" },
    gray: { text: "#475569", bg: "#f8fafc" },
  } as const;

  const toneColors = colorMap[tone];
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
      <span style={{ color: "#0f172a", fontWeight: 600 }}>{label}</span>
      <span style={{ background: toneColors.bg, color: toneColors.text, padding: "6px 10px", borderRadius: 10, fontSize: 12, fontWeight: 700 }}>
        {value}
      </span>
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return <div style={{ color: "#94a3b8", fontSize: 13 }}>{text}</div>;
}

function EvidenceBlock({ title, evidence, emptyText }: { title: string; evidence: EvidenceResult[]; emptyText: string }) {
  return (
    <div style={miniCardStyle}>
      <div style={miniTitle}>{title}</div>
      {evidence.length ? (
        <div style={{ display: "grid", gap: 10 }}>
          {evidence.map((res) => (
            <div key={res.chunk.id} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 10, background: "#f8fafc" }}>
              <div style={{ fontWeight: 700, color: "#0f172a" }}>{res.chunk.title}</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{res.chunk.sourceLabel} · {res.chunk.type === "uploaded" ? "Uploaded doc" : "Algoma source"}</div>
              <div style={{ fontSize: 12.5, color: "#334155", marginTop: 6 }}>{res.chunk.text}</div>
              <div style={{ marginTop: 8, fontSize: 11, color: "#64748b" }}>Score {res.relevanceScore}</div>
            </div>
          ))}
        </div>
      ) : (
        <Placeholder text={emptyText} />
      )}
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 16,
  padding: 18,
  boxShadow: "0 16px 50px rgba(15,23,42,0.14)",
};

const miniCardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 12,
  padding: 12,
  border: "1px solid #e2e8f0",
};

const miniTitle: React.CSSProperties = {
  fontWeight: 800,
  color: "#0f172a",
  marginBottom: 6,
  fontSize: 13,
};

const sectionLabel: React.CSSProperties = {
  fontWeight: 800,
  color: "#0f172a",
  marginBottom: 8,
  fontSize: 13,
};

const chipButtonStyle: React.CSSProperties = {
  border: "1px solid #e2e8f0",
  background: "#f8fafc",
  borderRadius: 30,
  padding: "8px 12px",
  fontSize: 12.5,
  cursor: "pointer",
  color: "#0f172a",
};
