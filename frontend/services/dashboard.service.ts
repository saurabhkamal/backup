import { apiClient } from "@/lib/api-client";
import type { KpiMetric, SparklinePoint, TopProductRevenue, AgentStatus, ActivityFeedItem } from "@/types";

// ─── Raw API shapes (snake_case from backend) ─────────────────────────────────

interface ApiTopProduct {
  rank: number;
  name: string;
  revenue: number;
  orders: number;
  bar_pct: number;
}

interface ApiAgentStatus {
  agent: string;
  description: string;
  model_used: string;
  last_run: string | null;
  item_count: number;
  status: string;
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

function mapTopProduct(r: ApiTopProduct): TopProductRevenue {
  return {
    rank: r.rank,
    name: r.name,
    revenue: r.revenue,
    orders: r.orders,
    barPct: r.bar_pct,
  };
}

function mapAgentStatus(r: ApiAgentStatus): AgentStatus {
  return {
    agent: r.agent,
    description: r.description,
    modelUsed: r.model_used,
    lastRun: r.last_run,
    itemCount: r.item_count,
    status: r.status as AgentStatus["status"],
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const dashboardService = {
  getKpiMetrics(): Promise<KpiMetric[]> {
    return apiClient.get<KpiMetric[]>("/dashboards/kpi");
  },

  getRevenueSparkline(days = 30): Promise<SparklinePoint[]> {
    return apiClient.get<SparklinePoint[]>(`/dashboards/revenue-sparkline?days=${days}`);
  },

  async getTopProductsRevenue(limit = 5): Promise<TopProductRevenue[]> {
    const rows = await apiClient.get<ApiTopProduct[]>(`/dashboards/top-products-revenue?limit=${limit}`);
    return rows.map(mapTopProduct);
  },

  async getAgentStatus(): Promise<AgentStatus[]> {
    const rows = await apiClient.get<ApiAgentStatus[]>("/dashboards/agent-status");
    return rows.map(mapAgentStatus);
  },

  getActivityFeed(limit = 8): Promise<ActivityFeedItem[]> {
    return apiClient.get<ActivityFeedItem[]>(`/dashboards/activity-feed?limit=${limit}`);
  },
};
