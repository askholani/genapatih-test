import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    phone: z.string().min(10, "Phone number must be at least 10 digits"),
    birthDate: z
      .date()
      .min(new Date("1900-01-01"), "Birth date is too far in the past")
      .max(new Date(), "Birth date cannot be in the future"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .or(z.literal("")),
    confirmPassword: z.string().or(z.literal("")),
    address: z.string().min(3, "Address must be at least 3 characters"),
  })
  .refine(
    (data) => {
      // Only validate password match if password field has a value
      if (data.password || data.confirmPassword) {
        return data.password === data.confirmPassword;
      }
      return true; // If both are empty, validation passes
    },
    {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    }
  );

export { loginSchema, registerSchema };
