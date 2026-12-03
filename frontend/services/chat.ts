import { apiRequest, isMockMode } from "./api";
import { SAMPLE_CONVERSATIONS, SAMPLE_RIGHT_PANEL_CONTEXT } from "@/mocks/data";
import { ChatConversation, ChatMessage, RightPanelContext } from "@/types";

export async function listConversations(): Promise<ChatConversation[]> {
  // API INTEGRATION POINT: GET /api/v1/conversations
  if (isMockMode()) {
    return SAMPLE_CONVERSATIONS;
  }
  return apiRequest<ChatConversation[]>("/api/v1/conversations");
}

export async function sendMessage(payload: {
  conversationId: string;
  message: string;
  attachments?: { name: string; mimeType: string; sizeBytes: number }[];
}): Promise<ChatMessage> {
  // API INTEGRATION POINT: POST /api/v1/chat/send
  if (isMockMode()) {
    return {
      id: `msg-preview-${Date.now()}`,
      conversationId: payload.conversationId,
      role: "system",
      content: "Backend not connected yet. This is a UI preview.",
      createdAt: new Date().toISOString(),
      statusBadge: {
        label: "UI Preview Mode",
        status: "draft",
      },
    };
  }
  return apiRequest<ChatMessage>("/api/v1/chat/send", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getConversationContext(
  conversationId: string
): Promise<RightPanelContext> {
  // API INTEGRATION POINT: GET /api/v1/conversations/{conversationId}/context
  if (isMockMode()) {
    return SAMPLE_RIGHT_PANEL_CONTEXT;
  }
  return apiRequest<RightPanelContext>(
    `/api/v1/conversations/${conversationId}/context`
  );
}
