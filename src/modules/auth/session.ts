// Everything about sessions: creating them, hashing the cookie token,
// and the cookie options. Only this file and requireAuth know how
// sessions work under the hood.
import { createHash, randomBytes } from "node:crypto";
import type { CookieOptions } from "express";
import { prisma } from "../../lib/prisma";
import { env, isProduction } from "../../config/env";

export const SESSION_COOKIE_NAME = "sessionId";

const SESSION_TTL_MS = env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

// The cookie value is random; the database stores only its hash.
// SHA-256 is enough here (unlike passwords) because the token is already
// 256 bits of randomness, so it cannot be guessed or brute-forced.
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Creates a session row and returns the raw token to put in the cookie.
export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");

  await prisma.session.create({
    data: {
      tokenHash: hashSessionToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });

  return token;
}

export async function deleteSession(sessionId: string): Promise<void> {
  // deleteMany does not throw if the row is already gone (e.g. double logout)
  await prisma.session.deleteMany({ where: { id: sessionId } });
}

export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true, // JavaScript in the browser cannot read it
    sameSite: "lax", // not sent on cross-site POSTs -> basic CSRF protection
    secure: isProduction, // HTTPS only in production
    path: "/",
    maxAge: SESSION_TTL_MS,
  };
}

// Options for clearing the session cookie. Omits maxAge so the browser deletes it immediately.
export function clearSessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
  };
}
