import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email format").max(100),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email format").max(100),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export type LoginRequestDTO = z.infer<typeof loginSchema>;
export type RegisterRequestDTO = z.infer<typeof registerSchema>;
