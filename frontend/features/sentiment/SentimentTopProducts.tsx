"use client";

import { useSentimentTopProducts } from "@/hooks/useSentimentTopProducts";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

function ProductRow({
  rank,
  name,
  count,
  avgScore,
  accent,
  barColor,
}: {
  rank: number;
  name: string;
  count: number;
  avgScore: number;
  accent: string;
  barColor: string;
}) {
  const barWidth = Math.round(Math.abs(avgScore) * 100);
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[#F3F2EF] last:border-0">
      {/* Rank */}
      <span
        className="h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 text-white"
        style={{ backgroundColor: accent }}
      >
        {rank}
      </span>
      {/* Name + bar */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-[#1A1A1A] truncate">{name}</p>
        <div className="mt-1 h-1.5 rounded-full bg-[#EAE9E4] overflow-hidden w-full">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${barWidth}%`, backgroundColor: accent }}
          />
        </div>
      </div>
      {/* Count */}
      <div className="text-right shrink-0">
        <span className="text-[12px] font-semibold" style={{ color: accent }}>
          {count}
        </span>
        <span className="text-[11px] text-[#8A8A8A] ml-1">reviews</span>
      </div>
    </div>
  );
}

export function SentimentTopProducts() {
  const { topProducts, isLoading, error } = useSentimentTopProducts(5);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1].map((i) => (
          <Card key={i}>
            <Skeleton className="h-4 w-40 mb-4" />
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="flex items-center gap-3 py-2.5">
                <Skeleton className="h-6 w-6 rounded-full shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-1.5 w-3/4" />
                </div>
                <Skeleton className="h-3 w-10 shrink-0" />
              </div>
            ))}
          </Card>
        ))}
      </div>
    );
  }

  if (error || !topProducts) {
    return (
      <Card>
        <EmptyState title="Product sentiment unavailable" description="Product-level sentiment will appear after feedback is analysed." />
      </Card>
    );
  }

  const hasData =
    topProducts.positive.length > 0 || topProducts.negative.length > 0;

  if (!hasData) {
    return (
      <Card>
        <EmptyState
          title="No product feedback yet"
          description="Product sentiment rankings will appear once feedback is linked to products."
        />
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Most Loved */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="h-7 w-7 rounded-full bg-[#2D9E6B]/10 flex items-center justify-center shrink-0">
            <svg className="h-4 w-4 text-[#2D9E6B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </span>
          <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Most Loved Products</h3>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-white bg-[#2D9E6B] px-2 py-0.5 rounded-full ml-auto">
            Positive
          </span>
        </div>
        {topProducts.positive.length === 0 ? (
          <p className="text-[13px] text-[#8A8A8A] text-center py-4">No positive feedback yet.</p>
        ) : (
          topProducts.positive.map((p, i) => (
            <ProductRow
              key={p.name}
              rank={i + 1}
              name={p.name}
              count={p.count}
              avgScore={p.avgScore}
              accent="#2D9E6B"
              barColor="#2D9E6B"
            />
          ))
        )}
      </Card>

      {/* Most Criticised */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="h-7 w-7 rounded-full bg-[#CC3333]/10 flex items-center justify-center shrink-0">
            <svg className="h-4 w-4 text-[#CC3333]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
            </svg>
          </span>
          <h3 className="text-[14px] font-semibold text-[#1A1A1A]">Most Criticised Products</h3>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-white bg-[#CC3333] px-2 py-0.5 rounded-full ml-auto">
            Negative
          </span>
        </div>
        {topProducts.negative.length === 0 ? (
          <p className="text-[13px] text-[#8A8A8A] text-center py-4">No negative feedback yet.</p>
        ) : (
          topProducts.negative.map((p, i) => (
            <ProductRow
              key={p.name}
              rank={i + 1}
              name={p.name}
              count={p.count}
              avgScore={p.avgScore}
              accent="#CC3333"
              barColor="#CC3333"
            />
          ))
        )}
      </Card>
    </div>
  );
}
