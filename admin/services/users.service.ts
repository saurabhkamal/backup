import { apiClient } from "@/lib/api-client";
import type { AdminUser, PaginatedResponse } from "@/types";

interface ApiUserResponse {
  id: string;
  email: string;
  name: string;
  role: "admin" | "analyst" | "marketer" | "viewer";
  organization_id: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

function mapUser(u: ApiUserResponse): AdminUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.is_active ? "active" : "inactive",
    organizationId: u.organization_id,
    createdAt: u.created_at,
    lastActiveAt: u.last_login_at ?? undefined,
  };
}

interface ApiPaginatedUsers {
  data: ApiUserResponse[];
  meta: { page: number; page_size: number; total: number; total_pages: number };
}

class UsersService {
  async listUsers(page = 1, pageSize = 20): Promise<PaginatedResponse<AdminUser>> {
    const res = await apiClient.get<ApiPaginatedUsers>("/users", {
      params: { page, page_size: pageSize },
    });
    return {
      data: res.data.map(mapUser),
      meta: {
        page: res.meta.page,
        pageSize: res.meta.page_size,
        total: res.meta.total,
        totalPages: res.meta.total_pages,
      },
    };
  }

  async createUser(payload: {
    email: string;
    name: string;
    role: AdminUser["role"];
  }): Promise<AdminUser> {
    const res = await apiClient.post<ApiUserResponse>("/users", payload);
    return mapUser(res);
  }

  async updateUser(
    userId: string,
    payload: { name?: string; role?: AdminUser["role"] }
  ): Promise<AdminUser> {
    const res = await apiClient.patch<ApiUserResponse>(`/users/${userId}`, payload);
    return mapUser(res);
  }

  async deactivateUser(userId: string): Promise<void> {
    await apiClient.delete<void>(`/users/${userId}`);
  }
}

export const usersService = new UsersService();
