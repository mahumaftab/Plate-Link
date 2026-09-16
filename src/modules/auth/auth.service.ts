// Business logic for auth. Knows about the database, knows nothing
// about HTTP (no req/res here). The controller calls these functions.
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { hashPassword, verifyPassword } from "../../lib/password";
import { AppError } from "../../utils/AppError";
import { createSession } from "./session";
import type { SignupInput, LoginInput } from "./auth.schemas";

// What we send back to the client. Never includes passwordHash.
export interface PublicUser {
  id: string;
  email: string;
  createdAt: Date;
}

interface AuthResult {
  user: PublicUser;
  sessionToken: string;
}

// A real argon2 hash of a random string. Used when the email does not exist
// so that login takes the same time whether or not the user is real
// (otherwise an attacker could tell which emails are registered by timing).
const DUMMY_HASH =
  "$argon2id$v=19$m=65536,p=4,t=3$H9/QL0aVAaRxwTCpfj/RRQ$IUJbIvcExaFvXOkHsbqqjKC1rhza3jv5EYmhxGd3ylg";

export async function signup(input: SignupInput): Promise<AuthResult> {
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await prisma.user.create({
      data: { email: input.email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });

    const sessionToken = await createSession(user.id);
    return { user, sessionToken };
  } catch (err) {
    // P2002 = unique constraint violation -> the email is already taken
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new AppError(409, "Email already in use");
    }
    throw err;
  }
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Always run a verify, even for unknown emails (see DUMMY_HASH above).
  const passwordOk = await verifyPassword(user?.passwordHash ?? DUMMY_HASH, input.password);

  if (!user || !passwordOk) {
    // Same message for both cases so we do not reveal which emails exist.
    throw new AppError(401, "Invalid email or password");
  }

  const sessionToken = await createSession(user.id);

  return {
    user: { id: user.id, email: user.email, createdAt: user.createdAt },
    sessionToken,
  };
}
