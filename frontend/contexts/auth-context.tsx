"use client";

import { useMutate } from "@/hooks/use-mutate";
import { api } from "@/lib/api";
import { User } from "@/types/api";
import { useRouter } from "next/navigation";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  const login = (data: User) => {
    setUser(data);
  };

  const { mutate } = useMutate();
  const logout = async () => {
    await mutate(() => api.post("/auth/logout"), {
      showSuccessToast: false,
      showErrorToast: false,
      onSuccess: () => {
        setUser(null);
        router.push("/login");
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
