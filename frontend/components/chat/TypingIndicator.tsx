"use client";

import React from "react";
import { Sparkles, Square } from "lucide-react";

/** Animated typing indicator with optional stop-generating placeholder button. */
export function TypingIndicator({ onStop }: { onStop?: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--violet)] text-white">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1" aria-label="Assistant is typing">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--primary)] [animation-delay:-0.2s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--primary)] [animation-delay:-0.1s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--primary)]" />
        </span>
        {onStop && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text)] hover:bg-[var(--surface-alt)] cursor-pointer"
          >
            <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            Stop
          </button>
        )}
      </div>
    </div>
  );
}
