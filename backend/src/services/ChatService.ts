import { Op } from "sequelize";
import { Conversation, Message } from "../models";
import { HttpError } from "../utils/helpers";
import { logger } from "../utils/logger";
import { LLMService } from "./LLMService";

export class ChatService {
  private llmService: LLMService;

  constructor() {
    this.llmService = new LLMService();
  }

  async startConversation(userId: string, title?: string) {
    const conversation = await Conversation.create({
      userId,
      title: title || null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    logger.info("conversation_created", { userId, conversationId: conversation.id });
    return conversation;
  }

  async sendMessage(
    userId: string,
    conversationId: string,
    userMessage: string
  ) {
    if (!userMessage || userMessage.length < 1 || userMessage.length > 4000) {
      throw new HttpError("Message must be 1-4000 characters", 400, "INVALID_MESSAGE");
    }

    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }

    const rateLimit = await this.checkRateLimit(userId);
    if (rateLimit.remaining <= 0) {
      throw new HttpError("Daily message limit reached", 429, "RATE_LIMITED");
    }

    const userMsg = await Message.create({
      conversationId,
      userId,
      role: "user",
      content: userMessage,
      createdAt: new Date()
    });

    const history = await Message.findAll({
      where: { conversationId },
      order: [["createdAt", "DESC"]],
      limit: 10
    });

    const conversationHistory = history
      .reverse()
      .map((message) => ({ role: message.role, content: message.content }));

    const { response, tokensUsed } = await this.llmService.generateResponse(
      userMessage,
      conversationHistory,
      userId
    );

    const assistantMsg = await Message.create({
      conversationId,
      userId,
      role: "assistant",
      content: response,
      tokensUsed,
      createdAt: new Date()
    });

    await conversation.update({ updatedAt: new Date() });

    logger.info("message_sent", { userId, conversationId, messageId: userMsg.id });

    return { userMsg, assistantMsg };
  }

  async getConversationMessages(
    conversationId: string,
    userId: string,
    page = 1,
    limit = 50
  ) {
    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }

    const offset = (page - 1) * limit;
    const { rows, count } = await Message.findAndCountAll({
      where: { conversationId },
      order: [["createdAt", "DESC"]],
      limit,
      offset
    });

    return {
      messages: rows,
      pageInfo: {
        page,
        limit,
        totalCount: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  async editMessage(messageId: string, userId: string, newContent: string) {
    if (!newContent || newContent.length < 1 || newContent.length > 4000) {
      throw new HttpError("Message must be 1-4000 characters", 400, "INVALID_MESSAGE");
    }

    const message = await Message.findOne({ where: { id: messageId, userId } });
    if (!message) {
      throw new HttpError("Message not found", 404, "MESSAGE_NOT_FOUND");
    }
    if (message.role !== "user") {
      throw new HttpError("Only user messages can be edited", 403, "FORBIDDEN");
    }

    await message.update({
      content: newContent,
      isEdited: true,
      editedAt: new Date()
    });

    logger.info("message_edited", { userId, messageId });

    return message;
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await Message.findOne({ where: { id: messageId, userId } });
    if (!message) {
      throw new HttpError("Message not found", 404, "MESSAGE_NOT_FOUND");
    }

    await Message.destroy({ where: { id: messageId } });

    logger.info("message_deleted", { userId, messageId });
  }

  async checkRateLimit(userId: string) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const count = await Message.count({
      where: {
        userId,
        role: "user",
        createdAt: {
          [Op.gte]: since
        }
      }
    });

    const remaining = Math.max(0, 100 - count);
    return {
      remaining,
      resetAt: new Date(since.getTime() + 24 * 60 * 60 * 1000)
    };
  }
}
