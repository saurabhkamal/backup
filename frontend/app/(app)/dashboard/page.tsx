import type { Metadata } from "next";
import { KpiGrid } from "@/features/dashboard/KpiGrid";
import { RevenueSparklineCard } from "@/features/dashboard/RevenueSparklineCard";
import { TopRecommendationCard } from "@/features/dashboard/TopRecommendationCard";
import { AgentStatusPanel } from "@/features/dashboard/AgentStatusPanel";
import { FunnelMiniCard } from "@/features/dashboard/FunnelMiniCard";
import { TrendingSignalCard } from "@/features/dashboard/TrendingSignalCard";
import { TopProductsRevenueCard } from "@/features/dashboard/TopProductsRevenueCard";
import { ActivityFeedCard } from "@/features/dashboard/ActivityFeedCard";
import { SentimentSummaryCard } from "@/features/dashboard/SentimentSummaryCard";

export const metadata: Metadata = {
  title: "Dashboard — PulseIQ",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-[24px] font-semibold text-[#1A1A1A]">Dashboard</h1>
        <p className="text-[14px] text-[#8A8A8A] mt-1">
          Your organization&apos;s key metrics and AI-generated insights.
        </p>
      </div>

      {/* Row 1 — KPI tiles */}
      <KpiGrid />

      {/* Row 2 — Revenue sparkline + Conversion Funnel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RevenueSparklineCard />
        <FunnelMiniCard />
      </div>

      {/* Row 3 — Top 5 Recommendations (wide) + Trending Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopRecommendationCard />
        <TrendingSignalCard />
      </div>

      {/* Row 4 — Top Products + Sentiment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TopProductsRevenueCard />
        <SentimentSummaryCard />
      </div>

      {/* Row 5 — Agent Status + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AgentStatusPanel />
        <ActivityFeedCard />
      </div>
    </div>
  );
}
