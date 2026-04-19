import type { ApiError } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL && typeof window !== "undefined") {
  console.warn("NEXT_PUBLIC_API_URL is not set");
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private buildUrl(
    path: string,
    params?: Record<string, string | number | boolean | undefined>
  ): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private getToken(): string | null {
    return typeof window !== "undefined" ? localStorage.getItem("piq_access_token") : null;
  }

  private async tryRefreshToken(): Promise<string | null> {
    const refreshToken =
      typeof window !== "undefined" ? localStorage.getItem("piq_refresh_token") : null;
    if (!refreshToken) return null;
    try {
      const res = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.access_token) {
        localStorage.setItem("piq_access_token", data.access_token);
        if (data.refresh_token) {
          localStorage.setItem("piq_refresh_token", data.refresh_token);
        }
        return data.access_token as string;
      }
    } catch {
      // refresh failed — caller will redirect to login
    }
    return null;
  }

  private async request<T>(
    path: string,
    options: RequestOptions = {},
    isRetry = false
  ): Promise<T> {
    const { params, ...fetchOptions } = options;
    const url = this.buildUrl(path, params);

    const token = this.getToken();

    const response = await fetch(url, {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...fetchOptions.headers,
      },
      credentials: "include",
    });

    // Auto-refresh on 401: try once, then redirect to login
    if (response.status === 401 && !isRetry && path !== "/auth/refresh") {
      const newToken = await this.tryRefreshToken();
      if (newToken) {
        return this.request<T>(path, options, true);
      }
      // Refresh failed — clear session and redirect
      if (typeof window !== "undefined") {
        localStorage.removeItem("piq_access_token");
        localStorage.removeItem("piq_refresh_token");
        localStorage.removeItem("piq_user");
        window.location.href = "/login";
      }
    }

    if (!response.ok) {
      let errorBody: { error?: ApiError } = {};
      try {
        errorBody = await response.json();
      } catch {
        // ignore parse errors
      }
      const error: ApiError = errorBody.error ?? {
        code: String(response.status),
        message: response.statusText || "An unexpected error occurred",
      };
      throw error;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...options, method: "GET" });
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      ...options,
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      ...options,
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }
}

export const apiClient = new ApiClient(
  API_BASE_URL ?? "http://localhost:8000/api/v1"
);
