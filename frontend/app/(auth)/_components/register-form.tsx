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
import { registerSchema } from "../schema";
import { useMutate } from "@/hooks/use-mutate";
import { User } from "@/types/api";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { useAuth } from "@/contexts/auth-context";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";

export function RegisterForm() {
  const { mutate, isLoading, error } = useMutate<User>();
  const router = useRouter();
  const { login } = useAuth();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      birthDate: undefined,
      password: "",
      confirmPassword: "",
      address: "",
    },
  });

  async function onSubmit(data: z.infer<typeof registerSchema>) {
    try {
      await mutate(
        () =>
          api.post<User>("/auth/register", {
            name: data.name,
            email: data.email,
            phone: data.phone,
            birthDate: data.birthDate,
            password: data.password,
            address: data.address,
          }),
        {
          onSuccess: (res) => {
            login(res.data);
            router.push("/profile");
          },
          onError: (err) => {
            console.error("Registration failed:", err);
          },
          successMessage: "Registration successful! Welcome.",
          errorMessage: "Registration failed. Please check your information.",
        }
      );
    } catch (err: unknown) {
      console.error(err);
    }
  }

  return (
    <div className="w-full max-w-md sm:max-w-1xl lg:max-w-2xl mx-auto px-4 sm:px-0">
      <Card className="w-full shadow-lg">
        <CardContent className="pb-6 sm:pb-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-2 sm:space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-primary">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2 lg:col-span-1">
                          <FormLabel className="text-sm ">
                            Full Name *
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="John Doe"
                              {...field}
                              className="text-sm "
                            />
                          </FormControl>
                          <FormMessage className="text-xs sm:text-sm" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2 lg:col-span-1">
                          <FormLabel className="text-sm ">
                            Email Address *
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="you@example.com"
                              {...field}
                              className="text-sm "
                            />
                          </FormControl>
                          <FormMessage className="text-xs sm:text-sm" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-1">
                          <FormLabel className="text-sm ">
                            Phone Number
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="tel"
                              placeholder="1234567890"
                              {...field}
                              className=" text-sm "
                            />
                          </FormControl>
                          <FormMessage className="text-xs sm:text-sm" />
                        </FormItem>
                      )}
                    />

                    {/* Birth Date */}
                    <FormField
                      control={form.control}
                      name="birthDate"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-1">
                          <FormLabel className="text-sm ">
                            Date of Birth
                          </FormLabel>
                          <FormControl>
                            <DatePicker
                              value={field.value}
                              onChange={(date) => field.onChange(date)}
                            />
                          </FormControl>
                          <FormMessage className="text-xs sm:text-sm" />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Address - Full width */}
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm ">Address</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="123 Main St, City, State 12345"
                            {...field}
                            className=" text-sm  resize-none"
                          />
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Password Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* Password */}
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm ">Password *</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="At least 8 characters"
                            {...field}
                            className="text-sm "
                          />
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />

                  {/* Confirm Password */}
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm ">
                          Confirm Password *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Confirm your password"
                            {...field}
                            className="text-sm "
                          />
                        </FormControl>
                        <FormMessage className="text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Submit Section */}
                <div className="space-y-2 pt-2 sm:pt-4">
                  {/* Error Message */}
                  {error && (
                    <div className="text-red-500 text-sm  p-3 sm:p-4 bg-red-50 rounded-lg border border-red-200">
                      {error}
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full  text-base  font-semibold cursor-pointer"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <Spinner />
                        Creating Your Account...
                      </span>
                    ) : (
                      "Create Account"
                    )}
                  </Button>

                  {/* Login Link */}
                  <div className="text-center pt-2">
                    <p className="text-sm  text-gray-600">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => router.push("/login")}
                        className="font-semibold text-primary hover:text-primary/80 hover:underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
                      >
                        Sign in here
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
