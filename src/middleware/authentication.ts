import type { NextFunction, Request, Response } from "express";
import { verify, type JwtPayload } from "jsonwebtoken";
import type { User } from "../database/entities/user";
import { logger } from "../logger";

export function isAuthenticatedUser(req: Request, res: Response, next: NextFunction) {
  if (!req.headers.authorization) {
    return res.sendStatus(401);
  }

  const splitToken = req.headers.authorization.split(" ");

  const tokenPrefix = splitToken.at(0);
  const tokenWithoutPrefix = splitToken.at(1);

  if (tokenPrefix !== "Bearer" || !tokenWithoutPrefix) {
    return res.sendStatus(401);
  }

  try {
    const token = verify(tokenWithoutPrefix, process.env.JWT_SECRET_KEY!) as JwtPayload &
      Pick<User, "id" | "firstName">;

    req.headers["x-user-id"] = token.id;
  } catch (err) {
    logger.error({ tokenWithoutPrefix, err }, "isAuthenticatedUser");
    return res.sendStatus(401);
  }

  return next();
}
