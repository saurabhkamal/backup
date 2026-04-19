"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ROLE_LABELS } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import type { User, UserRole } from "@/types";

export function ProfileSettings() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(authService.getUser());
  }, []);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card>
      <CardHeader title="Profile" />
      <div className="space-y-5">
        {/* Avatar row */}
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-[#0A66C2] flex items-center justify-center text-white text-[22px] font-bold select-none shrink-0">
            {initials}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#1A1A1A]">{user.name}</p>
            <p className="text-[13px] text-[#8A8A8A]">{user.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="role">{ROLE_LABELS[user.role as UserRole] ?? user.role}</Badge>
              {user.organizationName && (
                <span className="text-[12px] text-[#8A8A8A]">{user.organizationName}</span>
              )}
            </div>
          </div>
        </div>

        <div className="h-px bg-[#D9D8D3]" />

        <div>
          <label className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
            Full name
          </label>
          <input
            type="text"
            value={user.name}
            disabled
            className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#8A8A8A] bg-[#F3F2EF] cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
            Email address
            <span className="ml-2 text-[11px] font-normal text-[#8A8A8A]">managed by your administrator</span>
          </label>
          <input
            type="email"
            value={user.email}
            disabled
            className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#8A8A8A] bg-[#F3F2EF] cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
            Role
            <span className="ml-2 text-[11px] font-normal text-[#8A8A8A]">assigned by your administrator</span>
          </label>
          <input
            type="text"
            value={ROLE_LABELS[user.role as UserRole] ?? user.role}
            disabled
            className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#8A8A8A] bg-[#F3F2EF] cursor-not-allowed"
          />
        </div>
      </div>
    </Card>
  );
}
