import { z } from "zod";

export const loginSchema = z.object({
  email: z.string({ error: "Email is required" }).trim().email({ message: "Enter a valid email address" }),
  password: z.string({ error: "Password is required" }).trim().min(6, { message: "Password must be at least 6 characters long" }),
});

export type LoginSchema = z.infer<typeof loginSchema>;
export type LoginFormValues = z.input<typeof loginSchema>;
