"use client";

import { useAgentStatus } from "@/hooks/useAgentStatus";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import type { AgentStatus, AgentStatusValue } from "@/types";

const STATUS_DOT: Record<AgentStatusValue, string> = {
  active: "bg-[#2D9E6B]",
  idle: "bg-[#E8940A]",
  never: "bg-[#D9D8D3]",
};

const STATUS_LABEL: Record<AgentStatusValue, string> = {
  active: "Active",
  idle: "Idle",
  never: "Not run",
};

const STATUS_TEXT: Record<AgentStatusValue, string> = {
  active: "text-[#2D9E6B]",
  idle: "text-[#E8940A]",
  never: "text-[#8A8A8A]",
};

const AGENT_ICONS: Record<string, string> = {
  BehaviorAnalysisAgent: "📊",
  TrendPredictionAgent: "📈",
  SentimentAgent: "💬",
  RecommendationAgent: "🎯",
};

function formatLastRun(iso: string | null): string {
  if (!iso) return "Never run";
  const d = new Date(iso);
  const now = Date.now();
  const diffMs = now - d.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  const diffM = Math.floor(diffMs / 60000);
  if (diffM < 60) return `${diffM}m ago`;
  if (diffH < 24) return `${diffH}h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function AgentRow({ agent }: { agent: AgentStatus }) {
  const icon = AGENT_ICONS[agent.agent] ?? "🤖";
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[#F3F2EF] last:border-0">
      {/* Icon */}
      <div className="h-9 w-9 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center shrink-0 text-[18px]">
        {icon}
      </div>

      {/* Name + description */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">
          {agent.agent.replace("Agent", " Agent")}
        </p>
        <p className="text-[11px] text-[#8A8A8A] truncate">{agent.description}</p>
      </div>

      {/* Right side: status + stats */}
      <div className="text-right shrink-0 space-y-0.5">
        <div className="flex items-center justify-end gap-1.5">
          <span className={`h-2 w-2 rounded-full ${STATUS_DOT[agent.status]}`} />
          <span className={`text-[11px] font-semibold ${STATUS_TEXT[agent.status]}`}>
            {STATUS_LABEL[agent.status]}
          </span>
        </div>
        <p className="text-[10px] text-[#8A8A8A]">
          {agent.itemCount.toLocaleString()} items
        </p>
        <p className="text-[10px] text-[#8A8A8A]">{formatLastRun(agent.lastRun)}</p>
      </div>
    </div>
  );
}

export function AgentStatusPanel() {
  const { data, isLoading } = useAgentStatus();

  return (
    <Card>
      <CardHeader
        title="AI Agents"
        action={
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#2D9E6B]" />
            <span className="text-[12px] text-[#8A8A8A]">Live</span>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-2.5 w-24" />
              </div>
              <div className="space-y-1.5 text-right">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-2 w-10" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          {data.map((agent) => (
            <AgentRow key={agent.agent} agent={agent} />
          ))}
        </div>
      )}
    </Card>
  );
}
