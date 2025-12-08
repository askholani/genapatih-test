"use client";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldGroup, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/contexts/auth-context";
import z from "zod";
import { useMutate } from "@/hooks/use-mutate";
import { api } from "@/lib/api";
import { User } from "@/types/api";
import { profileSchema } from "../../schame";
import { Spinner } from "@/components/ui/spinner";

const initialValues = {
  name: "",
  email: "",
  phone: "",
  birthDate: new Date(),
  password: "",
  confirmPassword: "",
  address: "",
};

export function ProfileForm() {
  const { user } = useAuth();
  const { mutate, isLoading } = useMutate();

  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        birthDate: user.birthDate ? new Date(user.birthDate) : new Date(),
        password: "",
        confirmPassword: "",
        address: user.address || "",
      });
    }
  }, [user, form]);

  async function onSubmit(data: z.infer<typeof profileSchema>) {
    try {
      await mutate(
        () =>
          api.put<User>(`/users/${user?.id}`, {
            name: data.name.trim(),
            email: data.email.trim(),
            phone: data.phone.trim(),
            birthDate: data.birthDate,
            password: data.password?.trim(),
            address: data.address?.trim(),
          }),
        {
          successMessage: "Profile updated successfully!",
          errorMessage: "Profile update failed. Please try again.",
        }
      );
    } catch (error) {
      console.error("An unexpected error occurred:", error);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-0">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <FieldSet>
              <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <Field className="col-span-1 md:col-span-1">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your name"
                            {...field}
                            value={field.value || ""}
                            className="text-sm md:text-base"
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />
                </Field>

                <Field className="col-span-1 md:col-span-1">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Email
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="you@example.com"
                            {...field}
                            value={field.value || ""}
                            className="text-sm md:text-base"
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />
                </Field>

                <Field className="col-span-1 md:col-span-1">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Phone
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your phone number"
                            {...field}
                            value={field.value || ""}
                            className="text-sm md:text-base"
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />
                </Field>

                <Field className="col-span-1 md:col-span-1">
                  <FormField
                    control={form.control}
                    name="birthDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Birth Date
                        </FormLabel>
                        <FormControl>
                          <DatePicker
                            value={field.value}
                            onChange={(date) => {
                              field.onChange(date);
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />
                </Field>

                <div className="col-span-1 md:col-span-1 flex flex-col space-y-3 md:space-y-4">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your password"
                            {...field}
                            type="password"
                            className="text-sm md:text-base"
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Confirm Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your confirm password"
                            {...field}
                            type="password"
                            className="text-sm md:text-base"
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>

                <Field className="col-span-1 md:col-span-1">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm md:text-base">
                          Address
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter your address"
                            className="resize-none h-32 md:h-40 text-sm md:text-base"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage className="text-xs md:text-sm" />
                      </FormItem>
                    )}
                  />
                </Field>

                <Field className="col-span-1 md:col-span-2 mt-4 md:mt-6">
                  <div className="flex flex-col sm:flex-row justify-end gap-3 md:gap-4">
                    <Button
                      type="submit"
                      className="w-full sm:w-auto min-w-[120px] md:min-w-[140px] cursor-pointer text-sm md:text-base px-4 py-2 md:px-6 md:py-3"
                      disabled={isLoading}
                    >
                      {isLoading ? <Spinner /> : "Submit"}
                    </Button>
                    <Button
                      disabled={isLoading}
                      variant="outline"
                      type="button"
                      className="w-full sm:w-auto min-w-[120px] md:min-w-[140px] cursor-pointer text-sm md:text-base px-4 py-2 md:px-6 md:py-3"
                    >
                      Cancel
                    </Button>
                  </div>
                </Field>
              </FieldGroup>
            </FieldSet>
          </FieldGroup>
        </form>
      </Form>
    </div>
  );
}
