// Central error handling. Every thrown error or next(err) call ends up here.
// Express 5 automatically forwards rejected promises from async handlers.
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { isProduction } from "../config/env";

// For routes that do not exist. Registered after all real routes.
export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, `Route not found: ${req.method} ${req.path}`));
}

// Express recognises an error handler by its 4 parameters, so `_next`
// must stay even though it is unused.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Expected errors: send exactly what we decided (400, 401, 409, ...).
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { message: err.message, ...(err.details !== undefined && { details: err.details }) },
    });
    return;
  }

  // express.json() throws this when the body is not valid JSON.
  if (isBodyParseError(err)) {
    res.status(400).json({ error: { message: "Malformed JSON body" } });
    return;
  }

  // Anything else is a bug. Log it for us, hide details from the client.
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: { message: isProduction ? "Internal server error" : String(err) },
  });
}

function isBodyParseError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type: unknown }).type === "entity.parse.failed"
  );
}
