import type { NextFunction, Request, Response } from "express";
import { logger } from "../logger";
import { verifyAuthTokenFromHeader } from "../utils";

export function isAuthenticatedUser(req: Request, res: Response, next: NextFunction) {
  if (!req.headers.authorization) {
    return res.sendStatus(401);
  }

  const splitToken = req.headers.authorization.split(" ");

  const tokenPrefix = splitToken.at(0);
  const tokenWithoutPrefix = splitToken.at(1);

  if (tokenPrefix !== "Bearer" || !tokenWithoutPrefix) {
    return res.status(401).json({ message: "Invalid auth header!" });
  }

  try {
    const token = verifyAuthTokenFromHeader(tokenWithoutPrefix);
    if (token.expired) return res.status(401).json({ message: "Session expired!" });
    req.headers["x-user-id"] = token.id;
  } catch (err) {
    logger.error({ tokenWithoutPrefix, err }, "isAuthenticatedUser");
    return res.sendStatus(401);
  }

  return next();
}
