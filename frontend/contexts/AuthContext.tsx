"use client";

import { useMutate } from "@/hooks/useMutate";
import { api } from "@/lib/api";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface User {
  id: string;
  email: string;
  profile?: { fullName: string; phone: string; address: string };
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: { user: User }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  const login = (data: { user: User }) => {
    setUser(data.user);
  };

  const { mutate } = useMutate();
  const logout = async () => {
    await mutate(() => api.post("/auth/logout"), {
      showSuccessToast: false,
      showErrorToast: false,
      onSuccess: () => {
        setUser(null);
      },
    });
  };

  const isAuthenticated = !!user;
  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
