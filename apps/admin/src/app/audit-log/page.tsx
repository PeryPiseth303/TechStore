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
        const params: Record<string, any> = {
          page,
          limit: 20,
        };
        if (resourceFilter !== "ALL") {
          params.resource = resourceFilter;
        }
        if (actionSearch.trim()) {
          params.action = actionSearch.trim().toUpperCase();
        }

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
      return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
    }
    if (act.includes("CREATE") || act.includes("ADD") || act.includes("PUBLISH")) {
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
    if (act.includes("UPDATE") || act.includes("EDIT") || act.includes("MODERATE")) {
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    }
    if (act.includes("REFUND")) {
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    }
    if (act.includes("DELETE") || act.includes("REVOKE") || act.includes("FAILED")) {
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }
    return "bg-neutral-500/10 text-neutral-400 border-white/10";
  };

  return (
    <PermissionGate
      allowedRoles={["SUPER_ADMIN"]}
      fallback={
        <div className="py-24 text-center space-y-4 max-w-md mx-auto">
          <div className="h-16 w-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
            <Lock className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-white">Super Admin Access Only</h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            The immutable security audit trail contains sensitive cryptographic and operational records restricted exclusively to Super Administrators.
          </p>
        </div>
      }
    >
      <div className="space-y-6 animate-fade-in pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldAlert className="h-6 w-6 text-primary-400" />
              <h2 className="text-2xl font-extrabold text-white tracking-tight font-display">
                Security & Compliance Audit Trail
              </h2>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Immutable ASVS Level 2 logging of administrative actions, authentication milestones, and system modifications.
            </p>
          </div>

          <button
            onClick={() => fetchLogs(pagination.page)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-void-850 hover:bg-void-800 text-neutral-300 text-xs border border-white/10 transition-colors w-fit"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Logs</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {RESOURCE_OPTIONS.map((res) => (
              <button
                key={res}
                onClick={() => setResourceFilter(res)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  resourceFilter === res
                    ? "bg-primary-500 text-white shadow-lg shadow-primary-500/20"
                    : "bg-void-900 border border-white/10 text-neutral-400 hover:text-white"
                }`}
              >
                {res}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={actionSearch}
              onChange={(e) => setActionSearch(e.target.value)}
              placeholder="Filter by action (e.g. LOGIN, REFUND)..."
              className="w-full bg-void-900 border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="rounded-3xl bg-void-900 border border-white/10 overflow-hidden shadow-2xl">
          {isLoading ? (
            <div className="py-24 text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
              <p className="text-xs text-neutral-400">Loading audit records...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <Shield className="h-10 w-10 mx-auto text-neutral-600" />
              <div className="text-sm font-bold text-white">No audit records found</div>
              <p className="text-xs text-neutral-400">
                No events recorded matching the current filter parameters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-void-850/60 text-neutral-400">
                    <th className="p-4 font-semibold w-10"></th>
                    <th className="p-4 font-semibold">Timestamp</th>
                    <th className="p-4 font-semibold">Action</th>
                    <th className="p-4 font-semibold">Resource</th>
                    <th className="p-4 font-semibold">Actor / IP</th>
                    <th className="p-4 font-semibold">Target Resource ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {logs.map((log) => {
                    const isExpanded = expandedRowId === log.id;
                    const actorName = log.user?.name || log.actorEmail || "System";
                    const actorRole = log.user?.role || "SYSTEM";

                    return (
                      <React.Fragment key={log.id}>
                        <tr
                          onClick={() => toggleExpand(log.id)}
                          className="hover:bg-white/2 cursor-pointer transition-colors"
                        >
                          <td className="p-4 text-neutral-500">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-white" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </td>

                          <td className="p-4 text-neutral-300 text-[11px] whitespace-nowrap">
                            <div className="flex items-center space-x-1.5">
                              <Clock className="h-3 w-3 text-neutral-500" />
                              <span>
                                {new Date(log.createdAt).toISOString().replace("T", " ").substring(0, 19)}
                              </span>
                            </div>
                          </td>

                          <td className="p-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border tracking-wider ${getActionColor(
                                log.action,
                              )}`}
                            >
                              {log.action}
                            </span>
                          </td>

                          <td className="p-4 text-neutral-200 font-sans font-bold">
                            {log.resource}
                          </td>

                          <td className="p-4">
                            <div className="flex items-center space-x-1 text-white font-sans font-semibold">
                              <User className="h-3 w-3 text-primary-400" />
                              <span>{actorName}</span>
                              <span className="text-[10px] text-neutral-400 px-1 py-0.2 bg-void-800 rounded font-mono">
                                {actorRole}
                              </span>
                            </div>
                            <div className="text-[10px] text-neutral-500 flex items-center space-x-1 mt-0.5">
                              <Globe className="h-2.5 w-2.5" />
                              <span>{log.ipAddress}</span>
                            </div>
                          </td>

                          <td className="p-4 text-neutral-400 text-[11px] truncate max-w-xs">
                            {log.resourceId || "—"}
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-void-950/70">
                            <td colSpan={6} className="p-4 pl-12 border-b border-white/5 font-mono">
                              <div className="space-y-3">
                                <div className="flex items-center space-x-2 text-xs text-neutral-400">
                                  <FileJson className="h-4 w-4 text-primary-400" />
                                  <span className="font-bold text-white">Event Metadata & Context</span>
                                </div>

                                {log.userAgent && (
                                  <div className="text-[10px] text-neutral-400 bg-void-900 border border-white/5 p-2 rounded-xl">
                                    <span className="text-neutral-500 font-bold">User-Agent: </span>
                                    {log.userAgent}
                                  </div>
                                )}

                                <pre className="text-[11px] text-emerald-400 bg-void-900 border border-white/5 p-3 rounded-xl overflow-x-auto leading-relaxed max-h-64">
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

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400 bg-void-950/40">
              <div>
                Showing Page {pagination.page} of {pagination.totalPages} ({pagination.total} total log records)
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="glass"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchLogs(pagination.page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="glass"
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
