import api from "./api";
import { User } from "../types";

export const authService = {
  async register(email: string, username: string, password: string, fullName: string) {
    const response = await api.post("/auth/register", {
      email,
      username,
      password,
      fullName
    });
    return response.data as { token: string; user: User; expiresIn: string };
  },

  async login(email: string, password: string) {
    const response = await api.post("/auth/login", { email, password });
    return response.data as { token: string; user: User; expiresIn: string };
  },

  async logout() {
    await api.post("/auth/logout");
  },

  async refreshToken(token: string) {
    const response = await api.post("/auth/refresh", { token });
    return response.data as { token: string; expiresIn: string };
  },

  async forgotPassword(email: string) {
    await api.post("/auth/forgot-password", { email });
  },

  async resetPassword(resetToken: string, newPassword: string) {
    await api.post("/auth/reset-password", { resetToken, newPassword });
  }
};
