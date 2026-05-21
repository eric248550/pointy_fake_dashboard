"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DRIFT_EVENTS, EXECUTION_NODES } from "@/lib/fake-data";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Bell,
  BellOff,
  X,
  RefreshCw,
  Shield,
  Zap,
  Filter,
  Settings,
  ChevronDown,
  Info,
} from "lucide-react";

const DRIFT_CHART = [
  { day: "May 14", critical: 0, warning: 1, info: 2 },
  { day: "May 15", critical: 0, warning: 2, info: 1 },
  { day: "May 16", critical: 1, warning: 1, info: 3 },
  { day: "May 17", critical: 0, warning: 0, info: 1 },
  { day: "May 18", critical: 0, warning: 1, info: 2 },
  { day: "May 19", critical: 0, warning: 2, info: 2 },
  { day: "May 20", critical: 1, warning: 2, info: 2 },
];

const MONITOR_RULES = [
  { id: "mr-001", name: "Version Skew Detector", type: "version-skew", enabled: true, threshold: "ring-mismatch", actions: ["alert", "quarantine"] },
  { id: "mr-002", name: "Load Threshold Guard", type: "load-threshold", enabled: true, threshold: ">85% for 10m", actions: ["alert"] },
  { id: "mr-003", name: "Fabric Hash Watcher", type: "fabric-drift", enabled: true, threshold: "mismatch after 48h", actions: ["alert", "flag-bundle"] },
  { id: "mr-004", name: "Heartbeat Staleness", type: "heartbeat-lag", enabled: true, threshold: "no heartbeat for 120s", actions: ["quarantine"] },
  { id: "mr-005", name: "Canary Error Gate", type: "canary-error", enabled: false, threshold: "error-rate >2%", actions: ["pause-rollout"] },
];

export default function DriftPage() {
  const [selectedEvent, setSelectedEvent] = useState(DRIFT_EVENTS[0]);
  const [ackDialogOpen, setAckDialogOpen] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState("all");

  const filteredEvents = DRIFT_EVENTS.filter((e) =>
    filterSeverity === "all" ? true : e.severity === filterSeverity
  );

  const severityIcon = (s: string) =>
    s === "critical" ? "🔴" : s === "warning" ? "🟡" : "🔵";

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Drift Monitor" subtitle="Anomaly detection · Rule engine · Event lifecycle" />

      <div className="p-4 space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Active Events", value: DRIFT_EVENTS.filter((e) => !e.resolved).length.toString(), color: "text-red-400", icon: AlertTriangle },
            { label: "Critical", value: DRIFT_EVENTS.filter((e) => e.severity === "critical" && !e.resolved).length.toString(), color: "text-red-400", icon: AlertTriangle },
            { label: "Warning", value: DRIFT_EVENTS.filter((e) => e.severity === "warning" && !e.resolved).length.toString(), color: "text-yellow-400", icon: AlertTriangle },
            { label: "Auto-resolved", value: DRIFT_EVENTS.filter((e) => e.resolved).length.toString(), color: "text-emerald-400", icon: CheckCircle },
          ].map((s) => (
            <Card key={s.label} className="border-border">
              <CardContent className="p-3 flex items-center gap-3">
                <s.icon className={`w-4 h-4 ${s.color} flex-shrink-0`} />
                <div>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold font-mono">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Drift chart */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">Drift Events · 7d History</CardTitle>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-400 inline-block" /> Critical</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-yellow-400 inline-block" /> Warning</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-400 inline-block" /> Info</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={DRIFT_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#555" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#555" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, fontSize: 11 }} />
                  <Bar dataKey="critical" stackId="a" fill="#f87171" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="warning" stackId="a" fill="#facc15" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="info" stackId="a" fill="#60a5fa" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-medium">Drift Response</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {[
                { label: "Acknowledge All Critical", color: "bg-red-600 hover:bg-red-700 text-white border-0", icon: CheckCircle },
                { label: "Rescan All Nodes", color: "", icon: RefreshCw, variant: "outline" as const },
                { label: "Pause Drift Detection", color: "", icon: BellOff, variant: "outline" as const },
                { label: "Export Event Report", color: "", icon: Shield, variant: "outline" as const },
              ].map((a, i) => (
                <Button key={i} variant={a.variant} size="sm" className={`w-full h-8 text-xs gap-1.5 justify-start ${a.color}`}>
                  <a.icon className="w-3 h-3" /> {a.label}
                </Button>
              ))}
              <div className="pt-2 border-t border-border">
                <p className="text-[10px] text-muted-foreground mb-2 font-medium uppercase tracking-wider">Active Rules</p>
                <div className="space-y-1">
                  {MONITOR_RULES.filter((r) => r.enabled).map((rule) => (
                    <div key={rule.id} className="flex items-center gap-1.5 text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                      <span className="text-muted-foreground truncate">{rule.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="events">
          <div className="flex items-center gap-3 mb-3">
            <TabsList className="h-8">
              <TabsTrigger value="events" className="text-xs">Active Events</TabsTrigger>
              <TabsTrigger value="rules" className="text-xs">Monitor Rules</TabsTrigger>
              <TabsTrigger value="suppression" className="text-xs">Suppression</TabsTrigger>
            </TabsList>
            <Select value={filterSeverity} onValueChange={(v) => setFilterSeverity(v ?? "all")}>
              <SelectTrigger className="w-32 h-8 text-xs ml-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">All severities</SelectItem>
                <SelectItem value="critical" className="text-xs">Critical only</SelectItem>
                <SelectItem value="warning" className="text-xs">Warning only</SelectItem>
                <SelectItem value="info" className="text-xs">Info only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <TabsContent value="events" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Event list */}
              <div className="space-y-2">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedEvent.id === ev.id
                        ? "border-primary/50 bg-primary/5"
                        : ev.resolved
                        ? "border-border/30 bg-muted/5 opacity-60"
                        : "border-border hover:bg-muted/20"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-base flex-shrink-0 mt-0.5">{severityIcon(ev.severity)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium flex-shrink-0 ${
                            ev.severity === "critical" ? "bg-red-400/10 border-red-400/20 text-red-400" :
                            ev.severity === "warning" ? "bg-yellow-400/10 border-yellow-400/20 text-yellow-400" :
                            "bg-blue-400/10 border-blue-400/20 text-blue-400"
                          }`}>{ev.severity}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">{ev.type}</span>
                          {ev.resolved && <CheckCircle className="w-3 h-3 text-emerald-400 ml-auto flex-shrink-0" />}
                        </div>
                        <p className="text-xs text-foreground/90 leading-relaxed">{ev.message}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-2.5 h-2.5 text-muted-foreground" />
                          <span className="text-[10px] text-muted-foreground">{new Date(ev.detectedAt).toLocaleTimeString()}</span>
                          {ev.ackBy && <span className="text-[10px] text-muted-foreground">· ack: {ev.ackBy}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Event detail */}
              <Card className="border-border h-fit">
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">Event Detail</CardTitle>
                    <span className="text-[10px] font-mono text-muted-foreground">{selectedEvent.id}</span>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{severityIcon(selectedEvent.severity)}</span>
                    <div>
                      <p className={`text-xs font-medium capitalize ${selectedEvent.severity === "critical" ? "text-red-400" : selectedEvent.severity === "warning" ? "text-yellow-400" : "text-blue-400"}`}>
                        {selectedEvent.severity} — {selectedEvent.type}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed">{selectedEvent.message}</p>
                  <div className="space-y-1.5 text-xs border-t border-border pt-3">
                    {[
                      { k: "Node / Target", v: selectedEvent.nodeId },
                      { k: "Detected At", v: new Date(selectedEvent.detectedAt).toLocaleString() },
                      { k: "Resolved", v: selectedEvent.resolved ? "Yes" : "No" },
                      { k: "Acknowledged By", v: selectedEvent.ackBy ?? "Unacknowledged" },
                    ].map((row) => (
                      <div key={row.k} className="flex justify-between border-b border-border/40 pb-1.5 last:border-0">
                        <span className="text-muted-foreground">{row.k}</span>
                        <span className="font-mono">{row.v}</span>
                      </div>
                    ))}
                  </div>
                  {!selectedEvent.resolved && (
                    <div className="flex gap-2 pt-1">
                      <Button
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5"
                        onClick={() => setAckDialogOpen(true)}
                      >
                        <CheckCircle className="w-3 h-3" /> Acknowledge
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                        <Eye className="w-3 h-3" /> Investigate
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="rules" className="mt-0">
            <Card className="border-border">
              <CardContent className="p-4 space-y-3">
                {MONITOR_RULES.map((rule) => (
                  <div key={rule.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/10 border border-border">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${rule.enabled ? "bg-emerald-400" : "bg-muted-foreground"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs font-medium">{rule.name}</p>
                        <span className="font-mono text-[10px] text-muted-foreground">{rule.type}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">Threshold: {rule.threshold}</p>
                      <div className="flex gap-1 mt-1.5">
                        {rule.actions.map((a) => (
                          <span key={a} className="text-[10px] px-1.5 py-0.5 rounded bg-muted/40 border border-border text-muted-foreground font-mono">{a}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <Settings className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className={`h-6 w-6 ${rule.enabled ? "text-emerald-400" : "text-muted-foreground"}`}>
                        {rule.enabled ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full h-8 text-xs gap-1.5 border-dashed">
                  <Zap className="w-3 h-3" /> Add Monitor Rule
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="suppression" className="mt-0">
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-4">
                  Suppression windows silence drift alerts for scheduled maintenance. Active windows prevent auto-quarantine.
                </p>
                <div className="space-y-3">
                  {[
                    { label: "Staging Region Maintenance", start: "2026-05-20T22:00Z", end: "2026-05-21T04:00Z", scope: "us-shadow-4", active: true },
                    { label: "EU Core Upgrade Window", start: "2026-05-25T00:00Z", end: "2026-05-25T06:00Z", scope: "eu-core-2", active: false },
                  ].map((w, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/10 border border-border">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${w.active ? "bg-yellow-400 animate-pulse" : "bg-blue-400"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium">{w.label}</p>
                        <p className="text-[10px] text-muted-foreground">{w.scope} · {new Date(w.start).toLocaleString()} → {new Date(w.end).toLocaleString()}</p>
                      </div>
                      <Badge className={`text-[10px] border-0 ${w.active ? "bg-yellow-400/20 text-yellow-400" : "bg-blue-400/20 text-blue-400"}`}>
                        {w.active ? "Active" : "Scheduled"}
                      </Badge>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-red-400">
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full h-8 text-xs gap-1.5 border-dashed">
                    <Clock className="w-3 h-3" /> Schedule Suppression Window
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Acknowledge Dialog */}
      <Dialog open={ackDialogOpen} onOpenChange={setAckDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Acknowledge Event</DialogTitle>
            <DialogDescription>{selectedEvent.id} · {selectedEvent.type}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">{selectedEvent.message}</p>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Resolution Action</label>
              <Select>
                <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select action…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ack" className="text-xs">Acknowledge only</SelectItem>
                  <SelectItem value="resolve" className="text-xs">Mark as resolved</SelectItem>
                  <SelectItem value="suppress" className="text-xs">Suppress for 24h</SelectItem>
                  <SelectItem value="investigate" className="text-xs">Open investigation ticket</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Note (optional)</label>
              <textarea className="w-full h-16 rounded-md border border-border bg-muted/30 px-3 py-2 text-xs outline-none focus:border-primary/50 resize-none" placeholder="Add investigation note…" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setAckDialogOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs" onClick={() => setAckDialogOpen(false)}>
              <CheckCircle className="w-3 h-3 mr-1.5" /> Acknowledge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
