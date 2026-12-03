"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Checkbox, FormField, Input } from "@/components/FormControls";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { register } from "@/services/auth";

/** Split-layout Registration page with unchecked-by-default marketing consent. */
export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!name.trim() || !email.includes("@") || password.length < 6) {
      setError(
        "Please enter your name, a valid email, and a password of at least 6 characters."
      );
      return;
    }
    const res = await register({ name, email, password, marketingConsent });
    setNotice(res.message);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[var(--bg)] lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-[var(--accent)] to-[var(--violet)] p-10 text-white lg:flex">
        <Link href="/" className="inline-flex items-center gap-2 text-white">
          <span className="font-serif-heading text-xl font-semibold">
            Interiors &amp; Furniture
          </span>
        </Link>
        <div className="max-w-md space-y-4">
          <h1 className="font-serif-heading text-3xl font-semibold leading-tight">
            Create your customer account
          </h1>
          <p className="text-sm text-white/85">
            Save room requirements, follow quotation approvals, and stay updated
            on your project.
          </p>
        </div>
        <p className="text-xs text-white/75">
          UI preview — authentication connects in backend Phase 2.
        </p>
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>

        <Card className="mx-auto my-8 w-full max-w-md space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
              Create account
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Authentication is not yet connected (UI preview).
            </p>
          </div>

          {notice && (
            <div className="rounded-xl border border-[var(--amber)]/40 bg-[var(--amber)]/12 p-3 text-xs text-[var(--text)]">
              {notice}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--red)]/40 bg-[var(--red)]/10 p-3 text-xs text-[var(--red)]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormField label="Full Name" htmlFor="reg-name" required>
              <Input
                id="reg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            </FormField>

            <FormField label="Email" htmlFor="reg-email" required>
              <Input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>

            <FormField label="Password" htmlFor="reg-password" required>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] cursor-pointer"
                >
                  {showPw ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </FormField>

            <Checkbox
              id="reg-marketing"
              label="I agree to receive approved offers and promotional announcements (optional)."
              checked={marketingConsent}
              onChange={setMarketingConsent}
            />

            <Button type="submit" className="w-full">
              Create Account
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled
              title="Google sign-up placeholder"
            >
              Sign up with Google (Placeholder — not connected)
            </Button>
          </form>

          <p className="text-center text-xs text-[var(--muted)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--primary)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>

        <p className="text-center text-xs text-[var(--muted)]">
          <Link href="/" className="hover:underline">
            ← Back to AI Assistant
          </Link>
        </p>
      </div>
    </div>
  );
}
