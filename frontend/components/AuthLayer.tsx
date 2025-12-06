"use client";

import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { User } from "@/types/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthLayer() {
  const { isAuthenticated, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const response = await api.get<User>("/auth/verify");

        if (response.success) {
          login({ user: response.data });
        } else {
          router.push("/login");
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        router.push("/login");
      }
    };

    if (!isAuthenticated) {
      verifyAuth();
    }
  }, [isAuthenticated, login, router]);

  return null;
}
