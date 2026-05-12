import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { chatService } from "../services/chatService";
import { socketService } from "../services/socketService";
import { Conversation, Message } from "../types";
import { useAuth } from "./AuthContext";

interface ChatContextType {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  error: string | null;
  startConversation: () => Promise<void>;
  loadConversation: (conversationId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  updateConversation: (conversationId: string, updates: Partial<Conversation>) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  searchConversations: (query: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      socketService.disconnect();
      return;
    }

    socketService.initialize(token);
    socketService.connect();

    socketService.on("assistant_response", (payload: any) => {
      setMessages((prev) => [
        ...prev,
        {
          id: String(payload.messageId),
          conversationId: currentConversation?.id || "",
          userId: "",
          role: "assistant",
          content: String(payload.content),
          tokensUsed: Number(payload.tokens_used)
        }
      ]);
    });

    socketService.on("conversation_loaded", (payload: any) => {
      setMessages(payload.messages as Message[]);
    });

    socketService.on("error", () => {
      setError("Socket connection error");
    });

    return () => {
      socketService.disconnect();
    };
  }, [token, currentConversation?.id]);

  const loadConversations = async () => {
    const result = await chatService.getConversations({ page: 1, limit: 20, sort: "recent" });
    setConversations(result.conversations);
  };

  useEffect(() => {
    if (token) {
      loadConversations().catch(() => undefined);
    }
  }, [token]);

  const startConversation = async () => {
    setLoading(true);
    try {
      const result = await chatService.startConversation();
      const newConversation: Conversation = {
        id: result.conversationId,
        title: result.title,
        createdAt: result.createdAt
      };
      setConversations((prev) => [newConversation, ...prev]);
      setCurrentConversation(newConversation);
      setMessages([]);
    } catch (error) {
      setError("Failed to start conversation");
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (conversationId: string) => {
    setLoading(true);
    try {
      const result = await chatService.getConversation(conversationId);
      setCurrentConversation(result.conversation);
      setMessages(result.messages);
      socketService.loadConversation(conversationId);
    } catch (error) {
      setError("Failed to load conversation");
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (content: string) => {
    if (!currentConversation) {
      return;
    }
    setLoading(true);
    try {
      const result = await chatService.sendMessage(currentConversation.id, content);
      setMessages((prev) => [...prev, result.userMessage, result.assistantMessage]);
    } catch (error) {
      setError("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const editMessage = async (messageId: string, content: string) => {
    try {
      const result = await chatService.editMessage(messageId, content);
      setMessages((prev) =>
        prev.map((message) => (message.id === messageId ? result.message : message))
      );
    } catch (error) {
      setError("Failed to edit message");
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      await chatService.deleteMessage(messageId);
      setMessages((prev) => prev.filter((message) => message.id !== messageId));
    } catch (error) {
      setError("Failed to delete message");
    }
  };

  const updateConversation = async (conversationId: string, updates: Partial<Conversation>) => {
    try {
      const result = await chatService.updateConversation(conversationId, updates);
      setConversations((prev) =>
        prev.map((conversation) =>
          conversation.id === conversationId ? result.conversation : conversation
        )
      );
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(result.conversation);
      }
    } catch (error) {
      setError("Failed to update conversation");
    }
  };

  const deleteConversation = async (conversationId: string) => {
    try {
      await chatService.deleteConversation(conversationId);
      setConversations((prev) => prev.filter((conversation) => conversation.id !== conversationId));
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(null);
        setMessages([]);
      }
    } catch (error) {
      setError("Failed to delete conversation");
    }
  };

  const searchConversations = async (query: string) => {
    try {
      const result = await chatService.searchConversations(query);
      setConversations(result.conversations);
    } catch (error) {
      setError("Failed to search conversations");
    }
  };

  const value = useMemo(
    () => ({
      conversations,
      currentConversation,
      messages,
      loading,
      error,
      startConversation,
      loadConversation,
      sendMessage,
      editMessage,
      deleteMessage,
      updateConversation,
      deleteConversation,
      searchConversations
    }),
    [conversations, currentConversation, messages, loading, error]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within ChatProvider");
  }
  return context;
};
