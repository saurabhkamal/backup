import type { Metadata } from "next";
import { ProfileSettings } from "@/features/profile/ProfileSettings";

export const metadata: Metadata = { title: "Profile & Settings — PulseIQ Admin" };

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold text-[#1A1A1A]">Profile &amp; Settings</h1>
        <p className="text-[14px] text-[#8A8A8A] mt-1">Manage your profile information and account security.</p>
      </div>
      <ProfileSettings />
    </div>
  );
}
