export interface User {
  id: string;
  email: string;
  username: string;
  fullName?: string | null;
  createdAt?: string;
  lastLogin?: string | null;
  isActive?: boolean;
  profilePictureUrl?: string | null;
}

export interface Conversation {
  id: string;
  title?: string | null;
  summary?: string | null;
  createdAt?: string;
  updatedAt?: string;
  isArchived?: boolean;
  domainTopic?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
  tokensUsed?: number | null;
  isEdited?: boolean;
  editedAt?: string | null;
}

export interface PageInfo {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}
