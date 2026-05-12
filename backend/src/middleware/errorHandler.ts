import { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/helpers";
import { logger } from "../utils/logger";

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const httpError = error instanceof HttpError ? error : null;
  const status = httpError ? httpError.statusCode : 500;
  const code = httpError ? httpError.code : "SERVER_ERROR";
  const message = httpError ? httpError.message : "Unexpected server error";

  logger.error("request_error", {
    status,
    code,
    message,
    stack: error.stack
  });

  res.status(status).json({ error: message, code });
};
