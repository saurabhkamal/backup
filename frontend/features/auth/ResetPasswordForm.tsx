"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const t = searchParams.get("token");
    if (t) setToken(t);
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.post("/auth/reset-password", { token, new_password: password });
      setSuccess(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (e: unknown) {
      const err = e as { message?: string };
      setError(err?.message ?? "Reset failed. The link may have expired.");
    } finally {
      setIsLoading(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-[6px] bg-[#2D9E6B]/10 border border-[#2D9E6B]/30 px-4 py-3 text-[13px] text-[#2D9E6B]">
        Password updated. Redirecting to sign in…
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!searchParams.get("token") && (
        <div>
          <label htmlFor="token" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
            Reset token
          </label>
          <input
            id="token"
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] font-mono text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
            placeholder="Paste reset token"
          />
        </div>
      )}

      <div>
        <label htmlFor="password" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
          New password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
          placeholder="Min. 8 characters"
        />
      </div>

      <div>
        <label htmlFor="confirm" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
          Confirm new password
        </label>
        <input
          id="confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
          placeholder="Repeat password"
        />
      </div>

      {error && <p className="text-[13px] text-[#CC3333]">{error}</p>}

      <button
        type="submit"
        disabled={isLoading || !password || !confirm}
        className="w-full h-10 rounded-[6px] bg-[#0A66C2] text-white text-[14px] font-semibold hover:bg-[#004182] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Updating…" : "Set new password"}
      </button>

      <p className="text-center text-[13px] text-[#8A8A8A]">
        <Link href="/login" className="text-[#0A66C2] font-medium hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
