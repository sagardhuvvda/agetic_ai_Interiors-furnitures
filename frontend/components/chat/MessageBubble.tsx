"use client";

import React, { useState } from "react";
import { Check, Copy, Info, RotateCcw, Sparkles } from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import { ChatMessage } from "@/types";
import { StatusChip } from "../StatusChip";
import { AttachmentPreview } from "./AttachmentPreview";
import { QuotationCardInline } from "./QuotationCardInline";
import { SuggestedChips } from "./SuggestedChips";

/** Chat message bubble supporting assistant, customer, and system preview notices. */
export function MessageBubble({
  message,
  onSelectSuggestion,
  onRetry,
}: {
  message: ChatMessage;
  onSelectSuggestion?: (text: string) => void;
  onRetry?: (message: ChatMessage) => void;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--amber)]/35 bg-[var(--amber)]/10 px-3.5 py-2 text-xs text-[var(--text)]">
          <Info className="h-4 w-4 shrink-0 text-[var(--amber)]" aria-hidden="true" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--violet)] text-white shadow-xs">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </div>
      )}

      <div className={cn("max-w-[85%] space-y-1.5", isUser && "items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs",
            isUser
              ? "bg-[var(--primary)] text-[var(--primary-fg)]"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          )}
        >
          {message.statusBadge && (
            <div className="mb-2">
              <StatusChip
                status={message.statusBadge.status}
                customLabel={message.statusBadge.label}
              />
            </div>
          )}

          <p className="whitespace-pre-wrap">{message.content}</p>

          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-2.5">
              <AttachmentPreview attachments={message.attachments} />
            </div>
          )}

          {message.inlineQuotation && (
            <QuotationCardInline quotation={message.inlineQuotation} />
          )}

          {message.error && (
            <div className="mt-2 flex items-center gap-2 rounded-lg bg-[var(--red)]/12 px-2.5 py-1.5 text-xs text-[var(--red)]">
              <span>{message.error}</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message)}
                  className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        <div
          className={cn(
            "flex items-center gap-2 px-1 text-[11px] text-[var(--muted)]",
            isUser && "justify-end"
          )}
        >
          <span>{formatTime(message.createdAt)}</span>
          {!isUser && (
            <button
              type="button"
              onClick={copyText}
              aria-label="Copy message"
              title="Copy message"
              className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[var(--green)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>

        {!isUser &&
          message.suggestedFollowUps &&
          message.suggestedFollowUps.length > 0 &&
          onSelectSuggestion && (
            <SuggestedChips
              suggestions={message.suggestedFollowUps}
              onSelect={onSelectSuggestion}
            />
          )}
      </div>
    </div>
  );
}
