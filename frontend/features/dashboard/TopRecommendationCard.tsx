"use client";

import Link from "next/link";
import { useInsights } from "@/hooks/useInsights";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PRIORITY_COLORS } from "@/lib/utils";
import type { InsightPriority } from "@/types";

const PRIORITY_LABEL: Record<InsightPriority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function TopRecommendationCard() {
  const { insights, isLoading, error } = useInsights({ limit: 5 });

  return (
    <Card>
      <CardHeader
        title="Top Recommendations"
        action={
          <Link
            href="/insights"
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
              <Skeleton className="h-5 w-14 rounded shrink-0" />
            </li>
          ))}
        </ul>
      )}

      {!isLoading && (error || insights.length === 0) && (
        <EmptyState
          title="No recommendations yet"
          description="AI recommendations will appear after your data is processed."
        />
      )}

      {!isLoading && !error && insights.length > 0 && (
        <ul className="divide-y divide-[#F3F2EF]">
          {insights.map((insight, i) => (
            <li key={insight.id} className="flex items-center gap-3 py-2.5">
              {/* Rank */}
              <span className="text-[12px] font-bold text-[#8A8A8A] w-4 shrink-0 text-center">
                {i + 1}
              </span>
              {/* Title */}
              <p className="flex-1 text-[13px] font-medium text-[#1A1A1A] truncate">
                {insight.title}
              </p>
              {/* Priority badge */}
              <span
                className={`shrink-0 inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_COLORS[insight.priority]}`}
              >
                {PRIORITY_LABEL[insight.priority]}
              </span>
              <Badge variant="ai" className="shrink-0">AI</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
