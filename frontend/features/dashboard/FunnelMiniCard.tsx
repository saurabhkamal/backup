"use client";

import Link from "next/link";
import { useFunnel } from "@/hooks/useFunnel";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

const STEP_COLORS = ["#0A66C2", "#7C3AED", "#2D9E6B"];
const STEP_LABELS: Record<string, string> = {
  view: "Views",
  "add to cart": "Added to Cart",
  add_to_cart: "Added to Cart",
  purchase: "Purchases",
};

export function FunnelMiniCard() {
  const { data, isLoading, error } = useFunnel();

  return (
    <Card>
      <CardHeader
        title="Conversion Funnel"
        action={
          <Link
            href="/analytics/behavior"
            className="text-[13px] text-[#0A66C2] hover:text-[#004182] font-medium transition-colors"
          >
            Full view
          </Link>
        }
      />

      {isLoading && (
        <div className="space-y-3 pt-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-6 w-full rounded" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && (error || !data || data.steps.length === 0) && (
        <EmptyState
          title="No funnel data"
          description="Funnel data will appear after consumer events are ingested."
        />
      )}

      {!isLoading && !error && data && data.steps.length > 0 && (
        <div className="space-y-3 pt-1">
          {data.steps.map((step, i) => (
            <div key={step.step}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[12px] font-medium text-[#4A4A4A]">
                  {STEP_LABELS[step.step] ?? step.step}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[13px] font-bold"
                    style={{ color: STEP_COLORS[i] ?? "#1A1A1A" }}
                  >
                    {step.count.toLocaleString()}
                  </span>
                  <span className="text-[11px] text-[#8A8A8A]">
                    {step.conversionRate}%
                  </span>
                </div>
              </div>
              <div className="h-3 rounded-full bg-[#EAE9E4] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${step.conversionRate}%`,
                    backgroundColor: STEP_COLORS[i] ?? "#0A66C2",
                  }}
                />
              </div>
              {/* Drop-off arrow between steps */}
              {i < data.steps.length - 1 && (
                <div className="flex items-center justify-end mt-1">
                  <span className="text-[10px] text-[#8A8A8A]">↓ next step</span>
                </div>
              )}
            </div>
          ))}

          {/* Overall conversion */}
          <div className="mt-2 pt-3 border-t border-[#D9D8D3] flex items-center justify-between">
            <span className="text-[12px] text-[#8A8A8A]">Overall conversion</span>
            <span className="text-[14px] font-bold text-[#2D9E6B]">
              {data.overallConversion}%
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
