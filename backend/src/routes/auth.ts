import { Router } from "express";
import Joi from "joi";
import { AuthService } from "../services/AuthService";
import { authMiddleware } from "../middleware/auth";
import { validateBody } from "../middleware/validation";

const router = Router();
const authService = new AuthService();

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string().min(3).max(100).required(),
  password: Joi.string().min(8).required(),
  fullName: Joi.string().max(255).allow("")
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

const refreshSchema = Joi.object({
  token: Joi.string().required()
});

const forgotSchema = Joi.object({
  email: Joi.string().email().required()
});

const resetSchema = Joi.object({
  resetToken: Joi.string().required(),
  newPassword: Joi.string().min(8).required()
});

router.post("/register", validateBody(registerSchema), async (req, res, next) => {
  try {
    const { email, username, password, fullName } = req.body;
    const result = await authService.register(email, username, password, fullName);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/logout", authMiddleware, async (req, res, next) => {
  try {
    const token = req.headers.authorization?.slice(7) || "";
    const result = await authService.logout(req.user?.id || "", token);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/refresh", validateBody(refreshSchema), async (req, res, next) => {
  try {
    const result = await authService.refreshToken(req.body.token);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/forgot-password",
  validateBody(forgotSchema),
  async (req, res, next) => {
    try {
      const result = await authService.forgotPassword(req.body.email);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/reset-password",
  validateBody(resetSchema),
  async (req, res, next) => {
    try {
      const result = await authService.resetPassword(
        req.body.resetToken,
        req.body.newPassword
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
