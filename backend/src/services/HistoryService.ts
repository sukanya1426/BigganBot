import { Op } from "sequelize";
import PDFDocument from "pdfkit";
import { Conversation, Message } from "../models";
import { HttpError } from "../utils/helpers";
import { logger } from "../utils/logger";

export class HistoryService {
  async getUserConversations(
    userId: string,
    filters: {
      page?: number;
      limit?: number;
      sort?: "recent" | "oldest" | "title";
      archived?: boolean;
    }
  ) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const order =
      filters.sort === "title"
        ? [["title", "ASC"]]
        : [["createdAt", filters.sort === "oldest" ? "ASC" : "DESC"]];

    const where: Record<string, unknown> = { userId };
    if (typeof filters.archived === "boolean") {
      where.isArchived = filters.archived;
    }

    const { rows, count } = await Conversation.findAndCountAll({
      where,
      order,
      limit,
      offset
    });

    return {
      conversations: rows,
      pageInfo: {
        page,
        limit,
        totalCount: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  async getConversationById(conversationId: string, userId: string) {
    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }
    return conversation;
  }

  async updateConversation(
    conversationId: string,
    userId: string,
    updates: { title?: string; isArchived?: boolean }
  ) {
    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }

    await conversation.update({
      title: updates.title ?? conversation.title,
      isArchived: updates.isArchived ?? conversation.isArchived,
      updatedAt: new Date()
    });

    logger.info("conversation_updated", { userId, conversationId });
    return conversation;
  }

  async deleteConversation(conversationId: string, userId: string) {
    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }

    await Conversation.destroy({ where: { id: conversationId } });
    logger.info("conversation_deleted", { userId, conversationId });
  }

  async searchConversations(
    userId: string,
    query: string,
    filters?: { dateFrom?: Date; dateTo?: Date }
  ) {
    const conversationWhere: Record<string, unknown> = {
      userId,
      title: { [Op.iLike]: `%${query}%` }
    };

    const messageWhere: Record<string, unknown> = {
      userId,
      content: { [Op.iLike]: `%${query}%` }
    };

    if (filters?.dateFrom || filters?.dateTo) {
      const range: Record<string, Date> = {};
      if (filters.dateFrom) {
        range[Op.gte] = filters.dateFrom;
      }
      if (filters.dateTo) {
        range[Op.lte] = filters.dateTo;
      }
      conversationWhere.createdAt = range;
      messageWhere.createdAt = range;
    }

    const conversations = await Conversation.findAll({ where: conversationWhere });
    const messages = await Message.findAll({ where: messageWhere });

    return { conversations, messages };
  }

  async exportConversation(
    conversationId: string,
    userId: string,
    format: "json" | "markdown" | "pdf"
  ) {
    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }

    const messages = await Message.findAll({
      where: { conversationId },
      order: [["createdAt", "ASC"]]
    });

    if (format === "json") {
      return JSON.stringify({ conversation, messages }, null, 2);
    }

    if (format === "markdown") {
      const lines = [
        `# Conversation: ${conversation.title || conversation.id}`,
        "",
        "## Messages",
        ""
      ];
      messages.forEach((message) => {
        lines.push(`- **${message.role}**: ${message.content}`);
      });
      return lines.join("\n");
    }

    const doc = new PDFDocument();
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => undefined);

    doc.fontSize(18).text(`Conversation: ${conversation.title || conversation.id}`);
    doc.moveDown();
    messages.forEach((message) => {
      doc.fontSize(12).text(`${message.role.toUpperCase()}: ${message.content}`);
      doc.moveDown(0.5);
    });
    doc.end();

    return await new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
    });
  }

  async getConversationSummary(conversationId: string, userId: string) {
    const conversation = await Conversation.findOne({
      where: { id: conversationId, userId }
    });
    if (!conversation) {
      throw new HttpError("Conversation not found", 404, "CONVERSATION_NOT_FOUND");
    }

    const messages = await Message.findAll({
      where: { conversationId },
      order: [["createdAt", "ASC"]],
      limit: 6
    });

    const summary = messages.map((message) => message.content).join(" ");
    return summary.slice(0, 280);
  }
}
