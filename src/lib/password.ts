// Password hashing with argon2id (OWASP's recommended algorithm).
// argon2.hash() generates a random salt and embeds it in the output string,
// so we do not need to store the salt separately.
import argon2 from "argon2";

export async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, { type: argon2.argon2id });
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  return argon2.verify(hash, plain);
}
