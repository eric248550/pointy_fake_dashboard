"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { NodeStatusBadge, RingBadge, FabricBadge, ChannelBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EXECUTION_NODES, FLEET_BUNDLES, REGIONS } from "@/lib/fake-data";
import {
  MoreHorizontal,
  Filter,
  Download,
  RefreshCw,
  Terminal,
  Lock,
  Unlock,
  Trash2,
  Eye,
  Zap,
  Map,
  Globe,
  Server,
  AlertTriangle,
} from "lucide-react";

export default function FleetPage() {
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedBundle, setSelectedBundle] = useState<string | null>(null);
  const [instantiateOpen, setInstantiateOpen] = useState(false);
  const [ringStep, setRingStep] = useState(1);
  const [selectedRing, setSelectedRing] = useState("");
  const [selectedRegionForRing, setSelectedRegionForRing] = useState("");
  const [nodeDetailId, setNodeDetailId] = useState<string | null>(null);

  const filteredNodes = EXECUTION_NODES.filter((n) =>
    selectedRegion === "all" ? true : n.region === selectedRegion
  );

  const nodeDetail = EXECUTION_NODES.find((n) => n.id === nodeDetailId);

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Fleet Management" subtitle="Execution Nodes · Runtime Rings · Canary Segments" />

      <div className="p-4 space-y-4">
        {/* Controls row */}
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={selectedRegion} onValueChange={(v) => setSelectedRegion(v ?? "all")}>
            <SelectTrigger className="w-44 h-8 text-xs">
              <SelectValue placeholder="Filter by region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              {REGIONS.map((r) => (
                <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 h-8 px-3 text-xs rounded-md border border-border bg-background hover:bg-muted/60 text-foreground">
              <Filter className="w-3 h-3" /> Filter Nodes
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Node Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {["nominal", "degraded", "critical", "quarantined", "pending"].map((s) => (
                <DropdownMenuItem key={s} className="text-xs capitalize">{s}</DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Ring Phase</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {["alpha", "beta", "gamma", "omega"].map((r) => (
                <DropdownMenuItem key={r} className="text-xs capitalize">{r}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <Download className="w-3 h-3" /> Export
            </Button>
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <RefreshCw className="w-3 h-3" /> Resync
            </Button>
            {/* KEY ACTION: The purple "Instantiate Ring" button */}
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5 bg-purple-600 hover:bg-purple-700 text-white border-0"
              onClick={() => { setInstantiateOpen(true); setRingStep(1); }}
            >
              <Zap className="w-3 h-3" /> Instantiate Ring
            </Button>
          </div>
        </div>

        <Tabs defaultValue="nodes">
          <TabsList className="h-8">
            <TabsTrigger value="nodes" className="text-xs">Execution Nodes ({filteredNodes.length})</TabsTrigger>
            <TabsTrigger value="bundles" className="text-xs">Fleet Bundles ({FLEET_BUNDLES.length})</TabsTrigger>
            <TabsTrigger value="map" className="text-xs">Region Map</TabsTrigger>
          </TabsList>

          {/* Nodes tab */}
          <TabsContent value="nodes" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Node ID</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Status</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Ring</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Region</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Load</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Version</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Heartbeat</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredNodes.map((node) => (
                      <TableRow key={node.id} className="border-border hover:bg-muted/20 cursor-pointer" onClick={() => setNodeDetailId(node.id)}>
                        <TableCell className="py-2">
                          <span className="font-mono text-xs font-medium">{node.label}</span>
                        </TableCell>
                        <TableCell className="py-2">
                          <NodeStatusBadge status={node.status} />
                        </TableCell>
                        <TableCell className="py-2">
                          <RingBadge ring={node.ring} />
                        </TableCell>
                        <TableCell className="py-2">
                          <span className="font-mono text-xs text-muted-foreground">{node.region}</span>
                        </TableCell>
                        <TableCell className="py-2">
                          <div className="flex items-center gap-2">
                            <Progress
                              value={node.load}
                              className="h-1.5 w-16"
                            />
                            <span className={`text-xs font-mono ${node.load > 85 ? "text-red-400" : node.load > 70 ? "text-yellow-400" : "text-muted-foreground"}`}>
                              {node.load}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-2">
                          <span className="font-mono text-xs text-muted-foreground">{node.version}</span>
                        </TableCell>
                        <TableCell className="py-2">
                          <span className="text-xs text-muted-foreground">{node.lastHeartbeat}</span>
                        </TableCell>
                        <TableCell className="py-2 text-right" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger className="p-1 rounded hover:bg-muted/60 text-muted-foreground">
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="text-xs gap-2"><Eye className="w-3 h-3" /> Inspect Node</DropdownMenuItem>
                              <DropdownMenuItem className="text-xs gap-2"><Terminal className="w-3 h-3" /> Open Shell</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-xs gap-2"><Lock className="w-3 h-3" /> Quarantine</DropdownMenuItem>
                              <DropdownMenuItem className="text-xs gap-2"><Unlock className="w-3 h-3" /> Release Quarantine</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-xs gap-2 text-red-400"><Trash2 className="w-3 h-3" /> Drain Node</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bundles tab */}
          <TabsContent value="bundles" className="mt-3">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {FLEET_BUNDLES.map((bundle) => (
                <Card
                  key={bundle.id}
                  className={`border-border cursor-pointer hover:border-primary/30 transition-colors ${selectedBundle === bundle.id ? "border-primary/50 bg-primary/5" : ""}`}
                  onClick={() => setSelectedBundle(bundle.id === selectedBundle ? null : bundle.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <p className="text-sm font-mono font-semibold">{bundle.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">v{bundle.version} · {bundle.artifactChannel} channel</p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="p-1 rounded hover:bg-muted/60 text-muted-foreground flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="text-xs">Edit Bundle Config</DropdownMenuItem>
                          <DropdownMenuItem className="text-xs">View Fabric State</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-xs">Lock Bundle</DropdownMenuItem>
                          <DropdownMenuItem className="text-xs text-red-400">Tear Fabric</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <RingBadge ring={bundle.ringPhase} />
                      <FabricBadge state={bundle.fabricState} />
                      <ChannelBadge channel={bundle.artifactChannel} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="text-muted-foreground">Nodes</span>
                        <p className="font-mono font-medium">{bundle.nodeCount}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Canary</span>
                        <p className="font-mono font-medium">{bundle.canarySegment ?? "—"}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Regions</span>
                        <p className="font-mono font-medium">{bundle.activeRegions.length} active</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Last Commit</span>
                        <p className="font-mono font-medium">{bundle.lastCommit}</p>
                      </div>
                    </div>
                    {bundle.fabricState === "drifted" && (
                      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-orange-400 bg-orange-400/10 border border-orange-400/20 rounded px-2 py-1">
                        <AlertTriangle className="w-3 h-3" />
                        Fabric hash mismatch — requires recommit
                      </div>
                    )}
                    {bundle.fabricState === "torn" && (
                      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-red-400 bg-red-400/10 border border-red-400/20 rounded px-2 py-1">
                        <AlertTriangle className="w-3 h-3" />
                        Fabric torn — bundle offline
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Region map tab */}
          <TabsContent value="map" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Global Region Coverage</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {REGIONS.map((region) => {
                    const nodes = EXECUTION_NODES.filter((n) => n.region === region.id);
                    const nominal = nodes.filter((n) => n.status === "nominal").length;
                    const hasIssue = nodes.some((n) => n.status === "critical" || n.status === "degraded");
                    return (
                      <div key={region.id} className={`p-3 rounded-lg border ${hasIssue ? "border-yellow-400/30 bg-yellow-400/5" : "border-border bg-muted/10"}`}>
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-xs font-mono font-semibold">{region.label}</p>
                            <p className="text-[10px] text-muted-foreground">{region.zone}</p>
                          </div>
                          <div className={`w-2 h-2 rounded-full ${hasIssue ? "bg-yellow-400" : "bg-emerald-400"} animate-pulse`} />
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <Server className="w-3 h-3 text-muted-foreground" />
                          <span className="text-muted-foreground">{nodes.length} nodes · </span>
                          <span className="text-emerald-400">{nominal} nominal</span>
                          {hasIssue && <span className="text-yellow-400">· has issues</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Node Detail Dialog */}
      <Dialog open={!!nodeDetailId} onOpenChange={() => setNodeDetailId(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm">{nodeDetail?.label}</DialogTitle>
            <DialogDescription>Execution Node Details · Live telemetry</DialogDescription>
          </DialogHeader>
          {nodeDetail && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Status", value: <NodeStatusBadge status={nodeDetail.status} /> },
                  { label: "Ring Phase", value: <RingBadge ring={nodeDetail.ring} /> },
                  { label: "Region", value: <span className="font-mono text-xs">{nodeDetail.region}</span> },
                  { label: "Version", value: <span className="font-mono text-xs">{nodeDetail.version}</span> },
                  { label: "Load", value: <span className={`font-mono text-xs ${nodeDetail.load > 85 ? "text-red-400" : "text-foreground"}`}>{nodeDetail.load}%</span> },
                  { label: "Heartbeat", value: <span className="font-mono text-xs">{nodeDetail.lastHeartbeat}</span> },
                ].map((row) => (
                  <div key={row.label} className="p-2.5 rounded-lg bg-muted/20 border border-border">
                    <p className="text-[10px] text-muted-foreground mb-1">{row.label}</p>
                    {row.value}
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-muted/20 border border-border">
                <p className="text-[10px] text-muted-foreground mb-2 font-medium uppercase tracking-wider">Recent Log Tail</p>
                <div className="font-mono text-[10px] text-muted-foreground space-y-0.5">
                  {["[09:58:11] heartbeat OK — load 72%", "[09:57:41] fabric sync confirmed", "[09:57:10] ring checkpoint passed", "[09:56:39] artifact hash validated"].map((l, i) => (
                    <p key={i}>{l}</p>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" className="text-xs gap-1.5"><Terminal className="w-3 h-3" /> SSH Shell</Button>
            <Button variant="outline" size="sm" className="text-xs gap-1.5"><Lock className="w-3 h-3" /> Quarantine</Button>
            <Button size="sm" className="text-xs" onClick={() => setNodeDetailId(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Instantiate Ring Dialog — multi-step, intentionally confusing workflow */}
      <Dialog open={instantiateOpen} onOpenChange={setInstantiateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Instantiate Ring</DialogTitle>
            <DialogDescription>
              Step {ringStep} of 3 — Configure ring instantiation parameters
            </DialogDescription>
          </DialogHeader>

          {ringStep === 1 && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-yellow-400/10 border border-yellow-400/20 text-xs text-yellow-400">
                ⚠ Ring instantiation will bind execution nodes to a new ring phase. Nodes must be eligible and not quarantined.
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">Target Bundle</label>
                <Select>
                  <SelectTrigger className="text-xs h-8">
                    <SelectValue placeholder="Select fleet bundle…" />
                  </SelectTrigger>
                  <SelectContent>
                    {FLEET_BUNDLES.map((b) => (
                      <SelectItem key={b.id} value={b.id} className="text-xs font-mono">{b.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">Ring Phase</label>
                <Select value={selectedRing} onValueChange={(v) => setSelectedRing(v ?? "")}>
                  <SelectTrigger className="text-xs h-8">
                    <SelectValue placeholder="Select ring phase…" />
                  </SelectTrigger>
                  <SelectContent>
                    {["alpha", "beta", "gamma", "omega"].map((r) => (
                      <SelectItem key={r} value={r} className="text-xs font-mono capitalize">{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {ringStep === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium">Rollout Region</label>
                <Select value={selectedRegionForRing} onValueChange={(v) => setSelectedRegionForRing(v ?? "")}>
                  <SelectTrigger className="text-xs h-8">
                    <SelectValue placeholder="Select rollout region…" />
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.map((r) => (
                      <SelectItem key={r.id} value={r.id} className="text-xs font-mono">{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">Canary Injection %</label>
                <Select>
                  <SelectTrigger className="text-xs h-8">
                    <SelectValue placeholder="Select canary %" />
                  </SelectTrigger>
                  <SelectContent>
                    {["1%", "5%", "10%", "15%", "25%", "50%", "100%"].map((p) => (
                      <SelectItem key={p} value={p} className="text-xs font-mono">{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="p-3 rounded-lg bg-muted/20 border border-border text-xs text-muted-foreground space-y-1">
                <p>Ring Phase: <span className="font-mono text-foreground capitalize">{selectedRing || "not selected"}</span></p>
                <p>Eligible nodes: <span className="font-mono text-foreground">4</span></p>
                <p>Estimated bind time: <span className="font-mono text-foreground">~90s</span></p>
              </div>
            </div>
          )}

          {ringStep === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-2 text-xs">
                <p className="font-medium text-foreground mb-2">Confirm Ring Instantiation</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { k: "Ring Phase", v: selectedRing || "alpha" },
                    { k: "Region", v: selectedRegionForRing || "us-prime-1" },
                    { k: "Canary %", v: "5%" },
                    { k: "Fabric Action", v: "Commit Fabric" },
                    { k: "Drift Check", v: "Enabled" },
                    { k: "Auto-promote", v: "Disabled" },
                  ].map((row) => (
                    <div key={row.k}>
                      <p className="text-muted-foreground">{row.k}</p>
                      <p className="font-mono font-medium capitalize">{row.v}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
                Clicking <strong>Commit Fabric</strong> will instantiate the ring and weave the fabric. This action is logged and auditable.
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            {ringStep > 1 && (
              <Button variant="outline" size="sm" className="text-xs" onClick={() => setRingStep(ringStep - 1)}>
                Back
              </Button>
            )}
            <Button variant="outline" size="sm" className="text-xs mr-auto" onClick={() => setInstantiateOpen(false)}>
              Cancel
            </Button>
            {ringStep < 3 ? (
              <Button size="sm" className="text-xs" onClick={() => setRingStep(ringStep + 1)}>
                Continue →
              </Button>
            ) : (
              <Button
                size="sm"
                className="text-xs bg-purple-600 hover:bg-purple-700 text-white border-0"
                onClick={() => setInstantiateOpen(false)}
              >
                Commit Fabric
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
