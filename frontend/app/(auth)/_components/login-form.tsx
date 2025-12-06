"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { loginSchema } from "../schema";
import { useMutate } from "@/hooks/useMutate";
import { ApiResponse, User } from "@/types/api";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { useState } from "react";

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
            console.log("Login successful:", apiResponse.data);
            login({
              user: apiResponse.data,
            });
            router.push("/users");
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="you@example.com" {...field} />
              </FormControl>
              <FormDescription>
                This is your public display name.
              </FormDescription>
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
                <Input type="password" placeholder="Your password" {...field} />
              </FormControl>
              <FormDescription>
                This is your public display name.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      {error && (
        <div className="mt-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
    </Form>
  );
}
