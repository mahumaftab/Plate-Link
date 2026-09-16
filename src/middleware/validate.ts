// Validates req.body against a Zod schema before the handler runs.
// On success, req.body is replaced with the parsed (and normalized) value,
// e.g. emails come out trimmed and lowercased.
// On failure, a 400 with the list of problems is sent via the error handler.
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../utils/AppError";

export function validateBody(schema: z.ZodType): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // z.flattenError gives { fieldErrors: { email: [...] }, formErrors: [...] }
      next(new AppError(400, "Validation failed", z.flattenError(result.error)));
      return;
    }

    req.body = result.data;
    next();
  };
}

// Same idea for URL params like /vehicles/:id.
// req.params is read-only in Express 5, so we only check it here and the
// handler reads req.params directly.
export function validateParams(schema: z.ZodType): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      next(new AppError(400, "Validation failed", z.flattenError(result.error)));
      return;
    }

    next();
  };
}
