import type { NextFunction, Request, Response } from "express";
import * as z from "zod/mini";

export function validateRequestBodyAgainstSchema(schema: z.ZodMiniObject) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const dataParsingResult = await schema.safeParseAsync(req.body);
    if (dataParsingResult.success) return next();
    return res.status(400).json(dataParsingResult.error.issues);
  };
}
