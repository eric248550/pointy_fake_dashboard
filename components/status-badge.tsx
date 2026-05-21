import { cn } from "@/lib/utils";
import type { NodeStatus, RingPhase, FabricState } from "@/lib/fake-data";

const NODE_STATUS_CONFIG: Record<NodeStatus, { label: string; dot: string; text: string; bg: string }> = {
  nominal:     { label: "Nominal",     dot: "bg-emerald-400", text: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
  degraded:    { label: "Degraded",    dot: "bg-yellow-400",  text: "text-yellow-400",  bg: "bg-yellow-400/10  border-yellow-400/20"  },
  critical:    { label: "Critical",    dot: "bg-red-400",     text: "text-red-400",     bg: "bg-red-400/10     border-red-400/20"     },
  quarantined: { label: "Quarantined", dot: "bg-purple-400",  text: "text-purple-400",  bg: "bg-purple-400/10  border-purple-400/20"  },
  pending:     { label: "Pending",     dot: "bg-blue-400",    text: "text-blue-400",    bg: "bg-blue-400/10    border-blue-400/20"    },
};

const RING_CONFIG: Record<RingPhase, { label: string; text: string; bg: string }> = {
  alpha: { label: "α Alpha", text: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20" },
  beta:  { label: "β Beta",  text: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20" },
  gamma: { label: "γ Gamma", text: "text-emerald-400",bg: "bg-emerald-400/10 border-emerald-400/20"},
  omega: { label: "Ω Omega", text: "text-blue-400",   bg: "bg-blue-400/10   border-blue-400/20"   },
};

const FABRIC_CONFIG: Record<FabricState, { label: string; text: string; bg: string }> = {
  committed: { label: "Committed", text: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
  weaving:   { label: "Weaving",   text: "text-yellow-400",  bg: "bg-yellow-400/10  border-yellow-400/20"  },
  locked:    { label: "Locked",    text: "text-blue-400",    bg: "bg-blue-400/10    border-blue-400/20"    },
  drifted:   { label: "Drifted",   text: "text-orange-400",  bg: "bg-orange-400/10  border-orange-400/20"  },
  torn:      { label: "Torn",      text: "text-red-400",     bg: "bg-red-400/10     border-red-400/20"     },
};

export function NodeStatusBadge({ status }: { status: NodeStatus }) {
  const c = NODE_STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-medium", c.bg, c.text)}>
      <span className={cn("w-1.5 h-1.5 rounded-full", c.dot, status === "nominal" && "animate-pulse")} />
      {c.label}
    </span>
  );
}

export function RingBadge({ ring }: { ring: RingPhase }) {
  const c = RING_CONFIG[ring];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-medium", c.bg, c.text)}>
      {c.label}
    </span>
  );
}

export function FabricBadge({ state }: { state: FabricState }) {
  const c = FABRIC_CONFIG[state];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium", c.bg, c.text)}>
      {c.label}
    </span>
  );
}

export function ChannelBadge({ channel }: { channel: string }) {
  const styles: Record<string, string> = {
    stable: "bg-emerald-400/10 border-emerald-400/20 text-emerald-400",
    rc:     "bg-orange-400/10  border-orange-400/20  text-orange-400",
    lts:    "bg-blue-400/10    border-blue-400/20    text-blue-400",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-medium", styles[channel] ?? "bg-muted text-muted-foreground border-border")}>
      {channel}
    </span>
  );
}
