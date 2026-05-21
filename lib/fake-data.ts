export type NodeStatus = "nominal" | "degraded" | "critical" | "quarantined" | "pending";
export type RingPhase = "alpha" | "beta" | "gamma" | "omega";
export type FabricState = "weaving" | "locked" | "drifted" | "committed" | "torn";

export const REGIONS = [
  { id: "us-prime-1", label: "US-Prime-1", zone: "North America" },
  { id: "eu-core-2", label: "EU-Core-2", zone: "Europe" },
  { id: "ap-relay-3", label: "AP-Relay-3", zone: "Asia Pacific" },
  { id: "us-shadow-4", label: "US-Shadow-4", zone: "North America" },
  { id: "eu-bastion-5", label: "EU-Bastion-5", zone: "Europe" },
  { id: "ap-nexus-6", label: "AP-Nexus-6", zone: "Asia Pacific" },
];

export const EXECUTION_NODES = [
  { id: "xn-001", label: "xn-prod-alpha-001", region: "us-prime-1", status: "nominal" as NodeStatus, load: 72, version: "4.2.1-stable", ring: "gamma" as RingPhase, lastHeartbeat: "2s ago" },
  { id: "xn-002", label: "xn-prod-alpha-002", region: "us-prime-1", status: "nominal" as NodeStatus, load: 68, version: "4.2.1-stable", ring: "gamma" as RingPhase, lastHeartbeat: "1s ago" },
  { id: "xn-003", label: "xn-prod-beta-001", region: "eu-core-2", status: "degraded" as NodeStatus, load: 91, version: "4.2.0-stable", ring: "beta" as RingPhase, lastHeartbeat: "8s ago" },
  { id: "xn-004", label: "xn-prod-beta-002", region: "eu-core-2", status: "nominal" as NodeStatus, load: 55, version: "4.2.1-stable", ring: "gamma" as RingPhase, lastHeartbeat: "2s ago" },
  { id: "xn-005", label: "xn-prod-gamma-001", region: "ap-relay-3", status: "critical" as NodeStatus, load: 99, version: "4.1.9-lts", ring: "alpha" as RingPhase, lastHeartbeat: "34s ago" },
  { id: "xn-006", label: "xn-prod-gamma-002", region: "ap-relay-3", status: "nominal" as NodeStatus, load: 44, version: "4.2.1-stable", ring: "gamma" as RingPhase, lastHeartbeat: "1s ago" },
  { id: "xn-007", label: "xn-staging-001", region: "us-shadow-4", status: "quarantined" as NodeStatus, load: 12, version: "4.3.0-rc2", ring: "alpha" as RingPhase, lastHeartbeat: "2m ago" },
  { id: "xn-008", label: "xn-staging-002", region: "us-shadow-4", status: "pending" as NodeStatus, load: 0, version: "4.3.0-rc2", ring: "alpha" as RingPhase, lastHeartbeat: "never" },
  { id: "xn-009", label: "xn-bastion-eu-001", region: "eu-bastion-5", status: "nominal" as NodeStatus, load: 23, version: "4.2.1-stable", ring: "omega" as RingPhase, lastHeartbeat: "3s ago" },
  { id: "xn-010", label: "xn-nexus-ap-001", region: "ap-nexus-6", status: "nominal" as NodeStatus, load: 61, version: "4.2.1-stable", ring: "gamma" as RingPhase, lastHeartbeat: "2s ago" },
];

export const FLEET_BUNDLES = [
  { id: "fb-prod-core", label: "prod-core-bundle", ringPhase: "gamma" as RingPhase, nodeCount: 4, activeRegions: ["us-prime-1", "eu-core-2", "ap-relay-3"], fabricState: "committed" as FabricState, lastCommit: "14m ago", artifactChannel: "stable", version: "4.2.1", canarySegment: null },
  { id: "fb-prod-edge", label: "prod-edge-bundle", ringPhase: "beta" as RingPhase, nodeCount: 2, activeRegions: ["eu-bastion-5", "ap-nexus-6"], fabricState: "weaving" as FabricState, lastCommit: "2h ago", artifactChannel: "stable", version: "4.2.0", canarySegment: "15%" },
  { id: "fb-staging", label: "staging-bundle", ringPhase: "alpha" as RingPhase, nodeCount: 2, activeRegions: ["us-shadow-4"], fabricState: "locked" as FabricState, lastCommit: "1d ago", artifactChannel: "rc", version: "4.3.0-rc2", canarySegment: "5%" },
  { id: "fb-legacy", label: "legacy-compat-bundle", ringPhase: "omega" as RingPhase, nodeCount: 1, activeRegions: ["eu-bastion-5"], fabricState: "drifted" as FabricState, lastCommit: "7d ago", artifactChannel: "lts", version: "4.1.9", canarySegment: null },
  { id: "fb-shadow", label: "shadow-canary-bundle", ringPhase: "alpha" as RingPhase, nodeCount: 0, activeRegions: [], fabricState: "torn" as FabricState, lastCommit: "3d ago", artifactChannel: "rc", version: "4.3.0-rc1", canarySegment: "1%" },
];

export const ARTIFACT_VERSIONS = [
  { id: "art-001", version: "4.3.0-rc2", channel: "rc", size: "842 MB", digest: "sha256:a1b2c3d4e5f6", published: "2026-05-18", status: "active", ringEligible: ["alpha"], downloads: 12 },
  { id: "art-002", version: "4.3.0-rc1", channel: "rc", size: "839 MB", digest: "sha256:b2c3d4e5f6a1", published: "2026-05-10", status: "deprecated", ringEligible: ["alpha"], downloads: 47 },
  { id: "art-003", version: "4.2.1-stable", channel: "stable", size: "817 MB", digest: "sha256:c3d4e5f6a1b2", published: "2026-04-22", status: "active", ringEligible: ["beta", "gamma", "omega"], downloads: 2841 },
  { id: "art-004", version: "4.2.0-stable", channel: "stable", size: "814 MB", digest: "sha256:d4e5f6a1b2c3", published: "2026-03-15", status: "active", ringEligible: ["beta", "gamma", "omega"], downloads: 1204 },
  { id: "art-005", version: "4.1.9-lts", channel: "lts", size: "798 MB", digest: "sha256:e5f6a1b2c3d4", published: "2026-01-08", status: "active", ringEligible: ["omega"], downloads: 386 },
  { id: "art-006", version: "4.1.8-lts", channel: "lts", size: "795 MB", digest: "sha256:f6a1b2c3d4e5", published: "2025-12-01", status: "deprecated", ringEligible: ["omega"], downloads: 92 },
];

export const ROLLOUT_MATRIX = [
  { id: "rm-001", label: "Q2 Gamma Promotion", fromVersion: "4.2.0-stable", toVersion: "4.2.1-stable", targetRing: "gamma" as RingPhase, regions: ["us-prime-1", "eu-core-2", "ap-relay-3", "ap-nexus-6"], progress: 100, state: "complete", startedAt: "2026-05-12", completedAt: "2026-05-14", canaryPercent: 0 },
  { id: "rm-002", label: "EU Edge Beta Rollout", fromVersion: "4.2.0-stable", toVersion: "4.2.1-stable", targetRing: "beta" as RingPhase, regions: ["eu-bastion-5"], progress: 62, state: "active", startedAt: "2026-05-19", completedAt: null, canaryPercent: 15 },
  { id: "rm-003", label: "RC2 Alpha Injection", fromVersion: "4.3.0-rc1", toVersion: "4.3.0-rc2", targetRing: "alpha" as RingPhase, regions: ["us-shadow-4"], progress: 0, state: "staged", startedAt: null, completedAt: null, canaryPercent: 5 },
  { id: "rm-004", label: "LTS Omega Refresh", fromVersion: "4.1.8-lts", toVersion: "4.1.9-lts", targetRing: "omega" as RingPhase, regions: ["eu-bastion-5"], progress: 100, state: "complete", startedAt: "2026-05-01", completedAt: "2026-05-02", canaryPercent: 0 },
  { id: "rm-005", label: "Shadow Canary Teardown", fromVersion: "4.3.0-rc1", toVersion: null, targetRing: "alpha" as RingPhase, regions: [], progress: 0, state: "aborted", startedAt: "2026-05-16", completedAt: "2026-05-16", canaryPercent: 1 },
];

export const DRIFT_EVENTS = [
  { id: "dr-001", nodeId: "xn-005", severity: "critical", type: "version-skew", message: "Node xn-prod-gamma-001 running 4.1.9-lts; expected 4.2.1-stable for ring omega", detectedAt: "2026-05-20T08:42:11Z", resolved: false, ackBy: null },
  { id: "dr-002", nodeId: "xn-003", severity: "warning", type: "load-threshold", message: "xn-prod-beta-001 sustained load >85% for 18 minutes", detectedAt: "2026-05-20T09:11:04Z", resolved: false, ackBy: null },
  { id: "dr-003", nodeId: "fb-legacy", severity: "warning", type: "fabric-drift", message: "legacy-compat-bundle fabric hash mismatch; last committed 7d ago", detectedAt: "2026-05-20T06:00:00Z", resolved: false, ackBy: null },
  { id: "dr-004", nodeId: "xn-007", severity: "info", type: "quarantine-entry", message: "xn-staging-001 auto-quarantined after RC2 bootstrap failure", detectedAt: "2026-05-19T22:33:17Z", resolved: false, ackBy: "system" },
  { id: "dr-005", nodeId: "rm-002", severity: "info", type: "rollout-stall", message: "EU Edge Beta Rollout stalled at 62% — awaiting canary health check window", detectedAt: "2026-05-20T09:45:00Z", resolved: false, ackBy: null },
  { id: "dr-006", nodeId: "xn-002", severity: "info", type: "heartbeat-lag", message: "xn-prod-alpha-002 heartbeat lag spike detected (220ms vs baseline 40ms)", detectedAt: "2026-05-20T07:18:33Z", resolved: true, ackBy: "auto-heal" },
];

export const AUDIT_LOG = [
  { id: "log-001", actor: "svc-deploy-bot", action: "fabric.commit", target: "prod-core-bundle", region: "us-prime-1", at: "2026-05-20T09:55:01Z", result: "success" },
  { id: "log-002", actor: "alice@corp.io", action: "ring.instantiate", target: "fb-staging", region: "us-shadow-4", at: "2026-05-20T09:42:17Z", result: "success" },
  { id: "log-003", actor: "svc-drift-monitor", action: "node.quarantine", target: "xn-007", region: "us-shadow-4", at: "2026-05-19T22:33:17Z", result: "success" },
  { id: "log-004", actor: "bob@corp.io", action: "rollout.abort", target: "rm-005", region: "global", at: "2026-05-16T14:22:09Z", result: "success" },
  { id: "log-005", actor: "alice@corp.io", action: "artifact.promote", target: "4.2.1-stable", region: "global", at: "2026-05-12T11:10:44Z", result: "success" },
  { id: "log-006", actor: "carol@corp.io", action: "canary.adjust", target: "fb-prod-edge", region: "eu-bastion-5", at: "2026-05-19T16:05:38Z", result: "success" },
  { id: "log-007", actor: "svc-deploy-bot", action: "fabric.weave", target: "fb-prod-edge", region: "eu-bastion-5", at: "2026-05-19T15:58:22Z", result: "success" },
  { id: "log-008", actor: "dave@corp.io", action: "bundle.lock", target: "fb-staging", region: "us-shadow-4", at: "2026-05-19T12:00:00Z", result: "success" },
];

export const CHART_TRAFFIC = Array.from({ length: 24 }, (_, i) => ({
  hour: `${String(i).padStart(2, "0")}:00`,
  nominal: Math.floor(Math.random() * 40 + 60),
  degraded: Math.floor(Math.random() * 15),
  critical: Math.floor(Math.random() * 5),
}));

export const CHART_THROUGHPUT = Array.from({ length: 14 }, (_, i) => {
  const d = new Date("2026-05-07");
  d.setDate(d.getDate() + i);
  return {
    day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    rps: Math.floor(Math.random() * 2000 + 8000),
    p99: Math.floor(Math.random() * 80 + 120),
  };
});

export const CANARY_SEGMENTS = [
  { id: "cs-001", label: "EU-Canary-Alpha", bundle: "fb-prod-edge", percent: 15, region: "eu-bastion-5", health: 97.2, errorRate: 0.3 },
  { id: "cs-002", label: "Shadow-Canary-1pct", bundle: "fb-shadow", percent: 1, region: "us-shadow-4", health: 0, errorRate: 100 },
  { id: "cs-003", label: "Staging-Canary", bundle: "fb-staging", percent: 5, region: "us-shadow-4", health: 91.4, errorRate: 2.1 },
];
