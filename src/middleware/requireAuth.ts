// Protects a route. Reads the session cookie, looks the session up in the
// database, and attaches req.user / req.session for the handler.
// Any problem (no cookie, unknown session, expired) -> 401.
import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/AppError";
import {
  SESSION_COOKIE_NAME,
  hashSessionToken,
  deleteSession,
  clearSessionCookieOptions,
} from "../modules/auth/session";

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  // cookie-parser gives us req.cookies as a plain object of strings.
  const token: unknown = req.cookies?.[SESSION_COOKIE_NAME];

  if (typeof token !== "string" || token.length === 0) {
    throw new AppError(401, "Not authenticated");
  }

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: { select: { id: true, email: true, createdAt: true } } },
  });

  if (!session) {
    res.clearCookie(SESSION_COOKIE_NAME, clearSessionCookieOptions());
    throw new AppError(401, "Not authenticated");
  }

  if (session.expiresAt < new Date()) {
    // Clean up the stale row so the table does not fill with dead sessions.
    await deleteSession(session.id);
    res.clearCookie(SESSION_COOKIE_NAME, clearSessionCookieOptions());
    throw new AppError(401, "Session expired");
  }

  req.user = session.user;
  req.session = { id: session.id };
  next();
}
