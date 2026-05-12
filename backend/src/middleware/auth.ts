import { NextFunction, Request, Response } from "express";
import { AuthService } from "../services/AuthService";
import { HttpError } from "../utils/helpers";

const authService = new AuthService();

const getTokenFromHeader = (req: Request) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7);
};

export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const token = getTokenFromHeader(req);
    if (!token) {
      throw new HttpError("Missing authorization token", 401, "AUTH_MISSING");
    }
    const user = await authService.validateToken(token);
    if (!user) {
      throw new HttpError("Invalid or expired token", 401, "AUTH_INVALID");
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const token = getTokenFromHeader(req);
    if (!token) {
      return next();
    }
    const user = await authService.validateToken(token);
    if (user) {
      req.user = user;
    }
    next();
  } catch (error) {
    next(error);
  }
};
