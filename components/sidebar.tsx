"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Server,
  Package,
  GitBranch,
  Network,
  Archive,
  Activity,
  Settings,
  ChevronDown,
  Hexagon,
  Bell,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/fleet", label: "Fleet Management", icon: Server },
  { href: "/bundles", label: "Runtime Bundles", icon: Package },
  { href: "/rollout", label: "Rollout Matrix", icon: GitBranch },
  { href: "/fabric", label: "Deployment Fabric", icon: Network },
  { href: "/registry", label: "Artifact Registry", icon: Archive },
  { href: "/drift", label: "Drift Monitor", icon: Activity, badge: 3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-200",
        collapsed ? "w-14" : "w-56"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-4 border-b border-sidebar-border min-h-[56px]">
        <div className="flex items-center justify-center w-8 h-8 rounded bg-primary/20 flex-shrink-0">
          <Hexagon className="w-4 h-4 text-primary" />
        </div>
        {!collapsed && (
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-sidebar-foreground truncate">NovaDeploy</span>
            <span className="text-[10px] text-muted-foreground truncate">Enterprise Control Plane</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-muted-foreground hover:text-sidebar-foreground flex-shrink-0"
        >
          <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", collapsed ? "-rotate-90" : "rotate-90")} />
        </button>
      </div>

      {/* Env selector */}
      {!collapsed && (
        <div className="px-3 py-2 border-b border-sidebar-border">
          <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-muted/40 text-xs text-muted-foreground cursor-pointer hover:bg-muted/70">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
            <span className="flex-1 truncate font-mono">prod-fabric-v3</span>
            <ChevronDown className="w-3 h-3 flex-shrink-0" />
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors group",
                active
                  ? "bg-primary/15 text-primary font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <item.icon className={cn("w-4 h-4 flex-shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-sidebar-foreground")} />
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <Badge className="bg-red-500/20 text-red-400 border-0 text-[10px] px-1.5 py-0 min-w-[18px] justify-center">
                      {item.badge}
                    </Badge>
                  )}
                </>
              )}
              {collapsed && item.badge && (
                <span className="absolute left-7 top-1 w-1.5 h-1.5 rounded-full bg-red-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-sidebar-border">
        {!collapsed ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary/30 flex items-center justify-center text-[10px] font-bold text-primary flex-shrink-0">
              AT
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">alice@corp.io</p>
              <p className="text-[10px] text-muted-foreground truncate">Fabric Admin</p>
            </div>
            <Bell className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground cursor-pointer flex-shrink-0" />
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-6 h-6 rounded-full bg-primary/30 flex items-center justify-center text-[10px] font-bold text-primary">
              AT
            </div>
          </div>
        )}
        {!collapsed && (
          <div className="mt-2 flex items-center gap-1.5 px-1 py-1 rounded text-[10px] text-yellow-400 bg-yellow-400/10">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">3 unresolved drift events</span>
          </div>
        )}
      </div>
    </aside>
  );
}
