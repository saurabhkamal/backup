"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { authService } from "@/services/auth.service";

export function ChangePasswordForm() {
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
      await authService.changePassword(currentPassword, newPassword);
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
    <Card>
      <CardHeader title="Change password" />
      <p className="text-[13px] text-[#8A8A8A] mb-5 -mt-2">
        Enter your current password to set a new one. Minimum 8 characters.
      </p>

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
    </Card>
  );
}
