import { Router } from "express";
import Joi from "joi";
import { authMiddleware } from "../middleware/auth";
import { validateQuery } from "../middleware/validation";
import { HistoryService } from "../services/HistoryService";

const router = Router();
const historyService = new HistoryService();

const searchQuerySchema = Joi.object({
  q: Joi.string().min(1).required(),
  dateFrom: Joi.date().optional(),
  dateTo: Joi.date().optional()
});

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

export default router;
