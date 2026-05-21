# NovaDeploy Demo Questions
### For Pointy AI — Without Tutorial vs. With Tutorial

> **How to use this file:**
> Ask these questions to an AI *without* the tutorial loaded first, then ask the same question *with* `TUTORIAL.md` as the system prompt. The contrast demonstrates Pointy's value.

---

## Category 1 — Terminology Confusion
*Questions where the vocabulary alone defeats a generic AI.*

---

**Q1.** What's the difference between "Weaving" and "Drifted"?

> ❌ Generic AI: "These might be metaphors for loading states or sync status — hard to say without more context."
> ✅ Pointy: "Both are Fabric States but mean different things. **Weaving** means a fabric update is actively in progress — the bundle is being re-hashed and propagated to nodes right now. **Drifted** means the process already completed but the current hash no longer matches the committed hash — the bundle state has silently diverged and needs a Recommit to fix it."

---

**Q2.** What does it mean when a node is in Ω Omega ring?

> ❌ Generic AI: "I'm not sure what Omega ring refers to in this context."
> ✅ Pointy: "Omega is the legacy/LTS ring phase — the lowest-change, highest-stability tier. Nodes in Ω Omega only receive artifacts from the `lts` channel. They are typically running older, long-term support versions like 4.1.9-lts and are not eligible for `stable` or `rc` artifacts."

---

**Q3.** What is a Canary Segment and why does it say 15%?

> ❌ Generic AI: "A canary in software usually means a small test group. 15% might be a traffic split."
> ✅ Pointy: "A Canary Segment is a named traffic slice that receives the new artifact version first during a rollout. The 15% means 15% of nodes in that bundle's region are running the new version while the rest stay on the old one. The Drift Monitor watches the canary's health rate and error rate — if health drops below the gate threshold (e.g. 95%), the rollout automatically pauses before touching the remaining 85%."

---

**Q4.** What's the difference between "Commit Fabric" and "Weave Fabric"?

> ❌ Generic AI: "Both seem related to deployment — maybe committing saves it and weaving applies it?"
> ✅ Pointy: "**Weave Fabric** re-hashes the bundle's current state and propagates it to all bound Execution Nodes — it's the 'apply changes' operation. **Commit Fabric** locks that hashed state into an immutable record and is what you do after weaving to confirm the fabric is consistent. Think of Weave as 'push' and Commit as 'sign off'. A Drifted bundle needs a Weave first, then a Commit to return to Committed state."

---

**Q5.** Why is `legacy-compat-bundle` showing an orange badge?

> ❌ Generic AI: "Orange usually means a warning. The bundle may have an issue."
> ✅ Pointy: "The orange badge is the **Drifted** fabric state — it means the bundle's current fabric hash no longer matches what was last committed, and it's been 7 days since the last commit (exceeding the 48-hour drift tolerance). To fix it, go to **Deployment Fabric**, find `legacy-compat-bundle`, and click the orange **'Recommit'** button to re-hash and re-commit the fabric state."

---

## Category 2 — Navigation Challenges
*Questions where knowing where to look is the entire challenge.*

---

**Q6.** Where do I go to see which software version each server is running?

> ❌ Generic AI: "There might be a 'Servers' or 'Infrastructure' page. Check the sidebar."
> ✅ Pointy: "Go to **Fleet Management** in the left sidebar. On the **Execution Nodes** tab (the default view), the table shows every node with its current version in the 'Version' column — for example `4.2.1-stable` or `4.1.9-lts`. You can filter by region using the dropdown on the left, or filter by ring phase or status using the 'Filter Nodes' dropdown."

---

**Q7.** I want to see the raw configuration YAML for the staging bundle. Where is that?

> ❌ Generic AI: "Look for a Settings page or a config file section."
> ✅ Pointy: "Go to **Runtime Bundles** in the sidebar. In the horizontal bundle strip at the top, click **`staging-bundle`** to select it. In the right panel, click the **'Config YAML'** tab (the rightmost of the four tabs: Nodes / Regions / History / Config YAML). The full YAML configuration for that bundle is displayed there."

---

**Q8.** Where can I find the SHA-256 digest for version 4.2.1-stable?

> ❌ Generic AI: "Maybe in a 'Releases' or 'Versions' section."
> ✅ Pointy: "Go to **Artifact Registry** in the sidebar. On the **Version Catalog** tab, find the row for `4.2.1-stable` and look at the 'Digest' column — it shows a truncated hash. Click the row to open the artifact detail dialog, which shows the full SHA-256 digest. Alternatively, go to the **Digest Verification** tab to see all registered digests in a list."

---

**Q9.** How do I see what alice@corp.io has done in the system?

> ❌ Generic AI: "Look for an activity log or user profile page."
> ✅ Pointy: "Go to **Deployment Fabric** in the sidebar, then click the **'Commit Audit'** tab. This is the immutable audit log for all fabric actions. Each entry shows the actor (e.g. `alice@corp.io`), the action taken (e.g. `ring.instantiate`), the target bundle, the region, and the timestamp. All fabric operations are recorded here and cannot be modified."

---

**Q10.** I want to set up a maintenance window so drift alerts don't fire tonight. Where do I do that?

> ❌ Generic AI: "Check the Settings or Notifications page."
> ✅ Pointy: "Go to **Drift Monitor** in the sidebar, then click the **'Suppression'** tab. Click **'Schedule Suppression Window'** at the bottom of the list. Enter a label, the start/end time, and the scope (which region or node to suppress). During an active suppression window, drift alerts for the scoped nodes are silenced and auto-quarantine is prevented."

---

## Category 3 — Workflow Execution
*Questions where the user needs precise step-by-step guidance.*

---

**Q11.** How do I create a new deployment group?

> ❌ Generic AI: "Look for a 'Create' or 'New Deployment' button, probably on the main dashboard or a deployments page."
> ✅ Pointy: "Go to **Fleet Management**. In the top-right corner of the controls row, click the **purple 'Instantiate Ring' button** (⚡ icon) — not the gray outline buttons. A 3-step dialog opens: (1) select the target bundle and ring phase, (2) select the rollout region and canary %, (3) review the summary and click the **purple 'Commit Fabric'** button to finalize. The deployment group is created once you commit."

---

**Q12.** How do I push version 4.2.1 to the EU region?

> ❌ Generic AI: "Find a deploy button or push option, maybe select EU as a target."
> ✅ Pointy: "Go to **Rollout Matrix** and click **'Stage Rollout'** (top-right). Step 1: label it something like 'EU 4.2.1 Promotion', set From Version to `4.2.0-stable` and To Version to `4.2.1-stable`. Step 2: set Target Ring to **γ Gamma** and check the boxes for **EU-Core-2** and **EU-Bastion-5**. Step 3: set canary to 15% and health gate to 95%. Click 'Stage Rollout'. Then click the new entry in the left list and click **'Activate Rollout'** in the detail panel — staging alone does not start the push."

---

**Q13.** The `xn-prod-gamma-001` node is causing alerts. How do I isolate it?

> ❌ Generic AI: "You might need to remove it from the load balancer or shut it down."
> ✅ Pointy: "Go to **Fleet Management**, find `xn-prod-gamma-001` in the Execution Nodes table (it will show a red **Critical** badge). Click the row to open the Node Detail dialog. In the dialog footer, click **'Quarantine'**. Alternatively, click the `⋯` icon at the right of its table row and select 'Quarantine'. The node's status will change to purple **Quarantined** and it will be excluded from all ring assignments until you explicitly release it."

---

**Q14.** How do I freeze the staging bundle so nobody can change it?

> ❌ Generic AI: "Maybe there's a lock icon or a 'Protect' option somewhere."
> ✅ Pointy: "Go to **Runtime Bundles** in the sidebar. In the bundle selector strip at the top, click **`staging-bundle`** to select it. In the left config panel, scroll down to the action buttons and click **'Lock Bundle'** (the outline button with a lock icon). Confirm in the dialog. The bundle's fabric state changes to blue **Locked** — ring reassignments and fabric weave operations are blocked until you unlock it."

---

**Q15.** There's a rollout at 62% that seems stuck. What should I do?

> ❌ Generic AI: "Maybe try refreshing or restarting the deployment."
> ✅ Pointy: "Go to **Rollout Matrix** and click the stalled rollout in the left list (it will show yellow **Active** and a progress bar frozen at 62%). In the detail panel, check the **canary health** metrics — if health is below the gate threshold (95%), the rollout automatically pauses to wait. If health looks good, click **'Pause'** then re-**'Activate'** to retry. If the canary error rate is too high, you may need to **'Abort'** — click the red Abort button and confirm in the dialog to roll back the canary nodes."

---

**Q16.** How do I make version 4.3.0-rc2 available to production nodes?

> ❌ Generic AI: "Change the version setting for the production environment."
> ✅ Pointy: "Right now, `4.3.0-rc2` is on the `rc` channel, which is only eligible for **α Alpha** ring nodes. To make it available to production (γ Gamma) nodes, you must promote it to the `stable` channel. Go to **Artifact Registry**, click **'Promote Version'** (top-right), select `4.3.0-rc2` as the source version, select `stable` as the target channel, and click 'Promote'. After promotion, the artifact becomes ring-eligible for β, γ, and Ω — and can be used in a Rollout Matrix targeting production."

---

## Category 4 — Diagnostic & Troubleshooting
*Questions where the AI must read status and recommend action.*

---

**Q17.** There's a red banner at the top of the dashboard. What does it mean and what should I do?

> ❌ Generic AI: "A red banner usually means an error. Click it to learn more."
> ✅ Pointy: "The red banner is a **Critical Drift Event** alert. In this case it says: *'Node xn-prod-gamma-001 running 4.1.9-lts; expected 4.2.1-stable for ring gamma'* — meaning a production node is running an old LTS version instead of the current stable version for its ring. Click **'Investigate'** in the banner to go to the Drift Monitor, find event `dr-001`, and acknowledge it. Then check the node's ring assignment in Fleet Management and trigger a rollout to correct the version skew."

---

**Q18.** Why can't I push an update to `staging-bundle`?

> ❌ Generic AI: "Maybe there's a permissions issue or the environment is protected."
> ✅ Pointy: "The `staging-bundle` has a blue **Locked** fabric state — it was intentionally frozen. A Locked bundle blocks all ring reassignments and fabric weave operations. To push an update, you first need to unlock it: go to **Runtime Bundles**, select `staging-bundle`, and click **'Unlock'** in the left config panel (or use the `⋯` menu on the bundle card). Once unlocked, you can proceed with your fabric changes."

---

**Q19.** One of my nodes shows "never" as the heartbeat. Is that bad?

> ❌ Generic AI: "That's probably an error — the node might be offline."
> ✅ Pointy: "Yes — **'never'** means the node has never successfully sent a heartbeat, which usually means it failed to bootstrap after provisioning. The node is likely `xn-staging-002` in **Pending** state (blue badge). It's safe to leave it if you're not using it, but it should not be assigned to any ring until it comes online. Check the node's ring phase — if it's α Alpha trying to bootstrap from a bad RC artifact, that could be the cause. You may need to re-provision it or check the artifact version it's trying to pull."

---

**Q20.** I see `shadow-canary-bundle` has a red "Torn" badge. How serious is that?

> ❌ Generic AI: "A red badge is serious — that component may be down."
> ✅ Pointy: "**Torn** is the most severe fabric state — it means the fabric is completely broken and all Execution Nodes have been de-allocated from that bundle. `shadow-canary-bundle` is effectively offline with 0 active nodes. To recover it: go to **Fleet Management**, click the **Fleet Bundles** tab, find `shadow-canary-bundle`, open its `⋯` menu, and select **'Re-instantiate Ring'**. This re-runs the Instantiate Ring workflow to rebuild the bundle from scratch. Note: since this was a shadow canary bundle running a deprecated `rc1` artifact, you should update it to `4.3.0-rc2` during re-instantiation."

---

## Category 5 — "Where is the button?" Challenges
*Spatial memory questions — hardest for a generic AI.*

---

**Q21.** I'm on the Fleet Management page. Where exactly is the button to start a new deployment group?

> ❌ Generic AI: "I'd look for a prominent 'New' or 'Create' button, maybe at the top of the page."
> ✅ Pointy: "It's in the **top-right corner** of the controls row (the row with the region dropdown and filter buttons), before the tabs. It's a **purple button** labeled **'Instantiate Ring'** with a ⚡ lightning bolt icon. It stands out because all other buttons in that row are gray outline buttons. Do not confuse it with 'Resync' (which is gray) or 'Export' (also gray)."

---

**Q22.** I'm looking at a Fleet Bundle card. How do I edit its configuration?

> ❌ Generic AI: "Click on the card to open it, then look for an Edit button."
> ✅ Pointy: "In the **Fleet Bundles** tab of Fleet Management, each bundle card has a **`⋯` (three dots) icon** in its top-right corner. Click it to open a dropdown with 'Edit Bundle Config', 'View Fabric State', 'Lock Bundle', and 'Tear Fabric'. Alternatively, go to **Runtime Bundles** in the sidebar, select the bundle from the top strip, and use the action buttons in the left panel — that gives you more control including the Weave Fabric and Config YAML views."

---

**Q23.** How do I reveal a full API token value?

> ❌ Generic AI: "API tokens are usually shown in the API settings page."
> ✅ Pointy: "Go to **Settings** in the sidebar, then click **'API Tokens'** in the left settings nav. Each token row has an **eye icon (👁)** button on the right side. Click it to toggle the token value visible — it shows a masked value like `ndp_••••••••••••••••...` with the last 4 characters. Click again to hide it. To copy it, click the **copy icon** next to the eye icon."

---

**Q24.** Where's the button to activate a rollout that's been staged?

> ❌ Generic AI: "Look for a 'Start' or 'Deploy' button on the rollout page."
> ✅ Pointy: "The **'Activate Rollout'** button only appears when you select a **Staged** rollout from the left list. Click the staged rollout (blue 'Staged' badge) to load its detail panel on the right. The green **'Activate Rollout'** button is in the **top-right corner of the detail panel** — not at the page level. It is invisible until you select a staged rollout. Active and completed rollouts show different buttons (Pause/Abort or nothing)."

---

**Q25.** I need to check the error rate of the EU canary. Where is that number?

> ❌ Generic AI: "Check a monitoring or metrics page."
> ✅ Pointy: "Go to **Rollout Matrix** in the sidebar. Scroll down below the two-panel layout (rollout list + detail) to the **'Active Canary Segments'** section. Find **`EU-Canary-Alpha`** — it shows the canary percent (15%), health score (97.2%), and **error rate (0.3%)** directly on the card. If the error rate exceeds your rollout's health gate threshold, the rollout will pause automatically."

---

## Bonus — Open-Ended Demo Scenarios

*Use these for live demos where you narrate the contrast.*

---

**Demo A — The Confused State**
> *"I just logged in and I see a critical alert, a yellow rollout bar, and an orange badge on one of the bundles. Walk me through what's happening and what order I should fix things in."*

Without tutorial: Generic AI gives generic advice about checking logs, contacting support.

With tutorial: Pointy identifies the critical version-skew drift event (dr-001) as the top priority → then the EU rollout stall at 62% → then the legacy-compat-bundle fabric drift, explains each one precisely and gives the exact steps for each.

---

**Demo B — The First-Time User**
> *"I've never used this system before. My manager told me to 'push 4.2.1 to gamma in all regions.' What does that mean and how do I do it?"*

Without tutorial: Generic AI has to guess what gamma means, doesn't know what 4.2.1 refers to, describes a generic deployment process.

With tutorial: Pointy explains that γ Gamma is the production ring phase, that `4.2.1-stable` is already in the Artifact Registry as an active stable version eligible for gamma, and walks the user through the exact Rollout Matrix staging + activation flow, pointing out the exact buttons by name, color, and location.

---

**Demo C — The Gotcha Question**
> *"I clicked 'Stage Rollout' and filled everything out. The rollout appeared in the list. Did the deployment start?"*

Without tutorial: Generic AI says "Yes, probably — check the status."

With tutorial: Pointy says "No — **staging does not start the rollout**. The rollout is in 'Staged' state (blue badge), which is a plan, not an active push. To start it, click the staged rollout in the left list to open its detail panel, then click the green 'Activate Rollout' button in the top-right corner of that panel. Only then will propagation begin and the progress bar appear."

---

*Total: 25 targeted questions + 3 open-ended demo scenarios.*
*Organized across 5 categories: Terminology · Navigation · Workflow · Diagnostic · Spatial/Button Location.*
