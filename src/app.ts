// Builds the Express app: global middleware, routes, error handling.
// Kept separate from server.ts so the app can be created without
// listening on a port (useful for tests later).
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { authRouter } from "./modules/auth/auth.routes";
import { vehicleRouter } from "./modules/vehicle/vehicle.routes";
import { notFound, errorHandler } from "./middleware/errorHandler";

export function createApp(): express.Express {
  const app = express();

  app.use(helmet()); // sensible security headers
  app.use(express.json({ limit: "10kb" })); // request bodies are tiny; cap them
  app.use(cookieParser());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/vehicles", vehicleRouter);

  // Order matters: 404 for unknown routes, then the error handler last.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
