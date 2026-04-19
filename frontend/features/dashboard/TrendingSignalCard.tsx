"use client";

import Link from "next/link";
import { useTrends } from "@/hooks/useTrends";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import type { SignalStrength } from "@/types";

const SIGNAL_STYLES: Record<SignalStrength, { dot: string; bg: string; text: string; label: string }> = {
  high:   { dot: "bg-[#CC3333]", bg: "bg-[#CC3333]/10", text: "text-[#CC3333]",   label: "Strong" },
  medium: { dot: "bg-[#E8940A]", bg: "bg-[#E8940A]/10", text: "text-[#E8940A]",   label: "Moderate" },
  low:    { dot: "bg-[#6B7280]", bg: "bg-[#6B7280]/10", text: "text-[#6B7280]",   label: "Weak" },
};

export function TrendingSignalCard() {
  const { trends, isLoading, error } = useTrends({ limit: 5 });

  return (
    <Card>
      <CardHeader
        title="Trending Signals"
        action={
          <Link
            href="/analytics/trends"
            className="text-[13px] text-[#0A66C2] hover:text-[#004182] font-medium transition-colors"
          >
            View all
          </Link>
        }
      />

      {isLoading && (
        <ul className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3">
              <Skeleton className="h-3 w-3 rounded-full shrink-0" />
              <Skeleton className="h-3 flex-1" />
              <Skeleton className="h-5 w-16 rounded-full shrink-0" />
            </li>
          ))}
        </ul>
      )}

      {!isLoading && (error || trends.length === 0) && (
        <EmptyState
          title="No trend signals"
          description="Trend predictions will appear after AI analysis runs."
        />
      )}

      {!isLoading && !error && trends.length > 0 && (
        <ul className="divide-y divide-[#F3F2EF]">
          {trends.map((trend, i) => {
            const signal = SIGNAL_STYLES[trend.signalStrength];
            return (
              <li key={trend.id} className="flex items-center gap-3 py-2.5">
                {/* Rank */}
                <span className="text-[12px] font-bold text-[#8A8A8A] w-4 shrink-0 text-center">
                  {i + 1}
                </span>
                {/* Trend name */}
                <p className="flex-1 text-[13px] font-medium text-[#1A1A1A] truncate">
                  {trend.trendName}
                </p>
                {/* Category */}
                {trend.category && (
                  <span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-[#EAE9E4] text-[#4A4A4A] capitalize font-medium hidden sm:inline-flex">
                    {trend.category}
                  </span>
                )}
                {/* Signal badge */}
                <span
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${signal.bg} ${signal.text}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${signal.dot} ${i === 0 ? "animate-pulse" : ""}`} />
                  {signal.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
