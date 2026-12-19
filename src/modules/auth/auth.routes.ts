// Wires URLs to middleware + controller functions.
import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import { requireAuth } from "../../middleware/requireAuth";
import { authRateLimiter } from "../../middleware/rateLimit";
import { signupSchema, loginSchema } from "./auth.schemas";
import * as authController from "./auth.controller";
import { asyncHandler } from "../../utils/asyncHandler";

export const authRouter = Router();

authRouter.post("/signup", authRateLimiter, validateBody(signupSchema), asyncHandler(authController.signup));
authRouter.post("/login", authRateLimiter, validateBody(loginSchema), asyncHandler(authController.login));
authRouter.post("/logout", requireAuth, asyncHandler(authController.logout));
authRouter.get("/me", requireAuth, authController.me);
