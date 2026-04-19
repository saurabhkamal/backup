"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await authService.login(email, password);
      if (user.role !== "admin") {
        authService.logout();
        setError("Access denied. Admin credentials required.");
        return;
      }
      router.replace("/users");
    } catch (err: unknown) {
      const message = err && typeof err === "object" && "message" in err
        ? String((err as { message: string }).message)
        : "Invalid credentials.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-2">
          <span className="text-[24px] font-bold text-[#0A66C2]">PulseIQ</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white bg-[#CC3333] px-2 py-0.5 rounded">
            Admin
          </span>
        </div>
        <p className="text-[14px] text-[#4A4A4A]">Sign in to the admin panel</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-[8px] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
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
              className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
              placeholder="admin@yourcompany.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-[6px] bg-[#CC3333]/8 border border-[#CC3333]/30 px-3 py-2.5 text-[13px] text-[#CC3333]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-[6px] bg-[#0A66C2] text-white text-[14px] font-semibold hover:bg-[#004182] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>

      <p className="text-center text-[12px] text-[#8A8A8A] mt-6">
        Admin access only · PulseIQ platform
      </p>
    </div>
  );
}
