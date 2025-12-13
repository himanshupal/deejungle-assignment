import { Request, Response } from "express-serve-static-core";

export function getUserInfo(req: Request, res: Response) {
  res.send("getUserInfo");
}

export function registerUser(req: Request, res: Response) {
  res.send("registerUser");
}
