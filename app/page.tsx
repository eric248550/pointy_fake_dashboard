"use client";

import { TopBar } from "@/components/topbar";
import { NodeStatusBadge, RingBadge, FabricBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  FLEET_BUNDLES,
  DRIFT_EVENTS,
  ROLLOUT_MATRIX,
  CHART_THROUGHPUT,
  CHART_TRAFFIC,
} from "@/lib/fake-data";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  Server,
  Package,
  AlertTriangle,
  Activity,
  Zap,
  TrendingUp,
  ChevronRight,
  ArrowUpRight,
  Clock,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

const STAT_CARDS = [
  {
    label: "Execution Nodes",
    value: "10",
    sub: "8 nominal · 1 degraded · 1 critical",
    icon: Server,
    trend: "+2 since last cycle",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    label: "Active Fleet Bundles",
    value: "5",
    sub: "4 committed · 1 drifted",
    icon: Package,
    trend: "1 fabric torn",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  },
  {
    label: "Drift Events",
    value: "5",
    sub: "1 critical · 2 warning · 2 info",
    icon: AlertTriangle,
    trend: "1 auto-resolved",
    color: "text-red-400",
    bg: "bg-red-400/10",
  },
  {
    label: "Active Rollouts",
    value: "1",
    sub: "EU Edge Beta · 62% complete",
    icon: Activity,
    trend: "1 staged · 1 aborted",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
  },
];

export default function DashboardPage() {
  const criticalDrift = DRIFT_EVENTS.filter((d) => !d.resolved && d.severity === "critical");
  const activeRollout = ROLLOUT_MATRIX.find((r) => r.state === "active");

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Control Plane Overview" subtitle="prod-fabric-v3 · Last sync 12s ago" />
      <div className="p-4 space-y-4">
        {criticalDrift.length > 0 && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-lg border border-red-500/30 bg-red-500/10">
            <ShieldAlert className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-red-400">Critical Drift Detected</p>
              <p className="text-xs text-red-400/80 mt-0.5">{criticalDrift[0].message}</p>
            </div>
            <Link href="/drift" className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 flex-shrink-0">
              Investigate <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STAT_CARDS.map((s) => (
            <Card key={s.label} className="border-border">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                    <p className="text-2xl font-bold mt-1 font-mono">{s.value}</p>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{s.sub}</p>
                  </div>
                  <div className={`p-2 rounded-lg flex-shrink-0 ${s.bg}`}>
                    <s.icon className={`w-4 h-4 ${s.color}`} />
                  </div>
                </div>
                <div className="mt-2 text-[10px] text-muted-foreground">{s.trend}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">Fabric Throughput · 14d</CardTitle>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-primary inline-block rounded" /> RPS</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-yellow-400 inline-block rounded" /> p99 (ms)</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={CHART_THROUGHPUT}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#666" }} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="rps" tick={{ fontSize: 10, fill: "#666" }} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="p99" orientation="right" tick={{ fontSize: 10, fill: "#666" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, fontSize: 11 }} labelStyle={{ color: "#999" }} />
                  <Line yAxisId="rps" type="monotone" dataKey="rps" stroke="oklch(0.7 0.18 264)" strokeWidth={1.5} dot={false} />
                  <Line yAxisId="p99" type="monotone" dataKey="p99" stroke="#facc15" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-medium">Node Health Distribution</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2.5">
              {[
                { label: "Nominal", count: 7, total: 10, color: "bg-emerald-400" },
                { label: "Degraded", count: 1, total: 10, color: "bg-yellow-400" },
                { label: "Critical", count: 1, total: 10, color: "bg-red-400" },
                { label: "Quarantined", count: 1, total: 10, color: "bg-purple-400" },
                { label: "Pending", count: 1, total: 10, color: "bg-blue-400" },
              ].map((h) => (
                <div key={h.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">{h.label}</span>
                    <span className="text-xs font-mono font-medium">{h.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full ${h.color}`} style={{ width: `${(h.count / h.total) * 100}%` }} />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-border text-[10px] text-muted-foreground">
                Quarantined nodes excluded from ring eligibility
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">Node Status · 24h Cadence</CardTitle>
                <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ResponsiveContainer width="100%" height={130}>
                <AreaChart data={CHART_TRAFFIC}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 9, fill: "#555" }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis tick={{ fontSize: 9, fill: "#555" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, fontSize: 11 }} />
                  <Area type="monotone" dataKey="nominal" stackId="1" stroke="oklch(0.65 0.2 160)" fill="oklch(0.65 0.2 160 / 0.3)" strokeWidth={1} />
                  <Area type="monotone" dataKey="degraded" stackId="1" stroke="#facc15" fill="rgba(250,204,21,0.2)" strokeWidth={1} />
                  <Area type="monotone" dataKey="critical" stackId="1" stroke="#f87171" fill="rgba(248,113,113,0.2)" strokeWidth={1} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">Fleet Bundle Summary</CardTitle>
                <Link href="/fleet" className="text-[10px] text-primary hover:underline flex items-center gap-0.5">
                  Manage <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-2">
                {FLEET_BUNDLES.map((b) => (
                  <div key={b.id} className="flex items-center gap-3 py-1.5 border-b border-border/50 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono font-medium truncate">{b.label}</p>
                      <p className="text-[10px] text-muted-foreground">{b.nodeCount} nodes · v{b.version}</p>
                    </div>
                    <RingBadge ring={b.ringPhase} />
                    <FabricBadge state={b.fabricState} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {activeRollout && (
          <Card className="border-border border-yellow-500/30 bg-yellow-500/5">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-yellow-400/10">
                    <Zap className="w-4 h-4 text-yellow-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{activeRollout.label}</p>
                      <Badge className="bg-yellow-400/15 text-yellow-400 border-0 text-[10px]">IN PROGRESS</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {activeRollout.fromVersion} → {activeRollout.toVersion} · Ring {activeRollout.targetRing.toUpperCase()} · {activeRollout.canaryPercent}% canary
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Progress value={activeRollout.progress} className="h-1.5 w-40" />
                      <span className="text-xs font-mono font-medium text-yellow-400">{activeRollout.progress}%</span>
                    </div>
                  </div>
                </div>
                <Link href="/rollout" className="flex items-center gap-1 text-xs text-primary hover:underline flex-shrink-0">
                  View Matrix <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Recent Drift Events</CardTitle>
              <Link href="/drift" className="text-[10px] text-primary hover:underline flex items-center gap-0.5">
                Drift Monitor <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2">
              {DRIFT_EVENTS.slice(0, 4).map((ev) => {
                const icon = ev.severity === "critical" ? "🔴" : ev.severity === "warning" ? "🟡" : "🔵";
                return (
                  <div key={ev.id} className="flex items-start gap-3 py-1.5 border-b border-border/50 last:border-0">
                    <span className="text-sm mt-0.5">{icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground truncate">{ev.message}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Clock className="w-2.5 h-2.5 text-muted-foreground" />
                        <span className="text-[10px] text-muted-foreground">{new Date(ev.detectedAt).toLocaleTimeString()}</span>
                        {ev.resolved && <span className="text-[10px] text-emerald-400">· resolved</span>}
                      </div>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium flex-shrink-0 ${ev.severity === "critical" ? "bg-red-400/10 border-red-400/20 text-red-400" : ev.severity === "warning" ? "bg-yellow-400/10 border-yellow-400/20 text-yellow-400" : "bg-blue-400/10 border-blue-400/20 text-blue-400"}`}>
                      {ev.type}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
