import type { Metadata } from "next";
import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password — PulseIQ",
};

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#F3F2EF] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-[24px] font-bold text-[#0A66C2] tracking-tight">PulseIQ</h1>
          <p className="text-[14px] text-[#8A8A8A] mt-1">AI-Driven Consumer Insights</p>
        </div>
        <div className="bg-white rounded-[8px] border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-8">
          <h2 className="text-[20px] font-semibold text-[#1A1A1A] mb-1">Set new password</h2>
          <p className="text-[14px] text-[#8A8A8A] mb-6">
            Enter your new password below.
          </p>
          <ResetPasswordForm />
        </div>
      </div>
    </div>
  );
}
