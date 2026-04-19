"use client";

import { useEffect, useState } from "react";
import type { TrendPrediction, SignalStrength } from "@/types";

const SIG_CONFIG: Record<SignalStrength, {
  dot: string; bar: string; bg: string; border: string;
  text: string; label: string; badge: string;
}> = {
  high: {
    dot: "bg-[#CC3333]", bar: "bg-[#CC3333]",
    bg: "bg-[#CC3333]/5", border: "border-l-[#CC3333]",
    text: "text-[#CC3333]", label: "Strong Signal",
    badge: "bg-[#CC3333]/10 text-[#CC3333]",
  },
  medium: {
    dot: "bg-[#E8940A]", bar: "bg-[#E8940A]",
    bg: "bg-[#E8940A]/5", border: "border-l-[#E8940A]",
    text: "text-[#E8940A]", label: "Moderate Signal",
    badge: "bg-[#E8940A]/10 text-[#E8940A]",
  },
  low: {
    dot: "bg-[#6B7280]", bar: "bg-[#6B7280]",
    bg: "bg-[#6B7280]/5", border: "border-l-[#6B7280]",
    text: "text-[#6B7280]", label: "Weak Signal",
    badge: "bg-[#6B7280]/10 text-[#6B7280]",
  },
};

interface Props {
  trends: TrendPrediction[];
}

export function TrendSignalFeed({ trends }: Props) {
  const [visibleCount, setVisibleCount] = useState(0);

  // Sort: high → medium → low, then by confidence desc within each group
  const sorted = [...trends].sort((a, b) => {
    const order: Record<SignalStrength, number> = { high: 0, medium: 1, low: 2 };
    const diff = order[a.signalStrength] - order[b.signalStrength];
    return diff !== 0 ? diff : b.confidence - a.confidence;
  });

  // Stagger cards into view one by one
  useEffect(() => {
    setVisibleCount(0);
    if (sorted.length === 0) return;
    let i = 0;
    const tick = () => {
      i++;
      setVisibleCount(i);
      if (i < sorted.length) setTimeout(tick, 80);
    };
    // Small initial delay so the page has rendered
    const t = setTimeout(tick, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trends.length]);

  return (
    <div>
      {/* Keyframes injected via style tag */}
      <style>{`
        @keyframes feedSlideIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="space-y-3">
        {sorted.map((trend, i) => {
          const cfg = SIG_CONFIG[trend.signalStrength];
          const isVisible = i < visibleCount;

          return (
            <div
              key={trend.id}
              className={`border-l-4 ${cfg.border} ${cfg.bg} rounded-r-lg p-4`}
              style={{
                animation: isVisible ? `feedSlideIn 0.35s ease-out both` : "none",
                opacity: isVisible ? 1 : 0,
              }}
            >
              {/* Top row: signal badge + category pill + confidence */}
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {/* Pulsing signal dot + label */}
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${cfg.badge}`}>
                  <span className={`h-2 w-2 rounded-full shrink-0 ${cfg.dot} ${i === 0 ? "animate-ping" : i < 3 ? "animate-pulse" : ""}`} />
                  {cfg.label}
                </span>
                {trend.category && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-[#D9D8D3] text-[#4A4A4A] capitalize font-medium">
                    {trend.category}
                  </span>
                )}
                {/* AI badge */}
                <span className="text-[10px] font-semibold uppercase tracking-wider text-white bg-[#7C3AED] px-2 py-0.5 rounded-full">
                  AI
                </span>
                {/* Forecast */}
                <span className="ml-auto text-[11px] text-[#8A8A8A]">{trend.forecastPeriod}</span>
              </div>

              {/* Trend name */}
              <p className="text-[14px] font-semibold text-[#1A1A1A] leading-snug mb-2">
                {trend.trendName}
              </p>

              {/* Description */}
              <p className="text-[13px] text-[#4A4A4A] leading-relaxed line-clamp-2 mb-3">
                {trend.description}
              </p>

              {/* Confidence bar */}
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#8A8A8A] shrink-0 w-20">AI Confidence</span>
                <div className="flex-1 h-1.5 rounded-full bg-white/70 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${cfg.bar}`}
                    style={{ width: isVisible ? `${(trend.confidence * 100).toFixed(0)}%` : "0%" }}
                  />
                </div>
                <span className={`text-[12px] font-bold shrink-0 ${cfg.text}`}>
                  {(trend.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
