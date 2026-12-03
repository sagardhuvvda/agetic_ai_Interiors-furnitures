"use client";

import React, { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { ChatAttachment, ChatConversation, ChatMessage } from "@/types";
import { WELCOME_MESSAGE } from "@/mocks/data";
import { MessageBubble } from "./MessageBubble";
import { StarterCards } from "./StarterCards";
import { TypingIndicator } from "./TypingIndicator";
import { ChatInput } from "./ChatInput";

/** Centered ChatGPT-like conversation column with starters, messages, and input bar. */
export function ChatWindow({
  conversation,
  inputValue,
  onInputChange,
  onSendMessage,
  isSending,
  onStopGenerating,
  onRetryMessage,
}: {
  conversation: ChatConversation;
  inputValue: string;
  onInputChange: (val: string) => void;
  onSendMessage: (text: string, attachments?: ChatAttachment[]) => void;
  isSending: boolean;
  onStopGenerating?: () => void;
  onRetryMessage?: (msg: ChatMessage) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.messages.length, isSending]);

  const showStarters = conversation.messages.length <= 1;

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-[760px] space-y-6">
          {conversation.isSample && (
            <div className="flex items-center justify-center">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
                Sample conversation (demo data, not a real AI)
              </span>
            </div>
          )}

          {showStarters && (
            <div className="space-y-6 pt-4">
              <div className="rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--primary)]/8 via-[var(--surface)] to-[var(--violet)]/8 p-6 shadow-xs">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--primary)]/12 px-3 py-1 text-xs font-medium text-[var(--primary)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Interiors And Furniture Assistant</span>
                </div>
                <h2 className="font-serif-heading text-xl font-semibold text-[var(--text)] sm:text-2xl">
                  Plan your space with confidence
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {WELCOME_MESSAGE}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Try a conversation starter
                </p>
                <StarterCards
                  onSelect={(prompt) => onSendMessage(prompt, [])}
                />
              </div>
            </div>
          )}

          {!showStarters && (
            <div className="space-y-5">
              {conversation.messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  onSelectSuggestion={(text) => onSendMessage(text, [])}
                  onRetry={onRetryMessage}
                />
              ))}
            </div>
          )}

          {isSending && <TypingIndicator onStop={onStopGenerating} />}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--bg)]/90 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="mx-auto max-w-[760px]">
          <ChatInput
            value={inputValue}
            onChange={onInputChange}
            onSend={(text, atts) => onSendMessage(text, atts)}
            disabled={isSending}
          />
        </div>
      </div>
    </div>
  );
}
