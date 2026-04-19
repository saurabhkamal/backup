import { apiClient } from "@/lib/api-client";

// ─── Frontend types (used by hooks and components) ───────────────────────────

export interface FunnelStep {
  step: string;
  count: number;
  conversionRate: number;
}

export interface CohortRow {
  cohort: string;
  size: number;
  retention: number[];
}

export interface HeatmapCell {
  hour: number;
  day: number;
  value: number;
}

export interface FunnelData {
  steps: FunnelStep[];
  overallConversion: number;
}

export interface CohortData {
  weeks: string[];
  rows: CohortRow[];
}

export interface HeatmapData {
  cells: HeatmapCell[];
  maxValue: number;
}

// ─── API response shapes ──────────────────────────────────────────────────────

interface ApiFunnelStage {
  stage: string;
  count: number;
  drop_off_pct: number;
}

interface ApiBehaviorResponse {
  funnel: ApiFunnelStage[];
  cohorts: unknown[];
  top_products: unknown[];
  period: { start: string; end: string };
  heatmap_url: string | null;
}

interface ApiCohortResult {
  cohort_by: string;
  metric: string;
  data: CohortData[];  // first element is the cohort table
}

// ─── Mappers ─────────────────────────────────────────────────────────────────

function mapFunnel(raw: ApiBehaviorResponse): FunnelData {
  const stages = raw.funnel ?? [];
  const topCount = stages[0]?.count ?? 1;
  const steps: FunnelStep[] = stages.map((s) => ({
    step: s.stage.replace("_", " "),
    count: s.count,
    conversionRate: Math.round((s.count / Math.max(topCount, 1)) * 100),
  }));
  const last = stages[stages.length - 1]?.count ?? 0;
  return {
    steps,
    overallConversion: Math.round((last / Math.max(topCount, 1)) * 100),
  };
}

// ─── Service ─────────────────────────────────────────────────────────────────

export interface BehaviorNarrative {
  id: string;
  type: string;
  summary: string;
  key_findings: string[];
  bottleneck_stage: string | null;
  model_used: string | null;
  generated_at: string;
}

export const analyticsService = {
  async getBehaviorNarrative(): Promise<BehaviorNarrative | null> {
    try {
      return await apiClient.get<BehaviorNarrative>("/analytics/behavior/narrative");
    } catch {
      return null;
    }
  },

  async getFunnelData(): Promise<FunnelData> {
    const raw = await apiClient.get<ApiBehaviorResponse>("/analytics/behavior");
    return mapFunnel(raw);
  },

  async getCohortData(): Promise<CohortData> {
    const raw = await apiClient.get<ApiCohortResult>("/analytics/cohorts");
    // backend returns { data: [{ weeks, rows }] }
    return raw.data?.[0] ?? { weeks: [], rows: [] };
  },

  async getHeatmapData(): Promise<HeatmapData> {
    return apiClient.get<HeatmapData>("/analytics/heatmap");
  },
};
