"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/Card";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
import { authService } from "@/services/auth.service";
import type { AuditLogEntry } from "@/types";

export function AuditLogTable() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    const session = authService.getSession();
    if (!session) return;
    setIsLoading(true);
    setError("");
    try {
      const res = await adminService.listAuditLogs(session.orgId, page, 50);
      setLogs(res.data);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch {
      setError("Failed to load audit logs.");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const filtered = logs.filter(
    (l) =>
      l.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.resourceType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card padding={false}>
      <div className="p-6 pb-4 flex items-center justify-between gap-3">
        <input
          type="search"
          placeholder="Filter by user, action, or resource…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 px-3 rounded-[6px] border border-[#D9D8D3] text-[13px] bg-white focus:outline-none focus:border-[#0A66C2] w-72"
        />
        <p className="text-[12px] text-[#8A8A8A]">
          {total > 0 ? `${total.toLocaleString()} entries · ` : ""}Read-only · append-only log
        </p>
      </div>

      {error && (
        <div className="mx-6 mb-4 px-3 py-2.5 rounded-[6px] bg-[#CC3333]/8 border border-[#CC3333]/30 text-[13px] text-[#CC3333]">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[#D9D8D3]">
              {["Timestamp", "User", "Action", "Resource", "IP Address"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] first:pl-6">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} columns={5} />)
              : filtered.map((log, i) => (
                  <tr key={log.id} className={`border-b border-[#D9D8D3] hover:bg-[#F0F7FF] transition-colors ${i % 2 === 0 ? "bg-white" : "bg-[#F9F9F7]"}`}>
                    <td className="pl-6 pr-4 py-3 text-[#8A8A8A]" title={formatDate(log.createdAt)}>
                      {formatRelativeTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-[#4A4A4A]">{log.userEmail}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[#0A66C2]">{log.action}</td>
                    <td className="px-4 py-3 text-[#4A4A4A]">
                      {log.resourceType}
                      {log.resourceId && (
                        <span className="ml-1 text-[#8A8A8A] font-mono text-[11px]">#{log.resourceId.slice(0, 8)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-[#8A8A8A]">
                      {log.ipAddress ?? "—"}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="py-10 text-center text-[14px] text-[#8A8A8A]">
          {logs.length === 0 ? "No audit log entries yet." : "No logs match your filter."}
        </div>
      )}

      {totalPages > 1 && (
        <div className="p-4 flex items-center justify-between border-t border-[#D9D8D3]">
          <span className="text-[12px] text-[#8A8A8A]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-[12px] border border-[#D9D8D3] rounded-[6px] hover:bg-[#EAE9E4] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-[12px] border border-[#D9D8D3] rounded-[6px] hover:bg-[#EAE9E4] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
