"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { ChannelBadge, RingBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ARTIFACT_VERSIONS } from "@/lib/fake-data";
import {
  Archive,
  Upload,
  MoreHorizontal,
  ArrowUpCircle,
  Trash2,
  Eye,
  Copy,
  Download,
  CheckCircle,
  AlertTriangle,
  Shield,
  Package,
  Hash,
} from "lucide-react";

const UPLOAD_HISTORY = [
  { id: "up-001", version: "4.3.0-rc2", channel: "rc", uploadedBy: "svc-ci-bot", at: "2026-05-18T14:22:00Z", size: "842 MB", status: "verified" },
  { id: "up-002", version: "4.3.0-rc1", channel: "rc", uploadedBy: "svc-ci-bot", at: "2026-05-10T09:45:00Z", size: "839 MB", status: "deprecated" },
  { id: "up-003", version: "4.2.1-stable", channel: "stable", uploadedBy: "alice@corp.io", at: "2026-04-22T11:10:00Z", size: "817 MB", status: "verified" },
  { id: "up-004", version: "4.2.0-stable", channel: "stable", uploadedBy: "svc-ci-bot", at: "2026-03-15T08:30:00Z", size: "814 MB", status: "verified" },
  { id: "up-005", version: "4.1.9-lts", channel: "lts", uploadedBy: "bob@corp.io", at: "2026-01-08T16:00:00Z", size: "798 MB", status: "verified" },
];

export default function RegistryPage() {
  const [promoteDialogOpen, setPromoteDialogOpen] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState(ARTIFACT_VERSIONS[0]);
  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Artifact Registry" subtitle="Version catalog · Channel management · Digest verification" />

      <div className="p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Artifacts", value: ARTIFACT_VERSIONS.length.toString(), icon: Archive, color: "text-primary" },
            { label: "Active Versions", value: ARTIFACT_VERSIONS.filter(a => a.status === "active").length.toString(), icon: CheckCircle, color: "text-emerald-400" },
            { label: "Deprecated", value: ARTIFACT_VERSIONS.filter(a => a.status === "deprecated").length.toString(), icon: AlertTriangle, color: "text-yellow-400" },
            { label: "Total Downloads", value: ARTIFACT_VERSIONS.reduce((s, a) => s + a.downloads, 0).toLocaleString(), icon: Download, color: "text-blue-400" },
          ].map((s) => (
            <Card key={s.label} className="border-border">
              <CardContent className="p-3 flex items-center gap-3">
                <s.icon className={`w-4 h-4 ${s.color} flex-shrink-0`} />
                <div>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold font-mono">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <Upload className="w-3 h-3" /> Upload Artifact
            </Button>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => { setSelectedArtifact(ARTIFACT_VERSIONS[0]); setPromoteDialogOpen(true); }}
            >
              <ArrowUpCircle className="w-3 h-3" /> Promote Version
            </Button>
          </div>
        </div>

        <Tabs defaultValue="catalog">
          <TabsList className="h-8">
            <TabsTrigger value="catalog" className="text-xs">Version Catalog</TabsTrigger>
            <TabsTrigger value="channels" className="text-xs">Artifact Channels</TabsTrigger>
            <TabsTrigger value="upload-log" className="text-xs">Upload Log</TabsTrigger>
            <TabsTrigger value="verification" className="text-xs">Digest Verification</TabsTrigger>
          </TabsList>

          <TabsContent value="catalog" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Version</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Channel</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Ring Eligible</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Size</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Digest</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Published</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Downloads</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8">Status</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground h-8 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ARTIFACT_VERSIONS.map((art) => (
                      <TableRow key={art.id} className="border-border hover:bg-muted/20 cursor-pointer" onClick={() => { setSelectedArtifact(art); setDetailOpen(true); }}>
                        <TableCell className="py-2 font-mono text-xs font-medium">{art.version}</TableCell>
                        <TableCell className="py-2"><ChannelBadge channel={art.channel} /></TableCell>
                        <TableCell className="py-2">
                          <div className="flex flex-wrap gap-1">
                            {art.ringEligible.map((r) => (
                              <RingBadge key={r} ring={r as any} />
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="py-2 font-mono text-xs text-muted-foreground">{art.size}</TableCell>
                        <TableCell className="py-2">
                          <span className="font-mono text-[10px] text-muted-foreground">{art.digest.slice(0, 18)}…</span>
                        </TableCell>
                        <TableCell className="py-2 text-xs text-muted-foreground">{art.published}</TableCell>
                        <TableCell className="py-2 font-mono text-xs">{art.downloads.toLocaleString()}</TableCell>
                        <TableCell className="py-2">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${art.status === "active" ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-muted/30 border-border text-muted-foreground"}`}>
                            {art.status}
                          </span>
                        </TableCell>
                        <TableCell className="py-2 text-right" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger className="p-1 rounded hover:bg-muted/60 text-muted-foreground">
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="text-xs gap-2" onClick={() => { setSelectedArtifact(art); setDetailOpen(true); }}><Eye className="w-3 h-3" /> View Details</DropdownMenuItem>
                              <DropdownMenuItem className="text-xs gap-2"><Copy className="w-3 h-3" /> Copy Digest</DropdownMenuItem>
                              <DropdownMenuItem className="text-xs gap-2"><ArrowUpCircle className="w-3 h-3" /> Promote</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-xs gap-2 text-red-400"><Trash2 className="w-3 h-3" /> Deprecate</DropdownMenuItem>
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

          <TabsContent value="channels" className="mt-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { channel: "stable", description: "Production-grade artifacts. Ring-eligible for beta, gamma, omega phases.", color: "text-emerald-400", border: "border-emerald-400/20 bg-emerald-400/5", count: 2 },
                { channel: "rc", description: "Release candidates. Ring-eligible for alpha phase only. Requires canary gating.", color: "text-orange-400", border: "border-orange-400/20 bg-orange-400/5", count: 2 },
                { channel: "lts", description: "Long-term support artifacts. Ring-eligible for omega phase only.", color: "text-blue-400", border: "border-blue-400/20 bg-blue-400/5", count: 2 },
              ].map((ch) => (
                <Card key={ch.channel} className={`border ${ch.border}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Package className={`w-4 h-4 ${ch.color}`} />
                      <span className={`font-mono text-sm font-bold ${ch.color}`}>{ch.channel}</span>
                      <Badge className="bg-muted/30 border-0 text-muted-foreground text-[10px] ml-auto">{ch.count} active</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{ch.description}</p>
                    <div className="mt-3 space-y-1.5">
                      {ARTIFACT_VERSIONS.filter((a) => a.channel === ch.channel && a.status === "active").map((a) => (
                        <div key={a.id} className="flex items-center justify-between text-[10px]">
                          <span className="font-mono">{a.version}</span>
                          <span className="text-muted-foreground">{a.downloads} downloads</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="upload-log" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {UPLOAD_HISTORY.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/10">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${entry.status === "verified" ? "bg-emerald-400" : "bg-muted-foreground"}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium">{entry.version}</span>
                          <ChannelBadge channel={entry.channel} />
                        </div>
                        <p className="text-[10px] text-muted-foreground">{entry.uploadedBy} · {entry.size}</p>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">{new Date(entry.at).toLocaleDateString()}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border ${entry.status === "verified" ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-muted/30 border-border text-muted-foreground"}`}>
                        {entry.status}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="verification" className="mt-3">
            <Card className="border-border">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">SHA-256 Digest Verification</span>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Paste digest to verify</label>
                  <div className="flex gap-2">
                    <input
                      className="flex-1 h-8 rounded-md border border-border bg-muted/30 px-3 text-xs font-mono outline-none focus:border-primary/50"
                      placeholder="sha256:…"
                    />
                    <Button size="sm" className="h-8 text-xs">Verify</Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Registered Digests</p>
                  {ARTIFACT_VERSIONS.map((a) => (
                    <div key={a.id} className="flex items-center gap-3 p-2.5 rounded bg-muted/10 border border-border">
                      <Hash className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-mono">{a.digest}</p>
                        <p className="text-[10px] text-muted-foreground">{a.version} · {a.channel}</p>
                      </div>
                      <CheckCircle className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Promote Dialog */}
      <Dialog open={promoteDialogOpen} onOpenChange={setPromoteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Promote Version</DialogTitle>
            <DialogDescription>Promote an artifact to a higher-trust channel.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Source Version</label>
              <Select defaultValue={selectedArtifact.id}>
                <SelectTrigger className="text-xs h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ARTIFACT_VERSIONS.filter((a) => a.status === "active").map((a) => (
                    <SelectItem key={a.id} value={a.id} className="text-xs font-mono">{a.version} ({a.channel})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Target Channel</label>
              <Select>
                <SelectTrigger className="text-xs h-8"><SelectValue placeholder="Select channel…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="stable" className="text-xs font-mono">stable</SelectItem>
                  <SelectItem value="lts" className="text-xs font-mono">lts</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="p-3 rounded bg-yellow-400/10 border border-yellow-400/20 text-[10px] text-yellow-300">
              Promotion expands ring eligibility. Ensure canary health ≥ 95% before promoting to stable.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setPromoteDialogOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs" onClick={() => setPromoteDialogOpen(false)}>
              <ArrowUpCircle className="w-3 h-3 mr-1.5" /> Promote
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Artifact Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono">{selectedArtifact.version}</DialogTitle>
            <DialogDescription>Artifact Registry Entry</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <ChannelBadge channel={selectedArtifact.channel} />
              {selectedArtifact.ringEligible.map((r) => <RingBadge key={r} ring={r as any} />)}
            </div>
            <div className="p-3 rounded-lg bg-muted/20 border border-border space-y-2 text-xs">
              {[
                { k: "Digest", v: selectedArtifact.digest },
                { k: "Size", v: selectedArtifact.size },
                { k: "Published", v: selectedArtifact.published },
                { k: "Downloads", v: selectedArtifact.downloads.toLocaleString() },
                { k: "Status", v: selectedArtifact.status },
              ].map((row) => (
                <div key={row.k} className="flex justify-between border-b border-border/50 pb-1.5 last:border-0">
                  <span className="text-muted-foreground">{row.k}</span>
                  <span className="font-mono break-all text-right ml-4">{row.v}</span>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs gap-1.5"><Copy className="w-3 h-3" /> Copy Digest</Button>
            <Button size="sm" className="text-xs" onClick={() => setDetailOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
