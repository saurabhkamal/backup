"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { AdminShell } from "@/components/layout/AdminShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [orgName, setOrgName] = useState<string | undefined>(undefined);

  useEffect(() => {
    const session = authService.getSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    if (session.role !== "admin") {
      authService.logout();
      router.replace("/login");
      return;
    }
    setOrgName(session.orgName);
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#F3F2EF] flex items-center justify-center">
        <div className="text-[14px] text-[#8A8A8A]">Loading…</div>
      </div>
    );
  }

  return <AdminShell orgName={orgName}>{children}</AdminShell>;
}
