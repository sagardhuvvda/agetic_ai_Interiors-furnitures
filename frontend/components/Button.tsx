"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
}

/** Accessible button component with consistent brand variants and 150-250ms transitions. */
export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-90 shadow-sm",
    accent:
      "bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 shadow-sm",
    secondary:
      "bg-[var(--surface-alt)] text-[var(--text)] hover:bg-[var(--border)]/60 border border-[var(--border)]",
    outline:
      "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-alt)]",
    ghost:
      "bg-transparent text-[var(--text)] hover:bg-[var(--surface-alt)]",
    danger:
      "bg-[var(--red)] text-white hover:opacity-90 shadow-sm",
  };

  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 text-sm rounded-xl gap-2",
    lg: "h-11 px-5 text-sm rounded-xl gap-2",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

/** Square icon-only button requiring an accessible ARIA label and tooltip. */
export function IconButton({
  label,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]/50 hover:bg-[var(--surface-alt)] hover:shadow-sm disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
