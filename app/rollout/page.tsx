"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { RingBadge, ChannelBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLLOUT_MATRIX, REGIONS, FLEET_BUNDLES, ARTIFACT_VERSIONS, CANARY_SEGMENTS } from "@/lib/fake-data";
import {
  GitBranch,
  Play,
  Pause,
  Square,
  Plus,
  AlertTriangle,
  CheckCircle,
  Clock,
  ChevronRight,
  ArrowRight,
  Zap,
  BarChart3,
  Activity,
  RefreshCw,
} from "lucide-react";

const STATE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  complete: { label: "Complete",  color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
  active:   { label: "Active",    color: "text-yellow-400",  bg: "bg-yellow-400/10  border-yellow-400/20" },
  staged:   { label: "Staged",    color: "text-blue-400",    bg: "bg-blue-400/10    border-blue-400/20"   },
  aborted:  { label: "Aborted",   color: "text-red-400",     bg: "bg-red-400/10     border-red-400/20"    },
};

export default function RolloutPage() {
  const [newRolloutOpen, setNewRolloutOpen] = useState(false);
  const [selectedRollout, setSelectedRollout] = useState(ROLLOUT_MATRIX[1]);
  const [abortDialogOpen, setAbortDialogOpen] = useState(false);
  const [step, setStep] = useState(1);

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Rollout Matrix" subtitle="Version propagation control · Canary gates · Ring promotion" />

      <div className="p-4 space-y-4">
        {/* Header actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 flex-1">
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {ROLLOUT_MATRIX.filter((r) => r.state === "complete").length} complete ·{" "}
              {ROLLOUT_MATRIX.filter((r) => r.state === "active").length} active ·{" "}
              {ROLLOUT_MATRIX.filter((r) => r.state === "staged").length} staged ·{" "}
              {ROLLOUT_MATRIX.filter((r) => r.state === "aborted").length} aborted
            </span>
          </div>
          <Button
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => { setNewRolloutOpen(true); setStep(1); }}
          >
            <Plus className="w-3 h-3" /> Stage Rollout
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Rollout list */}
          <div className="lg:col-span-1 space-y-2">
            {ROLLOUT_MATRIX.map((rm) => {
              const sc = STATE_CONFIG[rm.state];
              return (
                <div
                  key={rm.id}
                  onClick={() => setSelectedRollout(rm)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedRollout.id === rm.id
                      ? "border-primary/50 bg-primary/5"
                      : "border-border bg-muted/10 hover:bg-muted/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-xs font-medium leading-tight flex-1">{rm.label}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium flex-shrink-0 ${sc.bg} ${sc.color}`}>
                      {sc.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-2">
                    <span className="font-mono">{rm.fromVersion}</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                    <span className="font-mono">{rm.toVersion ?? "—"}</span>
                  </div>
                  {rm.state === "active" && (
                    <div className="flex items-center gap-2">
                      <Progress value={rm.progress} className="h-1 flex-1" />
                      <span className="text-[10px] font-mono text-yellow-400">{rm.progress}%</span>
                    </div>
                  )}
                  {rm.state === "complete" && (
                    <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                      <CheckCircle className="w-3 h-3" />
                      <span>Completed {rm.completedAt}</span>
                    </div>
                  )}
                  {rm.state === "staged" && (
                    <div className="flex items-center gap-1 text-[10px] text-blue-400">
                      <Clock className="w-3 h-3" />
                      <span>Ready to activate</span>
                    </div>
                  )}
                  {rm.state === "aborted" && (
                    <div className="flex items-center gap-1 text-[10px] text-red-400">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Aborted {rm.completedAt}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Rollout detail */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-3 pt-4 px-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{selectedRollout.label}</CardTitle>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{selectedRollout.id}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {selectedRollout.state === "active" && (
                    <>
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                        <Pause className="w-3 h-3" /> Pause
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1 text-red-400 border-red-400/30 hover:bg-red-400/10"
                        onClick={() => setAbortDialogOpen(true)}
                      >
                        <Square className="w-3 h-3" /> Abort
                      </Button>
                    </>
                  )}
                  {selectedRollout.state === "staged" && (
                    <Button size="sm" className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 text-white border-0">
                      <Play className="w-3 h-3" /> Activate Rollout
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-4">
              {/* Version transition */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border">
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground mb-1">From</p>
                  <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{selectedRollout.fromVersion}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground mb-1">To</p>
                  <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{selectedRollout.toVersion ?? "—"}</span>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <RingBadge ring={selectedRollout.targetRing} />
                  {selectedRollout.canaryPercent > 0 && (
                    <Badge className="bg-orange-400/15 text-orange-400 border-0 text-[10px]">
                      {selectedRollout.canaryPercent}% canary
                    </Badge>
                  )}
                </div>
              </div>

              {/* Progress detail */}
              {selectedRollout.state === "active" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Rollout Progress</span>
                    <span className="font-mono font-medium text-yellow-400">{selectedRollout.progress}%</span>
                  </div>
                  <Progress value={selectedRollout.progress} className="h-2" />
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[
                      { label: "Nodes Updated", value: "1 / 2" },
                      { label: "Canary Health", value: "97.2%" },
                      { label: "Error Rate", value: "0.3%" },
                    ].map((m) => (
                      <div key={m.label} className="p-2 rounded bg-muted/20 border border-border text-center">
                        <p className="text-[10px] text-muted-foreground">{m.label}</p>
                        <p className="text-xs font-mono font-semibold mt-0.5">{m.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Target regions */}
              <div>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-2">Target Regions</p>
                {selectedRollout.regions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No regions targeted.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRollout.regions.map((r) => (
                      <span key={r} className="font-mono text-[10px] px-2 py-1 rounded bg-muted/30 border border-border text-muted-foreground">
                        {r}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Timeline */}
              <div>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-2">Timeline</p>
                <div className="space-y-1.5 text-xs">
                  {[
                    { label: "Started", value: selectedRollout.startedAt ?? "Pending" },
                    { label: "Completed", value: selectedRollout.completedAt ?? "In progress" },
                    { label: "Duration", value: selectedRollout.state === "complete" ? "~2 days" : selectedRollout.state === "active" ? "~6h ongoing" : "—" },
                  ].map((t) => (
                    <div key={t.label} className="flex items-center justify-between border-b border-border/50 pb-1.5 last:border-0">
                      <span className="text-muted-foreground">{t.label}</span>
                      <span className="font-mono">{t.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Canary Segments */}
        <Card className="border-border">
          <CardHeader className="pb-3 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Active Canary Segments</CardTitle>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                <Activity className="w-3 h-3" /> Adjust Canary
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {CANARY_SEGMENTS.map((cs) => (
                <div key={cs.id} className={`p-3 rounded-lg border ${cs.health === 0 ? "border-red-400/30 bg-red-400/5" : cs.health > 95 ? "border-emerald-400/30 bg-emerald-400/5" : "border-yellow-400/30 bg-yellow-400/5"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium">{cs.label}</p>
                    <span className="font-mono text-xs font-bold">{cs.percent}%</span>
                  </div>
                  <div className="space-y-1.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Health</span>
                      <span className={cs.health > 95 ? "text-emerald-400" : cs.health === 0 ? "text-red-400" : "text-yellow-400"}>{cs.health}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Error Rate</span>
                      <span className={cs.errorRate > 5 ? "text-red-400" : "text-muted-foreground"}>{cs.errorRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Region</span>
                      <span className="font-mono">{cs.region}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stage Rollout Dialog */}
      <Dialog open={newRolloutOpen} onOpenChange={setNewRolloutOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Stage New Rollout · Step {step}/3</DialogTitle>
            <DialogDescription>Configure rollout parameters before activating in the matrix.</DialogDescription>
          </DialogHeader>

          {step === 1 && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Rollout Label</label>
                <input className="w-full h-8 rounded-md border border-border bg-muted/30 px-3 text-xs font-mono outline-none focus:border-primary/50" placeholder="e.g. APAC Gamma Promotion" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">From Version</label>
                  <Select>
                    <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select…" /></SelectTrigger>
                    <SelectContent>
                      {ARTIFACT_VERSIONS.map((a) => <SelectItem key={a.id} value={a.id} className="text-xs font-mono">{a.version}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">To Version</label>
                  <Select>
                    <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select…" /></SelectTrigger>
                    <SelectContent>
                      {ARTIFACT_VERSIONS.filter((a) => a.status === "active").map((a) => <SelectItem key={a.id} value={a.id} className="text-xs font-mono">{a.version}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Target Ring Phase</label>
                <Select>
                  <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select ring…" /></SelectTrigger>
                  <SelectContent>
                    {["alpha", "beta", "gamma", "omega"].map((r) => <SelectItem key={r} value={r} className="text-xs capitalize">{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Target Regions</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {REGIONS.map((r) => (
                    <label key={r.id} className="flex items-center gap-2 p-2 rounded border border-border cursor-pointer hover:bg-muted/20 text-xs">
                      <input type="checkbox" className="rounded" />
                      <span className="font-mono">{r.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Canary Injection %</label>
                <Select defaultValue="5">
                  <SelectTrigger className="text-xs h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["0 (disabled)", "1", "5", "10", "15", "25", "50", "100"].map((p) => <SelectItem key={p} value={p} className="text-xs font-mono">{p}%</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Health Gate Threshold</label>
                <Select defaultValue="95">
                  <SelectTrigger className="text-xs h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["90", "95", "99", "99.9"].map((v) => <SelectItem key={v} value={v} className="text-xs font-mono">{v}%</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="p-3 rounded-lg bg-blue-400/10 border border-blue-400/20 text-[10px] text-blue-300">
                Rollout will be staged (not active). Use "Activate Rollout" in the matrix to begin propagation.
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            {step > 1 && <Button variant="outline" size="sm" className="text-xs" onClick={() => setStep(step - 1)}>Back</Button>}
            <Button variant="outline" size="sm" className="text-xs mr-auto" onClick={() => setNewRolloutOpen(false)}>Cancel</Button>
            {step < 3 ? (
              <Button size="sm" className="text-xs" onClick={() => setStep(step + 1)}>Continue →</Button>
            ) : (
              <Button size="sm" className="text-xs" onClick={() => setNewRolloutOpen(false)}>Stage Rollout</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Abort Dialog */}
      <Dialog open={abortDialogOpen} onOpenChange={setAbortDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Abort Rollout</DialogTitle>
            <DialogDescription>This will halt propagation and revert canary nodes to the previous version.</DialogDescription>
          </DialogHeader>
          <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20 text-xs text-red-300">
            <AlertTriangle className="w-3.5 h-3.5 inline mr-1.5" />
            Aborting "{selectedRollout.label}" at {selectedRollout.progress}%. Revert will affect {selectedRollout.regions.length} regions.
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setAbortDialogOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs bg-red-600 hover:bg-red-700 text-white border-0" onClick={() => setAbortDialogOpen(false)}>
              <Square className="w-3 h-3 mr-1.5" /> Confirm Abort
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
