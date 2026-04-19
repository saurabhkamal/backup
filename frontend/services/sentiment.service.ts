import { apiClient } from "@/lib/api-client";
import type { SentimentResult, SentimentSummary, SentimentTopProduct, SentimentTopProductsData, PaginatedResponse } from "@/types";

interface GetSentimentParams {
  page?: number;
  pageSize?: number;
  productId?: string;
  label?: "positive" | "neutral" | "negative";
}

// Shape returned by the backend API
interface ApiSentimentSummary {
  positive_pct: number;
  neutral_pct: number;
  negative_pct: number;
  average_score: number;
  total: number;
  last_run: string | null;
  model_used: string | null;
}

interface ApiTopProduct {
  name: string;
  count: number;
  avg_score: number;
}

interface ApiTopProductsResponse {
  positive: ApiTopProduct[];
  negative: ApiTopProduct[];
}

interface ApiSentimentResult {
  id: string;
  feedback_id: string;
  sentiment: "positive" | "neutral" | "negative";
  score: number;
  confidence: number;
  product_id: string | null;
  product_name: string | null;
  analyzed_at: string;
}

interface ApiSentimentResponse {
  summary: ApiSentimentSummary;
  data: ApiSentimentResult[];
  total: number;
  page: number;
  limit: number;
}

function mapSummary(raw: ApiSentimentSummary): SentimentSummary {
  const total = raw.total;
  return {
    positive: Math.round((raw.positive_pct / 100) * total),
    neutral: Math.round((raw.neutral_pct / 100) * total),
    negative: Math.round((raw.negative_pct / 100) * total),
    averageScore: raw.average_score,
    total,
    lastRun: raw.last_run ?? null,
    modelUsed: raw.model_used ?? null,
  };
}

function mapTopProduct(raw: ApiTopProduct): SentimentTopProduct {
  return { name: raw.name, count: raw.count, avgScore: raw.avg_score };
}

function mapResult(raw: ApiSentimentResult): SentimentResult {
  return {
    id: raw.id,
    feedbackId: raw.feedback_id,
    label: raw.sentiment,
    score: raw.score,
    productId: raw.product_id ?? undefined,
    productName: raw.product_name ?? undefined,
    createdAt: raw.analyzed_at,
  };
}

export const sentimentService = {
  async getSentimentResults(
    params: GetSentimentParams = {}
  ): Promise<PaginatedResponse<SentimentResult>> {
    const raw = await apiClient.get<ApiSentimentResponse>("/sentiment", {
      params: {
        page: params.page ?? 1,
        limit: params.pageSize ?? 20,
        ...(params.productId ? { product_id: params.productId } : {}),
        ...(params.label ? { sentiment: params.label } : {}),
      },
    });
    return {
      data: raw.data.map(mapResult),
      meta: {
        page: raw.page,
        pageSize: raw.limit,
        total: raw.total,
        totalPages: Math.ceil(raw.total / raw.limit),
      },
    };
  },

  async getSentimentSummary(): Promise<SentimentSummary> {
    const raw = await apiClient.get<ApiSentimentSummary>("/sentiment/summary");
    return mapSummary(raw);
  },

  async getTopProducts(limit = 5): Promise<SentimentTopProductsData> {
    const raw = await apiClient.get<ApiTopProductsResponse>("/sentiment/top-products", {
      params: { limit },
    });
    return {
      positive: raw.positive.map(mapTopProduct),
      negative: raw.negative.map(mapTopProduct),
    };
  },
};
