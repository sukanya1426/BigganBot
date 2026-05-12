import crypto from "crypto";
import { Op } from "sequelize";
import { env } from "../config/environment";
import { PasswordReset, Session, User } from "../models";
import {
  comparePassword,
  generateRefreshToken,
  generateToken,
  hashPassword,
  HttpError,
  verifyToken
} from "../utils/helpers";
import { logger } from "../utils/logger";
import { toSafeUser } from "../utils/user";
import { validateEmail, validatePassword } from "../utils/validators";

const parseExpiryToMs = (value: string): number => {
  const match = value.match(/^(\d+)([smhd])$/);
  if (!match) {
    return 15 * 60 * 1000;
  }
  const amount = Number(match[1]);
  const unit = match[2];
  const multiplier: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };
  return amount * (multiplier[unit] || 60 * 1000);
};

export class AuthService {
  async register(
    email: string,
    username: string,
    password: string,
    fullName?: string
  ) {
    if (!validateEmail(email)) {
      throw new HttpError("Invalid email format", 400, "INVALID_EMAIL");
    }
    if (!validatePassword(password)) {
      throw new HttpError("Password does not meet requirements", 400, "WEAK_PASSWORD");
    }

    const existing = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }]
      }
    });

    if (existing) {
      throw new HttpError("Email or username already exists", 409, "DUPLICATE_USER");
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      email,
      username,
      passwordHash,
      fullName: fullName || null
    });

    const token = generateToken(user.id);
    const expiresAt = new Date(Date.now() + parseExpiryToMs(env.jwtExpiry));

    await Session.create({
      userId: user.id,
      token,
      expiresAt,
      createdAt: new Date()
    });

    logger.info("auth_register", { userId: user.id });

    return { user: toSafeUser(user), token, expiresIn: env.jwtExpiry };
  }

  async login(email: string, password: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new HttpError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }
    if (!user.isActive) {
      throw new HttpError("Account is disabled", 403, "ACCOUNT_DISABLED");
    }

    const match = await comparePassword(password, user.passwordHash);
    if (!match) {
      logger.warn("auth_login_failed", { userId: user.id });
      throw new HttpError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    const token = generateToken(user.id);
    const expiresAt = new Date(Date.now() + parseExpiryToMs(env.jwtExpiry));

    await Session.create({
      userId: user.id,
      token,
      expiresAt,
      createdAt: new Date()
    });

    await user.update({ lastLogin: new Date() });

    logger.info("auth_login", { userId: user.id });

    return { user: toSafeUser(user), token, expiresIn: env.jwtExpiry };
  }

  async logout(userId: string, token: string) {
    await Session.destroy({ where: { userId, token } });
    logger.info("auth_logout", { userId });
    return { message: "Logged out successfully" };
  }

  async refreshToken(oldToken: string) {
    const session = await Session.findOne({ where: { token: oldToken } });
    if (!session) {
      throw new HttpError("Session not found", 401, "SESSION_NOT_FOUND");
    }

    try {
      verifyToken(oldToken);
    } catch (error) {
      throw new HttpError("Token invalid or expired", 401, "TOKEN_INVALID");
    }

    const newToken = generateToken(session.userId);
    const expiresAt = new Date(Date.now() + parseExpiryToMs(env.jwtExpiry));

    await session.update({ token: newToken, expiresAt });

    return { token: newToken, expiresIn: env.jwtExpiry };
  }

  async validateToken(token: string) {
    try {
      const payload = verifyToken(token);
      const session = await Session.findOne({ where: { token } });
      if (!session || session.expiresAt < new Date()) {
        return null;
      }
      const user = await User.findByPk(payload.sub);
      return user || null;
    } catch (error) {
      return null;
    }
  }

  async forgotPassword(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return { message: "Reset link sent to email" };
    }

    const token = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await PasswordReset.create({
      userId: user.id,
      token,
      expiresAt,
      createdAt: new Date()
    });

    logger.info("auth_forgot_password", { userId: user.id });
    return { message: "Reset link sent to email" };
  }

  async resetPassword(resetToken: string, newPassword: string) {
    if (!validatePassword(newPassword)) {
      throw new HttpError("Password does not meet requirements", 400, "WEAK_PASSWORD");
    }

    const reset = await PasswordReset.findOne({ where: { token: resetToken } });
    if (!reset || reset.expiresAt < new Date()) {
      throw new HttpError("Reset token invalid or expired", 401, "RESET_INVALID");
    }

    const user = await User.findByPk(reset.userId);
    if (!user) {
      throw new HttpError("User not found", 404, "USER_NOT_FOUND");
    }

    const passwordHash = await hashPassword(newPassword);
    await user.update({ passwordHash });
    await PasswordReset.destroy({ where: { userId: user.id } });

    logger.info("auth_reset_password", { userId: user.id });

    return { message: "Password reset successfully" };
  }

  async generateRefreshToken(userId: string) {
    return generateRefreshToken(userId);
  }
}
