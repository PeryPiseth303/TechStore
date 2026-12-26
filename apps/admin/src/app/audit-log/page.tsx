"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldAlert,
  Shield,
  Search,
  RefreshCw,
  Clock,
  User,
  Globe,
  ChevronDown,
  ChevronRight,
  Loader2,
  FileJson,
  Lock,
} from "lucide-react";
import { adminApi } from "../../lib/admin-api";
import { PermissionGate } from "../../components/permission-gate";
import { Button } from "@techstore/ui";

const RESOURCE_OPTIONS = [
  "ALL",
  "Auth",
  "Order",
  "Payment",
  "Product",
  "Coupon",
  "Review",
  "User",
] as const;

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [resourceFilter, setResourceFilter] = useState<string>("ALL");
  const [actionSearch, setActionSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const fetchLogs = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const params: Record<string, any> = { page, limit: 20 };
        if (resourceFilter !== "ALL") params.resource = resourceFilter;
        if (actionSearch.trim()) params.action = actionSearch.trim().toUpperCase();

        const data = await adminApi.audit.logs(params);
        const items = data.items || data.logs || [];
        const meta = data.meta || data.pagination || {
          page,
          limit: 20,
          total: items.length,
          totalPages: 1,
        };

        setLogs(items);
        setPagination({
          page: meta.page || 1,
          limit: meta.limit || 20,
          total: meta.total || 0,
          totalPages: meta.totalPages || 1,
        });
      } catch (err: any) {
        console.error("Failed to load audit logs:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [resourceFilter, actionSearch],
  );

  useEffect(() => {
    fetchLogs(1);
  }, [fetchLogs]);

  const toggleExpand = (id: string) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  const getActionColor = (action: string) => {
    const act = action.toUpperCase();
    if (act.includes("LOGIN") || act.includes("AUTH") || act.includes("2FA")) {
      return "bg-[#edf3fa] text-[#26538d] border-[#c8d9ee]";
    }
    if (act.includes("CREATE") || act.includes("ADD") || act.includes("PUBLISH")) {
      return "bg-[#ebf5ef] text-[#1b6b46] border-[#c3e3d1]";
    }
    if (act.includes("UPDATE") || act.includes("EDIT") || act.includes("MODERATE")) {
      return "bg-studio-subtle text-studio-ink border-studio-border-strong";
    }
    if (act.includes("REFUND")) {
      return "bg-[#fbf3e7] text-[#9a5b13] border-[#edd4b0]";
    }
    if (act.includes("DELETE") || act.includes("REVOKE") || act.includes("FAILED")) {
      return "bg-[#fceeeb] text-[#b93226] border-[#f0c6c1]";
    }
    return "bg-studio-subtle text-studio-ink-secondary border-studio-border";
  };

  return (
    <PermissionGate
      allowedRoles={["SUPER_ADMIN"]}
      fallback={
        <div className="py-24 text-center space-y-4 max-w-md mx-auto">
          <div className="h-14 w-14 rounded-lg bg-[#fceeeb] border border-[#f0c6c1] flex items-center justify-center mx-auto text-[#b93226]">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-studio-ink">
            Super Admin Access Required
          </h2>
          <p className="text-xs text-studio-ink-secondary leading-relaxed">
            The security audit log contains administrative records restricted exclusively to Super Administrators.
          </p>
        </div>
      }
    >
      <div className="space-y-6 animate-fade-in pb-12 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-studio-border">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
              Security
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <ShieldAlert className="h-5 w-5 text-studio-ink" />
              <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight">
                Audit Trail
              </h2>
            </div>
            <p className="text-xs text-studio-ink-secondary mt-1">
              Append-only record of administrative actions, authentication events, and data changes.
            </p>
          </div>

          <button
            onClick={() => fetchLogs(pagination.page)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-studio-subtle text-studio-ink text-xs border border-studio-border transition-colors w-fit"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Logs</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {RESOURCE_OPTIONS.map((res) => (
              <button
                key={res}
                onClick={() => setResourceFilter(res)}
                className={`px-3 py-1.5 rounded-md font-mono text-[11px] font-medium whitespace-nowrap transition-colors border ${
                  resourceFilter === res
                    ? "bg-studio-ink text-studio-canvas border-studio-ink"
                    : "bg-white border-studio-border text-studio-ink-secondary hover:text-studio-ink"
                }`}
              >
                {res}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="h-4 w-4 text-studio-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={actionSearch}
              onChange={(e) => setActionSearch(e.target.value)}
              placeholder="Filter action (LOGIN, REFUND)..."
              className="w-full bg-white border border-studio-border-strong rounded-md pl-9 pr-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>
        </div>

        <div className="rounded-lg bg-white border border-studio-border overflow-hidden">
          {isLoading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
              <p className="text-xs text-studio-ink-muted">Loading audit records...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <Shield className="h-8 w-8 mx-auto text-studio-ink-muted" />
              <div className="text-sm font-semibold text-studio-ink">No audit records found</div>
              <p className="text-xs text-studio-ink-secondary">
                No events match the selected filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-studio-border bg-studio-canvas text-studio-ink-muted font-mono text-[11px] uppercase">
                    <th className="p-4 font-medium w-10"></th>
                    <th className="p-4 font-medium">Timestamp</th>
                    <th className="p-4 font-medium">Action</th>
                    <th className="p-4 font-medium">Resource</th>
                    <th className="p-4 font-medium">Actor / IP</th>
                    <th className="p-4 font-medium">Target ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-studio-border font-mono">
                  {logs.map((log) => {
                    const isExpanded = expandedRowId === log.id;
                    const actorName = log.user?.name || log.actorEmail || "System";
                    const actorRole = log.user?.role || "SYSTEM";

                    return (
                      <React.Fragment key={log.id}>
                        <tr
                          onClick={() => toggleExpand(log.id)}
                          className="hover:bg-studio-canvas/50 cursor-pointer transition-colors"
                        >
                          <td className="p-4 text-studio-ink-muted">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-studio-ink" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </td>

                          <td className="p-4 text-studio-ink-secondary text-[11px] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3 w-3 text-studio-ink-muted" />
                              <span>
                                {new Date(log.createdAt).toISOString().replace("T", " ").substring(0, 19)}
                              </span>
                            </div>
                          </td>

                          <td className="p-4">
                            <span
                              className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold border tracking-wider ${getActionColor(
                                log.action,
                              )}`}
                            >
                              {log.action}
                            </span>
                          </td>

                          <td className="p-4 text-studio-ink font-sans font-semibold">
                            {log.resource}
                          </td>

                          <td className="p-4">
                            <div className="flex items-center gap-1.5 text-studio-ink font-sans font-medium">
                              <User className="h-3 w-3 text-studio-ink-muted" />
                              <span>{actorName}</span>
                              <span className="text-[10px] text-studio-ink-muted px-1.5 py-0.2 bg-studio-subtle border border-studio-border rounded font-mono">
                                {actorRole}
                              </span>
                            </div>
                            <div className="text-[10px] text-studio-ink-muted flex items-center gap-1 mt-0.5">
                              <Globe className="h-2.5 w-2.5" />
                              <span>{log.ipAddress}</span>
                            </div>
                          </td>

                          <td className="p-4 text-studio-ink-muted text-[11px] truncate max-w-xs">
                            {log.resourceId || "—"}
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-studio-canvas">
                            <td colSpan={6} className="p-4 pl-12 border-b border-studio-border font-mono">
                              <div className="space-y-2.5">
                                <div className="flex items-center gap-2 text-xs text-studio-ink">
                                  <FileJson className="h-4 w-4" />
                                  <span className="font-semibold">Event Payload</span>
                                </div>

                                {log.userAgent && (
                                  <div className="text-[10px] text-studio-ink-secondary bg-white border border-studio-border p-2.5 rounded">
                                    <span className="text-studio-ink-muted font-semibold">User-Agent: </span>
                                    {log.userAgent}
                                  </div>
                                )}

                                <pre className="text-[11px] text-studio-ink bg-white border border-studio-border p-3 rounded overflow-x-auto leading-relaxed max-h-64">
                                  {JSON.stringify(
                                    {
                                      id: log.id,
                                      action: log.action,
                                      resource: log.resource,
                                      resourceId: log.resourceId,
                                      actorId: log.actorId,
                                      actorEmail: log.actorEmail,
                                      ipAddress: log.ipAddress,
                                      createdAt: log.createdAt,
                                      details: log.details || {},
                                    },
                                    null,
                                    2,
                                  )}
                                </pre>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-studio-border flex items-center justify-between text-xs text-studio-ink-muted bg-studio-canvas">
              <div>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchLogs(pagination.page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchLogs(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PermissionGate>
  );
}
