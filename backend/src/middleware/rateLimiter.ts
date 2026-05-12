import rateLimit from "express-rate-limit";
import { env } from "../config/environment";

export const rateLimiter = rateLimit({
  windowMs: env.rateLimitWindow * 60 * 1000,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false
});
