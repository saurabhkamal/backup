"use client";

import { useActivityFeed } from "@/hooks/useActivityFeed";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ActivityFeedItem } from "@/types";

const ICON_STYLES: Record<string, { bg: string; text: string; emoji: string }> = {
  behavior:       { bg: "bg-[#0A66C2]/10", text: "text-[#0A66C2]", emoji: "📊" },
  trend:          { bg: "bg-[#E8940A]/10", text: "text-[#E8940A]", emoji: "📈" },
  sentiment:      { bg: "bg-[#7C3AED]/10", text: "text-[#7C3AED]", emoji: "💬" },
  recommendation: { bg: "bg-[#2D9E6B]/10", text: "text-[#2D9E6B]", emoji: "🎯" },
};

function formatTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const now = Date.now();
  const diffMs = now - d.getTime();
  const diffM = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMs / 3600000);
  const diffD = Math.floor(diffMs / 86400000);
  if (diffM < 1) return "just now";
  if (diffM < 60) return `${diffM}m ago`;
  if (diffH < 24) return `${diffH}h ago`;
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function FeedRow({ item }: { item: ActivityFeedItem }) {
  const style = ICON_STYLES[item.icon] ?? ICON_STYLES.behavior;
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-[#F3F2EF] last:border-0">
      {/* Icon */}
      <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-[16px] ${style.bg}`}>
        {style.emoji}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-semibold text-[#1A1A1A] truncate">{item.agent}</p>
        <p className="text-[12px] text-[#4A4A4A] leading-snug mt-0.5">{item.description}</p>
      </div>

      {/* Time */}
      <span className="text-[11px] text-[#8A8A8A] shrink-0 pt-0.5">
        {formatTime(item.timestamp)}
      </span>
    </div>
  );
}

export function ActivityFeedCard() {
  const { data, isLoading } = useActivityFeed(8);

  return (
    <Card>
      <CardHeader
        title="Activity Feed"
        action={
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2D9E6B] animate-pulse" />
            <span className="text-[12px] text-[#8A8A8A]">AI activity</span>
          </div>
        }
      />

      {isLoading && (
        <div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 py-2.5">
              <Skeleton className="h-8 w-8 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-full" />
              </div>
              <Skeleton className="h-3 w-10 shrink-0" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && data.length === 0 && (
        <EmptyState
          title="No activity yet"
          description="AI agent runs will appear here as your data is processed."
        />
      )}

      {!isLoading && data.length > 0 && (
        <div>
          {data.map((item) => (
            <FeedRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </Card>
  );
}
