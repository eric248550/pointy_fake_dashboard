"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { FabricBadge, RingBadge } from "@/components/status-badge";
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
import { FLEET_BUNDLES, AUDIT_LOG, EXECUTION_NODES } from "@/lib/fake-data";
import {
  Network,
  Layers,
  CheckCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
  Lock,
  Unlock,
  Zap,
  GitCommit,
  Activity,
  Eye,
  Terminal,
  Shield,
} from "lucide-react";

const FABRIC_TOPOLOGY = [
  { from: "prod-core-bundle", to: "xn-prod-alpha-001", state: "committed", weight: 72 },
  { from: "prod-core-bundle", to: "xn-prod-alpha-002", state: "committed", weight: 68 },
  { from: "prod-core-bundle", to: "xn-prod-beta-002", state: "committed", weight: 55 },
  { from: "prod-edge-bundle", to: "xn-prod-beta-001", state: "weaving", weight: 91 },
  { from: "prod-edge-bundle", to: "xn-bastion-eu-001", state: "weaving", weight: 23 },
  { from: "staging-bundle", to: "xn-staging-001", state: "locked", weight: 12 },
  { from: "staging-bundle", to: "xn-staging-002", state: "locked", weight: 0 },
  { from: "legacy-compat-bundle", to: "xn-bastion-eu-001", state: "drifted", weight: 23 },
];

export default function FabricPage() {
  const [commitDialogOpen, setCommitDialogOpen] = useState(false);
  const [selectedBundle, setSelectedBundle] = useState(FLEET_BUNDLES[0]);
  const [commitStep, setCommitStep] = useState(1);
  const [hashValidating, setHashValidating] = useState(false);
  const [hashValid, setHashValid] = useState<boolean | null>(null);

  const handleValidate = () => {
    setHashValidating(true);
    setTimeout(() => {
      setHashValidating(false);
      setHashValid(true);
    }, 1800);
  };

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Deployment Fabric" subtitle="Fabric topology · Commit management · Hash validation" />

      <div className="p-4 space-y-4">
        {/* Fabric health banner */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Fabric State", value: "Partially Weaving", color: "text-yellow-400", icon: Network },
            { label: "Committed Bundles", value: "3 / 5", color: "text-emerald-400", icon: CheckCircle },
            { label: "Hash Mismatches", value: "1", color: "text-orange-400", icon: AlertTriangle },
            { label: "Last Global Commit", value: "14m ago", color: "text-muted-foreground", icon: Clock },
          ].map((s) => (
            <Card key={s.label} className="border-border">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <s.icon className={`w-4 h-4 ${s.color} flex-shrink-0`} />
                  <div className="min-w-0">
                    <p className="text-[10px] text-muted-foreground truncate">{s.label}</p>
                    <p className={`text-xs font-semibold font-mono ${s.color}`}>{s.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="bundles">
          <TabsList className="h-8">
            <TabsTrigger value="bundles" className="text-xs">Bundle Fabric States</TabsTrigger>
            <TabsTrigger value="topology" className="text-xs">Topology Graph</TabsTrigger>
            <TabsTrigger value="audit" className="text-xs">Commit Audit</TabsTrigger>
            <TabsTrigger value="hashes" className="text-xs">Hash Registry</TabsTrigger>
          </TabsList>

          {/* Bundle fabric states */}
          <TabsContent value="bundles" className="mt-3 space-y-3">
            {FLEET_BUNDLES.map((bundle) => (
              <Card key={bundle.id} className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-sm font-semibold">{bundle.label}</p>
                        <FabricBadge state={bundle.fabricState} />
                        <RingBadge ring={bundle.ringPhase} />
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                        <span>{bundle.nodeCount} bound nodes</span>
                        <span>v{bundle.version}</span>
                        <span>Last commit: {bundle.lastCommit}</span>
                        {bundle.canarySegment && <span>Canary: {bundle.canarySegment}</span>}
                      </div>

                      {/* Fabric hash display */}
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">Fabric Hash:</span>
                        <span className="font-mono text-[10px] bg-muted/30 px-2 py-0.5 rounded border border-border">
                          {bundle.fabricState === "drifted" ? "⚠ MISMATCH" : `fab:${bundle.id.slice(-6)}:${bundle.version.replace(/\./g, "")}`}
                        </span>
                        {bundle.fabricState === "drifted" && (
                          <span className="text-[10px] text-orange-400">Expected: fab:{bundle.id.slice(-6)}:421</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {bundle.fabricState === "drifted" && (
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1 bg-orange-600 hover:bg-orange-700 text-white border-0"
                          onClick={() => { setSelectedBundle(bundle); setCommitDialogOpen(true); setCommitStep(1); setHashValid(null); }}
                        >
                          <RefreshCw className="w-3 h-3" /> Recommit
                        </Button>
                      )}
                      {bundle.fabricState === "committed" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => { setSelectedBundle(bundle); setCommitDialogOpen(true); setCommitStep(1); setHashValid(null); }}
                        >
                          <GitCommit className="w-3 h-3" /> Commit Fabric
                        </Button>
                      )}
                      {bundle.fabricState === "weaving" && (
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1 bg-yellow-600 hover:bg-yellow-700 text-white border-0"
                          onClick={() => { setSelectedBundle(bundle); setCommitDialogOpen(true); setCommitStep(1); setHashValid(null); }}
                        >
                          <Layers className="w-3 h-3" /> Commit Fabric
                        </Button>
                      )}
                      {bundle.fabricState === "locked" && (
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-blue-400">
                          <Unlock className="w-3 h-3" /> Unlock
                        </Button>
                      )}
                      {bundle.fabricState === "torn" && (
                        <Button size="sm" className="h-7 text-xs gap-1 bg-red-600 hover:bg-red-700 text-white border-0">
                          <Zap className="w-3 h-3" /> Re-instantiate
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Progress bar for weaving */}
                  {bundle.fabricState === "weaving" && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1 text-[10px]">
                        <span className="text-muted-foreground">Weave progress</span>
                        <span className="text-yellow-400 font-mono">62%</span>
                      </div>
                      <Progress value={62} className="h-1" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Topology */}
          <TabsContent value="topology" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-4">Bundle → Node binding topology (live)</p>
                <div className="space-y-2">
                  {FABRIC_TOPOLOGY.map((edge, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded bg-muted/10 border border-border/50">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        edge.state === "committed" ? "bg-emerald-400" :
                        edge.state === "weaving" ? "bg-yellow-400 animate-pulse" :
                        edge.state === "locked" ? "bg-blue-400" : "bg-orange-400"
                      }`} />
                      <span className="font-mono text-[10px] text-muted-foreground flex-shrink-0 w-44 truncate">{edge.from}</span>
                      <span className="text-muted-foreground text-xs">→</span>
                      <span className="font-mono text-xs flex-1 truncate">{edge.to}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={edge.weight} className="h-1 w-12" />
                        <span className="text-[10px] font-mono text-muted-foreground w-8">{edge.weight}%</span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium flex-shrink-0 ${
                        edge.state === "committed" ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" :
                        edge.state === "weaving" ? "bg-yellow-400/10 border-yellow-400/20 text-yellow-400" :
                        edge.state === "locked" ? "bg-blue-400/10 border-blue-400/20 text-blue-400" :
                        "bg-orange-400/10 border-orange-400/20 text-orange-400"
                      }`}>
                        {edge.state}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Audit */}
          <TabsContent value="audit" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-0">
                <div className="p-3 border-b border-border flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Immutable audit log — all fabric actions</span>
                </div>
                <div className="divide-y divide-border">
                  {AUDIT_LOG.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/10">
                      <CheckCircle className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium">{entry.action}</span>
                          <span className="text-[10px] text-muted-foreground">→ {entry.target}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">{entry.actor} · {entry.region}</p>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">
                        {new Date(entry.at).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hash registry */}
          <TabsContent value="hashes" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="space-y-2">
                  {FLEET_BUNDLES.map((b) => (
                    <div key={b.id} className="p-3 rounded-lg bg-muted/10 border border-border">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-xs font-medium">{b.label}</span>
                        <FabricBadge state={b.fabricState} />
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
                        <div>
                          <span className="text-muted-foreground">Committed Hash: </span>
                          <span className="font-mono">{b.fabricState === "drifted" ? "fab:421:a1b2" : `fab:${b.id.slice(-6)}:${b.version.replace(/\./g,"")}`}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Current Hash: </span>
                          <span className={`font-mono ${b.fabricState === "drifted" ? "text-orange-400" : ""}`}>
                            {b.fabricState === "drifted" ? "fab:legacy:420→421 ⚠" : `fab:${b.id.slice(-6)}:${b.version.replace(/\./g,"")}`}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Last Verified: </span>
                          <span className="font-mono">{b.lastCommit}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Drift Tolerance: </span>
                          <span className="font-mono">48h</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Commit Fabric Dialog */}
      <Dialog open={commitDialogOpen} onOpenChange={setCommitDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Commit Fabric · Step {commitStep}/2</DialogTitle>
            <DialogDescription>{selectedBundle.label}</DialogDescription>
          </DialogHeader>

          {commitStep === 1 && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/20 border border-border space-y-2 text-xs">
                <p className="font-medium">Pre-commit Validation</p>
                <div className="space-y-1.5">
                  {[
                    { label: "Bundle lock status", status: selectedBundle.fabricState !== "locked" ? "pass" : "blocked" },
                    { label: "Node heartbeat freshness", status: "pass" },
                    { label: "Canary health gate", status: selectedBundle.canarySegment ? "pass" : "skip" },
                    { label: "Artifact hash integrity", status: "pending" },
                  ].map((check) => (
                    <div key={check.label} className="flex items-center justify-between">
                      <span className="text-muted-foreground">{check.label}</span>
                      <span className={`font-mono text-[10px] ${check.status === "pass" ? "text-emerald-400" : check.status === "blocked" ? "text-red-400" : check.status === "skip" ? "text-muted-foreground" : "text-yellow-400"}`}>
                        {check.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Commit Strategy</label>
                <Select defaultValue="rolling">
                  <SelectTrigger className="text-xs h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rolling" className="text-xs">Rolling commit</SelectItem>
                    <SelectItem value="atomic" className="text-xs">Atomic commit (all-or-nothing)</SelectItem>
                    <SelectItem value="dry-run" className="text-xs">Dry run (no side effects)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full h-8 text-xs gap-1.5"
                onClick={handleValidate}
                disabled={hashValidating}
              >
                {hashValidating ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />}
                {hashValidating ? "Validating…" : hashValid ? "✓ Hash Validated" : "Validate Artifact Hash"}
              </Button>
            </div>
          )}

          {commitStep === 2 && (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-2 text-xs">
                <p className="font-medium text-foreground">Commit Summary</p>
                {[
                  { k: "Bundle", v: selectedBundle.label },
                  { k: "From State", v: selectedBundle.fabricState },
                  { k: "To State", v: "committed" },
                  { k: "Nodes Affected", v: selectedBundle.nodeCount.toString() },
                  { k: "Hash", v: `fab:${selectedBundle.id.slice(-6)}:${selectedBundle.version.replace(/\./g,"")}`},
                  { k: "Timestamp", v: new Date().toISOString() },
                ].map((row) => (
                  <div key={row.k} className="flex justify-between border-b border-border/50 pb-1.5 last:border-0">
                    <span className="text-muted-foreground">{row.k}</span>
                    <span className="font-mono capitalize">{row.v}</span>
                  </div>
                ))}
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-300">
                This commit will be recorded in the immutable audit log and cannot be reversed without a new commit.
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            {commitStep > 1 && <Button variant="outline" size="sm" className="text-xs" onClick={() => setCommitStep(1)}>Back</Button>}
            <Button variant="outline" size="sm" className="text-xs mr-auto" onClick={() => setCommitDialogOpen(false)}>Cancel</Button>
            {commitStep < 2 ? (
              <Button size="sm" className="text-xs" onClick={() => setCommitStep(2)}>Review Commit →</Button>
            ) : (
              <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white border-0" onClick={() => setCommitDialogOpen(false)}>
                <GitCommit className="w-3 h-3 mr-1.5" /> Commit Fabric
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
