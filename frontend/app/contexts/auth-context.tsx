"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { User } from "@/types/api";
import { api } from "@/lib/api";
import { useMutate } from "@/hooks/useMutate";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  const { mutate, isLoading: logoutLoading } = useMutate<unknown>();

  const logout = async () => {
    await mutate(() => api.delete("/auth/logout"), {
      onSuccess: () => {
        setUser(null);
        localStorage.removeItem("user");
      },
      successMessage: "Logged out successfully",
      errorMessage: "Logout failed. Please try again.",
    });
  };

  const login = (user: User) => {
    setUser(user);
    localStorage.setItem("user", JSON.stringify(user));
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        isLoading: logoutLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
