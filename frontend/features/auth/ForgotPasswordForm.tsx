"use client";

import { useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.post<{ message: string; dev_token?: string }>(
        "/auth/forgot-password",
        { email }
      );
      setDevToken(res.dev_token ?? null);
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="space-y-4">
        <div className="rounded-[6px] bg-[#2D9E6B]/10 border border-[#2D9E6B]/30 px-4 py-3 text-[13px] text-[#2D9E6B]">
          Check your email for a reset link.
        </div>

        {devToken && (
          <div className="rounded-[6px] bg-[#E8940A]/10 border border-[#E8940A]/30 px-4 py-3 text-[12px] text-[#E8940A]">
            <p className="font-semibold mb-1">Development mode — reset token:</p>
            <Link
              href={`/reset-password?token=${devToken}`}
              className="font-mono break-all underline"
            >
              Go to reset password →
            </Link>
          </div>
        )}

        <Link
          href="/login"
          className="block text-center text-[13px] text-[#0A66C2] hover:underline mt-2"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
          Email address
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] placeholder-[#8A8A8A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
          placeholder="you@company.com"
        />
      </div>

      {error && (
        <p className="text-[13px] text-[#CC3333]">{error}</p>
      )}

      <button
        type="submit"
        disabled={isLoading || !email}
        className="w-full h-10 rounded-[6px] bg-[#0A66C2] text-white text-[14px] font-semibold hover:bg-[#004182] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Sending…" : "Send reset link"}
      </button>

      <p className="text-center text-[13px] text-[#8A8A8A]">
        Remember your password?{" "}
        <Link href="/login" className="text-[#0A66C2] font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
