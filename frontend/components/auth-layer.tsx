"use client";

import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api";
import { User } from "@/types/api";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthLayer() {
  const { isAuthenticated, login } = useAuth();
  const router = useRouter();
  const url = usePathname();

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const response = await api.get<User>("/auth/verify");

        if (response.success) {
          const user = response.data;
          login(user);
          if (url === "/login" && user.role === "admin") router.push("/users");
          else if (url === "/login") router.push("/profile");
        } else {
          router.push("/login");
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
      }
    };

    if (!isAuthenticated) {
      verifyAuth();
    }
  }, [isAuthenticated, login, router, url]);

  return null;
}
