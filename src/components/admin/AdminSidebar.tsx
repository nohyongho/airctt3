"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Store,
  Users,
  BarChart3,
  Shield,
  Settings,
  Bot,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const menuItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "대시보드" },
  { href: "/admin/approvals", icon: CheckSquare, label: "승인 관리" },
  { href: "/admin/stores", icon: Store, label: "매장 관리" },
  { href: "/admin/users", icon: Users, label: "회원 관리" },
  { href: "/admin/analytics", icon: BarChart3, label: "통계" },
  { href: "/admin/security", icon: Shield, label: "보안" },
  { href: "/admin/settings", icon: Settings, label: "설정" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-card border-r transition-all duration-300 z-50 flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="p-4 border-b flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Shield className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-sm">AIRCTT2 Admin</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300 font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}

        {/* AI Monitor */}
        <div className="pt-4 border-t mt-4">
          <Link
            href="/admin/ai-monitor"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 text-red-700 dark:text-red-300 hover:shadow-sm transition-shadow"
          >
            <Bot className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>AI 모니터</span>}
          </Link>
        </div>
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-3 border-t flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>
    </aside>
  );
}
