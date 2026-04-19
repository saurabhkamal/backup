"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ROLE_LABELS } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import type { AdminSession } from "@/services/auth.service";
import type { UserRole } from "@/types";

// ── Change Password Form ──────────────────────────────────────────────────────

function ChangePasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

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
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to update password. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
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

      {success && (
        <div className="rounded-[6px] bg-[#2D9E6B]/8 border border-[#2D9E6B]/30 px-3 py-2.5 text-[13px] text-[#2D9E6B] flex items-center gap-2">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Password updated successfully.
        </div>
      )}

      <div className="pt-1">
        <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
          Update password
        </Button>
      </div>
    </form>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function ProfileSettings() {
  const [session, setSession] = useState<AdminSession | null>(null);

  useEffect(() => {
    setSession(authService.getSession());
  }, []);

  if (!session) return null;

  const initials = session.name
    .split(" ")
    .map((p) => p.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 max-w-[720px]">
      {/* Profile Info */}
      <Card>
        <h2 className="text-[16px] font-semibold text-[#1A1A1A] mb-5">Profile information</h2>
        <div className="flex items-center gap-5 pb-5 border-b border-[#D9D8D3]">
          <div className="h-16 w-16 rounded-full bg-[#CC3333] flex items-center justify-center text-white text-[22px] font-semibold shrink-0">
            {initials}
          </div>
          <div>
            <p className="text-[18px] font-semibold text-[#1A1A1A]">{session.name}</p>
            <p className="text-[14px] text-[#4A4A4A]">{session.email}</p>
            <span className="inline-block mt-1.5 text-[11px] font-semibold uppercase tracking-wider text-white bg-[#CC3333] px-2 py-0.5 rounded">
              {ROLE_LABELS[session.role as UserRole] ?? session.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mt-5 text-[13px]">
          <div>
            <p className="text-[#8A8A8A] font-medium mb-0.5">Full name</p>
            <p className="text-[#1A1A1A]">{session.name}</p>
          </div>
          <div>
            <p className="text-[#8A8A8A] font-medium mb-0.5">Email address</p>
            <p className="text-[#1A1A1A]">{session.email}</p>
          </div>
          <div>
            <p className="text-[#8A8A8A] font-medium mb-0.5">Role</p>
            <p className="text-[#1A1A1A]">{ROLE_LABELS[session.role as UserRole] ?? session.role}</p>
          </div>
          <div>
            <p className="text-[#8A8A8A] font-medium mb-0.5">Organization</p>
            <p className="text-[#1A1A1A]">{session.orgName}</p>
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card>
        <h2 className="text-[16px] font-semibold text-[#1A1A1A] mb-1">Change password</h2>
        <p className="text-[13px] text-[#8A8A8A] mb-5">
          Enter your current password to set a new one. Minimum 8 characters.
        </p>
        <ChangePasswordForm email={session.email} />
      </Card>
    </div>
  );
}
