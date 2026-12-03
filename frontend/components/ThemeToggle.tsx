"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/** Theme toggle button cycling between Light, Dark, and System themes without hydration flash. */
export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cycleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle colour theme"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
      >
        <Sun className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }

  const label =
    theme === "system"
      ? `System (${resolvedTheme === "dark" ? "Dark" : "Light"})`
      : theme === "dark"
        ? "Dark"
        : "Light";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`Theme: ${label} (click to switch)`}
      aria-label={`Switch theme, current: ${label}`}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors duration-200 hover:bg-[var(--surface-alt)]",
        !showLabel && "w-9 px-0"
      )}
    >
      {theme === "system" ? (
        <Monitor className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
      ) : resolvedTheme === "dark" ? (
        <Moon className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
      )}
      {showLabel && <span>{label}</span>}
    </button>
  );
}
