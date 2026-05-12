import http from "http";
import { Server } from "socket.io";
import { env } from "../config/environment";
import { AuthService } from "../services/AuthService";
import { ChatService } from "../services/ChatService";
import { logger } from "../utils/logger";

export const createSocketServer = (server: http.Server) => {
  const io = new Server(server, {
    cors: {
      origin: env.corsOrigin,
      credentials: true
    }
  });

  const authService = new AuthService();
  const chatService = new ChatService();

  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.query?.token as string | undefined);

    if (!token) {
      return next(new Error("Unauthorized"));
    }

    const user = await authService.validateToken(token);
    if (!user) {
      return next(new Error("Unauthorized"));
    }

    socket.data.user = user;
    return next();
  });

  io.on("connection", (socket) => {
    const user = socket.data.user;
    if (!user) {
      return;
    }

    socket.join(`user_${user.id}`);
    socket.emit("user_connected", { userId: user.id });

    socket.on("load_conversation", async (data) => {
      try {
        const messages = await chatService.getConversationMessages(
          data.conversationId,
          user.id,
          1,
          50
        );
        socket.join(`conversation_${data.conversationId}`);
        socket.emit("conversation_loaded", { messages: messages.messages });
      } catch (error) {
        socket.emit("error", { message: "Failed to load conversation" });
      }
    });

    socket.on("send_message", async (data) => {
      try {
        io.to(`conversation_${data.conversationId}`).emit("user_typing", {
          userId: user.id,
          isTyping: true
        });

        const result = await chatService.sendMessage(
          user.id,
          data.conversationId,
          data.content
        );

        io.to(`conversation_${data.conversationId}`).emit("assistant_response", {
          messageId: result.assistantMsg.id,
          content: result.assistantMsg.content,
          tokens_used: result.assistantMsg.tokensUsed
        });

        io.to(`conversation_${data.conversationId}`).emit("user_typing", {
          userId: user.id,
          isTyping: false
        });
      } catch (error) {
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("user_typing", (data) => {
      io.to(`conversation_${data.conversationId}`).emit("user_typing", {
        userId: user.id,
        isTyping: data.isTyping
      });
    });

    socket.on("disconnect", () => {
      logger.info("socket_disconnected", { userId: user.id });
    });
  });

  return io;
};
