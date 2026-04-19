"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import { ROLE_LABELS, STATUS_STYLES, formatDate, formatRelativeTime } from "@/lib/utils";
import { usersService } from "@/services/users.service";
import { authService } from "@/services/auth.service";
import type { AdminUser, UserRole } from "@/types";

const ROLE_VARIANT: Record<UserRole, "brand" | "success" | "warning" | "neutral" | "danger"> = {
  admin: "danger",
  analyst: "brand",
  marketer: "warning",
  viewer: "neutral",
};

// ── Invite Modal ─────────────────────────────────────────────────────────────

interface InviteModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function InviteModal({ onClose, onSuccess }: InviteModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("analyst");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await usersService.createUser({ name: name.trim(), email: email.trim(), role });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to invite user. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Close on backdrop click
  function handleBackdrop(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]"
      onClick={handleBackdrop}
    >
      <div className="bg-white rounded-[8px] border border-[#D9D8D3] shadow-[0_8px_32px_rgba(0,0,0,0.12)] w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9D8D3]">
          <h2 className="text-[18px] font-semibold text-[#1A1A1A]">Invite team member</h2>
          <button
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-md text-[#8A8A8A] hover:bg-[#EAE9E4] hover:text-[#1A1A1A] transition-colors"
            aria-label="Close"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label htmlFor="invite-name" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
              Full name <span className="text-[#CC3333]">*</span>
            </label>
            <input
              id="invite-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah Chen"
              className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="invite-email" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
              Email address <span className="text-[#CC3333]">*</span>
            </label>
            <input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. sarah@democorp.com"
              className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="invite-role" className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">
              Role <span className="text-[#CC3333]">*</span>
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#D9D8D3] text-[14px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] focus:ring-2 focus:ring-[#0A66C2]/20 transition-colors"
            >
              <option value="analyst">Analyst — dashboards, analytics, insights</option>
              <option value="marketer">Marketer — recommendations, export</option>
              <option value="viewer">Viewer — read-only dashboards</option>
              <option value="admin">Admin — full access including this panel</option>
            </select>
            <p className="mt-1.5 text-[12px] text-[#8A8A8A]">
              The user will be created with a temporary password:{" "}
              <span className="font-mono text-[#1A1A1A]">ChangeMe123!</span> — they should reset it on first login.
            </p>
          </div>

          {error && (
            <div className="px-3 py-2.5 rounded-[6px] bg-[#CC3333]/8 border border-[#CC3333]/30 text-[13px] text-[#CC3333]">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
              Create user
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Table ────────────────────────────────────────────────────────────────

export function UsersTable() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showInvite, setShowInvite] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await usersService.listUsers(page, 20);
      setUsers(res.data);
      setTotalPages(res.meta.totalPages);
    } catch {
      setError("Failed to load users. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const session = authService.getSession();

  async function handleDeactivate(user: AdminUser) {
    if (!confirm(`Deactivate ${user.name}? They will lose access immediately.`)) return;
    try {
      await usersService.deactivateUser(user.id);
      await loadUsers();
    } catch {
      alert("Failed to deactivate user.");
    }
  }

  async function handleRoleChange(user: AdminUser, newRole: UserRole) {
    if (user.id === session?.userId) return;
    try {
      await usersService.updateUser(user.id, { role: newRole });
      await loadUsers();
    } catch {
      alert("Failed to update role.");
    }
  }

  function handleInviteSuccess() {
    setSuccessMsg("User created successfully. They can now sign in with ChangeMe123!");
    loadUsers();
    setTimeout(() => setSuccessMsg(""), 5000);
  }

  return (
    <>
      {/* Invite Modal */}
      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onSuccess={handleInviteSuccess}
        />
      )}

      <Card padding={false}>
        <div className="p-6 pb-4 flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 px-3 rounded-[6px] border border-[#D9D8D3] text-[13px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#0A66C2] w-64"
          />
          <Button variant="primary" size="sm" onClick={() => setShowInvite(true)}>
            + Invite User
          </Button>
        </div>

        {/* Success banner */}
        {successMsg && (
          <div className="mx-6 mb-4 px-3 py-2.5 rounded-[6px] bg-[#2D9E6B]/8 border border-[#2D9E6B]/30 text-[13px] text-[#2D9E6B] flex items-center gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            {successMsg}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="mx-6 mb-4 px-3 py-2.5 rounded-[6px] bg-[#CC3333]/8 border border-[#CC3333]/30 text-[13px] text-[#CC3333]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[#D9D8D3]">
                {["Name", "Email", "Role", "Status", "Last Active", "Joined", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A] first:pl-6 last:pr-6">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} columns={7} />)
                : filtered.map((user, i) => (
                    <tr key={user.id} className={`border-b border-[#D9D8D3] hover:bg-[#F0F7FF] transition-colors ${i % 2 === 0 ? "bg-white" : "bg-[#F9F9F7]"}`}>
                      <td className="pl-6 pr-4 py-3 font-medium text-[#1A1A1A]">{user.name}</td>
                      <td className="px-4 py-3 text-[#4A4A4A]">{user.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={ROLE_VARIANT[user.role]}>
                          {ROLE_LABELS[user.role]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[user.status]}`}>
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#8A8A8A]">
                        {user.lastActiveAt ? formatRelativeTime(user.lastActiveAt) : "—"}
                      </td>
                      <td className="px-4 py-3 text-[#8A8A8A]">{formatDate(user.createdAt)}</td>
                      <td className="pr-6 pl-4 py-3">
                        <div className="flex items-center gap-3">
                          {user.id !== session?.userId && (
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user, e.target.value as UserRole)}
                              className="text-[12px] text-[#0A66C2] border border-[#D9D8D3] rounded-[4px] bg-white px-1.5 py-1 cursor-pointer focus:outline-none focus:border-[#0A66C2]"
                            >
                              {(["admin", "analyst", "marketer", "viewer"] as UserRole[]).map((r) => (
                                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                              ))}
                            </select>
                          )}
                          {user.status === "active" && user.id !== session?.userId && (
                            <button
                              onClick={() => handleDeactivate(user)}
                              className="text-[#CC3333] hover:text-[#a82828] text-[12px] font-medium whitespace-nowrap"
                            >
                              Deactivate
                            </button>
                          )}
                          {user.id === session?.userId && (
                            <span className="text-[12px] text-[#8A8A8A] italic">You</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!isLoading && filtered.length === 0 && (
          <div className="py-12 text-center text-[14px] text-[#8A8A8A]">
            {users.length === 0 ? "No users yet. Invite your first team member." : "No users match your search."}
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 flex items-center justify-between border-t border-[#D9D8D3]">
            <span className="text-[12px] text-[#8A8A8A]">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                Prev
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
