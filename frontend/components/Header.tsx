"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Globe,
  LogIn,
  Menu,
  PanelRightOpen,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { IconButton } from "./Button";

/** Sticky top header with navigation controls, theme switcher, language placeholder, and profile menu. */
export function Header({
  pageTitle,
  isAdmin = false,
  onToggleSidebar,
  onToggleRightPanel,
  showRightPanelButton = false,
}: {
  pageTitle: string;
  isAdmin?: boolean;
  onToggleSidebar: () => void;
  onToggleRightPanel?: () => void;
  showRightPanelButton?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-white/60 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)] dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[0_4px_28px_-4px_rgba(0,0,0,0.65)] transition-colors duration-200">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <IconButton
            label="Toggle navigation sidebar"
            onClick={onToggleSidebar}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </IconButton>

          <Link href="/" className="hidden sm:inline-flex">
            <Logo />
          </Link>

          <div className="hidden h-5 w-px bg-[var(--border)] md:block" />

          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-[var(--text)] sm:text-base">
              {pageTitle}
            </h1>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--violet)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--violet)]">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Admin
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              href="/"
              className="hidden rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:opacity-90 sm:inline-flex"
            >
              Customer site
            </Link>
          )}

          {showRightPanelButton && onToggleRightPanel && (
            <IconButton
              label="Toggle project details panel"
              onClick={onToggleRightPanel}
            >
              <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
            </IconButton>
          )}

          <div
            title="Language selector (placeholder)"
            className="hidden items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--muted)] md:inline-flex"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <label htmlFor="header-lang" className="sr-only">
              Language
            </label>
            <select
              id="header-lang"
              defaultValue="en"
              aria-label="Language selector placeholder"
              className="bg-transparent text-xs font-medium text-[var(--text)] focus:outline-none"
            >
              <option value="en">EN</option>
              <option value="hi">HI (Placeholder)</option>
            </select>
          </div>

          <ThemeToggle />

          <Link
            href={isAdmin ? "/admin/approvals" : "/enquiries"}
            aria-label={
              isAdmin
                ? "Pending approvals (3 sample items)"
                : "Notifications (sample updates)"
            }
            title={
              isAdmin
                ? "3 pending approvals (Sample)"
                : "Enquiry & quotation updates (Sample)"
            }
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-alt)]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-white">
              3
            </span>
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Customer profile menu"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-alt)] cursor-pointer"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)]/15 text-[11px] font-semibold text-[var(--primary)]">
                AM
              </span>
              <span className="hidden md:inline">Sample User</span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-lg"
              >
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[var(--text)] hover:bg-[var(--surface-alt)]"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  My Profile
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[var(--text)] hover:bg-[var(--surface-alt)]"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  Settings
                </Link>
                <div className="my-1 border-t border-[var(--border)]" />
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[var(--primary)] hover:bg-[var(--surface-alt)]"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Login / Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
