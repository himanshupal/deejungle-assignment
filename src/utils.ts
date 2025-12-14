import { hash, verify } from "argon2";
import type { Request } from "express";
import { sign, verify as verifyJWTToken, type JwtPayload } from "jsonwebtoken";
import type { User } from "./database/entities/user";

export async function hashPassword(plaintext: string): Promise<string> {
  try {
    return await hash(plaintext);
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

export function verifyAuthTokenFromHeader(token: string) {
  const decodedToken = verifyJWTToken(token, process.env.JWT_SECRET_KEY!);

  if (typeof decodedToken === "string") throw new Error("Invalid auth token!");
  if (!decodedToken.exp) throw new Error("Invalid auth token!");

  return { ...decodedToken, expired: decodedToken.exp < Math.floor(Date.now() / 1000) } as JwtPayload &
    Pick<User, "id" | "firstName"> & { expired: boolean };
}

/**
 * Must only be used on authenticated requests
 */
export function getUserIdFromRequestHeader(req: Request<unknown, unknown, unknown>): string {
  return req.headers["x-user-id"] as string;
}
