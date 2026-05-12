import api from "./api";
import { Conversation, Message, PageInfo } from "../types";

export const chatService = {
  async startConversation(title?: string) {
    const response = await api.post("/chats/conversations", { title });
    return response.data as { conversationId: string; title: string; createdAt: string };
  },

  async getConversations(filters: {
    page?: number;
    limit?: number;
    sort?: string;
    archived?: boolean;
  }) {
    const response = await api.get("/chats/conversations", { params: filters });
    return response.data as { conversations: Conversation[]; pageInfo: PageInfo };
  },

  async getConversation(conversationId: string) {
    const response = await api.get(`/chats/conversations/${conversationId}`);
    return response.data as { conversation: Conversation; messages: Message[] };
  },

  async getMessages(conversationId: string, page = 1, limit = 50) {
    const response = await api.get(`/chats/conversations/${conversationId}/messages`, {
      params: { page, limit }
    });
    return response.data as { messages: Message[]; pageInfo: PageInfo };
  },

  async sendMessage(conversationId: string, content: string) {
    const response = await api.post(`/chats/conversations/${conversationId}/messages`, {
      content
    });
    return response.data as { userMessage: Message; assistantMessage: Message };
  },

  async editMessage(messageId: string, content: string) {
    const response = await api.put(`/chats/messages/${messageId}`, { content });
    return response.data as { message: Message };
  },

  async deleteMessage(messageId: string) {
    await api.delete(`/chats/messages/${messageId}`);
  },

  async updateConversation(conversationId: string, updates: Partial<Conversation>) {
    const response = await api.put(`/chats/conversations/${conversationId}`, updates);
    return response.data as { conversation: Conversation };
  },

  async deleteConversation(conversationId: string) {
    await api.delete(`/chats/conversations/${conversationId}`);
  },

  async searchConversations(query: string) {
    const response = await api.get("/chats/search", { params: { q: query } });
    return response.data as { conversations: Conversation[]; messages: Message[] };
  }
};
