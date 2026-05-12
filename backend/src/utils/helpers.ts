import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/environment";

const SALT_ROUNDS = 10;

export class HttpError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 500, code = "SERVER_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
  plain: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(plain, hash);
};

export const generateToken = (userId: string): string => {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.jwtExpiry });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ sub: userId, type: "refresh" }, env.jwtSecret, {
    expiresIn: env.refreshTokenExpiry
  });
};

export const verifyToken = (token: string): { sub: string; type?: string } => {
  return jwt.verify(token, env.jwtSecret) as { sub: string; type?: string };
};

