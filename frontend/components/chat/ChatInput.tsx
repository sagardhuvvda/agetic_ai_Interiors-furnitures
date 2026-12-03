"use client";

import React, { useRef, useState } from "react";
import { Paperclip, SendHorizontal } from "lucide-react";
import { ChatAttachment } from "@/types";
import { AttachmentPreview } from "./AttachmentPreview";
import { Button, IconButton } from "../Button";

const ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "pdf",
  "doc",
  "docx",
];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

/** Auto-growing chat input box with attachment validation, Enter-to-send, and Shift+Enter newline. */
export function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  onSend: (text: string, attachments: ChatAttachment[]) => void;
  disabled?: boolean;
}) {
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const files = Array.from(e.target.files ?? []);
    const accepted: ChatAttachment[] = [];

    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setFileError(
          `Unsupported file "${file.name}". Allowed: JPG, PNG, WEBP, PDF, DOC, DOCX.`
        );
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setFileError(`"${file.name}" exceeds the 10 MB size limit.`);
        continue;
      }
      accepted.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || "application/octet-stream",
        kind: file.type.startsWith("image/") ? "image" : "document",
      });
    }

    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted]);
    }
    e.target.value = "";
  };

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed && attachments.length === 0) return;
    onSend(trimmed, attachments);
    setAttachments([]);
    setFileError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled) submit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  return (
    <div className="space-y-2">
      {fileError && (
        <p role="alert" className="text-xs font-medium text-[var(--red)]">
          {fileError}
        </p>
      )}

      <AttachmentPreview
        attachments={attachments}
        onRemove={(id) =>
          setAttachments((prev) => prev.filter((a) => a.id !== id))
        }
      />

      <div className="flex items-end gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-sm focus-within:border-[var(--primary)]">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
          onChange={handleFiles}
          className="sr-only"
          aria-label="Upload image or document"
        />

        <IconButton
          label="Attach image or document"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="shrink-0 border-0 bg-transparent hover:bg-[var(--surface-alt)]"
        >
          <Paperclip className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
        </IconButton>

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Describe your room, furniture idea, or ask a question..."
          aria-label="Message input"
          className="max-h-44 flex-1 resize-none bg-transparent py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
        />

        <Button
          type="button"
          onClick={submit}
          disabled={disabled || (!value.trim() && attachments.length === 0)}
          size="sm"
          aria-label="Send message"
          className="h-9 shrink-0 rounded-xl px-3.5"
        >
          <span className="hidden sm:inline">Send</span>
          <SendHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
