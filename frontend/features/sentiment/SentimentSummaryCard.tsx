"use client";

import { useSentimentSummary } from "@/hooks/useSentimentSummary";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatPercent } from "@/lib/utils";

// ── Donut chart ───────────────────────────────────────────────────────────────

const CX = 60;
const CY = 60;
const R = 44;
const STROKE = 12;
const CIRC = 2 * Math.PI * R; // ≈ 276.46
const GAP = 2; // tiny gap between segments in px

interface DonutSegment {
  pct: number;
  color: string;
  label: string;
}

function SentimentDonut({
  segments,
  netScore,
}: {
  segments: DonutSegment[];
  netScore: number;
}) {
  // Build arc lengths, leaving a small gap between each filled segment
  const total = segments.reduce((s, seg) => s + seg.pct, 0) || 100;
  const arcs = segments.map((seg) => ({
    ...seg,
    length: Math.max(0, (seg.pct / total) * CIRC - GAP),
  }));

  let offset = 0; // tracks rotation angle in degrees
  const scoreLabel =
    netScore >= 0.6
      ? "Positive"
      : netScore >= 0.3
      ? "Mostly +ve"
      : netScore >= 0
      ? "Neutral"
      : "Needs work";

  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="140" viewBox="0 0 120 120" aria-label="Sentiment distribution donut chart">
        {/* Track */}
        <circle
          cx={CX} cy={CY} r={R}
          fill="none"
          stroke="#EAE9E4"
          strokeWidth={STROKE}
        />
        {/* Coloured segments */}
        {arcs.map((arc, i) => {
          const startAngle = offset;
          offset += (arc.pct / total) * 360;
          if (arc.pct === 0) return null;
          return (
            <circle
              key={arc.label}
              cx={CX} cy={CY} r={R}
              fill="none"
              stroke={arc.color}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${arc.length} ${CIRC}`}
              transform={`rotate(${startAngle - 90} ${CX} ${CY})`}
              style={{ transition: "stroke-dasharray 0.6s ease" }}
            />
          );
        })}
        {/* Center label */}
        <text x={CX} y={CY - 8} textAnchor="middle" className="font-bold" style={{ fontSize: 18, fill: "#1A1A1A", fontWeight: 700 }}>
          {formatPercent(netScore * 100, 0)}
        </text>
        <text x={CX} y={CY + 10} textAnchor="middle" style={{ fontSize: 9, fill: "#8A8A8A" }}>
          avg score
        </text>
        <text x={CX} y={CY + 22} textAnchor="middle" style={{ fontSize: 8, fill: "#6B7280" }}>
          {scoreLabel}
        </text>
      </svg>
      {/* Legend */}
      <div className="flex items-center gap-3 mt-1">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
            <span className="text-[11px] text-[#6B7280]">{seg.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main card ─────────────────────────────────────────────────────────────────

function formatRunTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function SentimentSummaryCard() {
  const { summary, isLoading, error } = useSentimentSummary();

  if (isLoading) {
    return (
      <div className="bg-white rounded-[8px] border-l-4 border-[#7C3AED] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6">
        <div className="flex items-center gap-3 mb-5">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-64" />
          </div>
        </div>
        <div className="flex gap-8">
          <Skeleton className="h-36 w-36 rounded-full" />
          <div className="flex-1 space-y-4 pt-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="bg-white rounded-[8px] border border-[#D9D8D3] p-6">
        <EmptyState title="Sentiment data unavailable" description="Run the AI analysis to see sentiment results." />
      </div>
    );
  }

  const segments: DonutSegment[] = [
    { label: "Positive", pct: summary.positive, color: "#2D9E6B" },
    { label: "Neutral",  pct: summary.neutral,  color: "#6B7280" },
    { label: "Negative", pct: summary.negative, color: "#CC3333" },
  ];

  const stats = [
    {
      label: "Positive",
      count: summary.positive,
      pct: summary.total > 0 ? (summary.positive / summary.total) * 100 : 0,
      color: "#2D9E6B",
      bg: "bg-[#2D9E6B]",
      textColor: "text-[#2D9E6B]",
    },
    {
      label: "Neutral",
      count: summary.neutral,
      pct: summary.total > 0 ? (summary.neutral / summary.total) * 100 : 0,
      color: "#6B7280",
      bg: "bg-[#6B7280]",
      textColor: "text-[#6B7280]",
    },
    {
      label: "Negative",
      count: summary.negative,
      pct: summary.total > 0 ? (summary.negative / summary.total) * 100 : 0,
      color: "#CC3333",
      bg: "bg-[#CC3333]",
      textColor: "text-[#CC3333]",
    },
  ];

  return (
    <div className="bg-white rounded-[8px] border-l-4 border-[#7C3AED] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      {/* ── Agent attribution header ── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9D8D3]">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-[#7C3AED]/10 flex items-center justify-center shrink-0">
            {/* Brain / sparkle icon */}
            <svg className="h-4 w-4 text-[#7C3AED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#1A1A1A]">SentimentAgent Results</h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white bg-[#7C3AED] px-2 py-0.5 rounded-full">
                AI-generated
              </span>
            </div>
            <p className="text-[12px] text-[#8A8A8A] mt-0.5">
              Classified by SentimentAgent
              {summary.modelUsed && <> · <span className="font-medium">{summary.modelUsed}</span></>}
              {" · "}{summary.total.toLocaleString()} feedback items
              {summary.lastRun && <> · Last run: {formatRunTime(summary.lastRun)}</>}
            </p>
          </div>
        </div>
      </div>

      {/* ── Donut + breakdown ── */}
      <div className="px-6 py-5 flex flex-col sm:flex-row items-center sm:items-start gap-8">
        {/* Donut */}
        <div className="shrink-0">
          <SentimentDonut segments={segments} netScore={summary.averageScore} />
        </div>

        {/* Stat breakdown */}
        <div className="flex-1 w-full space-y-4 pt-1">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.bg}`} />
                  <span className="text-[13px] font-medium text-[#1A1A1A]">{s.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-[#4A4A4A]">{s.count.toLocaleString()} items</span>
                  <span className={`text-[13px] font-semibold w-12 text-right ${s.textColor}`}>
                    {formatPercent(s.pct, 1)}
                  </span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-[#EAE9E4] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${s.bg}`}
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </div>
          ))}

          {/* Net score strip */}
          <div className="mt-2 pt-3 border-t border-[#D9D8D3] flex items-center justify-between">
            <span className="text-[12px] text-[#8A8A8A]">Average sentiment score</span>
            <span className={`text-[15px] font-bold ${
              summary.averageScore >= 0.5 ? "text-[#2D9E6B]" :
              summary.averageScore >= 0.2 ? "text-[#E8940A]" : "text-[#CC3333]"
            }`}>
              {(summary.averageScore * 100).toFixed(0)} / 100
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
