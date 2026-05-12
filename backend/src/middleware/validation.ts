import { NextFunction, Request, Response } from "express";
import { ObjectSchema } from "joi";
import { HttpError } from "../utils/helpers";

export const validateBody = (schema: ObjectSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    if (error) {
      return next(
        new HttpError(error.details.map((detail) => detail.message).join(", "), 400, "VALIDATION_ERROR")
      );
    }
    req.body = value;
    return next();
  };
};

export const validateQuery = (schema: ObjectSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });
    if (error) {
      return next(
        new HttpError(error.details.map((detail) => detail.message).join(", "), 400, "VALIDATION_ERROR")
      );
    }
    req.query = value;
    return next();
  };
};
