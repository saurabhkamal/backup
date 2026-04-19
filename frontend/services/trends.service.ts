import { apiClient } from "@/lib/api-client";
import type { TrendPrediction, SignalStrength, PaginatedResponse } from "@/types";

interface GetTrendsParams {
  page?: number;
  pageSize?: number;
  limit?: number;
}

// Shape the backend actually returns (snake_case)
interface ApiTrendItem {
  id: string;
  title: string;
  description: string;
  confidence: number;
  category: string | null;
  signal_strength: string;
  horizon_days: number | null;
  generated_at: string;
}

interface ApiPaginatedTrends {
  data: ApiTrendItem[];
  meta: { page: number; page_size: number; total: number; total_pages: number };
}

function mapTrend(raw: ApiTrendItem): TrendPrediction {
  const horizonDays = raw.horizon_days ?? 30;
  const forecastPeriod =
    horizonDays >= 365
      ? `${Math.round(horizonDays / 365)} year${Math.round(horizonDays / 365) > 1 ? "s" : ""}`
      : horizonDays >= 30
      ? `${Math.round(horizonDays / 30)} month${Math.round(horizonDays / 30) > 1 ? "s" : ""}`
      : `${horizonDays} day${horizonDays > 1 ? "s" : ""}`;

  // Normalise signal_strength to a known value; fallback to "medium"
  const strength = (["high", "medium", "low"] as SignalStrength[]).includes(
    raw.signal_strength as SignalStrength
  )
    ? (raw.signal_strength as SignalStrength)
    : "medium";

  return {
    id: raw.id,
    trendName: raw.title,
    description: raw.description,
    category: raw.category ?? null,
    signalStrength: strength,
    confidence: raw.confidence,
    forecastPeriod,
    horizonDays: raw.horizon_days ?? 30,
    createdAt: raw.generated_at,
  };
}

export const trendsService = {
  async getTrends(params: GetTrendsParams = {}): Promise<PaginatedResponse<TrendPrediction>> {
    const raw = await apiClient.get<ApiPaginatedTrends>("/analytics/trends", {
      params: {
        page: params.page ?? 1,
        page_size: params.limit ?? params.pageSize ?? 20,
      },
    });
    return {
      data: raw.data.map(mapTrend),
      meta: {
        page: raw.meta.page,
        pageSize: raw.meta.page_size,
        total: raw.meta.total,
        totalPages: raw.meta.total_pages,
      },
    };
  },
};
