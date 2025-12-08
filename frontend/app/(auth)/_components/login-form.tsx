"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { loginSchema } from "../schema";
import { useMutate } from "@/hooks/use-mutate";
import { ApiResponse, User } from "@/types/api";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginForm() {
  const { mutate, isLoading } = useMutate<User>();
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: z.infer<typeof loginSchema>) {
    try {
      await mutate(
        () =>
          api.post<User>("/auth/login", {
            email: data.email,
            password: data.password,
          }),
        {
          onSuccess: (apiResponse) => {
            const user = apiResponse.data;
            login(user);
            if (user.role === "admin") {
              router.push("/users");
            } else {
              router.push("/profile");
            }
          },
          onError: (err) => {
            console.error("Login failed:", err);
            if (err instanceof AxiosError && err.response?.data) {
              const data = err.response.data as ApiResponse<unknown>;
              setError(
                (data.message as string) ||
                  "Login failed. Please check credentials."
              );
            } else {
              setError("Login failed. Please check credentials.");
            }
          },
          successMessage: "Login successful! Welcome back.",
          errorMessage: "Login failed. Please check your credentials.",
        }
      );
    } catch (err: unknown) {
      console.error(err);
      setError("Login failed. Please check credentials.");
    }
  }

  return (
    <Form {...form}>
      <Card className="w-full max-w-sm">
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <h3 className="text-lg font-semibold text-primary">
              Login to your account
            </h3>
            <div className="flex flex-col space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Your password"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="d-flex flex-col space-y-2">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full cursor-pointer"
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full cursor-pointer"
                onClick={() => router.push("register")}
              >
                Sign up
              </Button>
            </div>
          </form>
          {error && (
            <div className="mt-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
        </CardContent>
      </Card>
    </Form>
  );
}
