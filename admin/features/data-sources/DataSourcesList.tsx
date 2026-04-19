"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
import { authService } from "@/services/auth.service";
import type { DataSource } from "@/types";

const STATUS_STYLES: Record<DataSource["status"], string> = {
  active: "bg-[#2D9E6B]/10 text-[#2D9E6B]",
  error: "bg-[#CC3333]/10 text-[#CC3333]",
  paused: "bg-[#E8940A]/10 text-[#E8940A]",
};

const TYPE_LABELS: Record<DataSource["type"], string> = {
  rest_api: "REST API",
  csv_upload: "CSV Upload",
  webhook: "Webhook",
};

export function DataSourcesList() {
  const [sources, setSources] = useState<DataSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const session = authService.getSession();
    if (!session) return;
    setIsLoading(true);
    setError("");
    try {
      const data = await adminService.listDataSources(session.orgId);
      setSources(data);
    } catch {
      setError("Failed to load data sources.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleStatusChange(source: DataSource, newStatus: "active" | "paused") {
    const session = authService.getSession();
    if (!session) return;
    try {
      await adminService.updateDataSource(source.id, { status: newStatus }, session.orgId);
      await load();
    } catch {
      alert("Failed to update data source status.");
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button variant="primary" size="sm" disabled>+ Add Data Source</Button>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <Skeleton className="h-5 w-48 mb-2" />
            <Skeleton className="h-4 w-72" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="primary" size="sm">+ Add Data Source</Button>
      </div>

      {error && (
        <div className="px-3 py-2.5 rounded-[6px] bg-[#CC3333]/8 border border-[#CC3333]/30 text-[13px] text-[#CC3333]">
          {error}
        </div>
      )}

      {sources.length === 0 && !error && (
        <Card>
          <div className="py-8 text-center text-[14px] text-[#8A8A8A]">
            No data sources configured yet.
          </div>
        </Card>
      )}

      {sources.map((source) => (
        <Card key={source.id}>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-[15px] font-semibold text-[#1A1A1A]">{source.name}</h3>
                <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[source.status]}`}>
                  {source.status.charAt(0).toUpperCase() + source.status.slice(1)}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-[#8A8A8A]">
                <span>Type: <span className="text-[#4A4A4A] font-medium">{TYPE_LABELS[source.type]}</span></span>
                <span>Created: <span className="text-[#4A4A4A]">{formatDate(source.createdAt)}</span></span>
                {source.lastSyncAt && (
                  <span>Last sync: <span className="text-[#4A4A4A]">{formatRelativeTime(source.lastSyncAt)}</span></span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">Configure</Button>
              {source.status === "error" && <Button variant="danger" size="sm" onClick={() => handleStatusChange(source, "active")}>Retry</Button>}
              {source.status === "active" && <Button variant="secondary" size="sm" onClick={() => handleStatusChange(source, "paused")}>Pause</Button>}
              {source.status === "paused" && <Button variant="secondary" size="sm" onClick={() => handleStatusChange(source, "active")}>Resume</Button>}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
