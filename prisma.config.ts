// Prisma CLI configuration (used by `prisma migrate`, `prisma generate`, etc).
// The CLI does not load .env on its own, so we load it here.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
    // `prisma migrate dev` replays migrations in a throwaway "shadow" database.
    // The local `prisma dev` server needs a separate instance for that (it
    // prints one on a second port). Optional: a normal PostgreSQL server
    // creates the shadow database by itself.
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"],
  },
});
