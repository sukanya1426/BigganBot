import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

const socketUrl = process.env.REACT_APP_SOCKET_URL || "http://localhost:3000";

export const socketService = {
  initialize(token: string) {
    socket = io(socketUrl, {
      autoConnect: false,
      auth: { token }
    });
  },

  connect() {
    socket?.connect();
  },

  disconnect() {
    socket?.disconnect();
  },

  loadConversation(conversationId: string) {
    socket?.emit("load_conversation", { conversationId });
  },

  sendMessage(conversationId: string, content: string) {
    socket?.emit("send_message", { conversationId, content });
  },

  on(event: string, handler: (...args: unknown[]) => void) {
    socket?.on(event, handler);
  },

  emit(event: string, data?: unknown) {
    socket?.emit(event, data);
  },

  isConnected() {
    return Boolean(socket?.connected);
  }
};
