"use client";

import { useState } from "react";
import { TopBar } from "@/components/topbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Settings,
  User,
  Key,
  Bell,
  Shield,
  Network,
  Globe,
  Webhook,
  Database,
  RefreshCw,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

const API_TOKENS = [
  { id: "tok-001", label: "svc-deploy-bot", scopes: ["fabric.commit", "ring.instantiate", "bundle.read"], created: "2026-01-15", lastUsed: "2m ago", status: "active" },
  { id: "tok-002", label: "svc-drift-monitor", scopes: ["node.quarantine", "drift.write", "bundle.read"], created: "2026-02-08", lastUsed: "8m ago", status: "active" },
  { id: "tok-003", label: "carol-local-dev", scopes: ["bundle.read", "rollout.read"], created: "2026-05-01", lastUsed: "3d ago", status: "active" },
  { id: "tok-004", label: "old-integration-v1", scopes: ["fabric.read"], created: "2025-11-22", lastUsed: "45d ago", status: "expired" },
];

const WEBHOOKS = [
  { id: "wh-001", label: "Slack #deploy-alerts", url: "https://hooks.slack.com/…", events: ["drift.critical", "rollout.complete", "fabric.commit"], status: "active", lastDelivery: "14m ago" },
  { id: "wh-002", label: "PagerDuty Integration", url: "https://events.pagerduty.com/…", events: ["drift.critical", "node.critical"], status: "active", lastDelivery: "8m ago" },
  { id: "wh-003", label: "Internal Audit Logger", url: "https://audit.internal/ingest", events: ["*"], status: "degraded", lastDelivery: "2h ago" },
];

export default function SettingsPage() {
  const [showToken, setShowToken] = useState<string | null>(null);

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Settings" subtitle="Control Plane configuration · Access management · Integrations" />

      <div className="p-4 space-y-4">
        <Tabs defaultValue="general" orientation="vertical">
          <div className="flex gap-4">
            {/* Sidebar nav */}
            <div className="w-44 flex-shrink-0">
              <TabsList className="flex flex-col h-auto bg-transparent p-0 gap-0.5">
                {[
                  { value: "general", label: "General", icon: Settings },
                  { value: "identity", label: "Identity & Access", icon: User },
                  { value: "tokens", label: "API Tokens", icon: Key },
                  { value: "notifications", label: "Notifications", icon: Bell },
                  { value: "security", label: "Security Policy", icon: Shield },
                  { value: "fabric-config", label: "Fabric Config", icon: Network },
                  { value: "regions", label: "Regions", icon: Globe },
                  { value: "webhooks", label: "Webhooks", icon: Webhook },
                  { value: "data", label: "Data Retention", icon: Database },
                ].map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className="justify-start gap-2 px-3 py-2 w-full text-xs data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-md"
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {/* Content area */}
            <div className="flex-1 min-w-0">
              <TabsContent value="general" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">General Settings</CardTitle>
                    <CardDescription className="text-xs">Control Plane identity and display preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { label: "Fabric Namespace", value: "prod-fabric-v3", editable: true },
                      { label: "Organization ID", value: "org_NovaCorp_4471", editable: false },
                      { label: "Heartbeat Interval (s)", value: "30", editable: true },
                      { label: "Drift Scan Interval (m)", value: "5", editable: true },
                      { label: "Default Canary Percent", value: "5%", editable: true },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                        <div>
                          <p className="text-xs font-medium">{row.label}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">{row.value}</span>
                          {row.editable && (
                            <Button variant="ghost" size="sm" className="h-6 text-[10px] text-primary">Edit</Button>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="pt-2 flex gap-2">
                      <Button size="sm" className="h-8 text-xs">Save Changes</Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs">Reset to Defaults</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tokens" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm">API Tokens</CardTitle>
                        <CardDescription className="text-xs">Service authentication credentials</CardDescription>
                      </div>
                      <Button size="sm" className="h-8 text-xs gap-1.5">
                        <Plus className="w-3 h-3" /> Issue Token
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {API_TOKENS.map((tok) => (
                      <div key={tok.id} className={`p-3 rounded-lg border ${tok.status === "expired" ? "border-border/30 opacity-60" : "border-border"} bg-muted/10`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-xs font-mono font-semibold">{tok.label}</p>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${tok.status === "active" ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-muted/30 border-border text-muted-foreground"}`}>
                                {tok.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1 mb-1.5">
                              {tok.scopes.map((s) => (
                                <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-muted/30 border border-border text-muted-foreground font-mono">{s}</span>
                              ))}
                            </div>
                            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                              <span>Created {tok.created}</span>
                              <span>Last used: {tok.lastUsed}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => setShowToken(showToken === tok.id ? null : tok.id)}
                            >
                              {showToken === tok.id ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-6 w-6">
                              <Copy className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-300">
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        {showToken === tok.id && (
                          <div className="mt-2 p-2 rounded bg-muted/30 border border-border">
                            <p className="font-mono text-[10px] text-yellow-300">ndp_••••••••••••••••••••••••••••••{tok.id.slice(-4)}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="webhooks" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm">Webhooks</CardTitle>
                        <CardDescription className="text-xs">Event delivery endpoints</CardDescription>
                      </div>
                      <Button size="sm" className="h-8 text-xs gap-1.5">
                        <Plus className="w-3 h-3" /> Add Webhook
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {WEBHOOKS.map((wh) => (
                      <div key={wh.id} className="p-3 rounded-lg border border-border bg-muted/10">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-xs font-medium">{wh.label}</p>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${wh.status === "active" ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-yellow-400/10 border-yellow-400/20 text-yellow-400"}`}>
                                {wh.status}
                              </span>
                            </div>
                            <p className="font-mono text-[10px] text-muted-foreground mb-1.5">{wh.url}</p>
                            <div className="flex flex-wrap gap-1 mb-1.5">
                              {wh.events.map((e) => (
                                <span key={e} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary font-mono">{e}</span>
                              ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground">Last delivery: {wh.lastDelivery}</p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button variant="ghost" size="sm" className="h-6 text-[10px]"><RefreshCw className="w-3 h-3" /></Button>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400"><Trash2 className="w-3 h-3" /></Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Security Policy</CardTitle>
                    <CardDescription className="text-xs">Access controls, quarantine policy, and audit settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { label: "Auto-quarantine on version skew", value: true },
                      { label: "Require 2FA for fabric commits", value: true },
                      { label: "Block rollout without canary gate", value: false },
                      { label: "Immutable audit log", value: true },
                      { label: "IP allowlist enforcement", value: false },
                      { label: "Drift detection auto-response", value: true },
                    ].map((policy, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                        <p className="text-xs">{policy.label}</p>
                        <div className="flex items-center gap-2">
                          {policy.value ? (
                            <span className="flex items-center gap-1 text-[10px] text-emerald-400"><CheckCircle className="w-3 h-3" /> Enabled</span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground"><AlertTriangle className="w-3 h-3" /> Disabled</span>
                          )}
                          <Button variant="ghost" size="sm" className="h-6 text-[10px] text-primary">Toggle</Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="fabric-config" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Fabric Configuration</CardTitle>
                    <CardDescription className="text-xs">Weave strategy, drift thresholds, and commit policy</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: "Default Weave Strategy", options: ["rolling", "atomic", "canary-first"], current: "rolling" },
                        { label: "Hash Validation Mode", options: ["strict", "permissive", "disabled"], current: "strict" },
                        { label: "Drift Threshold (h)", options: ["12", "24", "48", "72"], current: "48" },
                        { label: "Auto-recommit Policy", options: ["disabled", "on-drift", "scheduled"], current: "disabled" },
                      ].map((cfg) => (
                        <div key={cfg.label} className="space-y-1.5">
                          <label className="text-xs font-medium">{cfg.label}</label>
                          <Select defaultValue={cfg.current}>
                            <SelectTrigger className="text-xs h-8"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {cfg.options.map((o) => <SelectItem key={o} value={o} className="text-xs font-mono">{o}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                    <Separator />
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">Fabric Commit Hook (pre-commit script)</label>
                      <textarea
                        className="w-full h-24 rounded-md border border-border bg-muted/30 px-3 py-2 text-xs font-mono outline-none focus:border-primary/50 resize-none"
                        defaultValue={`#!/bin/sh\n# Pre-commit validation\nnova-cli validate --bundle $BUNDLE_ID --strict\nnova-cli hash --verify --digest $ARTIFACT_DIGEST`}
                      />
                    </div>
                    <Button size="sm" className="h-8 text-xs">Save Fabric Config</Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="notifications" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Notification Preferences</CardTitle>
                    <CardDescription className="text-xs">Configure alert routing and delivery channels</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { event: "drift.critical", email: true, slack: true, pager: true },
                      { event: "drift.warning", email: true, slack: true, pager: false },
                      { event: "rollout.complete", email: true, slack: true, pager: false },
                      { event: "rollout.abort", email: true, slack: true, pager: true },
                      { event: "fabric.drift", email: false, slack: true, pager: false },
                      { event: "node.quarantine", email: false, slack: true, pager: false },
                    ].map((n, i) => (
                      <div key={i} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                        <span className="font-mono text-xs flex-1">{n.event}</span>
                        {[
                          { label: "Email", active: n.email },
                          { label: "Slack", active: n.slack },
                          { label: "PagerDuty", active: n.pager },
                        ].map((ch) => (
                          <span key={ch.label} className={`text-[10px] px-2 py-0.5 rounded border font-medium cursor-pointer ${ch.active ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted/20 border-border text-muted-foreground"}`}>
                            {ch.label}
                          </span>
                        ))}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="identity" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Identity & Access</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 rounded-lg bg-muted/20 border border-border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/30 flex items-center justify-center text-sm font-bold text-primary">AT</div>
                        <div>
                          <p className="text-sm font-medium">alice@corp.io</p>
                          <p className="text-xs text-muted-foreground">Fabric Admin · Org: NovaCorp</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-medium">Role Permissions</p>
                      {["fabric.commit", "ring.instantiate", "bundle.lock", "rollout.activate", "artifact.promote", "node.quarantine", "settings.write"].map((perm) => (
                        <div key={perm} className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          <span className="font-mono text-xs text-muted-foreground">{perm}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="regions" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Region Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { id: "us-prime-1", label: "US-Prime-1", zone: "us-east-1", tier: "primary", sla: "99.99%" },
                      { id: "eu-core-2", label: "EU-Core-2", zone: "eu-west-1", tier: "primary", sla: "99.99%" },
                      { id: "ap-relay-3", label: "AP-Relay-3", zone: "ap-southeast-1", tier: "primary", sla: "99.9%" },
                      { id: "us-shadow-4", label: "US-Shadow-4", zone: "us-west-2", tier: "staging", sla: "99%" },
                      { id: "eu-bastion-5", label: "EU-Bastion-5", zone: "eu-central-1", tier: "edge", sla: "99.5%" },
                      { id: "ap-nexus-6", label: "AP-Nexus-6", zone: "ap-northeast-1", tier: "edge", sla: "99.5%" },
                    ].map((r) => (
                      <div key={r.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border bg-muted/10">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${r.tier === "primary" ? "bg-emerald-400" : r.tier === "staging" ? "bg-blue-400" : "bg-yellow-400"}`} />
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-xs font-medium">{r.label}</p>
                          <p className="text-[10px] text-muted-foreground">{r.zone}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground capitalize px-2 py-0.5 rounded bg-muted/30 border border-border">{r.tier}</span>
                        <span className="font-mono text-[10px] text-emerald-400">{r.sla}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="data" className="mt-0">
                <Card className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Data Retention</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { label: "Audit Log Retention", value: "365 days", note: "Immutable — cannot be reduced" },
                      { label: "Drift Event History", value: "90 days", note: "Resolved events included" },
                      { label: "Heartbeat Telemetry", value: "30 days", note: "Aggregated after 7 days" },
                      { label: "Rollout History", value: "180 days", note: "Aborted rollouts included" },
                      { label: "Artifact Catalog", value: "Indefinite", note: "Deprecated versions excluded from rings" },
                    ].map((row, i) => (
                      <div key={i} className="flex items-start justify-between py-2 border-b border-border/50 last:border-0">
                        <div>
                          <p className="text-xs font-medium">{row.label}</p>
                          <p className="text-[10px] text-muted-foreground">{row.note}</p>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">{row.value}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
