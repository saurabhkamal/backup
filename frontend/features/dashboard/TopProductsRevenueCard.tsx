"use client";

import Link from "next/link";
import { useTopProductsRevenue } from "@/hooks/useTopProductsRevenue";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import type { TopProductRevenue } from "@/types";

const RANK_COLORS = ["#0A66C2", "#7C3AED", "#2D9E6B", "#E8940A", "#6B7280"];

function ProductRow({ product }: { product: TopProductRevenue }) {
  const color = RANK_COLORS[(product.rank - 1) % RANK_COLORS.length];
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[#F3F2EF] last:border-0">
      {/* Rank circle */}
      <span
        className="h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 text-white"
        style={{ backgroundColor: color }}
      >
        {product.rank}
      </span>

      {/* Name + bar */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-[#1A1A1A] truncate">{product.name}</p>
        <div className="mt-1 h-1.5 rounded-full bg-[#EAE9E4] overflow-hidden w-full">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${product.barPct}%`, backgroundColor: color }}
          />
        </div>
      </div>

      {/* Revenue + orders */}
      <div className="text-right shrink-0">
        <p className="text-[13px] font-semibold text-[#1A1A1A]">
          ${product.revenue.toLocaleString("en-US", { maximumFractionDigits: 0 })}
        </p>
        <p className="text-[11px] text-[#8A8A8A]">{product.orders} orders</p>
      </div>
    </div>
  );
}

export function TopProductsRevenueCard() {
  const { data, isLoading, error } = useTopProductsRevenue(5);

  return (
    <Card>
      <CardHeader
        title="Top Products by Revenue"
        action={
          <Link
            href="/analytics/behavior"
            className="text-[13px] text-[#0A66C2] hover:text-[#004182] font-medium transition-colors"
          >
            View all
          </Link>
        }
      />

      {isLoading && (
        <div className="space-y-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-2.5">
              <Skeleton className="h-6 w-6 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-1.5 w-2/3" />
              </div>
              <div className="space-y-1 text-right">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-2.5 w-12" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && (error || data.length === 0) && (
        <EmptyState
          title="No product data"
          description="Top products will appear after sales data is ingested."
        />
      )}

      {!isLoading && !error && data.length > 0 && (
        <div>
          {data.map((product) => (
            <ProductRow key={product.name} product={product} />
          ))}
          <p className="text-[11px] text-[#8A8A8A] text-center pt-3">Last 30 days</p>
        </div>
      )}
    </Card>
  );
}
