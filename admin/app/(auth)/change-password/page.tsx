"use client";

import { useState } from "react";
import Link from "next/link";
import { authService } from "@/services/auth.service";

export default function ChangePasswordPage() {
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setIsLoading(true);
    try {
      await authService.changePassword(email, currentPassword, newPassword);
      setSuccess(true);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to change password. Please try again.";
      setError(msg);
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
        <p className="text-[14px] text-[#4A4A4A]">Change your password</p>
      </div>

      <div className="bg-white rounded-[8px] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-8">
        {success ? (
          <div className="text-center space-y-4">
            {/* Success icon */}
            <div className="mx-auto w-12 h-12 rounded-full bg-[#2D9E6B]/10 flex items-center justify-center">
              <svg className="w-6 h-6 text-[#2D9E6B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#1A1A1A]">Password updated</p>
              <p className="text-[13px] text-[#4A4A4A] mt-1">
                You can now sign in with your new password.
              </p>
            </div>
            <Link
              href="/login"
              className="block w-full h-10 rounded-[6px] bg-[#0A66C2] text-white text-[14px] font-semibold hover:bg-[#004182] transition-colors leading-10 text-center"
            >
              Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="cp-email" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
                Email address
              </label>
              <input
                id="cp-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourcompany.com"
                className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="cp-current" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
                Current password
              </label>
              <input
                id="cp-current"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="cp-new" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
                New password
              </label>
              <input
                id="cp-new"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="cp-confirm" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
                Confirm new password
              </label>
              <input
                id="cp-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full h-10 px-3 rounded-[6px] border text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 transition-colors ${
                  confirmPassword && confirmPassword !== newPassword
                    ? "border-[#CC3333] focus:border-[#CC3333] focus:ring-[#CC3333]/20"
                    : "border-[#D9D8D3] focus:border-[#0A66C2] focus:ring-[#0A66C2]/20"
                }`}
              />
              {confirmPassword && confirmPassword !== newPassword && (
                <p className="mt-1 text-[12px] text-[#CC3333]">Passwords do not match</p>
              )}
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
              {isLoading ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
      </div>

      <p className="text-center text-[13px] text-[#4A4A4A] mt-5">
        Remember your password?{" "}
        <Link href="/login" className="text-[#0A66C2] hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
