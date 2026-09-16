
import { z } from "zod";

const emailField = z.string().trim().toLowerCase().email().max(254);

export const signupSchema = z.object({
  email: emailField,
  
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const loginSchema = z.object({
  email: emailField,
  
  password: z.string().min(1, "Password is required").max(128),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
