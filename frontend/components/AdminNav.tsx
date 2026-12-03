"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const ADMIN_TABS = [
  { id: "dashboard", label: "Dashboard", href: "/admin" },
  { id: "approvals", label: "Approvals", href: "/admin/approvals" },
  { id: "orders", label: "Orders (Web & Telegram)", href: "/admin?tab=orders" },
  { id: "customers", label: "Customers", href: "/admin?tab=customers" },
  { id: "enquiries", label: "Enquiries", href: "/admin?tab=enquiries" },
  { id: "quotations", label: "Quotations", href: "/admin?tab=quotations" },
  { id: "projects", label: "Projects", href: "/admin?tab=projects" },
  { id: "invoices", label: "Invoices", href: "/admin?tab=invoices" },
  { id: "site-visits", label: "Site Visits", href: "/admin?tab=site-visits" },
  { id: "offers", label: "Offers & Campaigns", href: "/admin?tab=offers" },
  { id: "follow-ups", label: "Follow-ups", href: "/admin?tab=follow-ups" },
  { id: "conversations", label: "Conversations", href: "/admin?tab=conversations" },
  { id: "knowledge", label: "Knowledge Base", href: "/admin?tab=knowledge" },
  { id: "integrations", label: "Integrations", href: "/admin?tab=integrations" },
  { id: "settings", label: "Settings", href: "/admin?tab=settings" },
];

/** Horizontal scrollable admin navigation strip for all 14 admin sections. */
export function AdminNav({ activeTab }: { activeTab: string }) {
  return (
    <nav
      aria-label="Admin sections"
      className="flex gap-1.5 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 sm:px-6"
    >
      {ADMIN_TABS.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={cn(
              "shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap",
              active
                ? "bg-[var(--primary)] text-[var(--primary-fg)] shadow-xs"
                : "text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
