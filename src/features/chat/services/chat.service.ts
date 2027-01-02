import { httpClient, type HttpClient } from "@/core/http";
import type {
  ChatConversationItem,
  ChatMessageItem,
  PresenceStatus,
  UserPresenceItem,
} from "../types/chat.types";

export class ChatService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  async getPresenceDirectory(): Promise<{
    me: UserPresenceItem | null;
    users: UserPresenceItem[];
  }> {
    const res = await this.client.get<any>("/chat/presence");
    return res?.data || res || { me: null, users: [] };
  }

  async updateMyPresence(payload: {
    manualStatus?: PresenceStatus;
    customMessage?: string | null;
    untilTime?: string | null;
    scheduledStatus?: PresenceStatus | null;
    scheduledMessage?: string | null;
    scheduledFrom?: string | null;
    scheduledUntil?: string | null;
    clearSchedule?: boolean;
  }): Promise<UserPresenceItem> {
    const res = await this.client.patch<any>("/chat/presence", payload);
    return res?.data || res;
  }

  async listConversations(): Promise<ChatConversationItem[]> {
    const res = await this.client.get<any>("/chat/conversations");
    const list = Array.isArray(res) ? res : res?.data || [];
    return Array.isArray(list) ? list : [];
  }

  async openDirectConversation(targetUserId: string): Promise<ChatConversationItem> {
    const res = await this.client.post<any>("/chat/conversations/direct", { targetUserId });
    return res?.data || res;
  }

  async createGroupConversation(data: {
    title: string;
    description?: string | null;
    departmentTag?: string | null;
    participantIds: string[];
  }): Promise<ChatConversationItem> {
    const res = await this.client.post<any>("/chat/conversations/group", data);
    return res?.data || res;
  }

  async getMessages(conversationId: string): Promise<{
    conversation: ChatConversationItem;
    messages: ChatMessageItem[];
  }> {
    const res = await this.client.get<any>(`/chat/conversations/${conversationId}/messages`);
    return res?.data || res;
  }

  async sendMessage(
    conversationId: string,
    payload: {
      content?: string;
      attachmentUrl?: string | null;
      attachmentName?: string | null;
      attachmentMime?: string | null;
      attachmentSize?: number | null;
    }
  ): Promise<ChatMessageItem> {
    const res = await this.client.post<any>(
      `/chat/conversations/${conversationId}/messages`,
      payload
    );
    return res?.data || res;
  }

  async markRead(conversationId: string): Promise<void> {
    await this.client.patch(`/chat/conversations/${conversationId}/read`, {});
  }

  async sendTyping(conversationId: string): Promise<void> {
    await this.client.post(`/chat/conversations/${conversationId}/typing`, {});
  }

  async uploadAttachment(file: File): Promise<{
    url: string;
    originalName: string;
    mimetype: string;
    size: number;
  }> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await this.client.post<any>("/upload/chat", formData);
    const data = res?.data || res;
    return {
      url: data.url,
      originalName: data.originalName || file.name,
      mimetype: data.mimetype || file.type,
      size: data.size || file.size,
    };
  }
}

export const chatService = new ChatService();
