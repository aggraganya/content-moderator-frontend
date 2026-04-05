import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import type { Status } from "@/components/StatusBadge";
import {
  Shield,
  CheckCircle,
  XCircle,
  BarChart3,
  Clock,
  Activity,
  RefreshCw,
  Search,
  Filter,
  AlertTriangle,
  Database,
  Loader2,
  WifiOff,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const EC2_BASE_URL = "http://100.49.166.197:8000";

interface ModerationItem {
  PostId: string;
  Status: string;
  TextIssues: string[];
  ImageIssues: string[];
  OriginalText: string;
  ImageBucket?: string;
  ImageKey?: string;
}

interface DashboardData {
  stats: {
    total: number;
    approved: number;
    rejected: number;
  };
  items: ModerationItem[];
}

function normalizeStatus(status?: string): Status {
  switch (status?.toUpperCase()) {
    case "REJECTED":
      return "rejected";
    case "FLAGGED":
      return "flagged";
    case "PENDING":
      return "pending";
    case "APPROVED":
    default:
      return "approved";
  }
}

function SkeletonRow() {
  return (
    <TableRow>
      {[...Array(5)].map((_, i) => (
        <TableCell key={i}>
          <div className="h-4 w-24 rounded-md skeleton-shimmer" />
        </TableCell>
      ))}
    </TableRow>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-border/50 bg-white p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div className="h-3 w-20 rounded skeleton-shimmer" />
          <div className="h-8 w-16 rounded skeleton-shimmer" />
          <div className="h-3 w-28 rounded skeleton-shimmer" />
        </div>
        <div className="h-11 w-11 rounded-xl skeleton-shimmer" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "APPROVED" | "REJECTED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${EC2_BASE_URL}/dashboard-data`);
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      const result: DashboardData = await response.json();
      setData(result);
      setLastRefreshed(new Date());
    } catch (err: any) {
      setError(err.message || "Failed to fetch dashboard data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => fetchDashboardData(true), 30000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Computed values
  const stats = data?.stats || { total: 0, approved: 0, rejected: 0 };
  const approvalRate = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;
  const rejectionRate = stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0;

  // Filter and search items
  const filteredItems = (data?.items || [])
    .filter((item) => {
      if (statusFilter === "ALL") return true;
      return item.Status === statusFilter;
    })
    .filter((item) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        item.PostId?.toLowerCase().includes(query) ||
        item.OriginalText?.toLowerCase().includes(query) ||
        item.TextIssues?.some((issue) => issue.toLowerCase().includes(query)) ||
        item.ImageIssues?.some((issue) => issue.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      // Extract timestamp from post-<timestamp> format
      const extractTime = (id: string) => {
        const match = id?.match(/post-(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      };

      const aTime = extractTime(a.PostId);
      const bTime = extractTime(b.PostId);

      // If both have timestamps or their times are different, sort by time (newest first)
      if (aTime !== bTime) {
        return bTime - aTime;
      }

      // Fallback: Sort by PostId descending
      const aId = a.PostId || "";
      const bId = b.PostId || "";
      return bId.localeCompare(aId);
    });

  // Error state
  if (error && !data) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex flex-1 items-center justify-center py-24">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-destructive/10">
              <WifiOff className="h-10 w-10 text-destructive" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-foreground">
              Connection Error
            </h2>
            <p className="mb-6 text-muted-foreground leading-relaxed">
              Unable to reach the moderation API server.
              <br />
              <code className="mt-2 inline-block rounded bg-muted px-2 py-1 text-xs">
                {error}
              </code>
            </p>
            <Button
              onClick={() => fetchDashboardData()}
              className="bg-gradient-primary text-white shadow-glow-primary hover:brightness-110"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry Connection
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1 py-10">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Moderation <span className="text-gradient">Dashboard</span>
              </h1>
              <p className="mt-1 text-muted-foreground">
                Live data from DynamoDB • Auto-refreshes every 30s
              </p>
              {lastRefreshed && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground/70">
                  <Clock className="h-3 w-3" />
                  Last updated: {lastRefreshed.toLocaleTimeString()}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
                className="border-border/60 transition-all"
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
              <Link to="/upload">
                <Button className="bg-gradient-primary text-white shadow-glow-primary transition-all hover:brightness-110">
                  <Shield className="mr-2 h-4 w-4" />
                  New Scan
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {loading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : (
              <>
                <StatCard
                  title="Total Scanned"
                  value={stats.total.toLocaleString()}
                  subtitle="Content items analyzed"
                  icon={BarChart3}
                  variant="primary"
                />
                <StatCard
                  title="Approved"
                  value={stats.approved.toLocaleString()}
                  subtitle={`${approvalRate}% approval rate`}
                  icon={CheckCircle}
                  variant="success"
                />
                <StatCard
                  title="Rejected"
                  value={stats.rejected.toLocaleString()}
                  subtitle={`${rejectionRate}% rejection rate`}
                  icon={XCircle}
                  variant="destructive"
                />
                <StatCard
                  title="System Status"
                  value={error ? "Error" : "Healthy"}
                  subtitle={error ? "Connection issue" : "API responding"}
                  icon={Activity}
                  variant={error ? "warning" : "success"}
                />
              </>
            )}
          </div>

          {/* Decision Distribution + Table */}
          <div className="mb-8 grid gap-6 lg:grid-cols-3">
            {/* Distribution Chart */}
            <div className="rounded-2xl border border-border/50 bg-white p-6 shadow-card lg:col-span-1">
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                Decision Distribution
              </h2>
              {loading ? (
                <div className="space-y-6">
                  {[1, 2].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-3 w-full rounded skeleton-shimmer" />
                      <div className="h-2 w-full rounded-full skeleton-shimmer" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-5">
                  {[
                    {
                      label: "Approved",
                      value: stats.approved,
                      color: "bg-gradient-to-r from-success/80 to-success",
                      bgColor: "bg-success/10",
                      textColor: "text-success",
                      percentage: approvalRate,
                    },
                    {
                      label: "Rejected",
                      value: stats.rejected,
                      color: "bg-gradient-to-r from-destructive/80 to-destructive",
                      bgColor: "bg-destructive/10",
                      textColor: "text-destructive",
                      percentage: rejectionRate,
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="font-semibold text-foreground">{item.label}</span>
                        <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${item.textColor} ${item.bgColor}`}>
                          {item.value.toLocaleString()} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-muted/80">
                        <div
                          className={`h-full rounded-full ${item.color} progress-bar-animated`}
                          style={{ width: `${Math.max(item.percentage, 2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Data source info */}
              <div className="mt-8 flex items-center gap-2 rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
                <Database className="h-3.5 w-3.5 flex-shrink-0" />
                <span>Live from DynamoDB table</span>
              </div>
            </div>

            {/* Moderation Results Table */}
            <div className="rounded-2xl border border-border/50 bg-white p-6 shadow-card lg:col-span-2">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-lg font-semibold text-foreground">
                  Moderation Results
                  {!loading && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      ({filteredItems.length} items)
                    </span>
                  )}
                </h2>
                <div className="flex gap-2">
                  {/* Status Filter */}
                  <div className="flex items-center gap-1 rounded-xl border border-border/60 p-1">
                    {(["ALL", "APPROVED", "REJECTED"] as const).map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setStatusFilter(filter)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                          statusFilter === filter
                            ? "bg-gradient-primary text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {filter === "ALL" ? "All" : filter.charAt(0) + filter.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by Post ID, text content, or issue..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-border/60 bg-muted/30 py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground/50 transition-all duration-200 focus:border-primary/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/10"
                />
              </div>

              <div className="overflow-x-auto rounded-xl">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Post ID
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Status
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Text Issues
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Image Issues
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Content Preview
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <>
                        <SkeletonRow />
                        <SkeletonRow />
                        <SkeletonRow />
                        <SkeletonRow />
                        <SkeletonRow />
                      </>
                    ) : filteredItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-32 text-center">
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Filter className="h-8 w-8 opacity-40" />
                            <p className="text-sm font-medium">No results found</p>
                            <p className="text-xs">
                              {searchQuery
                                ? "Try a different search query"
                                : "No moderation results yet. Submit content to get started."}
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredItems.map((item) => (
                        <TableRow
                          key={item.PostId}
                          className="border-border/30 transition-colors hover:bg-muted/30"
                        >
                          <TableCell className="font-mono text-xs text-foreground">
                            {item.PostId?.length > 20
                              ? `${item.PostId.substring(0, 20)}...`
                              : item.PostId || "—"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              status={normalizeStatus(item.Status)}
                              size="sm"
                            />
                          </TableCell>
                          <TableCell>
                            {item.TextIssues && item.TextIssues.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {item.TextIssues.map((issue, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 rounded-md bg-warning/10 px-1.5 py-0.5 text-[10px] font-medium text-warning"
                                  >
                                    <AlertTriangle className="h-2.5 w-2.5" />
                                    {issue}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">None</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {item.ImageIssues && item.ImageIssues.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {item.ImageIssues.map((issue, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex rounded-md bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium text-destructive"
                                  >
                                    {issue}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">None</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <p className="truncate text-xs text-muted-foreground">
                              {item.OriginalText && item.OriginalText !== "None"
                                ? item.OriginalText
                                : "—"}
                            </p>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          {/* Error banner (non-blocking, shown after initial load) */}
          {error && data && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-warning/30 bg-warning/5 p-4">
              <AlertTriangle className="h-5 w-5 flex-shrink-0 text-warning" />
              <p className="text-sm text-foreground">
                Failed to refresh data: {error}.{" "}
                <button
                  onClick={() => fetchDashboardData(true)}
                  className="font-medium text-primary underline"
                >
                  Retry
                </button>
              </p>
            </div>
          )}

          {/* Footer info */}
          <div className="rounded-2xl border border-border/50 bg-white/50 p-5 text-center backdrop-blur-sm">
            <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Database className="h-4 w-4" />
              Dashboard data fetched live from AWS DynamoDB via EC2 Flask API.
              Auto-refreshes every 30 seconds.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
