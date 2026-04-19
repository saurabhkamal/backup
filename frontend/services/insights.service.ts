import { apiClient } from "@/lib/api-client";
import type { Insight, PaginatedResponse } from "@/types";

interface GetInsightsParams {
  page?: number;
  pageSize?: number;
  limit?: number;
  priority?: "high" | "medium" | "low";
}

// Shape returned by the backend API
interface ApiInsight {
  id: string;
  type: string;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  source_agent: string | null;
  model_used: string | null;
  supporting_data: Record<string, unknown>;
  generated_at: string;
  expires_at: string | null;
  organization_id: string;
}

function mapInsight(raw: ApiInsight): Insight {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    priority: raw.priority,
    agentType: raw.source_agent ?? raw.type,
    model: raw.model_used ?? "gpt-4o",
    sourceDataSummary: undefined,
    createdAt: raw.generated_at,
    organizationId: raw.organization_id,
  };
}

interface ApiPaginatedInsights {
  data: ApiInsight[];
  meta: { page: number; page_size: number; total: number; total_pages: number };
}

export const insightsService = {
  async getInsights(params: GetInsightsParams = {}): Promise<PaginatedResponse<Insight>> {
    const raw = await apiClient.get<ApiPaginatedInsights>("/insights", {
      params: {
        page: params.page ?? 1,
        page_size: params.limit ?? params.pageSize ?? 20,
        ...(params.priority ? { priority: params.priority } : {}),
      },
    });
    return {
      data: raw.data.map(mapInsight),
      meta: {
        page: raw.meta.page,
        pageSize: raw.meta.page_size,
        total: raw.meta.total,
        totalPages: raw.meta.total_pages,
      },
    };
  },

  async getInsight(id: string): Promise<Insight> {
    const raw = await apiClient.get<ApiInsight>(`/insights/${id}`);
    return mapInsight(raw);
  },

  refreshInsights(): Promise<{ jobId: string }> {
    return apiClient.post<{ jobId: string }>("/insights/refresh");
  },
};
