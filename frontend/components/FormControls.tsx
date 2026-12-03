"use client";

import React from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

/** Labelled form field wrapper with optional helper or error text. */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-[var(--text)]"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-[var(--accent)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[11px] text-[var(--muted)]">{hint}</p>
      )}
      {error && (
        <p role="alert" className="text-[11px] font-medium text-[var(--red)]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Styled text input matching the design system. */
export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

/** Styled select dropdown matching the design system. */
export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

/** Styled multiline textarea matching the design system. */
export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

/** Accessible checkbox with label. */
export function Checkbox({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-2.5 text-sm text-[var(--text)]"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
      />
      <span className="leading-snug">{label}</span>
    </label>
  );
}

/** Accessible toggle switch for settings and consent preferences. */
export function Switch({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <label
          htmlFor={id}
          className="text-sm font-medium text-[var(--text)] cursor-pointer"
        >
          {label}
        </label>
        {description && (
          <p className="text-xs text-[var(--muted)]">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200",
          checked ? "bg-[var(--primary)]" : "bg-[var(--border)]"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform duration-200",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}

/** File upload drop/button control with type and size validation. */
export function FileUpload({
  accept = "image/*,.pdf,.doc,.docx",
  maxSizeMb = 10,
  onFilesSelected,
  onError,
}: {
  accept?: string;
  maxSizeMb?: number;
  onFilesSelected: (files: File[]) => void;
  onError?: (message: string) => void;
}) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const valid: File[] = [];
    for (const file of selected) {
      if (file.size > maxSizeMb * 1024 * 1024) {
        onError?.(`"${file.name}" exceeds the ${maxSizeMb} MB limit.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length > 0) onFilesSelected(valid);
    e.target.value = "";
  };

  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-alt)]/50 px-4 py-5 text-center transition-colors hover:border-[var(--primary)]">
      <UploadCloud className="mb-2 h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
      <span className="text-xs font-medium text-[var(--text)]">
        Click to upload floor plans, room photos, or documents
      </span>
      <span className="mt-1 text-[11px] text-[var(--muted)]">
        Images or PDF/DOC up to {maxSizeMb} MB
      </span>
      <input
        type="file"
        multiple
        accept={accept}
        onChange={handleChange}
        className="sr-only"
      />
    </label>
  );
}
