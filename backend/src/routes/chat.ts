import { Router } from "express";
import Joi from "joi";
import { authMiddleware } from "../middleware/auth";
import { validateBody, validateQuery } from "../middleware/validation";
import { ChatService } from "../services/ChatService";
import { HistoryService } from "../services/HistoryService";

const router = Router();
const chatService = new ChatService();
const historyService = new HistoryService();

const conversationSchema = Joi.object({
  title: Joi.string().max(255).optional()
});

const messageSchema = Joi.object({
  content: Joi.string().min(1).max(4000).required()
});

const conversationUpdateSchema = Joi.object({
  title: Joi.string().max(255).optional(),
  isArchived: Joi.boolean().optional()
});

const listQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid("recent", "oldest", "title").default("recent"),
  archived: Joi.boolean().optional()
});

const messagesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(50)
});

const searchQuerySchema = Joi.object({
  q: Joi.string().min(1).required(),
  dateFrom: Joi.date().optional(),
  dateTo: Joi.date().optional()
});

router.post(
  "/conversations",
  authMiddleware,
  validateBody(conversationSchema),
  async (req, res, next) => {
    try {
      const conversation = await chatService.startConversation(
        req.user?.id || "",
        req.body.title
      );
      res.status(201).json({
        conversationId: conversation.id,
        title: conversation.title,
        createdAt: conversation.createdAt
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/conversations",
  authMiddleware,
  validateQuery(listQuerySchema),
  async (req, res, next) => {
    try {
      const result = await historyService.getUserConversations(req.user?.id || "", {
        page: Number(req.query.page),
        limit: Number(req.query.limit),
        sort: req.query.sort as "recent" | "oldest" | "title",
        archived: typeof req.query.archived === "boolean" ? req.query.archived : undefined
      });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/conversations/:conversationId",
  authMiddleware,
  async (req, res, next) => {
    try {
      const conversation = await historyService.getConversationById(
        req.params.conversationId,
        req.user?.id || ""
      );
      const messages = await chatService.getConversationMessages(
        req.params.conversationId,
        req.user?.id || "",
        1,
        50
      );
      res.status(200).json({ conversation, messages: messages.messages });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/conversations/:conversationId/messages",
  authMiddleware,
  validateBody(messageSchema),
  async (req, res, next) => {
    try {
      const result = await chatService.sendMessage(
        req.user?.id || "",
        req.params.conversationId,
        req.body.content
      );
      res.status(201).json({
        userMessage: result.userMsg,
        assistantMessage: result.assistantMsg
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/conversations/:conversationId/messages",
  authMiddleware,
  validateQuery(messagesQuerySchema),
  async (req, res, next) => {
    try {
      const result = await chatService.getConversationMessages(
        req.params.conversationId,
        req.user?.id || "",
        Number(req.query.page),
        Number(req.query.limit)
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/messages/:messageId",
  authMiddleware,
  validateBody(messageSchema),
  async (req, res, next) => {
    try {
      const message = await chatService.editMessage(
        req.params.messageId,
        req.user?.id || "",
        req.body.content
      );
      res.status(200).json({ message });
    } catch (error) {
      next(error);
    }
  }
);

router.delete("/messages/:messageId", authMiddleware, async (req, res, next) => {
  try {
    await chatService.deleteMessage(req.params.messageId, req.user?.id || "");
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    next(error);
  }
});

router.put(
  "/conversations/:conversationId",
  authMiddleware,
  validateBody(conversationUpdateSchema),
  async (req, res, next) => {
    try {
      const conversation = await historyService.updateConversation(
        req.params.conversationId,
        req.user?.id || "",
        req.body
      );
      res.status(200).json({ conversation });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/conversations/:conversationId",
  authMiddleware,
  async (req, res, next) => {
    try {
      await historyService.deleteConversation(
        req.params.conversationId,
        req.user?.id || ""
      );
      res.status(200).json({ message: "Conversation deleted" });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/search", authMiddleware, validateQuery(searchQuerySchema), async (req, res, next) => {
  try {
    const result = await historyService.searchConversations(req.user?.id || "", String(req.query.q), {
      dateFrom: req.query.dateFrom ? new Date(String(req.query.dateFrom)) : undefined,
      dateTo: req.query.dateTo ? new Date(String(req.query.dateTo)) : undefined
    });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

router.get(
  "/conversations/:conversationId/export",
  authMiddleware,
  async (req, res, next) => {
    try {
      const format = (req.query.format as "json" | "markdown" | "pdf") || "json";
      const data = await historyService.exportConversation(
        req.params.conversationId,
        req.user?.id || "",
        format
      );

      if (format === "pdf") {
        res.setHeader("Content-Type", "application/pdf");
        res.status(200).send(data);
        return;
      }

      res.status(200).send(data);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
