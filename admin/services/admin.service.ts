import { apiClient } from "@/lib/api-client";
import type { DataSource, ApiKey, AuditLogEntry, PaginatedResponse } from "@/types";

// ── Data Sources ────────────────────────────────────────────────────────────

interface ApiDataSource {
  id: string;
  name: string;
  type: string;
  status: string;
  last_synced_at: string | null;
  created_at: string;
}

function mapDataSource(d: ApiDataSource, orgId: string): DataSource {
  const typeMap: Record<string, DataSource["type"]> = {
    api_push: "rest_api",
    csv_upload: "csv_upload",
    webhook: "webhook",
  };
  return {
    id: d.id,
    name: d.name,
    type: typeMap[d.type] ?? "rest_api",
    status: d.status as DataSource["status"],
    organizationId: orgId,
    lastSyncAt: d.last_synced_at ?? undefined,
    createdAt: d.created_at,
  };
}

// ── API Keys ────────────────────────────────────────────────────────────────

interface ApiKeyResponse {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  is_active: boolean;
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string;
}

interface ApiKeyCreatedResponse extends ApiKeyResponse {
  raw_key: string;
}

function mapApiKey(k: ApiKeyResponse, orgId: string): ApiKey {
  return {
    id: k.id,
    name: k.name,
    keyPrefix: k.key_prefix,
    organizationId: orgId,
    createdAt: k.created_at,
    lastUsedAt: k.last_used_at ?? undefined,
    isActive: k.is_active,
  };
}

// ── Audit Logs ──────────────────────────────────────────────────────────────

interface ApiAuditLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown>;
  occurred_at: string;
}

interface ApiPaginatedAudit {
  data: ApiAuditLog[];
  meta: { page: number; page_size: number; total: number; total_pages: number };
}

function mapAuditLog(l: ApiAuditLog, orgId: string): AuditLogEntry {
  return {
    id: l.id,
    userId: l.user_id ?? "",
    userEmail: l.user_email ?? "system",
    action: l.action,
    resourceType: l.entity_type ?? "—",
    resourceId: l.entity_id ?? undefined,
    ipAddress: l.ip_address ?? undefined,
    organizationId: orgId,
    createdAt: l.occurred_at,
    metadata: l.metadata,
  };
}

// ── Service Class ────────────────────────────────────────────────────────────

class AdminService {
  // Data Sources
  async listDataSources(orgId: string): Promise<DataSource[]> {
    const rows = await apiClient.get<ApiDataSource[]>("/admin/data-sources");
    return rows.map((d) => mapDataSource(d, orgId));
  }

  async createDataSource(payload: {
    name: string;
    type: string;
    config?: Record<string, unknown>;
  }, orgId: string): Promise<DataSource> {
    const res = await apiClient.post<ApiDataSource>("/admin/data-sources", payload);
    return mapDataSource(res, orgId);
  }

  async updateDataSource(
    sourceId: string,
    payload: { name?: string; status?: string; config?: Record<string, unknown> },
    orgId: string,
  ): Promise<DataSource> {
    const res = await apiClient.patch<ApiDataSource>(`/admin/data-sources/${sourceId}`, payload);
    return mapDataSource(res, orgId);
  }

  // API Keys
  async listApiKeys(orgId: string): Promise<ApiKey[]> {
    const rows = await apiClient.get<ApiKeyResponse[]>("/admin/api-keys");
    return rows.map((k) => mapApiKey(k, orgId));
  }

  async createApiKey(
    payload: { name: string; scopes?: string[] },
    orgId: string,
  ): Promise<ApiKey & { rawKey: string }> {
    const res = await apiClient.post<ApiKeyCreatedResponse>("/admin/api-keys", payload);
    return { ...mapApiKey(res, orgId), rawKey: res.raw_key };
  }

  async revokeApiKey(keyId: string): Promise<void> {
    await apiClient.delete<void>(`/admin/api-keys/${keyId}`);
  }

  // Audit Logs
  async listAuditLogs(
    orgId: string,
    page = 1,
    pageSize = 50,
  ): Promise<PaginatedResponse<AuditLogEntry>> {
    const res = await apiClient.get<ApiPaginatedAudit>("/admin/audit-logs", {
      params: { page, page_size: pageSize },
    });
    return {
      data: res.data.map((l) => mapAuditLog(l, orgId)),
      meta: {
        page: res.meta.page,
        pageSize: res.meta.page_size,
        total: res.meta.total,
        totalPages: res.meta.total_pages,
      },
    };
  }
}

export const adminService = new AdminService();
