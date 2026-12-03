"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut, ShieldCheck } from "lucide-react";
import { lockAdminSession } from "./AdminGuard";
import { ADMIN_TABS } from "./AdminNav";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

/** Dedicated sidebar for the separate Admin & Owner portal (/admin and /admin/approvals). */
export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Admin navigation"
      className={cn(
        "flex h-full flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-200",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-3">
        <Link href="/admin" onClick={onCloseMobile}>
          <Logo compact={collapsed} />
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-alt)] lg:inline-flex cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        {!collapsed && (
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Owner &amp; Admin Portal
          </p>
        )}
        <nav className="space-y-1">
          {ADMIN_TABS.map((tab) => {
            const active =
              (tab.id === "approvals" && pathname === "/admin/approvals") ||
              (tab.id === "dashboard" && pathname === "/admin");
            return (
              <Link
                key={tab.id}
                href={tab.href}
                title={collapsed ? tab.label : undefined}
                onClick={onCloseMobile}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-all duration-200 hover:translate-x-1",
                  collapsed && "justify-center px-0 hover:translate-x-0",
                  active
                    ? "bg-[var(--primary)]/12 text-[var(--primary)]"
                    : "text-[var(--text)] hover:bg-[var(--surface-alt)]"
                )}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{tab.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[var(--border)] p-3">
        <button
          type="button"
          onClick={lockAdminSession}
          title="Lock Admin Portal"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--red)] hover:bg-[var(--red)]/10 cursor-pointer",
            collapsed && "justify-center px-0"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>Lock Admin Portal</span>}
        </button>
      </div>
    </aside>
  );
}
