import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { User } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const decodeJwt = (token: string) => {
  const payload = token.split(".")[1];
  if (!payload) {
    return null;
  }
  try {
    return JSON.parse(atob(payload));
  } catch (error) {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("auth");
    if (stored) {
      const parsed = JSON.parse(stored) as { user: User; token: string };
      setUser(parsed.user);
      setToken(parsed.token);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }
    const payload = decodeJwt(token);
    if (payload?.exp) {
      const expiresAt = payload.exp * 1000 - Date.now();
      if (expiresAt <= 0) {
        logout();
        return;
      }
      const timer = setTimeout(() => logout(), expiresAt);
      return () => clearTimeout(timer);
    }
  }, [token]);

  const persistAuth = (nextToken: string, nextUser: User) => {
    localStorage.setItem("auth", JSON.stringify({ token: nextToken, user: nextUser }));
    localStorage.setItem("token", nextToken);
    setUser(nextUser);
    setToken(nextToken);
  };

  const clearAuth = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  const login = async (email: string, password: string) => {
    const result = await authService.login(email, password);
    persistAuth(result.token, result.user);
  };

  const register = async (
    email: string,
    username: string,
    password: string,
    fullName: string
  ) => {
    const result = await authService.register(email, username, password, fullName);
    persistAuth(result.token, result.user);
  };

  const logout = () => {
    authService.logout().catch(() => undefined);
    clearAuth();
  };

  const forgotPassword = async (email: string) => {
    await authService.forgotPassword(email);
  };

  const resetPassword = async (tokenValue: string, newPassword: string) => {
    await authService.resetPassword(tokenValue, newPassword);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      forgotPassword,
      resetPassword
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
