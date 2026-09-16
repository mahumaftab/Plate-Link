// HTTP layer for auth. Thin: reads the (already validated) body, calls the
// service, sets cookies, sends the response. No business logic here.
import type { Request, Response } from "express";
import * as authService from "./auth.service";
import { SESSION_COOKIE_NAME, deleteSession, sessionCookieOptions } from "./session";
import type { SignupInput, LoginInput } from "./auth.schemas";

export async function signup(req: Request, res: Response): Promise<void> {
  // Safe to cast: validateBody(signupSchema) already ran on this route.
  const input = req.body as SignupInput;
  const { user, sessionToken } = await authService.signup(input);

  res.cookie(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions());
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = req.body as LoginInput;
  const { user, sessionToken } = await authService.login(input);

  res.cookie(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions());
  res.status(200).json({ user });
}

export async function logout(req: Request, res: Response): Promise<void> {
  // requireAuth guarantees req.session exists on this route.
  if (req.session) {
    await deleteSession(req.session.id);
  }

  res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions());
  res.status(204).send();
}

export function me(req: Request, res: Response): void {
  // requireAuth guarantees req.user exists on this route.
  res.status(200).json({ user: req.user });
}
