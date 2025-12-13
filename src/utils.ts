import { argon2id, hash, verify } from "argon2";
import type { Request } from "express";
import { sign } from "jsonwebtoken";
import type { User } from "./database/entities/user";

export async function hashPassword(plaintext: string): Promise<string> {
  try {
    return await hash(plaintext, { type: argon2id });
  } catch (err) {
    throw new Error(`Password hashing failed: ${err}`);
  }
}

export async function verifyPassword(plaintext: string, hashed: string): Promise<boolean> {
  try {
    return await verify(hashed, plaintext);
  } catch (err) {
    throw new Error(`Password hashing failed: ${err}`);
  }
}

export function getNewAuthTokenForUser(payload: Pick<User, "id" | "firstName">): `Bearer ${string}` {
  const token = sign(payload, process.env.JWT_SECRET_KEY!, {
    expiresIn: "7D",
  });

  return `Bearer ${token}`;
}

/**
 * Must only be used on authenticated requests which have `x-user-id` set manually
 */
export function getUserIdFromRequestHeader(req: Request<unknown, unknown, unknown>): string {
  return req.headers["x-user-id"] as string;
}
