"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { RingBadge, FabricBadge, ChannelBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FLEET_BUNDLES, EXECUTION_NODES, REGIONS, ARTIFACT_VERSIONS } from "@/lib/fake-data";
import {
  Package,
  Lock,
  Unlock,
  Zap,
  GitBranch,
  MoreHorizontal,
  AlertTriangle,
  CheckCircle,
  Plus,
  ChevronDown,
  Settings,
  Terminal,
  RefreshCw,
  Layers,
} from "lucide-react";

export default function BundlesPage() {
  const [selectedBundle, setSelectedBundle] = useState(FLEET_BUNDLES[0]);
  const [lockDialogOpen, setLockDialogOpen] = useState(false);
  const [weaveDialogOpen, setWeaveDialogOpen] = useState(false);
  const [newBundleOpen, setNewBundleOpen] = useState(false);

  const bundleNodes = EXECUTION_NODES.filter((n) =>
    selectedBundle.activeRegions.some((r) => n.region === r)
  );

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Runtime Bundles" subtitle="Fleet bundle configuration · Fabric weave management" />

      <div className="p-4 space-y-4">
        {/* Bundle selector strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {FLEET_BUNDLES.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBundle(b)}
              className={`flex-shrink-0 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
                selectedBundle.id === b.id
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border bg-muted/20 text-muted-foreground hover:border-border/60 hover:bg-muted/40"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  b.fabricState === "committed" ? "bg-emerald-400" :
                  b.fabricState === "weaving" ? "bg-yellow-400" :
                  b.fabricState === "locked" ? "bg-blue-400" :
                  b.fabricState === "drifted" ? "bg-orange-400" : "bg-red-400"
                }`} />
                {b.label}
              </div>
            </button>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="flex-shrink-0 h-8 text-xs gap-1"
            onClick={() => setNewBundleOpen(true)}
          >
            <Plus className="w-3 h-3" /> New Bundle
          </Button>
        </div>

        {/* Bundle detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Bundle config */}
          <Card className="border-border lg:col-span-1">
            <CardHeader className="pb-3 pt-4 px-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm font-mono">{selectedBundle.label}</CardTitle>
                  <p className="text-[10px] text-muted-foreground mt-1">Bundle ID: {selectedBundle.id}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger className="p-1.5 rounded hover:bg-muted/60 text-muted-foreground">
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-xs gap-2"><Settings className="w-3 h-3" /> Edit Config</DropdownMenuItem>
                    <DropdownMenuItem className="text-xs gap-2"><Terminal className="w-3 h-3" /> View Logs</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-xs gap-2 text-red-400"><AlertTriangle className="w-3 h-3" /> Tear Fabric</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <RingBadge ring={selectedBundle.ringPhase} />
                <FabricBadge state={selectedBundle.fabricState} />
                <ChannelBadge channel={selectedBundle.artifactChannel} />
              </div>

              {/* Config grid */}
              <div className="space-y-2 text-xs">
                {[
                  { label: "Artifact Version", value: `v${selectedBundle.version}` },
                  { label: "Node Count", value: selectedBundle.nodeCount.toString() },
                  { label: "Active Regions", value: `${selectedBundle.activeRegions.length} regions` },
                  { label: "Canary Segment", value: selectedBundle.canarySegment ?? "Disabled" },
                  { label: "Last Commit", value: selectedBundle.lastCommit },
                  { label: "Artifact Channel", value: selectedBundle.artifactChannel },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-mono font-medium">{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="space-y-1.5 pt-1">
                <Button
                  className="w-full h-8 text-xs gap-1.5 bg-purple-600 hover:bg-purple-700 text-white border-0"
                  onClick={() => setWeaveDialogOpen(true)}
                >
                  <Layers className="w-3 h-3" /> Weave Fabric
                </Button>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={() => setLockDialogOpen(true)}>
                    <Lock className="w-3 h-3" /> Lock Bundle
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                    <RefreshCw className="w-3 h-3" /> Resync
                  </Button>
                </div>
              </div>

              {/* Warnings */}
              {selectedBundle.fabricState === "drifted" && (
                <div className="p-2.5 rounded-lg bg-orange-400/10 border border-orange-400/20">
                  <div className="flex items-start gap-2 text-[10px] text-orange-400">
                    <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Fabric Drift Detected</p>
                      <p className="mt-0.5">Bundle hash does not match committed fabric state. Run "Weave Fabric" to recommit.</p>
                    </div>
                  </div>
                </div>
              )}
              {selectedBundle.fabricState === "torn" && (
                <div className="p-2.5 rounded-lg bg-red-400/10 border border-red-400/20">
                  <div className="flex items-start gap-2 text-[10px] text-red-400">
                    <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Fabric Torn</p>
                      <p className="mt-0.5">Bundle is offline. All nodes de-allocated. Re-instantiate ring to recover.</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right: Tabs for regions, nodes, history */}
          <Card className="border-border lg:col-span-2">
            <Tabs defaultValue="nodes">
              <CardHeader className="pb-0 pt-4 px-4">
                <div className="flex items-center justify-between mb-3">
                  <CardTitle className="text-sm font-medium">Bundle Detail</CardTitle>
                  <TabsList className="h-7">
                    <TabsTrigger value="nodes" className="text-[10px] px-2.5">Nodes</TabsTrigger>
                    <TabsTrigger value="regions" className="text-[10px] px-2.5">Regions</TabsTrigger>
                    <TabsTrigger value="history" className="text-[10px] px-2.5">History</TabsTrigger>
                    <TabsTrigger value="config" className="text-[10px] px-2.5">Config YAML</TabsTrigger>
                  </TabsList>
                </div>
              </CardHeader>

              <CardContent className="px-4 pb-4">
                <TabsContent value="nodes" className="mt-0">
                  {bundleNodes.length === 0 ? (
                    <div className="text-center py-8 text-xs text-muted-foreground">No nodes assigned to this bundle.</div>
                  ) : (
                    <div className="space-y-2">
                      {bundleNodes.map((node) => (
                        <div key={node.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/20 border border-border">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            node.status === "nominal" ? "bg-emerald-400" :
                            node.status === "degraded" ? "bg-yellow-400" :
                            node.status === "critical" ? "bg-red-400" :
                            node.status === "quarantined" ? "bg-purple-400" : "bg-blue-400"
                          }`} />
                          <span className="font-mono text-xs flex-1 min-w-0 truncate">{node.label}</span>
                          <span className="font-mono text-[10px] text-muted-foreground">{node.region}</span>
                          <div className="flex items-center gap-1.5">
                            <Progress value={node.load} className="h-1 w-12" />
                            <span className="text-[10px] font-mono text-muted-foreground w-8">{node.load}%</span>
                          </div>
                          <RingBadge ring={node.ring} />
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="regions" className="mt-0">
                  <div className="space-y-2">
                    {selectedBundle.activeRegions.length === 0 ? (
                      <div className="text-center py-8 text-xs text-muted-foreground">No active regions.</div>
                    ) : (
                      selectedBundle.activeRegions.map((rid) => {
                        const region = REGIONS.find((r) => r.id === rid);
                        const nodes = EXECUTION_NODES.filter((n) => n.region === rid);
                        return (
                          <div key={rid} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20 border border-border">
                            <div>
                              <p className="font-mono text-xs font-medium">{region?.label ?? rid}</p>
                              <p className="text-[10px] text-muted-foreground">{region?.zone}</p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span>{nodes.length} nodes</span>
                              <CheckCircle className="w-3 h-3 text-emerald-400" />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="history" className="mt-0">
                  <div className="space-y-2">
                    {[
                      { action: "fabric.commit", by: "svc-deploy-bot", at: "14m ago", result: "success" },
                      { action: "ring.instantiate", by: "alice@corp.io", at: "2h ago", result: "success" },
                      { action: "bundle.lock", by: "dave@corp.io", at: "1d ago", result: "success" },
                      { action: "fabric.weave", by: "svc-deploy-bot", at: "2d ago", result: "success" },
                      { action: "canary.adjust", by: "carol@corp.io", at: "3d ago", result: "success" },
                    ].map((h, i) => (
                      <div key={i} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                        <CheckCircle className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-xs font-medium">{h.action}</p>
                          <p className="text-[10px] text-muted-foreground">{h.by}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground">{h.at}</span>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="config" className="mt-0">
                  <div className="rounded-lg bg-muted/30 border border-border p-3 font-mono text-[10px] text-muted-foreground whitespace-pre leading-relaxed overflow-x-auto">
{`# Bundle: ${selectedBundle.label}
# Generated by NovaDeploy Control Plane v3.2

bundle_id: "${selectedBundle.id}"
ring_phase: "${selectedBundle.ringPhase}"
artifact_channel: "${selectedBundle.artifactChannel}"
target_version: "${selectedBundle.version}"

fabric:
  state: "${selectedBundle.fabricState}"
  drift_threshold_hours: 48
  auto_recommit: false
  hash_validation: strict

canary:
  enabled: ${selectedBundle.canarySegment !== null}
  percent: ${selectedBundle.canarySegment ?? 0}
  health_gate: 95.0
  error_rate_gate: 2.0

regions:
${selectedBundle.activeRegions.map((r) => `  - ${r}`).join("\n")}

node_selector:
  ring_eligible: true
  exclude_quarantined: true
  min_heartbeat_age_s: 30`}
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Lock Bundle Dialog */}
      <Dialog open={lockDialogOpen} onOpenChange={setLockDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Lock Bundle</DialogTitle>
            <DialogDescription>
              Locking prevents ring reassignment and fabric weave operations on this bundle.
            </DialogDescription>
          </DialogHeader>
          <div className="p-3 rounded-lg bg-blue-400/10 border border-blue-400/20 text-xs text-blue-300">
            <Lock className="w-3.5 h-3.5 inline mr-1.5" />
            Bundle <strong>{selectedBundle.label}</strong> will be locked. Rollout Matrix entries targeting this bundle will be blocked.
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setLockDialogOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white border-0" onClick={() => setLockDialogOpen(false)}>
              <Lock className="w-3 h-3 mr-1.5" /> Lock Bundle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Weave Fabric Dialog */}
      <Dialog open={weaveDialogOpen} onOpenChange={setWeaveDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Weave Fabric</DialogTitle>
            <DialogDescription>
              Initiate fabric weave for {selectedBundle.label}. This re-hashes bundle state and propagates to execution nodes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-xs font-medium">Weave Strategy</label>
              <Select defaultValue="rolling">
                <SelectTrigger className="text-xs h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="rolling" className="text-xs">Rolling (node-by-node)</SelectItem>
                  <SelectItem value="batch" className="text-xs">Batch (all at once)</SelectItem>
                  <SelectItem value="canary-first" className="text-xs">Canary-first</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="p-2.5 rounded-lg bg-muted/20 border border-border text-[10px] text-muted-foreground">
              Estimated weave time: ~45s · Affected nodes: {selectedBundle.nodeCount}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setWeaveDialogOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs bg-purple-600 hover:bg-purple-700 text-white border-0" onClick={() => setWeaveDialogOpen(false)}>
              <Layers className="w-3 h-3 mr-1.5" /> Begin Weave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Bundle Dialog */}
      <Dialog open={newBundleOpen} onOpenChange={setNewBundleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New Fleet Bundle</DialogTitle>
            <DialogDescription>Configure a new runtime bundle. You must instantiate a ring after creation.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Bundle Label</label>
              <input className="w-full h-8 rounded-md border border-border bg-muted/30 px-3 text-xs font-mono outline-none focus:border-primary/50" placeholder="e.g. prod-experimental-bundle" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Ring Phase</label>
                <Select>
                  <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select ring…" /></SelectTrigger>
                  <SelectContent>
                    {["alpha", "beta", "gamma", "omega"].map((r) => (
                      <SelectItem key={r} value={r} className="text-xs capitalize">{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Artifact Channel</label>
                <Select>
                  <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Channel…" /></SelectTrigger>
                  <SelectContent>
                    {["stable", "rc", "lts"].map((c) => (
                      <SelectItem key={c} value={c} className="text-xs font-mono">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Initial Version</label>
              <Select>
                <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select version…" /></SelectTrigger>
                <SelectContent>
                  {ARTIFACT_VERSIONS.filter((a) => a.status === "active").map((a) => (
                    <SelectItem key={a.id} value={a.id} className="text-xs font-mono">{a.version}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setNewBundleOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs" onClick={() => setNewBundleOpen(false)}>Create Bundle</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
