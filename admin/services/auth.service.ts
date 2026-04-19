import type { UserRole } from "@/types";

const TOKEN_KEY = "piq_admin_token";
const REFRESH_KEY = "piq_admin_refresh";
const USER_KEY = "piq_admin_user";

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  orgId: string;
  orgName: string;
}

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    organization_id: string;
    org_name: string;
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

class AuthService {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(REFRESH_KEY);
  }

  getSession(): AdminSession | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AdminSession) : null;
    } catch {
      return null;
    }
  }

  async login(email: string, password: string): Promise<AdminSession> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      let msg = "Invalid credentials.";
      try {
        const body = await res.json();
        msg = body?.error?.message ?? body?.detail ?? msg;
      } catch { /* ignore */ }
      throw new Error(msg);
    }

    const data: LoginResponse = await res.json();
    const session: AdminSession = {
      userId: data.user.id,
      email: data.user.email,
      name: data.user.name,
      role: data.user.role,
      orgId: data.user.organization_id,
      orgName: data.user.org_name || "Organization",
    };

    localStorage.setItem(TOKEN_KEY, data.access_token);
    localStorage.setItem(REFRESH_KEY, data.refresh_token);
    localStorage.setItem(USER_KEY, JSON.stringify(session));

    return session;
  }

  async tryRefreshToken(): Promise<string | null> {
    const refresh = this.getRefreshToken();
    if (!refresh) return null;

    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.access_token) {
        localStorage.setItem(TOKEN_KEY, data.access_token);
        if (data.refresh_token) localStorage.setItem(REFRESH_KEY, data.refresh_token);
        return data.access_token;
      }
      return null;
    } catch {
      return null;
    }
  }

  async changePassword(email: string, currentPassword: string, newPassword: string): Promise<void> {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });

    if (!res.ok) {
      let msg = "Failed to change password.";
      try {
        const body = await res.json();
        msg = body?.error?.message ?? body?.detail ?? msg;
      } catch { /* ignore */ }
      throw new Error(msg);
    }
  }

  logout(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export const authService = new AuthService();
