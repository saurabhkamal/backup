"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
import { authService } from "@/services/auth.service";
import type { ApiKey } from "@/types";

export function ApiKeysList() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [newKeyName, setNewKeyName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    const session = authService.getSession();
    if (!session) return;
    setIsLoading(true);
    setError("");
    try {
      const data = await adminService.listApiKeys(session.orgId);
      setKeys(data);
    } catch {
      setError("Failed to load API keys.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    const session = authService.getSession();
    if (!session) return;
    setIsCreating(true);
    try {
      const res = await adminService.createApiKey({ name: newKeyName.trim() }, session.orgId);
      setCreatedKey(res.rawKey);
      setNewKeyName("");
      setShowCreateForm(false);
      await load();
    } catch {
      alert("Failed to create API key.");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleRevoke(key: ApiKey) {
    if (!confirm(`Revoke API key "${key.name}"? This cannot be undone.`)) return;
    try {
      await adminService.revokeApiKey(key.id);
      await load();
    } catch {
      alert("Failed to revoke API key.");
    }
  }

  return (
    <div className="space-y-4">
      {/* New key revealed */}
      {createdKey && (
        <div className="p-4 rounded-[8px] bg-[#2D9E6B]/8 border border-[#2D9E6B]/30">
          <p className="text-[13px] font-semibold text-[#2D9E6B] mb-1">API key created — copy it now</p>
          <p className="text-[12px] text-[#4A4A4A] mb-2">
            This key will not be shown again. Store it securely.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-[12px] font-mono bg-white border border-[#D9D8D3] rounded-[6px] px-3 py-2 break-all">
              {createdKey}
            </code>
            <button
              onClick={() => { navigator.clipboard.writeText(createdKey); }}
              className="text-[12px] text-[#0A66C2] hover:text-[#004182] font-medium whitespace-nowrap"
            >
              Copy
            </button>
          </div>
          <button
            onClick={() => setCreatedKey(null)}
            className="mt-2 text-[12px] text-[#8A8A8A] hover:text-[#4A4A4A]"
          >
            Dismiss
          </button>
        </div>
      )}

      <Card>
        <CardHeader
          title="Organization API Keys"
          action={
            <Button variant="primary" size="sm" onClick={() => setShowCreateForm((v) => !v)}>
              {showCreateForm ? "Cancel" : "+ Create Key"}
            </Button>
          }
        />

        {showCreateForm && (
          <form onSubmit={handleCreate} className="mb-5 flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">Key name</label>
              <input
                type="text"
                placeholder="e.g. Production Integration"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] bg-white focus:outline-none focus:border-[#0A66C2]"
                required
              />
            </div>
            <Button type="submit" variant="primary" size="md" isLoading={isCreating}>
              Create
            </Button>
          </form>
        )}

        {error && (
          <div className="mb-4 px-3 py-2.5 rounded-[6px] bg-[#CC3333]/8 border border-[#CC3333]/30 text-[13px] text-[#CC3333]">
            {error}
          </div>
        )}

        <div className="rounded-lg border border-[#D9D8D3] overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[#D9D8D3] bg-[#F3F2EF]">
                {["Name", "Key Prefix", "Status", "Last Used", "Created", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] first:pl-5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 3 }).map((_, i) => <TableRowSkeleton key={i} columns={6} />)
                : keys.map((key, i) => (
                    <tr key={key.id} className={`border-b border-[#D9D8D3] last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-[#F9F9F7]"}`}>
                      <td className="pl-5 pr-4 py-3 font-medium text-[#1A1A1A]">{key.name}</td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#4A4A4A]">{key.keyPrefix}…</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${key.isActive ? "bg-[#2D9E6B]/10 text-[#2D9E6B]" : "bg-[#6B7280]/10 text-[#6B7280]"}`}>
                          {key.isActive ? "Active" : "Revoked"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#8A8A8A]">
                        {key.lastUsedAt ? formatRelativeTime(key.lastUsedAt) : "Never"}
                      </td>
                      <td className="px-4 py-3 text-[#8A8A8A]">{formatDate(key.createdAt)}</td>
                      <td className="px-4 py-3">
                        {key.isActive && (
                          <button
                            onClick={() => handleRevoke(key)}
                            className="text-[#CC3333] hover:text-[#a82828] text-[12px] font-medium transition-colors"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!isLoading && keys.length === 0 && !error && (
          <p className="text-center text-[14px] text-[#8A8A8A] py-6">No API keys yet. Create one to get started.</p>
        )}

        <p className="text-[12px] text-[#8A8A8A] mt-4">
          API keys are shown in prefix form only. The full key is displayed once at creation.
        </p>
      </Card>
    </div>
  );
}
