"use client";

import Link from "next/link";
import { useRevenueSparkline } from "@/hooks/useRevenueSparkline";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import type { SparklinePoint } from "@/types";

const W = 280;
const H = 60;
const PAD = 4;

function Sparkline({ points }: { points: SparklinePoint[] }) {
  if (points.length < 2) return <div className="h-[60px] bg-[#EAE9E4] rounded" />;

  const revenues = points.map((p) => p.revenue);
  const min = Math.min(...revenues);
  const max = Math.max(...revenues);
  const range = Math.max(max - min, 1);

  const coords = points.map((p, i) => {
    const x = PAD + (i / (points.length - 1)) * (W - PAD * 2);
    const y = PAD + (1 - (p.revenue - min) / range) * (H - PAD * 2);
    return [x, y] as [number, number];
  });

  const polylineStr = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  // Closed fill area
  const firstX = coords[0][0].toFixed(1);
  const lastX = coords[coords.length - 1][0].toFixed(1);
  const fillPath =
    `M${firstX},${H} ` +
    coords.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(" ") +
    ` L${lastX},${H} Z`;

  const [lx, ly] = coords[coords.length - 1];

  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A66C2" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#0A66C2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fillPath} fill="url(#sparkGrad)" />
      <polyline
        points={polylineStr}
        fill="none"
        stroke="#0A66C2"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lx.toFixed(1)} cy={ly.toFixed(1)} r="3" fill="#0A66C2" />
    </svg>
  );
}

export function RevenueSparklineCard() {
  const { data, isLoading } = useRevenueSparkline(30);

  const total = data.reduce((s, p) => s + p.revenue, 0);
  const firstHalf = data.slice(0, Math.floor(data.length / 2));
  const secondHalf = data.slice(Math.floor(data.length / 2));
  const firstTotal = firstHalf.reduce((s, p) => s + p.revenue, 0);
  const secondTotal = secondHalf.reduce((s, p) => s + p.revenue, 0);
  const trendPct = firstTotal > 0 ? ((secondTotal - firstTotal) / firstTotal) * 100 : 0;
  const trendUp = trendPct >= 0;

  return (
    <Card>
      <CardHeader
        title="Revenue (30d)"
        action={
          <Link
            href="/analytics/behavior"
            className="text-[13px] text-[#0A66C2] hover:text-[#004182] font-medium transition-colors"
          >
            Details
          </Link>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-[60px] w-full rounded" />
        </div>
      ) : (
        <div>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-[28px] font-bold text-[#1A1A1A] leading-none">
                ${total.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <span
                  className={`text-[12px] font-semibold ${
                    trendUp ? "text-[#2D9E6B]" : "text-[#CC3333]"
                  }`}
                >
                  {trendUp ? "↑" : "↓"} {Math.abs(trendPct).toFixed(1)}%
                </span>
                <span className="text-[11px] text-[#8A8A8A]">recent vs earlier</span>
              </div>
            </div>
            <span className="text-[11px] text-[#8A8A8A] self-start">{data.length}d</span>
          </div>
          <Sparkline points={data} />
        </div>
      )}
    </Card>
  );
}
