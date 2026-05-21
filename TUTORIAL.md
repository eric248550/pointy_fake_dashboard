# NovaDeploy Control Plane — Pointy AI Tutorial

> **Purpose:** This tutorial trains an AI assistant to navigate and operate the NovaDeploy Enterprise Control Plane. Without this document, the UI's terminology, workflows, and button placement are intentionally non-obvious.

---

## 1. What Is NovaDeploy?

NovaDeploy is an enterprise deployment orchestration platform. It manages groups of servers (called **Execution Nodes**) organized into versioned deployment units (called **Fleet Bundles**) that run across geographic **Regions**. The platform controls which software version each node runs, how version updates propagate, and whether the infrastructure is in a healthy, consistent state.

The interface is modeled after internal ops tools at large companies — dense, terminology-heavy, and designed for engineers who already know the system. First-time users without training will be confused.

---

## 2. Terminology Glossary

Learn these terms precisely. Using the wrong word (e.g. "server" instead of "Execution Node") will confuse users and operators.

| UI Term | What It Actually Means |
|---|---|
| **Execution Node** | A single server/VM running the deployed software. Identified by labels like `xn-prod-alpha-001`. |
| **Fleet Bundle** | A named group of Execution Nodes that share a version, ring phase, and fabric state. Think of it as a deployment group. |
| **Runtime Ring** | The promotion tier a node or bundle belongs to. Rings are: **α Alpha** (experimental), **β Beta** (staging-like), **γ Gamma** (production), **Ω Omega** (legacy/LTS). |
| **Ring Phase** | The current ring assignment of a node or bundle. Nodes can only receive artifact versions that are eligible for their ring. |
| **Deployment Fabric** | The binding state between a Fleet Bundle and its Execution Nodes. The fabric encodes which nodes are running what version and whether that state is consistent. |
| **Fabric State** | The health of the Deployment Fabric. States: `Committed` (healthy), `Weaving` (update in progress), `Locked` (frozen, no changes allowed), `Drifted` (hash mismatch — needs recommit), `Torn` (broken — nodes de-allocated). |
| **Rollout Matrix** | The configuration for a version propagation event — what version to push, to which ring and regions, at what canary percentage. |
| **Artifact Channel** | The release track of a software version. Channels: `stable` (production-ready), `rc` (release candidate), `lts` (long-term support). |
| **Artifact Registry** | The catalog of all uploaded software versions with their SHA-256 digests, channels, and ring eligibility. |
| **Canary Segment** | A percentage of traffic/nodes designated to receive the new version first during a rollout. Health and error rate are monitored before full promotion. |
| **Drift Event** | An anomaly detected by the Drift Monitor — e.g. a node running the wrong version, a bundle with a stale fabric hash, or a node with sustained high load. |
| **Drift Monitor** | The alerting and anomaly detection engine. It watches nodes and bundles for deviations from expected state. |
| **Heartbeat** | The periodic signal an Execution Node sends to confirm it is alive. Staleness triggers a drift event. |
| **Instantiate Ring** | The action of assigning Execution Nodes to a new ring phase within a Fleet Bundle. This is the **first step** in creating a new deployment group. |
| **Commit Fabric** | The action of locking the current bundle+node binding into an immutable hash. This finalizes a deployment group and makes its state auditable. |
| **Weave Fabric** | The action of re-hashing and re-propagating fabric state to nodes (used to fix drift or apply config changes). |
| **Promote Version** | Moving an artifact from a lower-trust channel (rc) to a higher-trust channel (stable), expanding its ring eligibility. |
| **Quarantine** | Isolating an Execution Node so it no longer receives traffic or ring assignments. Done automatically on version skew or manually by operators. |

---

## 3. Navigation Structure

The left sidebar has 8 pages. Learn each one's purpose:

| Sidebar Label | URL | What You Do Here |
|---|---|---|
| **Overview** | `/` | Read the overall health of the control plane. Check stat cards, active rollouts, and recent drift events. |
| **Fleet Management** | `/fleet` | View and manage individual Execution Nodes and Fleet Bundles. **This is where you start any deployment group operation.** |
| **Runtime Bundles** | `/bundles` | Deep-configure Fleet Bundles: fabric weaving, locking, YAML config, node membership. |
| **Rollout Matrix** | `/rollout` | Create, activate, pause, and abort version rollout plans. |
| **Deployment Fabric** | `/fabric` | Inspect fabric topology, commit fabric state, view hash registry, and audit commit history. |
| **Artifact Registry** | `/registry` | Browse available software versions, verify digests, and promote artifacts between channels. |
| **Drift Monitor** | `/drift` | View active anomaly events, acknowledge alerts, manage monitor rules and suppression windows. |
| **Settings** | `/settings` | API tokens, webhooks, security policy, fabric config, and data retention. |

### Sidebar UI Notes
- The environment selector (just below the logo) shows the active fabric namespace: `prod-fabric-v3`.
- A red badge on **Drift Monitor** shows the count of unresolved events.
- The footer shows the logged-in user (`alice@corp.io` / Fabric Admin) and a yellow warning if drift events are pending.

---

## 4. Critical Workflows (Step-by-Step)

These are the non-obvious workflows. Without this guide, even experienced engineers would struggle.

---

### 4.1 Create a New Deployment Group

> **Goal:** Set up a new group of nodes to run a specific software version.

This is the most important and most confusing workflow. It requires three pages and five non-obvious steps.

**Step 1 — Open Fleet Management**
- Navigate to **Fleet Management** (`/fleet`) using the left sidebar.

**Step 2 — Click "Instantiate Ring"**
- Look in the **top-right corner** of the controls row (above the tabs).
- Click the **purple button** labeled **"Instantiate Ring"** (with a ⚡ icon).
- ⚠️ This button is purple specifically to distinguish it from other actions. It is NOT labeled "Create" or "New Group."

**Step 3 — Configure Ring Phase (Dialog Step 1/3)**
- A dialog opens with title "Instantiate Ring · Step 1 of 3".
- Select the **Target Bundle** (the Fleet Bundle you want to configure).
- Select the **Ring Phase**: α Alpha, β Beta, γ Gamma, or Ω Omega.
- Click **"Continue →"**.

**Step 4 — Select Rollout Region (Dialog Step 2/3)**
- Select the **Rollout Region** (the geographic region to activate nodes in).
- Select the **Canary Injection %** (start with 5% for production, 1% for experiments).
- Review the summary box showing ring phase, eligible node count, and estimated bind time.
- Click **"Continue →"**.

**Step 5 — Commit Fabric (Dialog Step 3/3)**
- Review the confirmation summary (ring phase, region, canary %, fabric action).
- The blue info box says: *"Clicking Commit Fabric will instantiate the ring and weave the fabric."*
- Click the **purple button** labeled **"Commit Fabric"** (NOT "Save" or "Confirm").
- The dialog closes. The Fleet Bundle now shows the new ring assignment.

**⚠️ Common mistakes without this tutorial:**
- Clicking "Resync" instead of "Instantiate Ring" (does nothing useful here)
- Stopping at Step 2 of the dialog and clicking "Cancel"
- Looking for a "Create Deployment" or "New Group" button (doesn't exist)
- Not realizing the button is purple and scanning only the blue/gray buttons

---

### 4.2 Commit Fabric for a Drifted Bundle

> **Goal:** Fix a Fleet Bundle whose fabric hash has drifted (showing orange "Drifted" badge).

**Step 1** — Navigate to **Deployment Fabric** (`/fabric`).

**Step 2** — Find the bundle with the orange **"Drifted"** fabric state badge.
- It will show a warning: *"Fabric hash mismatch — requires recommit."*

**Step 3** — Click the orange **"Recommit"** button on the right side of that bundle's row.
- A dialog opens: "Commit Fabric · Step 1/2".

**Step 4 — Pre-commit Validation (Step 1/2)**
- Review the pre-commit checklist (lock status, heartbeat freshness, canary health, artifact hash).
- Select a **Commit Strategy**: Rolling (default), Atomic, or Dry Run.
- Optionally click **"Validate Artifact Hash"** to verify integrity before committing.
- Click **"Review Commit →"**.

**Step 5 — Confirm (Step 2/2)**
- Review the commit summary (bundle, from/to state, nodes affected, hash, timestamp).
- Click the green **"Commit Fabric"** button to finalize.

**After committing:** The bundle's fabric state changes from **Drifted** (orange) to **Committed** (green).

---

### 4.3 Stage and Activate a Version Rollout

> **Goal:** Push a new software version to a ring across selected regions.

**Step 1** — Navigate to **Rollout Matrix** (`/rollout`).

**Step 2** — Click **"Stage Rollout"** (top-right, primary button).
- Dialog opens: "Stage New Rollout · Step 1/3".

**Step 3 — Version Selection (Step 1/3)**
- Enter a descriptive **Rollout Label** (e.g. "APAC Gamma Promotion").
- Select **From Version** and **To Version** from the artifact dropdowns.
- Click **"Continue →"**.

**Step 4 — Ring and Region (Step 2/3)**
- Select the **Target Ring Phase**.
- Check the boxes for each **Target Region** to include.
- Click **"Continue →"**.

**Step 5 — Canary Configuration (Step 3/3)**
- Set **Canary Injection %** (5% is the default safe value).
- Set **Health Gate Threshold** (95% recommended).
- Click **"Stage Rollout"** — the rollout is created in `Staged` state (NOT yet active).

**Step 6 — Activate the Rollout**
- The new rollout appears in the left list with a blue **"Staged"** badge.
- Click on it to open its detail panel on the right.
- Click the green **"Activate Rollout"** button in the top-right of the detail panel.
- The state changes to **Active** (yellow) and the progress bar begins.

**⚠️ Common mistake:** Users often think "Stage Rollout" starts the rollout immediately. It does NOT — it just creates the plan. You must separately click "Activate Rollout" in the detail panel.

---

### 4.4 Acknowledge a Drift Event

> **Goal:** Acknowledge and resolve an anomaly detected by the Drift Monitor.

**Step 1** — Navigate to **Drift Monitor** (`/drift`). (Badge on sidebar shows count.)

**Step 2** — Find the event in the left event list. Click on it to open the detail panel on the right.

**Step 3** — In the detail panel, click **"Acknowledge"** (primary button, bottom of panel).

**Step 4** — In the dialog:
- Select a **Resolution Action**: Acknowledge only / Mark resolved / Suppress 24h / Open investigation.
- Optionally add an investigation note.
- Click **"Acknowledge"**.

**After acknowledging:** The event is marked with `ack: alice@corp.io`. Resolved events appear dimmed in the list.

---

### 4.5 Promote an Artifact to Stable

> **Goal:** Promote a release candidate (rc) to the stable channel so gamma/omega nodes can receive it.

**Step 1** — Navigate to **Artifact Registry** (`/registry`).

**Step 2** — Click **"Promote Version"** (top-right, primary button).
- Or: find the artifact in the Version Catalog table, click the `⋯` menu → **Promote**.

**Step 3** — In the dialog:
- Select the **Source Version** (the rc version to promote).
- Select the **Target Channel**: `stable` or `lts`.
- Note the yellow warning: *"Ensure canary health ≥ 95% before promoting to stable."*
- Click **"Promote"**.

**After promotion:** The artifact's channel changes and its ring eligibility expands to include beta/gamma/omega.

---

### 4.6 Lock a Fleet Bundle

> **Goal:** Freeze a Fleet Bundle so no ring reassignments or fabric changes can be made.

**Step 1** — Navigate to **Runtime Bundles** (`/bundles`).

**Step 2** — Click the bundle name in the horizontal bundle selector strip at the top to select it.

**Step 3** — In the left config panel, click **"Lock Bundle"** (outline button, lower in the panel).

**Step 4** — Confirm in the dialog. The fabric state changes to **Locked** (blue badge).

**To unlock:** Click **"Unlock"** from the same panel (or from Deployment Fabric → bundle row).

---

### 4.7 Quarantine an Execution Node

> **Goal:** Isolate a misbehaving node from ring assignments and traffic.

**Method A (from Fleet Management):**
1. Navigate to **Fleet Management** (`/fleet`).
2. Find the node in the Execution Nodes table.
3. Click the `⋯` icon at the right of the node's row.
4. Select **"Quarantine"** from the dropdown.

**Method B (from node detail):**
1. Click anywhere on the node's table row to open the Node Detail dialog.
2. Click **"Quarantine"** in the dialog footer.

**After quarantine:** The node's status badge changes to purple **"Quarantined"**. It is excluded from all ring eligibility until released.

---

## 5. Status Badges Reference

### Node Status Badges (colored dots + labels)
| Badge | Color | Meaning |
|---|---|---|
| **Nominal** | 🟢 Green (pulsing) | Node is healthy and receiving traffic |
| **Degraded** | 🟡 Yellow | Node is running but performance is impaired (e.g. high load) |
| **Critical** | 🔴 Red | Node has a serious issue — requires immediate attention |
| **Quarantined** | 🟣 Purple | Node is isolated — no ring assignment or traffic |
| **Pending** | 🔵 Blue | Node is bootstrapping or awaiting assignment |

### Ring Phase Badges
| Badge | Symbol | Color | Meaning |
|---|---|---|---|
| **α Alpha** | α | Orange | Experimental — rc artifacts only |
| **β Beta** | β | Yellow | Pre-production — stable artifacts |
| **γ Gamma** | γ | Green | Production — stable artifacts |
| **Ω Omega** | Ω | Blue | Legacy — lts artifacts only |

### Fabric State Badges
| Badge | Color | Meaning & Action Required |
|---|---|---|
| **Committed** | Green | Fabric is consistent and locked ✓ |
| **Weaving** | Yellow | Fabric update is in progress — wait or commit |
| **Locked** | Blue | Bundle is frozen — unlock before making changes |
| **Drifted** | Orange | Hash mismatch — run "Recommit" or "Weave Fabric" |
| **Torn** | Red | Bundle is broken — must "Re-instantiate" ring |

### Artifact Channel Badges
| Badge | Color | Ring Eligibility |
|---|---|---|
| **stable** | Green | β Beta, γ Gamma, Ω Omega |
| **rc** | Orange | α Alpha only |
| **lts** | Blue | Ω Omega only |

---

## 6. Key UI Patterns (Spatial Memory)

These patterns are consistent across the whole app. Knowing them speeds up navigation significantly.

### Button Color Conventions
| Color | Meaning |
|---|---|
| **Purple** | Ring/Fabric instantiation actions — "Instantiate Ring", "Commit Fabric", "Weave Fabric" |
| **Green (emerald)** | Confirm/finalize actions — "Activate Rollout", "Commit Fabric" (final step) |
| **Orange** | Fix/repair actions — "Recommit", re-instantiate |
| **Red** | Destructive actions — "Abort", "Drain Node", "Tear Fabric" |
| **Blue** | Lock/freeze actions — "Lock Bundle" |
| **Outline/Gray** | Secondary / utility actions — "Export", "Resync", "Filter" |

### Where Important Buttons Live
- **"Instantiate Ring"** — Fleet Management, **top-right corner** of the controls row, purple.
- **"Commit Fabric"** (standalone) — Deployment Fabric page, right side of each bundle row.
- **"Stage Rollout"** — Rollout Matrix, **top-right corner** of the page header.
- **"Promote Version"** — Artifact Registry, **top-right corner** of the page header.
- **"Activate Rollout"** — Rollout Matrix, **top-right of the detail panel** (only visible when a Staged rollout is selected).
- **Node actions menu (`⋯`)** — Rightmost cell of each node's table row. Always icon-only.
- **Bundle actions menu (`⋯`)** — Top-right corner of each bundle card or config panel.

### The `⋯` Menu Pattern
Every table row and every card has a `⋯` (MoreHorizontal) icon button in the top-right or rightmost position. Clicking it reveals a dropdown with row-specific actions. This is where destructive actions (Drain, Tear, Deprecate) are hidden.

### Multi-Step Dialog Pattern
Many critical actions open a numbered dialog: "Step X of Y". Always read:
1. The step number to know where you are.
2. The validation warnings (yellow boxes) before proceeding.
3. The final confirmation box (purple or blue) before the last button.
The final action button is always styled differently from the "Continue →" buttons.

### Tab Navigation
Pages with multiple views use horizontal tabs below the page header. Examples:
- Fleet Management: `Execution Nodes` | `Fleet Bundles` | `Region Map`
- Runtime Bundles: `Nodes` | `Regions` | `History` | `Config YAML`
- Deployment Fabric: `Bundle Fabric States` | `Topology Graph` | `Commit Audit` | `Hash Registry`
- Drift Monitor: `Active Events` | `Monitor Rules` | `Suppression`

---

## 7. Page-by-Page Quick Reference

### Overview (`/`)
- Top 4 stat cards: Execution Nodes count, Fleet Bundles count, Drift Events count, Active Rollouts count.
- Red banner at top if a critical drift event is active — click "Investigate" to go to Drift Monitor.
- Active rollout progress bar in yellow card at bottom — click "View Matrix" to go to Rollout Matrix.
- All numbers link to the relevant page.

### Fleet Management (`/fleet`)
- **Execution Nodes tab** (default): Full table of all nodes with status, ring, load bar, version, heartbeat. Click any row to open Node Detail dialog.
- **Fleet Bundles tab**: Cards showing each bundle's ring, fabric state, version, node count. Click a card to select it (highlighted border).
- **Region Map tab**: Summary of all 6 geographic regions with node counts and health indicators.
- **Filter dropdown**: Filter nodes by status or ring phase.
- **Region selector** (leftmost dropdown): Filter the node table to one region.

### Runtime Bundles (`/bundles`)
- Horizontal bundle strip at top: click a bundle name to select it and load its config in the left panel.
- Left panel: config details + action buttons (Weave Fabric, Lock Bundle, Resync).
- Right panel tabs: Nodes, Regions, History, Config YAML.
- **Config YAML tab**: Shows the raw bundle configuration. Read-only view.

### Rollout Matrix (`/rollout`)
- Left list: all rollouts with state badges. Click to select.
- Right detail panel: version transition, progress, region list, timeline.
- **Canary Segments section** (below the two-panel layout): shows active canary health metrics for all running canaries.

### Deployment Fabric (`/fabric`)
- 4 health stat cards at top (fabric state, committed count, hash mismatches, last commit time).
- **Bundle Fabric States tab** (default): each bundle as a card with state badge, hash display, and action button.
- **Topology Graph tab**: visual list of all bundle→node bindings with load bars and state badges.
- **Commit Audit tab**: immutable log of all fabric actions with actor, target, region, and timestamp.
- **Hash Registry tab**: current vs committed hash for every bundle — mismatches shown in orange.

### Artifact Registry (`/registry`)
- **Version Catalog tab** (default): full table of all artifact versions. Click row for detail dialog.
- **Artifact Channels tab**: channel descriptions and active version lists per channel.
- **Upload Log tab**: history of artifact uploads with uploader and verification status.
- **Digest Verification tab**: paste-and-verify SHA-256 digest tool + list of all registered digests.

### Drift Monitor (`/drift`)
- Drift event history chart (7-day stacked bar: critical/warning/info).
- Left event list: click to select. Right detail panel: shows full event info and Acknowledge/Investigate buttons.
- Severity filter dropdown (top-right of tabs row): filter list by critical/warning/info.
- **Monitor Rules tab**: list of active detection rules with thresholds and actions.
- **Suppression tab**: maintenance windows that silence specific alerts.

### Settings (`/settings`)
- Left settings nav: 9 sections. Click to switch.
- **API Tokens**: view/create/revoke service authentication tokens. Click the eye icon to reveal a token value.
- **Webhooks**: event delivery endpoints — Slack, PagerDuty, custom URLs.
- **Security Policy**: toggle switches for auto-quarantine, 2FA requirements, canary gating, etc.
- **Fabric Config**: default weave strategy, hash validation mode, drift threshold, pre-commit hook script.

---

## 8. Common Errors and How to Resolve Them

| What You See | What It Means | What To Do |
|---|---|---|
| Orange "Drifted" badge on a bundle | Fabric hash mismatch — bundle state diverged from committed hash | Go to **Deployment Fabric** → find bundle → click **"Recommit"** |
| Red "Torn" badge on a bundle | Bundle is offline, all nodes de-allocated | Go to **Fleet Management** → **Runtime Bundles** tab → click `⋯` on the bundle → **Re-instantiate Ring** |
| Red drift event: "version-skew" | A node is running the wrong version for its ring | Go to **Drift Monitor** → Acknowledge + trigger a rollout for the affected node's region |
| Yellow drift event: "load-threshold" | A node's CPU/load has been above 85% for too long | Go to **Fleet Management** → find the node → consider quarantining it or checking the Rollout Matrix for relief |
| Blue "Locked" bundle — can't commit | The bundle is frozen | Go to **Runtime Bundles** → select the bundle → click **"Unlock"** in the left panel |
| Rollout stuck at a percentage | Canary health gate is blocking promotion | Go to **Rollout Matrix** → select the rollout → check canary health % in the progress section. If health < threshold, the rollout pauses automatically |
| Node shows "never" heartbeat | Node never connected after provisioning | Check the node's ring — likely **α Alpha** with a bootstrapping issue. Try quarantining and re-binding |

---

## 9. Demo Script (Without vs. With Tutorial)

### Without Tutorial — What a Generic AI Does
> "I need to create a new deployment group for the staging environment."

❌ Generic AI response:
- Looks for a "Create" or "New" button on the Overview page
- Finds nothing obvious, suggests clicking "Stage Rollout" in the Rollout Matrix
- Gets confused by the "Instantiate Ring" label and skips it
- Doesn't know what a "Fleet Bundle" is vs a "Rollout"
- Cannot explain what "Commit Fabric" means or when to use it
- Cannot tell the difference between "Weaving" and "Drifted" states

### With Tutorial — What Pointy Does
> "I need to create a new deployment group for the staging environment."

✅ Pointy response:
- "To create a new deployment group, start in **Fleet Management**."
- "In the top-right corner, click the **purple 'Instantiate Ring' button** (⚡ icon)."
- "In Step 1: select `staging-bundle` as the target bundle and `α Alpha` as the ring phase."
- "In Step 2: select `US-Shadow-4` as the rollout region and set canary injection to 5%."
- "In Step 3: review the summary and click the **purple 'Commit Fabric' button** to finalize."
- "After committing, the bundle will appear in the Fleet Bundles tab with a green 'Committed' fabric state."

---

## 10. Data Reference

### Regions
| Region ID | Display Name | Zone |
|---|---|---|
| `us-prime-1` | US-Prime-1 | North America |
| `eu-core-2` | EU-Core-2 | Europe |
| `ap-relay-3` | AP-Relay-3 | Asia Pacific |
| `us-shadow-4` | US-Shadow-4 | North America (staging) |
| `eu-bastion-5` | EU-Bastion-5 | Europe (edge) |
| `ap-nexus-6` | AP-Nexus-6 | Asia Pacific (edge) |

### Active Fleet Bundles
| Bundle Label | Ring | Version | Fabric State |
|---|---|---|---|
| `prod-core-bundle` | γ Gamma | 4.2.1-stable | Committed |
| `prod-edge-bundle` | β Beta | 4.2.0-stable | Weaving |
| `staging-bundle` | α Alpha | 4.3.0-rc2 | Locked |
| `legacy-compat-bundle` | Ω Omega | 4.1.9-lts | Drifted ⚠️ |
| `shadow-canary-bundle` | α Alpha | 4.3.0-rc1 | Torn ❌ |

### Current Artifact Versions
| Version | Channel | Ring Eligible | Status |
|---|---|---|---|
| 4.3.0-rc2 | rc | α Alpha | Active |
| 4.2.1-stable | stable | β, γ, Ω | Active |
| 4.2.0-stable | stable | β, γ, Ω | Active |
| 4.1.9-lts | lts | Ω Omega | Active |
| 4.3.0-rc1 | rc | α Alpha | Deprecated |

---

*This document is the single source of truth for navigating NovaDeploy. An AI assistant with this tutorial can guide any user through any operation with precision. An AI without it will be lost.*
