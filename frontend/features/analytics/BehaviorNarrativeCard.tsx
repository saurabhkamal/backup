"use client";

import { useState, useEffect, type ReactNode } from "react";
import { analyticsService, type BehaviorNarrative } from "@/services/analytics.service";

// ── Animated pipeline ─────────────────────────────────────────────────────────
//
// Layout (5 steps, step 4 branches into two outputs):
//
//  [Behavior] → [Trend] → [Recommendation] ─┬─→ [Trends page]
//                                            └─→ [Insights page]

type NodeDef = {
  key: string;
  label: string;
  sublabel: string;
  color: string;   // bg class when active
  border: string;  // border class when active
  text: string;    // text class when active
  bg: string;      // background tint when active
  icon: ReactNode;
};

const NODE_BEHAVIOR: NodeDef = {
  key: "behavior",
  label: "BehaviorAnalysisAgent",
  sublabel: "Reads funnel & product data",
  color: "bg-[#7C3AED]", border: "border-[#7C3AED]",
  text: "text-[#7C3AED]", bg: "bg-[#7C3AED]/8",
  icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>,
};

const NODE_TREND: NodeDef = {
  key: "trend",
  label: "TrendPredictionAgent",
  sublabel: "Forecasts market trends",
  color: "bg-[#0A66C2]", border: "border-[#0A66C2]",
  text: "text-[#0A66C2]", bg: "bg-[#0A66C2]/8",
  icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>,
};

const NODE_REC: NodeDef = {
  key: "rec",
  label: "RecommendationAgent",
  sublabel: "Generates prioritised actions",
  color: "bg-[#2D9E6B]", border: "border-[#2D9E6B]",
  text: "text-[#2D9E6B]", bg: "bg-[#2D9E6B]/8",
  icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>,
};

const NODE_TRENDS_PAGE: NodeDef = {
  key: "trends-page",
  label: "Trends page",
  sublabel: "/analytics/trends",
  color: "bg-[#0A66C2]", border: "border-[#0A66C2]",
  text: "text-[#0A66C2]", bg: "bg-[#0A66C2]/8",
  icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>,
};

const NODE_INSIGHTS_PAGE: NodeDef = {
  key: "insights-page",
  label: "Insights page",
  sublabel: "/insights",
  color: "bg-[#2D9E6B]", border: "border-[#2D9E6B]",
  text: "text-[#2D9E6B]", bg: "bg-[#2D9E6B]/8",
  icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>,
};

// Animation sequence: 0=behavior, 1=trend, 2=rec, 3=trends-page, 4=insights-page
const SEQUENCE_LENGTH = 5;

function PipelineNode({
  node, active, pulsing,
}: {
  node: NodeDef;
  active: boolean;
  pulsing: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col items-center gap-1.5 px-3 py-3 rounded-[8px] border transition-all duration-500 ${
        active ? `${node.bg} ${node.border} shadow-sm` : "bg-[#F3F2EF] border-[#D9D8D3]"
      }`}
      style={{ minWidth: 136 }}
    >
      {pulsing && (
        <span
          className={`absolute inset-0 rounded-[8px] ${node.border} border-2 animate-ping opacity-30`}
          style={{ animationDuration: "0.9s" }}
        />
      )}
      <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors duration-500 ${
        active ? `${node.color} text-white` : "bg-[#D9D8D3] text-[#8A8A8A]"
      }`}>
        {node.icon}
      </div>
      <span className={`text-[12px] font-semibold text-center leading-tight transition-colors duration-500 ${
        active ? node.text : "text-[#8A8A8A]"
      }`}>
        {node.label}
      </span>
      <span className="text-[11px] text-[#8A8A8A] text-center leading-tight">{node.sublabel}</span>
    </div>
  );
}

function Arrow({ active }: { active: boolean }) {
  return (
    <div className="flex items-center mx-1 shrink-0">
      <div className={`h-0.5 w-5 transition-all duration-500 ${active ? "bg-[#7C3AED]" : "bg-[#D9D8D3]"}`} />
      <svg
        className={`h-3.5 w-3.5 -ml-1 transition-colors duration-500 ${active ? "text-[#7C3AED]" : "text-[#D9D8D3]"}`}
        fill="currentColor" viewBox="0 0 20 20"
      >
        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

function PipelineFlow() {
  // step: -1 = nothing, 0-4 = current step lighting up
  const [step, setStep] = useState(-1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const STEP_MS = 650;
    const PAUSE_MS = 2000;
    let current = 0;
    let timer: ReturnType<typeof setTimeout>;

    function advance() {
      setStep(current);
      current++;
      if (current < SEQUENCE_LENGTH) {
        timer = setTimeout(advance, STEP_MS);
      } else {
        setDone(true);
        timer = setTimeout(() => {
          current = 0;
          setStep(-1);
          setDone(false);
          timer = setTimeout(advance, 400);
        }, PAUSE_MS);
      }
    }

    timer = setTimeout(advance, 500);
    return () => clearTimeout(timer);
  }, []);

  const a = (idx: number) => step >= idx;   // "is active"
  const p = (idx: number) => step === idx && !done;  // "is pulsing"

  // Inline arm: short line + chevron, same visual as Arrow but without extra mx
  const Arm = ({ active }: { active: boolean }) => (
    <>
      <div className={`h-0.5 w-5 transition-all duration-500 shrink-0 ${active ? "bg-[#7C3AED]" : "bg-[#D9D8D3]"}`} />
      <svg
        className={`h-3.5 w-3.5 -ml-1 shrink-0 transition-colors duration-500 ${active ? "text-[#7C3AED]" : "text-[#D9D8D3]"}`}
        fill="currentColor" viewBox="0 0 20 20"
      >
        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
      </svg>
    </>
  );

  return (
    <div className="flex items-center gap-0 flex-wrap">
      {/* ── Left chain ── */}
      <PipelineNode node={NODE_BEHAVIOR} active={a(0)} pulsing={p(0)} />
      <Arrow active={a(1)} />
      <PipelineNode node={NODE_TREND} active={a(1)} pulsing={p(1)} />
      <Arrow active={a(2)} />
      <PipelineNode node={NODE_REC} active={a(2)} pulsing={p(2)} />

      {/* ── Short connector from Rec to the fork junction (no arrowhead) ── */}
      <div className="self-center shrink-0 mx-1">
        <div className={`h-0.5 w-4 transition-all duration-500 ${a(2) ? "bg-[#7C3AED]" : "bg-[#D9D8D3]"}`} />
      </div>

      {/* ── Fork: absolute vertical bar + two armed rows branching from it ──
           The vertical bar sits at left-0 and spans from center of row-1
           to center of row-2. Arms (Arm component) start from the same left-0
           edge, so they visually originate from the bar. ── */}
      <div className="relative flex flex-col gap-3">
        {/* Vertical bar: top/bottom 44px ≈ half the PipelineNode height (~88–96 px) */}
        <div
          className={`absolute left-0 w-0.5 transition-all duration-500 ${a(2) ? "bg-[#7C3AED]" : "bg-[#D9D8D3]"}`}
          style={{ top: 44, bottom: 44 }}
        />

        {/* Top arm → Trends page */}
        <div className="flex items-center">
          <Arm active={a(3)} />
          <PipelineNode node={NODE_TRENDS_PAGE} active={a(3)} pulsing={p(3)} />
        </div>

        {/* Bottom arm → Insights page */}
        <div className="flex items-center">
          <Arm active={a(4)} />
          <PipelineNode node={NODE_INSIGHTS_PAGE} active={a(4)} pulsing={p(4)} />
        </div>
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function BehaviorNarrativeCard() {
  const [narrative, setNarrative] = useState<BehaviorNarrative | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    analyticsService.getBehaviorNarrative()
      .then(setNarrative)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-[8px] border-l-4 border-[#7C3AED] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 animate-pulse">
        <div className="h-4 bg-[#EAE9E4] rounded w-1/3 mb-3" />
        <div className="h-3 bg-[#EAE9E4] rounded w-full mb-2" />
        <div className="h-3 bg-[#EAE9E4] rounded w-5/6" />
      </div>
    );
  }

  if (!narrative) return null;

  return (
    <div className="bg-white rounded-[8px] border-l-4 border-[#7C3AED] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9D8D3]">
        <div className="flex items-center gap-3">
          {/* AI icon */}
          <div className="h-8 w-8 rounded-full bg-[#7C3AED]/10 flex items-center justify-center shrink-0">
            <svg className="h-4 w-4 text-[#7C3AED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#1A1A1A]">AI Behavior Analysis</h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white bg-[#7C3AED] px-2 py-0.5 rounded-full">
                AI-generated
              </span>
            </div>
            <p className="text-[12px] text-[#8A8A8A] mt-0.5">
              Generated by BehaviorAnalysisAgent · {narrative.model_used ?? "GPT-4o"} · {formatDate(narrative.generated_at)}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(v => !v)}
          className="text-[13px] text-[#0A66C2] hover:underline font-medium shrink-0"
        >
          {expanded ? "Collapse" : "Expand"}
        </button>
      </div>

      {expanded && (
        <div className="px-6 py-5 space-y-5">
          {/* Summary */}
          <p className="text-[14px] text-[#1A1A1A] leading-relaxed">{narrative.summary}</p>

          {/* Key findings */}
          {narrative.key_findings.length > 0 && (
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-3">
                Key findings
              </p>
              <ul className="space-y-2">
                {narrative.key_findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[14px] text-[#4A4A4A]">
                    <span className="mt-1 h-4 w-4 rounded-full bg-[#7C3AED]/10 flex items-center justify-center shrink-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Bottleneck */}
          {narrative.bottleneck_stage && (
            <div className="flex items-center gap-3 bg-[#E8940A]/8 border border-[#E8940A]/30 rounded-[6px] px-4 py-3">
              <svg className="h-4 w-4 text-[#E8940A] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
              </svg>
              <p className="text-[13px] text-[#4A4A4A]">
                <span className="font-semibold text-[#E8940A]">Conversion bottleneck detected:</span>{" "}
                {narrative.bottleneck_stage} stage
              </p>
            </div>
          )}

          {/* Animated pipeline */}
          <div className="border-t border-[#D9D8D3] pt-4">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8A8A8A] mb-4">
              This analysis powered
            </p>
            <PipelineFlow />
          </div>
        </div>
      )}
    </div>
  );
}
