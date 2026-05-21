"use client";

import { useState } from "react";
import {
  Search,
  Terminal,
  Zap,
  RefreshCw,
  ChevronDown,
  Clock,
  AlertTriangle,
  CheckCircle,
  Info,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const QUICK_COMMANDS = [
  { label: "Instantiate Ring → prod-core-bundle", icon: Zap },
  { label: "Commit Fabric → eu-core-2", icon: CheckCircle },
  { label: "Acknowledge Drift Event #dr-001", icon: AlertTriangle },
  { label: "Promote artifact 4.3.0-rc2 to stable", icon: CheckCircle },
  { label: "Lock bundle → staging-bundle", icon: Info },
];

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <header className="flex items-center gap-3 px-4 h-14 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-40">
      {/* Page title */}
      <div className="flex flex-col min-w-0 mr-2">
        <h1 className="text-sm font-semibold leading-tight truncate">{title}</h1>
        {subtitle && <span className="text-[10px] text-muted-foreground truncate">{subtitle}</span>}
      </div>

      {/* Command search */}
      <div className="flex-1 max-w-md relative">
        <div
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-md border bg-muted/30 text-sm cursor-pointer transition-colors",
            cmdOpen ? "border-primary/50 bg-muted/60" : "border-border hover:border-border/80 hover:bg-muted/50"
          )}
          onClick={() => setCmdOpen(true)}
        >
          <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          <input
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground min-w-0"
            placeholder="Search nodes, bundles, artifacts…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setCmdOpen(true)}
            onBlur={() => setTimeout(() => setCmdOpen(false), 150)}
          />
          <kbd className="text-[10px] text-muted-foreground border border-border px-1 rounded hidden sm:block">⌘K</kbd>
        </div>
        {cmdOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg z-50 overflow-hidden">
            <div className="px-3 py-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-wider border-b border-border">
              Quick Actions
            </div>
            {QUICK_COMMANDS.filter(
              (c) => !query || c.label.toLowerCase().includes(query.toLowerCase())
            ).map((cmd, i) => (
              <button
                key={i}
                className="flex items-center gap-2.5 w-full px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground text-left"
                onMouseDown={() => setCmdOpen(false)}
              >
                <cmd.icon className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{cmd.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 ml-auto">
        {/* Fabric status */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Fabric Nominal</span>
        </div>

        {/* Clock */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/30 border border-border text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span className="font-mono">UTC 09:58:14</span>
        </div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger className="relative p-2 rounded-md hover:bg-muted/60 text-muted-foreground hover:text-foreground">
            <AlertTriangle className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Active Alerts</span>
                <Badge className="bg-red-500/20 text-red-400 border-0 text-[10px]">3 critical</Badge>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {[
              { icon: "🔴", msg: "xn-prod-gamma-001: version skew detected", time: "8m ago" },
              { icon: "🟡", msg: "xn-prod-beta-001: load threshold exceeded", time: "47m ago" },
              { icon: "🟠", msg: "legacy-compat-bundle: fabric drift 7d+", time: "2h ago" },
            ].map((a, i) => (
              <DropdownMenuItem key={i} className="flex flex-col items-start gap-0.5 cursor-pointer">
                <span className="text-xs">{a.icon} {a.msg}</span>
                <span className="text-[10px] text-muted-foreground">{a.time}</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs text-primary justify-center">
              View all in Drift Monitor →
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Terminal */}
        <button className="p-2 rounded-md hover:bg-muted/60 text-muted-foreground hover:text-foreground">
          <Terminal className="w-4 h-4" />
        </button>

        {/* Refresh */}
        <button
          onClick={handleRefresh}
          className="p-2 rounded-md hover:bg-muted/60 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
        </button>

        {/* Region selector */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-muted/60 border border-border text-xs text-muted-foreground hover:text-foreground">
            <span className="font-mono">ALL-REGIONS</span>
            <ChevronDown className="w-3 h-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Select Region Scope</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {["ALL-REGIONS", "us-prime-1", "eu-core-2", "ap-relay-3", "us-shadow-4", "eu-bastion-5", "ap-nexus-6"].map((r) => (
              <DropdownMenuItem key={r} className="font-mono text-xs">{r}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
