"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Armchair,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSpreadsheet,
  FolderKanban,
  MessageSquarePlus,
  Pencil,
  PhoneCall,
  Receipt,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatConversation } from "@/types";
import { Logo } from "./Logo";

const NAV_LINKS = [
  { href: "/services", label: "Explore Services", Icon: Compass },
  { href: "/catalogue", label: "Furniture Catalogue", Icon: Armchair },
  { href: "/enquiries", label: "My Enquiries", Icon: Sparkles },
  { href: "/projects", label: "My Projects", Icon: FolderKanban },
  { href: "/quotations", label: "My Quotations", Icon: FileSpreadsheet },
  { href: "/invoices", label: "My Invoices", Icon: Receipt },
  { href: "/contact", label: "Contact Us", Icon: PhoneCall },
  { href: "/settings", label: "Settings", Icon: Settings },
];

/** Collapsible left navigation sidebar with New Chat, grouped Chat History, and customer routes. */
export function Sidebar({
  collapsed,
  onToggleCollapse,
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  conversations: ChatConversation[];
  activeConversationId?: string;
  onNewChat?: () => void;
  onSelectConversation?: (id: string) => void;
  onRenameConversation?: (id: string, title: string) => void;
  onDeleteConversation?: (id: string) => void;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const groups: ("Today" | "Yesterday" | "Previous 7 days")[] = [
    "Today",
    "Yesterday",
    "Previous 7 days",
  ];

  return (
    <aside
      aria-label="Main navigation"
      className={cn(
        "flex h-full flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-200",
        collapsed ? "w-[72px]" : "w-72"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-3">
        <Link href="/" onClick={onCloseMobile}>
          <Logo compact={collapsed} />
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-alt)] lg:inline-flex cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="p-3">
        {onNewChat ? (
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile?.();
            }}
            title="New Chat"
            aria-label="New Chat"
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-medium text-[var(--primary-fg)] shadow-xs transition-opacity hover:opacity-90 cursor-pointer",
              collapsed ? "px-0" : "px-3"
            )}
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>New Chat</span>}
          </button>
        ) : (
          <Link
            href="/"
            onClick={onCloseMobile}
            title="New Chat"
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-medium text-[var(--primary-fg)] shadow-xs transition-opacity hover:opacity-90",
              collapsed ? "px-0" : "px-3"
            )}
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>New Chat</span>}
          </Link>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-4">
        {!collapsed && (
          <div className="mb-4 space-y-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chat history..."
                aria-label="Search chat history"
                className="h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-alt)]/60 pl-8 pr-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            {groups.map((grp) => {
              const items = filtered.filter((c) => c.group === grp);
              if (items.length === 0) return null;
              return (
                <div key={grp} className="space-y-1">
                  <p className="px-2 pt-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    {grp}
                  </p>
                  {items.map((conv) => {
                    const active =
                      pathname === "/" && activeConversationId === conv.id;
                    return (
                      <div
                        key={conv.id}
                        className={cn(
                          "group flex items-center justify-between gap-1 rounded-xl px-2 py-1.5 text-xs transition-colors",
                          active
                            ? "bg-[var(--primary)]/12 font-medium text-[var(--primary)]"
                            : "text-[var(--text)] hover:bg-[var(--surface-alt)]"
                        )}
                      >
                        {editingId === conv.id ? (
                          <div className="flex flex-1 items-center gap-1">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              aria-label="Rename conversation"
                              className="h-6 flex-1 rounded border border-[var(--primary)] bg-[var(--surface)] px-1.5 text-xs focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Save conversation name"
                              onClick={() => {
                                if (editTitle.trim()) {
                                  onRenameConversation?.(
                                    conv.id,
                                    editTitle.trim()
                                  );
                                }
                                setEditingId(null);
                              }}
                              className="p-1 text-[var(--green)] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <>
                            {onSelectConversation ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectConversation(conv.id);
                                  onCloseMobile?.();
                                }}
                                className="flex-1 truncate text-left cursor-pointer"
                              >
                                {conv.title}
                              </button>
                            ) : (
                              <Link
                                href={`/?chat=${conv.id}`}
                                onClick={onCloseMobile}
                                className="flex-1 truncate"
                              >
                                {conv.title}
                              </Link>
                            )}
                            <div className="hidden items-center gap-0.5 group-hover:flex">
                              {onRenameConversation && (
                                <button
                                  type="button"
                                  aria-label={`Rename ${conv.title}`}
                                  title="Rename"
                                  onClick={() => {
                                    setEditingId(conv.id);
                                    setEditTitle(conv.title);
                                  }}
                                  className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                              {onDeleteConversation && (
                                <button
                                  type="button"
                                  aria-label={`Delete ${conv.title}`}
                                  title="Delete"
                                  onClick={() => onDeleteConversation(conv.id)}
                                  className="rounded p-1 text-[var(--muted)] hover:text-[var(--red)] cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        <nav className="space-y-1 border-t border-[var(--border)] pt-3">
          {NAV_LINKS.map(({ href, label, Icon }) => {
            const active =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                onClick={onCloseMobile}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-2.5 py-2 text-xs font-medium transition-all duration-200 hover:translate-x-1",
                  collapsed && "justify-center px-0 hover:translate-x-0 hover:scale-105",
                  active
                    ? "bg-[var(--primary)]/12 text-[var(--primary)]"
                    : "text-[var(--text)] hover:bg-[var(--surface-alt)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[var(--border)] p-3">
        <Link
          href="/settings"
          title={collapsed ? "Aarav Mehta (Sample)" : undefined}
          onClick={onCloseMobile}
          className={cn(
            "flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-[var(--surface-alt)]",
            collapsed && "justify-center"
          )}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--violet)] text-xs font-semibold text-white">
            AM
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--text)]">
                Aarav Mehta (Sample)
              </p>
              <p className="truncate text-[11px] text-[var(--muted)]">
                aarav.sample@example.com
              </p>
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
}
