"use client";

import React from "react";
import { FileText, Image as ImageIcon, X } from "lucide-react";
import { ChatAttachment } from "@/types";

/** Displays selected image or document attachment chips with optional remove action. */
export function AttachmentPreview({
  attachments,
  onRemove,
}: {
  attachments: ChatAttachment[];
  onRemove?: (id: string) => void;
}) {
  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {attachments.map((att) => (
        <div
          key={att.id}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-1.5 text-xs text-[var(--text)]"
        >
          {att.kind === "image" ? (
            <ImageIcon className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
          ) : (
            <FileText className="h-3.5 w-3.5 text-[var(--violet)]" aria-hidden="true" />
          )}
          <span className="max-w-[160px] truncate font-medium">{att.name}</span>
          <span className="text-[10px] text-[var(--muted)]">
            {Math.max(1, Math.round(att.sizeBytes / 1024))} KB
          </span>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(att.id)}
              aria-label={`Remove ${att.name}`}
              className="rounded p-0.5 text-[var(--muted)] hover:text-[var(--red)] cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
