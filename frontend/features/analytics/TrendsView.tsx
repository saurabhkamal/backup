"use client";

import { useTrends } from "@/hooks/useTrends";
import { TrendBubbleChart } from "./TrendBubbleChart";
import { TrendHeatMatrix } from "./TrendHeatMatrix";
import { TrendSignalFeed } from "./TrendSignalFeed";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

function BubbleSkeleton() {
  return (
    <div className="bg-white rounded-lg border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-64" />
        </div>
        <div className="flex gap-4">
          {[32, 24, 18].map((w) => (
            <Skeleton key={w} className="h-5 rounded-full" style={{ width: w }} />
          ))}
        </div>
      </div>
      <Skeleton className="h-[320px] w-full rounded-lg" />
    </div>
  );
}

function HeatSkeleton() {
  return (
    <div className="bg-white rounded-lg border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5">
      <Skeleton className="h-4 w-36 mb-2" />
      <Skeleton className="h-3 w-56 mb-4" />
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-2">
            <Skeleton className="h-10 flex-1 rounded-md" />
            <Skeleton className="h-10 flex-1 rounded-md" />
            <Skeleton className="h-10 flex-1 rounded-md" />
            <Skeleton className="h-10 flex-1 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="border-l-4 border-l-[#EAE9E4] rounded-r-lg p-4 bg-[#F9F9F7] space-y-2">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function TrendsView() {
  const { trends, isLoading, error } = useTrends({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <BubbleSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HeatSkeleton />
          <FeedSkeleton />
        </div>
      </div>
    );
  }

  if (error || trends.length === 0) {
    return (
      <Card>
        <EmptyState
          title="No trend predictions yet"
          description="Trend predictions will appear after the AI agent processes your sales and behavior data."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero: Bubble Chart */}
      <TrendBubbleChart trends={trends} />

      {/* Second row: Heat Matrix (left) + Signal Feed (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <TrendHeatMatrix trends={trends} />

        <div className="bg-white rounded-lg border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5">
          <div className="mb-4">
            <h3 className="text-[15px] font-semibold text-[#1A1A1A]">Live Signal Feed</h3>
            <p className="text-[12px] text-[#8A8A8A] mt-0.5">
              All trends ordered by signal strength — strongest first
            </p>
          </div>
          <TrendSignalFeed trends={trends} />
        </div>
      </div>
    </div>
  );
}
