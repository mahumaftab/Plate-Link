// Reads and validates environment variables ONCE at startup.
// If something required is missing or malformed, the app refuses to start
// with a clear message instead of failing mysteriously later.
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // z.coerce turns the string "3000" from .env into the number 3000
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(7),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;

// Handy flag used for cookie settings etc.
export const isProduction = env.NODE_ENV === "production";
