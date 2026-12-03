"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Skeleton } from "@/components/Skeleton";
import { SAMPLE_CONVERSATIONS, WELCOME_MESSAGE } from "@/mocks/data";
import { listConversations, sendMessage } from "@/services/chat";
import { ChatAttachment, ChatConversation, ChatMessage } from "@/types";

function ChatPageInner() {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") || "";
  const initialChatId = searchParams.get("chat") || "";

  const [conversations, setConversations] = useState<ChatConversation[]>(
    SAMPLE_CONVERSATIONS
  );
  const [activeId, setActiveId] = useState<string>(SAMPLE_CONVERSATIONS[0].id);
  const [inputValue, setInputValue] = useState<string>(initialPrompt);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    listConversations()
      .then((items) => {
        if (items.length > 0) {
          setConversations(items);
          if (initialChatId && items.some((c) => c.id === initialChatId)) {
            setActiveId(initialChatId);
          }
        }
      })
      .catch(() => {
        // Keep initial sample conversations on fallback
      });
  }, [initialChatId]);

  useEffect(() => {
    if (initialPrompt) {
      setInputValue(initialPrompt);
    }
  }, [initialPrompt]);

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? conversations[0];

  const handleNewChat = () => {
    const newId = `conv-new-${Date.now()}`;
    const fresh: ChatConversation = {
      id: newId,
      title: "New consultation",
      group: "Today",
      updatedAt: new Date().toISOString(),
      isSample: true,
      messages: [
        {
          id: `welcome-${Date.now()}`,
          conversationId: newId,
          role: "assistant",
          content: WELCOME_MESSAGE,
          createdAt: new Date().toISOString(),
          isSample: true,
        },
      ],
    };
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(newId);
    setInputValue("");
  };

  const handleRename = (id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c))
    );
  };

  const handleDelete = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fallbackId = `conv-new-${Date.now()}`;
        return [
          {
            id: fallbackId,
            title: "New consultation",
            group: "Today",
            updatedAt: new Date().toISOString(),
            isSample: true,
            messages: [
              {
                id: `welcome-${Date.now()}`,
                conversationId: fallbackId,
                role: "assistant",
                content: WELCOME_MESSAGE,
                createdAt: new Date().toISOString(),
                isSample: true,
              },
            ],
          },
        ];
      }
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
  };

  const handleSendMessage = async (
    text: string,
    attachments: ChatAttachment[] = []
  ) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      conversationId: activeConversation.id,
      role: "user",
      content: text || "(Attachment shared)",
      createdAt: new Date().toISOString(),
      attachments,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              title:
                c.messages.length <= 1 && text
                  ? text.slice(0, 38)
                  : c.title,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );
    setInputValue("");
    setIsSending(true);

    try {
      const reply = await sendMessage({
        conversationId: activeConversation.id,
        message: text,
        attachments: attachments.map((a) => ({
          name: a.name,
          mimeType: a.mimeType,
          sizeBytes: a.sizeBytes,
        })),
      });

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? { ...c, messages: [...c.messages, reply] }
            : c
        )
      );
    } catch {
      const errorReply: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        conversationId: activeConversation.id,
        role: "assistant",
        content: "Could not reach the assistant service.",
        createdAt: new Date().toISOString(),
        error: "Network or backend error.",
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? { ...c, messages: [...c.messages, errorReply] }
            : c
        )
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AppShell
      pageTitle="AI Design Assistant"
      slimFooter
      showRightPanel
      conversations={conversations}
      activeConversationId={activeConversation.id}
      onNewChat={handleNewChat}
      onSelectConversation={setActiveId}
      onRenameConversation={handleRename}
      onDeleteConversation={handleDelete}
    >
      <div className="h-[calc(100vh-8.25rem)]">
        <ChatWindow
          conversation={activeConversation}
          inputValue={inputValue}
          onInputChange={setInputValue}
          onSendMessage={handleSendMessage}
          isSending={isSending}
          onStopGenerating={() => setIsSending(false)}
          onRetryMessage={(msg) => handleSendMessage(msg.content, [])}
        />
      </div>
    </AppShell>
  );
}

/** Home / Customer Chat page wrapped in Suspense for search param reading. */
export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 space-y-4">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full max-w-2xl" />
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
