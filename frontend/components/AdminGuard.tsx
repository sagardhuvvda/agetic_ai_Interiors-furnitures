"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, ShieldAlert } from "lucide-react";
import { Button } from "./Button";
import { Card } from "./Card";
import { FormField, Input } from "./FormControls";

const ADMIN_SESSION_KEY = "if_admin_preview_unlocked";

export function lockAdminSession() {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    window.location.href = "/";
  } catch {
    // ignore
  }
}

/** Blocks regular customers from viewing /admin and /admin/approvals until owner access is verified. */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const [checked, setChecked] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [showOwnerLogin, setShowOwnerLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setUnlocked(sessionStorage.getItem(ADMIN_SESSION_KEY) === "true");
    } catch {
      setUnlocked(false);
    } finally {
      setChecked(true);
    }
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    // UI preview gate only; Phase 2 replaces this with real FastAPI JWT + owner role verification.
    if (
      email.trim().toLowerCase() === "owner@interiors.local" &&
      passcode === "owner123"
    ) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      } catch {
        // ignore
      }
      setUnlocked(true);
    } else {
      setError("Invalid owner preview credentials.");
    }
  };

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--muted)]">
        Checking access...
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-4">
        <Card className="w-full max-w-md space-y-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--red)]/12 text-[var(--red)]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
              Access Restricted
            </h1>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              This area is restricted to the business owner and authorised
              administrators. Customer accounts do not have permission to access
              the Admin Dashboard.
            </p>
          </div>

          {!showOwnerLogin ? (
            <div className="flex flex-col gap-2.5 pt-2">
              <Link
                href="/"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-fg)] hover:opacity-90"
              >
                Return to Customer Site
              </Link>
              <button
                type="button"
                onClick={() => setShowOwnerLogin(true)}
                className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Owner / Admin Sign In
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleUnlock}
              className="space-y-3 border-t border-[var(--border)] pt-4 text-left"
              noValidate
            >
              <p className="text-[11px] text-[var(--muted)]">
                UI Preview Gate (real JWT role check connects in Phase 2).
              </p>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[var(--red)]/10 px-3 py-2 text-xs font-medium text-[var(--red)]"
                >
                  {error}
                </p>
              )}

              <FormField label="Owner Email" htmlFor="owner-email" required>
                <Input
                  id="owner-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@interiors.local"
                />
              </FormField>

              <FormField label="Passcode" htmlFor="owner-pass" required>
                <Input
                  id="owner-pass"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                />
              </FormField>

              <div className="flex items-center justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowOwnerLogin(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Unlock Admin Portal
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
