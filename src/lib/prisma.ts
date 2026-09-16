// Single shared PrismaClient for the whole app.
// Prisma 7 talks to PostgreSQL through a "driver adapter" (node-postgres here).
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { env } from "../config/env";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
