// ─── User & Auth ────────────────────────────────────────────────────────────

export type UserRole = "admin" | "analyst" | "marketer" | "viewer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// ─── API Responses ───────────────────────────────────────────────────────────

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ─── Dashboard / KPI ─────────────────────────────────────────────────────────

export type TrendDirection = "up" | "down" | "flat";

export interface KpiMetric {
  id: string;
  label: string;
  value: string | number;
  formattedValue: string;
  trend: TrendDirection;
  trendValue: string;
  sparkline?: number[];
}

// ─── Insights ────────────────────────────────────────────────────────────────

export type InsightPriority = "high" | "medium" | "low";

export interface Insight {
  id: string;
  title: string;
  description: string;
  priority: InsightPriority;
  agentType: string;
  model: string;
  sourceDataSummary?: string;
  createdAt: string;
  organizationId: string;
}

// ─── Sentiment ───────────────────────────────────────────────────────────────

export type SentimentLabel = "positive" | "neutral" | "negative";

export interface SentimentResult {
  id: string;
  feedbackId: string;
  label: SentimentLabel;
  score: number;
  productId?: string;
  productName?: string;
  createdAt: string;
}

export interface SentimentSummary {
  positive: number;
  neutral: number;
  negative: number;
  averageScore: number;
  total: number;
  lastRun: string | null;
  modelUsed: string | null;
}

export interface SentimentTopProduct {
  name: string;
  count: number;
  avgScore: number;
}

export interface SentimentTopProductsData {
  positive: SentimentTopProduct[];
  negative: SentimentTopProduct[];
}

// ─── Trends ──────────────────────────────────────────────────────────────────

export type SignalStrength = "high" | "medium" | "low";

export interface TrendPrediction {
  id: string;
  trendName: string;
  description: string;
  category: string | null;
  signalStrength: SignalStrength;
  confidence: number;
  forecastPeriod: string;
  horizonDays: number;
  createdAt: string;
}

// ─── Dashboard enhanced widgets ───────────────────────────────────────────────

export interface SparklinePoint {
  day: string;
  revenue: number;
}

export interface TopProductRevenue {
  rank: number;
  name: string;
  revenue: number;
  orders: number;
  barPct: number;
}

export type AgentStatusValue = "active" | "idle" | "never";

export interface AgentStatus {
  agent: string;
  description: string;
  modelUsed: string;
  lastRun: string | null;
  itemCount: number;
  status: AgentStatusValue;
}

export interface ActivityFeedItem {
  id: string;
  agent: string;
  description: string;
  timestamp: string | null;
  icon: string;
}
